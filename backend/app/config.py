from dotenv import load_dotenv
import os

load_dotenv()

# Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# JWT Auth
SECRET_KEY = os.getenv("SECRET_KEY", "change-me-in-production-please-secret-key-32chars")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Google OAuth (optional)
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./interview_ai.db")

# Upload dir
UPLOAD_FOLDER = "uploads"