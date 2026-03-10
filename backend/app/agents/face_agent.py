from app.services.face_service import analyze_face

def run_face_pipeline(video_path):
    """
    Runs the face/posture analysis pipeline.

    analyze_face() returns attention, movement, presence scores.
    We map the overall_face_score to a human-readable confidence label
    so feedback_service can use it, and expose physical_score for
    master_agent.py to use in the final score calculation.
    """

    face_metrics = analyze_face(video_path)

    overall = face_metrics.get("overall_face_score", 0)

    # Map numeric face score → confidence label for feedback text
    if overall >= 75:
        confidence_label = "Confident"
    elif overall >= 50:
        confidence_label = "Neutral"
    else:
        confidence_label = "Low"

    return {
        **face_metrics,
        "physical_confidence": confidence_label,
        "physical_score": face_metrics.get("physical_score", overall),
    }