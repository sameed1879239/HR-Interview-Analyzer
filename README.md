# 🎯 AI Interview Analyzer

An intelligent full-stack application that helps you **practice job interviews** and **group discussions** using AI-powered feedback, real-time speech analysis, and detailed scoring.

![Tech Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react)
![LLM](https://img.shields.io/badge/LLM-Groq%20%7C%20Gemini%20%7C%20OpenRouter-orange?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎤 **Mock Interviews** | Record yourself answering topic-based questions; get a full AI scorecard |
| 🗣️ **Group Discussion (GD) Mode** | Simulate a GD with AI participants responding to your speech in real time |
| 📊 **Detailed Scoring** | Communication, technical depth, fluency, confidence, and more |
| 🏆 **History** | Review all your past sessions with full score breakdowns |
| 🔒 **Auth** | JWT-based login + optional Google OAuth |
| 💡 **Pre-Interview Tips** | Contextual preparation tips before each session begins |

---

## 🛠️ Tech Stack

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) — REST API framework
- [SQLAlchemy](https://www.sqlalchemy.org/) + SQLite — Database ORM
- [Groq](https://console.groq.com) / [Gemini](https://aistudio.google.com) / [OpenRouter](https://openrouter.ai) — LLM inference
- [Vosk](https://alphacephei.com/vosk/) — Offline speech-to-text

**Frontend**
- [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- MediaRecorder API — In-browser audio/video recording

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- API keys for at least one LLM provider (Groq recommended — free tier available)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/ai-interview-analyzer.git
cd ai-interview-analyzer
```

### 2. Backend setup
```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and fill in your API keys

# Start the server
python run.py
```
The API will be available at **http://localhost:8000**

### 3. Frontend setup
```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```
The app will be available at **http://localhost:5173**

---

## 🔐 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your keys:

| Variable | Description | Get it from |
|---|---|---|
| `GROQ_API_KEY` | Groq LLM API key | [console.groq.com](https://console.groq.com) |
| `GEMINI_API_KEY` | Google Gemini API key | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| `OPENROUTER_API_KEY` | OpenRouter API key | [openrouter.ai](https://openrouter.ai/keys) |
| `SECRET_KEY` | JWT signing secret (32+ chars) | Generate: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID (optional) | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret (optional) | Google Cloud Console |
| `DATABASE_URL` | Database connection string | Default: `sqlite:///./interview_ai.db` |

> ⚠️ **Never commit your `.env` file.** It is listed in `.gitignore`.

---

## 📁 Project Structure

```
ai-interview-analyzer/
├── backend/
│   ├── app/
│   │   ├── agents/       # LLM agent logic
│   │   ├── auth/         # JWT & Google OAuth
│   │   ├── models/       # SQLAlchemy models
│   │   ├── routes/       # API route handlers
│   │   ├── services/     # Business logic & LLM calls
│   │   └── utils/        # Helpers & utilities
│   ├── requirements.txt
│   ├── .env.example      # ← Template (safe to commit)
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route-level pages
│   │   └── services/     # API client
│   └── package.json
└── README.md
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push and open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
