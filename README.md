# 🚀 SIH 2026 AI Navigator & Strategy Copilot

A modern, full-stack, secure platform designed to help hackathon teams navigate, evaluate, and formulate winning technical solutions and PPT presentations for all **229 Smart India Hackathon (SIH 2026)** Problem Statements (including all 175 Software Problem Statements).

---

## 🌟 Key Features

1. **📊 Complete SIH 2026 Problem Statement Database**:
   - Pre-loaded with all **229 Problem Statements** (175 Software + 54 Hardware).
   - Filter by Category (*Software*, *Hardware*), Theme (*Smart Automation, Blockchain, Disaster Management, HealthTech, etc.*), and live search.
   - Deep inspection modal with full ministry descriptions, expected solutions, dataset links, and YouTube demos.

2. **🤖 Multi-Model AI Copilot (OpenRouter Integration)**:
   - Powered by OpenRouter API with support for:
     - **Claude 3.5 Sonnet** (Anthropic) — *Recommended for system design & PPT decks*
     - **GPT-4o** (OpenAI)
     - **DeepSeek V3 & DeepSeek R1**
     - **Gemini 2.0 Flash** (Google)
     - **Llama 3.3 70B** (Meta)
   - **🌐 OpenRouter Live Web Search**: Toggle live web search on/off to analyze real-time research papers, GitHub repositories, and existing market competitors.
   - **Context-Aware Discussions**: Attach any problem statement to your chat session with 1-click so the AI knows all ministry requirements and constraints.

3. **🎯 Strategy & Planning Studio**:
   - **AI Team-Fit Matchmaker**: Enter your team's skills, domain preference, and experience level to have the AI scan all 175 software statements and recommend the top 3 highest-scoring problems.
   - **SIH Idea PPT Generator**: Instant 7-slide presentation outline adhering to official Smart India Hackathon jury guidelines.
   - **Architecture & Tech Stack Planner**: Recommends scalable frontend, backend, AI/ML models, and database choices.
   - **36-Hour Hackathon Roadmap**: Generates hour-by-hour milestones for 6-member teams.

4. **🔒 Stateful Chat & Secure Authentication**:
   - Built-in SQLite database storing user sessions, message histories, and bookmarks.
   - JWT authentication with bcrypt password hashing.
   - One-click demo login for instant testing.
   - Custom OpenRouter API key setting saved in user profile or server `.env`.

5. **🐳 One-Command Docker Deployment**:
   - Multi-stage Docker build packaging both React frontend and Node backend into a single lightweight container.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, React Markdown, Remark GFM, Canvas Confetti.
- **Backend**: Node.js, Express, SQLite (`better-sqlite3`), JWT, Bcrypt, Axios.
- **AI Engine**: OpenRouter API with Server-Sent Events (SSE) streaming & Web Search plugin.
- **Containerization**: Docker & Docker Compose.

---

## ⚡ Quick Start Guide

### Option 1: Run with Docker (Recommended)

1. Clone or navigate to the project directory:
   ```bash
   cd sih-ai-navigator
   ```

2. (Optional) Set your OpenRouter API key in `.env`:
   ```bash
   OPENROUTER_API_KEY=sk-or-v1-your-key
   ```
   *(Note: You can also enter your OpenRouter key directly in the web UI settings after launch)*

3. Start the application:
   ```bash
   docker compose up -d --build
   ```

4. Open your browser at:
   👉 **`http://localhost:3000`**

---

### Option 2: Run Locally for Development

#### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
# Backend runs on http://localhost:5000
```

#### 2. Frontend Setup (in a separate terminal)
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

---

## 🔑 Demo Account

For quick evaluation without manual registration, use the pre-seeded demo account or click **"1-Click Demo"** in the login modal:
- **Email:** `demo@sih.gov.in`
- **Password:** `demo123`

---

## 📁 Project Structure

```
sih-ai-navigator/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # SQLite schema & connection
│   │   ├── controllers/
│   │   │   ├── authController.js    # JWT auth & profile settings
│   │   │   ├── psController.js      # PS list, search, stats, themes
│   │   │   ├── chatController.js    # Stateful chat sessions & streaming
│   │   │   └── planController.js    # Bookmarks & saved plans
│   │   ├── middleware/
│   │   │   └── authMiddleware.js    # JWT verification
│   │   ├── services/
│   │   │   ├── openRouterService.js # OpenRouter API + Web Search SSE
│   │   │   └── seedService.js       # Auto-seeds 229 problem statements
│   │   └── server.js                # Express app & static server
│   ├── data/
│   │   └── sih_data.json            # Structured dataset of 229 SIH statements
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                # AuthModal, SettingsModal
│   │   │   ├── chat/                # ChatView, Sidebar, ModelSelector, ContextChip, QuickPills
│   │   │   ├── explorer/            # PSExplorer, PSCard, PSDetailModal
│   │   │   ├── plans/               # StrategyStudio, TeamFitWizard
│   │   │   └── ui/                  # Button, Badge, Card, Modal, Input, Switch
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Authentication & preferences state
│   │   │   ├── ChatContext.jsx      # Active sessions, streaming & active PS
│   │   │   └── ThemeContext.jsx     # Dark & Light mode
│   │   ├── services/
│   │   │   └── api.js               # API client & SSE stream reader
│   │   ├── App.jsx                  # Main dashboard layout
│   │   └── index.css                # Tailwind CSS styling
│   └── package.json
├── Dockerfile                       # Multi-stage Docker build
├── docker-compose.yml               # Container orchestration
├── .env.example
└── README.md
```
# theta
