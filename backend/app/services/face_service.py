import cv2
import mediapipe as mp
import numpy as np

mp_face = mp.solutions.face_mesh

def analyze_face(video_path):

    cap = cv2.VideoCapture(video_path)
    face_mesh = mp_face.FaceMesh(static_image_mode=False)

    total_frames = 0
    face_detected_frames = 0

    nose_positions_x = []
    nose_positions_y = []

    frame_width = None
    frame_height = None

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        total_frames += 1

        h, w, _ = frame.shape
        frame_width = w
        frame_height = h

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = face_mesh.process(rgb)

        if result.multi_face_landmarks:
            face_detected_frames += 1

            landmarks = result.multi_face_landmarks[0].landmark
            nose = landmarks[1]

            nose_positions_x.append(nose.x * w)
            nose_positions_y.append(nose.y * h)

    cap.release()

    if total_frames == 0:
        return {
            "attention_score": 0.0,
            "overall_face_score": 0.0,
            "physical_score": 0.0,
            "presence_score": 0.0,
            "movement_score": 0.0,
        }

    # ---------- PRESENCE ----------
    presence_ratio = face_detected_frames / total_frames
    presence_score = presence_ratio * 100

    # ---------- STABILITY ----------
    movement_std_x = np.std(nose_positions_x) if nose_positions_x else 0
    movement_std_y = np.std(nose_positions_y) if nose_positions_y else 0

    movement_score = 100 - min((movement_std_x + movement_std_y) / 2, 40)

    # ---------- SCREEN ATTENTION (Neutral Tolerance) ----------
    centered_frames = 0

    horizontal_tolerance = 0.40   # More forgiving
    vertical_tolerance = 0.45     # Allow looking slightly down at screen

    for x, y in zip(nose_positions_x, nose_positions_y):

        if (
            frame_width * (0.5 - horizontal_tolerance) < x < frame_width * (0.5 + horizontal_tolerance)
            and
            frame_height * (0.5 - vertical_tolerance) < y < frame_height * (0.5 + vertical_tolerance)
        ):
            centered_frames += 1

    attention_ratio = centered_frames / len(nose_positions_x) if nose_positions_x else 0
    attention_score = attention_ratio * 100

    # ---------- FINAL FACE SCORE ----------
    overall_face_score = (
        0.5 * attention_score +
        0.3 * movement_score +
        0.2 * presence_score
    )

    return {
        "attention_score": float(round(attention_score, 2)),
        "presence_score": float(round(presence_score, 2)),
        "movement_score": float(round(movement_score, 2)),
        "overall_face_score": float(round(overall_face_score, 2)),
        # physical_score is exposed as an alias for master_agent.py
        "physical_score": float(round(overall_face_score, 2)),
    }