# SketchSolve

> A multimodal AI workspace for solving visual STEM problems from sketches.

SketchSolve lets users draw mathematical expressions and other visual problems on a digital canvas and send the captured input through a Python API to a multimodal AI model for interpretation and step-by-step assistance.

## Features

- Interactive drawing canvas
- Multiple stroke colors and highlighter mode
- Eraser and canvas controls
- Image-based AI problem interpretation
- Step-by-step solution responses
- React frontend with FastAPI backend

## Tech Stack

- React + Vite
- Python + FastAPI
- Gemini multimodal AI
- HTML5 Canvas

## Project Structure

```text
sketchSolve/
├── sketchSolveAi/     # React/Vite frontend
├── solveAiPy/         # FastAPI backend
├── .gitignore
└── README.md
```

## Getting Started

### Backend

```bash
cd solveAiPy
python -m venv venv
```

Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies and start the API:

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

Configure the Gemini/API credentials required by the backend using environment variables. Do not commit secrets.

## Author

**Karthik Raj M R** — [@Karthik751-MR](https://github.com/Karthik751-MR)