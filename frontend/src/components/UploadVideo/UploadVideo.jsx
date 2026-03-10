import { useState, useRef } from "react";
import { uploadInterview } from "../../services/api";
import { useNavigate } from "react-router-dom";

const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"];

function UploadVideo() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef();
  const nav = useNavigate();

  const validateAndSet = (f) => {
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type) && !f.name.match(/\.(mp4|webm|mov|avi)$/i)) {
      setError("Please upload a valid video file (.mp4, .webm, .mov, .avi)");
      return;
    }
    setError("");
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    validateAndSet(e.dataTransfer.files[0]);
  };

  const submit = async () => {
    if (!file) { setError("Please select a video first."); return; }
    setLoading(true);
    setError("");
    try {
      const topic = localStorage.getItem("topic") || "General Interview";
      const data = await uploadInterview(file, topic);
      localStorage.setItem("result", JSON.stringify(data.data));
      nav("/result");
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.detail ||
        "Analysis failed. Make sure the backend is running and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 72px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Upload Your Interview</h1>
      <p style={{ color: "#64748b", textAlign: "center", marginBottom: "40px" }}>
        Record yourself answering the topic, then upload the video for AI analysis
      </p>

      {/* Drop Zone */}
      <div
        className="card"
        onClick={() => !loading && fileInputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          width: "100%",
          maxWidth: "520px",
          cursor: loading ? "not-allowed" : "pointer",
          border: dragging
            ? "2px dashed #60a5fa"
            : file
              ? "2px dashed #22c55e"
              : "2px dashed rgba(255,255,255,0.15)",
          textAlign: "center",
          padding: "48px 32px",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          boxShadow: dragging ? "0 0 30px rgba(96,165,250,0.2)" : undefined,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          style={{ display: "none" }}
          onChange={(e) => validateAndSet(e.target.files[0])}
        />

        <div style={{ fontSize: "3rem", marginBottom: "16px" }}>
          {file ? "🎬" : "📁"}
        </div>

        {file ? (
          <>
            <p style={{ color: "#22c55e", fontWeight: 600, margin: "0 0 4px 0" }}>
              {file.name}
            </p>
            <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
              {(file.size / 1024 / 1024).toFixed(1)} MB · Click to change
            </p>
          </>
        ) : (
          <>
            <p style={{ color: "#94a3b8", fontWeight: 500, margin: "0 0 6px 0" }}>
              Drag & drop your video here
            </p>
            <p style={{ color: "#475569", fontSize: "0.85rem", margin: 0 }}>
              or click to browse · MP4, WebM, MOV, AVI supported
            </p>
          </>
        )}
      </div>

      {error && (
        <p
          style={{
            color: "#f87171",
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "10px",
            padding: "12px 20px",
            margin: "16px 0 0",
            fontSize: "0.9rem",
            maxWidth: "520px",
            width: "100%",
            textAlign: "center",
          }}
        >
          ⚠️ {error}
        </p>
      )}

      <button
        onClick={submit}
        disabled={loading || !file}
        style={{ marginTop: "24px", minWidth: "200px", fontSize: "1rem" }}
        id="upload-submit-btn"
      >
        {loading ? (
          <span>⏳ Analysing… this may take a minute</span>
        ) : (
          <span>🚀 Analyse Interview</span>
        )}
      </button>

      {loading && (
        <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "12px" }}>
          Running speech, grammar, and posture analysis in the background…
        </p>
      )}
    </div>
  );
}

export default UploadVideo;