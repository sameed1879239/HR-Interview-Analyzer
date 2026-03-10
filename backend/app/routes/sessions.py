from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db, InterviewSession
from app.auth.jwt_handler import get_current_user_id
import json

router = APIRouter(prefix="/sessions", tags=["Sessions"])


def fmt_session(s: InterviewSession) -> dict:
    return {
        "id": s.id,
        "topic": s.topic,
        "topic_description": s.topic_description,
        "created_at": s.created_at.isoformat() if s.created_at else None,
        "duration_seconds": s.duration_seconds,
        "overall_score": s.overall_score,
        "fluency_score": s.fluency_score,
        "pronunciation_score": s.pronunciation_score,
        "pace_score": s.pace_score,
        "grammar_score": s.grammar_score,
        "energy_score": s.energy_score,
        "relevance_score": s.relevance_score,
        "posture_score": s.posture_score,
    }


def fmt_session_detail(s: InterviewSession) -> dict:
    base = fmt_session(s)
    base.update({
        "transcript": s.transcript,
        "fluency_reason": s.fluency_reason,
        "pronunciation_reason": s.pronunciation_reason,
        "pace_reason": s.pace_reason,
        "grammar_reason": s.grammar_reason,
        "energy_reason": s.energy_reason,
        "relevance_reason": s.relevance_reason,
        "posture_reason": s.posture_reason,
        "feedback_mistakes": json.loads(s.feedback_mistakes) if s.feedback_mistakes else [],
        "feedback_improvements": json.loads(s.feedback_improvements) if s.feedback_improvements else [],
        "posture_timeline": json.loads(s.posture_timeline) if s.posture_timeline else [],
    })
    return base


@router.get("/")
def list_sessions(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    sessions = (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == user_id)
        .order_by(InterviewSession.created_at.desc())
        .all()
    )
    return [fmt_session(s) for s in sessions]


@router.get("/{session_id}")
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    s = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == user_id
    ).first()
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    return fmt_session_detail(s)


@router.delete("/{session_id}")
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    s = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == user_id
    ).first()
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(s)
    db.commit()
    return {"status": "deleted"}
