from sqlalchemy import create_engine, Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
from app.config import DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # needed for SQLite
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # nullable for Google OAuth users
    google_id = Column(String, nullable=True, unique=True)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("InterviewSession", back_populates="user")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic = Column(String, nullable=False)
    topic_description = Column(Text, nullable=True)
    topic_image = Column(String, nullable=True)

    # Transcript
    transcript = Column(Text, nullable=True)

    # Scores (0-100)
    fluency_score = Column(Float, default=0)
    pronunciation_score = Column(Float, default=0)
    pace_score = Column(Float, default=0)
    grammar_score = Column(Float, default=0)
    energy_score = Column(Float, default=0)
    relevance_score = Column(Float, default=0)
    posture_score = Column(Float, default=0)
    overall_score = Column(Float, default=0)

    # Reasons
    fluency_reason = Column(Text, nullable=True)
    pronunciation_reason = Column(Text, nullable=True)
    pace_reason = Column(Text, nullable=True)
    grammar_reason = Column(Text, nullable=True)
    energy_reason = Column(Text, nullable=True)
    relevance_reason = Column(Text, nullable=True)
    posture_reason = Column(Text, nullable=True)

    # Feedback
    feedback_mistakes = Column(Text, nullable=True)     # JSON array string
    feedback_improvements = Column(Text, nullable=True) # JSON array string

    # Posture timeline (JSON string: list of {time, label})
    posture_timeline = Column(Text, nullable=True)

    duration_seconds = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="sessions")


def create_tables():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
