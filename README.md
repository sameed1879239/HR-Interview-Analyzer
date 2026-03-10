<h1 align="center">🎯 HR Interview Analyzer</h1>

<p align="center">
  <b>An AI-powered platform to practice job interviews and group discussions with real-time feedback, speech analysis, and detailed scoring.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/LLM-Groq%20%7C%20Gemini%20%7C%20OpenRouter-FF6B35?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20Google%20OAuth-4285F4?style=for-the-badge&logo=google" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</p>

---

## 📸 Screenshots

| Landing Page | Login / Register |
|:---:|:---:|
| ![Landing Page](docs/screenshots/01_landing.png) | ![Login](docs/screenshots/02_login.png) |

| Dashboard | Interview Topic Selection |
|:---:|:---:|
| ![Dashboard](docs/screenshots/03_dashboard.png) | ![Interview Selection](docs/screenshots/04_interview_selection.png) |

| Session History | Group Discussion Mode |
|:---:|:---:|
| ![History](docs/screenshots/05_history.png) | ![Group Discussion](docs/screenshots/06_group_discussion.png) |

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎤 **AI Mock Interviews** | Record yourself answering AI-generated questions; receive a full scorecard |
| 🗣️ **Group Discussion (GD) Mode** | Simulate real GD sessions with multiple AI participants responding to your speech |
| 📊 **Detailed Scoring** | Scores across communication, technical depth, fluency, confidence & eye contact |
| 📈 **Session History** | Review all past sessions with full score breakdowns at any time |
| 🧠 **Pre-Interview Tips** | Contextual, topic-aware preparation tips shown before each session |
| 👁️ **Posture & Eye Contact** | Real-time face landmark detection for posture coaching during interviews |
| 🔒 **Secure Auth** | JWT-based login + optional Google OAuth sign-in |
| 🌐 **Multi-LLM Support** | Supports Groq, Gemini, and OpenRouter backends |

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| [FastAPI](https://fastapi.tiangolo.com/) | REST API framework |
| [SQLAlchemy](https://www.sqlalchemy.org/) + SQLite | ORM + local database |
| [Groq](https://console.groq.com) | Fast LLM inference (primary) |
| [Google Gemini](https://aistudio.google.com) | Multimodal LLM |
| [OpenRouter](https://openrouter.ai) | Multi-model LLM gateway |
| [Vosk](https://alphacephei.com/vosk/) | Offline speech-to-text |
| JWT + Google OAuth 2.0 | Authentication |

### Frontend
| Technology | Purpose |
|---|---|
| [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) | UI framework |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| MediaRecorder API | In-browser audio/video recording |
| Face Landmark Detection | Posture & eye contact tracking |

---

## 🚀 Getting Started

### Prerequisites
- Python **3.10+**
- Node.js **18+**
- At least one LLM API key (Groq is recommended — free tier available at [console.groq.com](https://console.groq.com))

### 1. Clone the repository

```bash
git clone https://github.com/sameed1879239/HR-Interview-Analyzer.git
cd HR-Interview-Analyzer
```

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv

# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Set up your environment variables
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Edit .env and fill in your API keys (see table below)
notepad .env   # Windows
# nano .env    # macOS/Linux

# Start the backend server
python run.py
```

> ✅ API will be available at **http://localhost:8000**  
> 📄 Swagger docs at **http://localhost:8000/docs**

### 3. Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

> ✅ App will be available at **http://localhost:5173**

---

## 🔐 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your keys:

| Variable | Required | Description | Where to get it |
|---|---|---|---|
| `GROQ_API_KEY` | ✅ Yes | Groq LLM API key | [console.groq.com](https://console.groq.com) |
| `GEMINI_API_KEY` | Optional | Google Gemini API key | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| `OPENROUTER_API_KEY` | Optional | OpenRouter multi-model key | [openrouter.ai/keys](https://openrouter.ai/keys) |
| `SECRET_KEY` | ✅ Yes | JWT signing secret (32+ chars) | `python -c "import secrets; print(secrets.token_hex(32))"` |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client Secret | Google Cloud Console |
| `DATABASE_URL` | Optional | Database URL | Default: `sqlite:///./interview_ai.db` |

> ⚠️ **Never commit your `.env` file.** It is excluded by `.gitignore`.

---

## 📁 Project Structure

```
HR-Interview-Analyzer/
├── backend/
│   ├── app/
│   │   ├── agents/         # LLM agent orchestration
│   │   ├── auth/           # JWT & Google OAuth handlers
│   │   ├── models/         # SQLAlchemy database models
│   │   ├── routes/         # FastAPI route definitions
│   │   ├── services/       # Business logic & LLM integrations
│   │   └── utils/          # Shared helper utilities
│   ├── uploads/            # User session recordings (gitignored)
│   ├── requirements.txt    # Python dependencies
│   ├── .env.example        # ← Environment variable template (safe to commit)
│   └── run.py              # Server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── Navbar/
│   │   │   ├── ScoreCard/
│   │   │   ├── TopicSelection/
│   │   │   └── InterviewTips/
│   │   ├── pages/          # Route-level page components
│   │   │   ├── Home.jsx
│   │   │   ├── Interview.jsx
│   │   │   ├── History.jsx
│   │   │   └── GroupDiscussion.jsx
│   │   └── services/       # API client (axios)
│   ├── index.html
│   └── package.json
│
├── docs/
│   └── screenshots/        # App screenshots for README
├── .gitignore
└── README.md
```

---

## 🔄 Application Flow

```
User logs in → Selects topic → Records interview session
       ↓
Backend receives audio/video → Runs speech-to-text (Vosk)
       ↓
LLM (Groq/Gemini) analyzes transcript → Generates detailed scores
       ↓
ScoreCard displayed → Session saved to History
```

For **Group Discussion mode**:
```
Topic generated by LLM → User speaks → AI participants respond
       ↓ (round-robin until session ends)
Final analytics dashboard with individual and overall scores
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Commit your changes (use [Conventional Commits](https://www.conventionalcommits.org/)):
   ```bash
   git commit -m "feat: add your feature description"
   ```
4. Push to your fork and open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">Built with ❤️ using FastAPI, React, and the power of AI</p>
