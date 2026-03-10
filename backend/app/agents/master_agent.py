from app.agents.speech_agent import run_speech_pipeline
from app.agents.face_agent import run_face_pipeline

from app.services.scoring_service import calculate_feature_scores
from app.services.scoring_service import calculate_final_score

from app.services.feedback_service import generate_feedback


def run_full_analysis(video_path):

    # -------------------------------
    # 🎤 SPEECH PIPELINE
    # -------------------------------
    speech_data = run_speech_pipeline(video_path)

    transcript = speech_data.get("transcript", "")
    pronunciation_score = speech_data.get("pronunciation_score", 0)
    grammar_score = speech_data.get("grammar_score", 0)

    # -------------------------------
    # 👁 POSTURE PIPELINE
    # -------------------------------
    face_data = run_face_pipeline(video_path)
    posture_score = face_data.get("physical_score", 0)

    # -------------------------------
    # 🧠 FEATURE SCORES
    # -------------------------------
    feature_scores = calculate_feature_scores(speech_data)

    fluency_score = feature_scores.get("fluency_score", 0)
    energy_score = feature_scores.get("energy_score", 0)
    filler_score = feature_scores.get("filler_score", 0)
    pause_score = feature_scores.get("pause_score", 0)

    # -------------------------------
    # 🧮 FINAL SCORE (ML ONLY)
    # -------------------------------
    final_score = calculate_final_score(speech_data, face_data)

    # -------------------------------
    # 🗣 FEEDBACK (Gemini OR Fallback)
    # -------------------------------
    feedback = generate_feedback(speech_data, face_data, final_score)

    # -------------------------------
    # 🚀 RETURN DATA
    # -------------------------------
    return {
        "transcript": transcript,
        "fluency_score": fluency_score,
        "grammar_score": grammar_score,
        "filler_score": filler_score,
        "pause_score": pause_score,
        "energy_score": energy_score,
        "pronunciation_score": pronunciation_score,
        "posture_score": posture_score,
        "overall_score": final_score,
        "feedback": feedback
    }