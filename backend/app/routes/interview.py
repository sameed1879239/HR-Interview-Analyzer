from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db, InterviewSession
from app.auth.jwt_handler import get_current_user_id
from app.services.audio_service import extract_audio
from app.services.transcription_service import transcribe_audio
from app.services.scoring_service import extract_audio_metrics, calculate_scores
from app.services.groq_service import analyze_grammar, score_relevance, generate_feedback
from app.utils.file_utils import save_uploaded_file
import json
import numpy as np
import asyncio

router = APIRouter(prefix="/interview", tags=["Interview"])


def calculate_overall(scores: dict) -> float:
    weights = {
        "fluency_score": 0.20,
        "pronunciation_score": 0.15,
        "pace_score": 0.10,
        "grammar_score": 0.20,
        "energy_score": 0.10,
        "relevance_score": 0.15,
        "posture_score": 0.10,
    }
    total = sum(scores.get(k, 0) * w for k, w in weights.items())
    return round(float(total), 1)


@router.post("/analyze")
async def analyze_interview(
    audio: UploadFile = File(...),
    topic: str = Form(...),
    topic_description: str = Form(default=""),
    posture_timeline: str = Form(default="[]"),     # JSON string from frontend
    posture_score: float = Form(default=0),
    duration_seconds: int = Form(default=0),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    try:
        # 1. Save uploaded audio
        audio_path = await save_uploaded_file(audio)

        # 2. Transcribe with Whisper (Now Async & Fast via Groq)
        transcription = await transcribe_audio(audio_path)
        transcript = transcription["transcript"]

        # 3. Extract audio metrics
        metrics = extract_audio_metrics(audio_path, transcript)

        # 4. Metric-based scores
        metric_scores = calculate_scores(metrics)

        # Factor in Whisper word confidence for pronunciation
        conf = transcription.get("avg_word_confidence", 0.75)
        pronunciation_from_whisper = float(np.clip(conf * 100, 20, 100))
        metric_scores["pronunciation_score"] = round(
            0.5 * metric_scores["pronunciation_score"] + 0.5 * pronunciation_from_whisper, 1
        )

        # 5. Groq-based scores (Run Concurrently)
        grammar_result, relevance_result = await asyncio.gather(
            analyze_grammar(transcript),
            score_relevance(transcript, topic, topic_description)
        )

        # 6. Parse posture timeline
        try:
            timeline = json.loads(posture_timeline)
        except Exception:
            timeline = []

        # Posture reason from score
        if posture_score >= 75:
            posture_reason = "Maintained good posture for most of the interview."
        elif posture_score >= 50:
            posture_reason = "Posture was acceptable but had moments of slouching or bad alignment."
        else:
            posture_reason = "Weak posture detected frequently — focus on sitting upright, shoulders back."

        # 7. Build full scores dict
        all_scores = {
            **metric_scores,
            "grammar_score": grammar_result.get("grammar_score", 70),
            "grammar_reason": grammar_result.get("reason", ""),
            "relevance_score": relevance_result.get("relevance_score", 60),
            "relevance_reason": relevance_result.get("reason", ""),
            "posture_score": float(posture_score),
            "posture_reason": posture_reason,
        }
        all_scores["overall_score"] = calculate_overall(all_scores)

        # 8. Generate feedback
        feedback = await generate_feedback(all_scores, transcript)

        # 9. Save to DB
        session = InterviewSession(
            user_id=user_id,
            topic=topic,
            topic_description=topic_description,
            transcript=transcript,
            fluency_score=all_scores["fluency_score"],
            fluency_reason=all_scores["fluency_reason"],
            pronunciation_score=all_scores["pronunciation_score"],
            pronunciation_reason=all_scores["pronunciation_reason"],
            pace_score=all_scores["pace_score"],
            pace_reason=all_scores["pace_reason"],
            grammar_score=all_scores["grammar_score"],
            grammar_reason=all_scores["grammar_reason"],
            energy_score=all_scores["energy_score"],
            energy_reason=all_scores["energy_reason"],
            relevance_score=all_scores["relevance_score"],
            relevance_reason=all_scores["relevance_reason"],
            posture_score=all_scores["posture_score"],
            posture_reason=posture_reason,
            overall_score=all_scores["overall_score"],
            feedback_mistakes=json.dumps(feedback.get("mistakes", [])),
            feedback_improvements=json.dumps(feedback.get("improvements", [])),
            posture_timeline=json.dumps(timeline),
            duration_seconds=duration_seconds,
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        return {
            "status": "success",
            "session_id": session.id,
            "data": {
                **all_scores,
                "transcript": transcript,
                "grammar_issues": grammar_result.get("issues", []),
                "feedback": feedback,
                "posture_timeline": timeline,
            }
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))