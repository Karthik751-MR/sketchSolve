# SketchSolve ✏️🧠

> **Draw a problem. Let multimodal AI understand it. Learn the solution.**

SketchSolve is a multimodal AI workspace for solving visual STEM problems from a digital canvas. Users draw mathematical expressions or diagrams, the frontend captures the sketch, and a Python/FastAPI backend sends the visual input to a multimodal AI model for interpretation and step-by-step assistance.

<div align="center">

[![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Gemini](https://img.shields.io/badge/Gemini-Multimodal-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)

</div>

## 🎯 The Idea

Typing a math problem is not always the natural way to express it. SketchSolve explores a more human input model: **draw first, understand second, solve third.**

## ✨ Features

- ✏️ Interactive drawing canvas
- 🖍️ Multiple stroke colors and highlighter mode
- 🧽 Eraser and canvas controls
- 👁️ Image-based problem interpretation
- 🧠 Multimodal Gemini assistance
- 📚 Step-by-step solution responses
- ⚛️ React/Vite frontend
- 🐍 FastAPI backend

## 🏗️ Architecture

```text
┌──────────────────────┐
│    React + Vite UI   │
│      Canvas Input    │
└──────────┬───────────┘
           │ Image payload
           ▼
┌──────────────────────┐
│     FastAPI API      │
│   Request Handling   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Gemini Multimodal AI │
└──────────┬───────────┘
           │
           ▼
     Solution + Steps
```

## 🛠️ Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React + Vite |
| Language | JavaScript/TypeScript as used by the frontend |
| Backend | Python + FastAPI |
| AI | Gemini multimodal model |
| Input | HTML5 Canvas |

## 📁 Repository Structure

```text
sketchSolve/
├── sketchSolveAi/       # React/Vite frontend
├── solveAiPy/           # FastAPI backend
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Backend

```bash
cd solveAiPy
python -m venv venv
```

Windows:

```powershell
.\venv\Scripts\activate
```

macOS/Linux:

```bash
source venv/bin/activate
```

Install and start:

```bash
pip install -r requirements.txt
python main.py
```

### Frontend

```bash
cd ../sketchSolveAi
npm install
npm run dev
```

Configure the Gemini/API credential expected by the backend using environment variables.

## 🔐 Security

The AI key belongs on the backend, not in client-side code. Never commit credentials, `.env` files, or production secrets.

## 🧪 Test Scenarios

- Simple handwritten equation
- Multi-step algebra
- Diagram/visual STEM input
- Blank canvas
- Messy handwriting
- AI timeout/failure
- Invalid API credentials
- Very large canvas payload

## 🗺️ Roadmap

- [ ] Better handwriting recognition
- [ ] Geometry diagram understanding
- [ ] Conversation/history mode
- [ ] Solution export
- [ ] Multiple AI providers
- [ ] Streaming explanations

## 👤 Author

**Karthik Raj M R** — [@Karthik751-MR](https://github.com/Karthik751-MR)