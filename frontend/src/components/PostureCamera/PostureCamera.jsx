import { useRef, useEffect, useState, useImperativeHandle, forwardRef } from "react";
import * as tf from "@tensorflow/tfjs";
import * as poseDetection from "@tensorflow-models/pose-detection";

function scoreColor(label) {
    return label === "GOOD" ? "rgba(34, 197, 94, 1)" : "rgba(239, 68, 68, 1)";
}

function assessAdaptivePosture(keypoints) {
    const kp = {};
    keypoints.forEach((k) => { kp[k.name] = k; });

    const issues = [];
    const has = (name) => kp[name] && kp[name].score > 0.4;

    const hasShoulders = has("left_shoulder") && has("right_shoulder");
    const hasFace = has("nose") && has("left_eye") && has("right_eye");

    if (!hasFace) {
        // If one eye is visible but not the other, they are likely turned completely to the side
        if ((has("left_eye") && !has("right_eye")) || (!has("left_eye") && has("right_eye"))) {
            return { label: "BAD", issues: ["Looking away. Maintain eye contact."] };
        }
        return { label: "BAD", issues: ["Face not detected. Please look at the camera."] };
    }

    // 1. Check face-only heuristics (are they looking away or tilting head?)
    const leftEyeX = kp.left_eye.x;
    const rightEyeX = kp.right_eye.x;
    const noseX = kp.nose.x;

    // Check looking away (nose not centered between eyes)
    // Note: camera is mirrored, but relative distance holds true
    const eyeMidX = (leftEyeX + rightEyeX) / 2;
    const eyeDist = Math.abs(leftEyeX - rightEyeX);

    if (eyeDist > 10) {
        const noseOffsetRatio = Math.abs(noseX - eyeMidX) / eyeDist;
        if (noseOffsetRatio > 0.6) {
            issues.push("Looking away. Maintain eye contact.");
        }
    }

    // Check head tilt (eyes should be roughly horizontal)
    const eyeTilt = Math.abs(kp.left_eye.y - kp.right_eye.y);
    if (eyeTilt > eyeDist * 0.25) {
        issues.push("Head is tilted sideways. Keep it straight.");
    }

    // Sideways leaning based on ears
    if (has("left_ear") && has("right_ear")) {
        const earTilt = Math.abs(kp.left_ear.y - kp.right_ear.y);
        if (earTilt > eyeDist * 0.4) {
            issues.push("Leaning sideways.");
        }
    }

    // Distance check based on eye distance
    if (eyeDist < 25) issues.push("Move closer to the camera.");
    if (eyeDist > 200) issues.push("Move slightly further back.");

    // 2. Adaptive: If shoulders are visible, add stricter body checks
    if (hasShoulders) {
        // Shoulder symmetry (slouching)
        const diff = Math.abs(kp.left_shoulder.y - kp.right_shoulder.y);
        const shoulderWidth = Math.abs(kp.left_shoulder.x - kp.right_shoulder.x);
        if (diff > shoulderWidth * 0.12) {
            issues.push("Uneven shoulders. Sit up straight.");
        }

        // Head position relative to shoulders
        const shoulderMidX = (kp.left_shoulder.x + kp.right_shoulder.x) / 2;
        if (Math.abs(kp.nose.x - shoulderMidX) > shoulderWidth * 0.15) {
            issues.push("Leaning off-center.");
        }

        // Check if slouching (shoulders too close to ears vertically)
        if (has("left_ear") && has("right_ear")) {
            const neckLength = ((kp.left_shoulder.y + kp.right_shoulder.y) / 2) - ((kp.left_ear.y + kp.right_ear.y) / 2);
            if (neckLength < shoulderWidth * 0.1) {
                issues.push("Slouching or leaning forward too much.");
            }
        }
    }

    return { label: issues.length === 0 ? "GOOD" : "BAD", issues };
}

function getFaceBoundingBox(keypoints) {
    const faceKps = ["nose", "left_eye", "right_eye", "left_ear", "right_ear"];
    const validCoords = keypoints
        .filter(k => faceKps.includes(k.name) && k.score > 0.4)
        .map(k => ({ x: k.x, y: k.y }));

    if (validCoords.length < 3) return null;

    const xs = validCoords.map(c => c.x);
    const ys = validCoords.map(c => c.y);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    // Add padding
    const width = maxX - minX;
    const height = maxY - minY;
    const paddingX = width * 0.5;
    const paddingY = height * 0.6;

    return {
        x: minX - paddingX,
        y: minY - paddingY,
        width: width + paddingX * 2,
        height: height + paddingY * 1.5
    };
}

const PostureCamera = forwardRef(function PostureCamera({ onPostureUpdate }, ref) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const detectorRef = useRef(null);
    const animRef = useRef(null);
    const [modelReady, setModelReady] = useState(false);

    // We no longer rely on React state for the fast-updating render loop 
    // to prevent re-rendering the whole DOM tree. We draw directly to canvas.

    useImperativeHandle(ref, () => ({
        getVideoStream: () => videoRef.current?.srcObject,
        getVideoElement: () => videoRef.current,
    }));

    useEffect(() => {
        let active = true;

        async function init() {
            try {
                // 1. Get Camera immediately so user sees themselves
                const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
                if (!active) return;

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }

                // 2. Load heavy TensorFlow model in background
                await tf.ready();
                const detector = await poseDetection.createDetector(
                    poseDetection.SupportedModels.MoveNet,
                    { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
                );
                detectorRef.current = detector;

                if (active) setModelReady(true);

                // Start processing loop
                detect();
            } catch (e) {
                console.error("Posture init error:", e);
            }
        }

        async function detect() {
            if (!active || !detectorRef.current || !videoRef.current) return;
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext("2d");

            if (canvas.width !== video.videoWidth) {
                canvas.width = video.videoWidth || 640;
                canvas.height = video.videoHeight || 480;
            }

            try {
                const poses = await detectorRef.current.estimatePoses(video);
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                if (poses.length > 0) {
                    const keypoints = poses[0].keypoints;
                    const assessment = assessAdaptivePosture(keypoints);

                    if (onPostureUpdate) {
                        // To avoid React loop spam, only callback occasionally, 
                        // but user implementation in Interview.jsx only triggers every 5s anyway.
                        onPostureUpdate(assessment);
                    }

                    const color = scoreColor(assessment.label);
                    const dotColor = "rgba(239, 68, 68, 1)"; // Red dots exactly like user requested

                    // 1. Draw Face Bounding Box
                    const faceBox = getFaceBoundingBox(keypoints);
                    if (faceBox) {
                        ctx.strokeStyle = color;
                        ctx.lineWidth = 3;
                        ctx.strokeRect(faceBox.x, faceBox.y, faceBox.width, faceBox.height);
                    }

                    // 2. Draw Keypoint Dots (Face + Shoulders)
                    const targetKps = ["nose", "left_eye", "right_eye", "left_ear", "right_ear", "left_shoulder", "right_shoulder"];
                    keypoints.forEach((kp) => {
                        if (targetKps.includes(kp.name) && kp.score > 0.4) {
                            ctx.beginPath();
                            ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
                            ctx.fillStyle = dotColor;
                            ctx.fill();
                        }
                    });

                    // 3. Draw Shoulder Line (if both visible)
                    const ls = keypoints.find(k => k.name === "left_shoulder");
                    const rs = keypoints.find(k => k.name === "right_shoulder");
                    if (ls && ls.score > 0.4 && rs && rs.score > 0.4) {
                        ctx.strokeStyle = color + "88"; // Semi-transparent line
                        ctx.lineWidth = 3;
                        ctx.beginPath();
                        ctx.moveTo(ls.x, ls.y);
                        ctx.lineTo(rs.x, rs.y);
                        ctx.stroke();
                    }

                    // 4. Render Label and Reasons directly to canvas
                    // Remember: Canvas is mirrored via CSS (`scaleX(-1)`), so we MUST draw text mirrored 
                    // horizontally so it appears normal to the user, or simply draw it normally and let the 
                    // CSS mirror it? WAIT: CSS `scaleX(-1)` mirrors the ENTIRE canvas, including text.
                    // To fix text rendering on a mirrored CSS canvas, we must flip the context before drawing text.

                    ctx.save();
                    ctx.scale(-1, 1);
                    ctx.translate(-canvas.width, 0); // Translate back into view

                    // Top Left Status Badge
                    ctx.fillStyle = assessment.label === "GOOD" ? "rgba(34,197,94,0.9)" : "rgba(239,68,68,0.9)";
                    ctx.roundRect?.(16, 16, 140, 36, 8);
                    ctx.fill();
                    ctx.fillStyle = "white";
                    ctx.font = "bold 14px Inter, sans-serif";
                    ctx.fillText(assessment.label === "GOOD" ? "✓ GOOD POSTURE" : "✗ BAD POSTURE", 26, 40);

                    // Bottom Alert Box if BAD
                    if (assessment.issues.length > 0) {
                        const padding = 16;
                        const boxHeight = (assessment.issues.length * 24) + padding * 2;
                        const boxY = canvas.height - boxHeight - 16;

                        ctx.fillStyle = "rgba(239,68,68,0.9)";
                        ctx.roundRect?.(16, boxY, canvas.width - 32, boxHeight, 10);
                        ctx.fill();

                        ctx.fillStyle = "white";
                        ctx.font = "bold 14px Inter, sans-serif";
                        assessment.issues.forEach((issue, i) => {
                            ctx.fillText(`⚠ ${issue}`, 32, boxY + padding + 14 + (i * 24));
                        });
                    }

                    ctx.restore();
                }
            } catch (e) {
                // silently ignore frame errors
            }

            animRef.current = requestAnimationFrame(detect);
        }

        init();

        return () => {
            active = false;
            if (animRef.current) cancelAnimationFrame(animRef.current);
            if (videoRef.current?.srcObject) {
                videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
            }
        };
    }, []);

    return (
        <div style={{ position: "relative", borderRadius: "16px", overflow: "hidden", background: "#000", maxWidth: "640px", width: "100%" }}>
            <video
                ref={videoRef}
                muted
                playsInline
                style={{ width: "100%", display: "block", transform: "scaleX(-1)" }}
            />
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
                    transform: "scaleX(-1)", // Mirror the canvas to match the video
                }}
            />
            {!modelReady && (
                <div style={{
                    position: "absolute", inset: 0, background: "rgba(6,11,24,0.85)",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px",
                }}>
                    <div className="spinner" />
                    <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9rem" }}>Loading posture AI model…</p>
                </div>
            )}
        </div>
    );
});

export default PostureCamera;
