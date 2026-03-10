from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.database import create_tables
from app.routes import interview
from app.routes import auth as auth_router
from app.routes import sessions as sessions_router
from app.routes import group_discussion
from app.services.gd_model_service import gd_service

app = FastAPI(title="AI Interview Coach API", version="2.0")

# CORS – allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    create_tables()
    print("✅ Database tables created/verified.")
    # Load GD models at startup
    try:
        gd_service.load_models()
    except Exception as e:
        print(f"⚠️ Could not load GD models at startup: {e}")


app.include_router(auth_router.router)
app.include_router(interview.router)
app.include_router(sessions_router.router)
app.include_router(group_discussion.router)


@app.get("/")
def root():
    return {"message": "AI Interview Coach API v2.0 is running 🚀"}