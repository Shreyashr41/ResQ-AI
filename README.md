# ResQ-AI - AI-Powered Disaster Response System

A full-stack real-time disaster intelligence dashboard built with MERN stack and Python AI microservice.

## Architecture

```
ResQ-AI/
├── frontend/          # React + Tailwind Dashboard
├── backend/           # Node.js + Express REST API
└── ai-service/        # Python + FastAPI AI Microservice
```

## Features

- 🗺️ Interactive map with real-time incident markers
- 🔴 Color-coded severity indicators (Critical/High/Medium/Low)
- 🤖 AI-powered severity scoring and NLP processing
- 📊 Incident clustering and hotspot detection
- 🚑 Resource recommendation system
- 🌓 Dark/Light mode toggle
- ⚡ Real-time updates via Socket.io

## Quick Start

### 1. Start AI Microservice (Python)
```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Start Backend (Node.js)
```bash
cd backend
npm install
npm run dev
```

### 3. Start Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Backend (Port 5000)
- `GET /api/incidents` - Get all incidents
- `POST /api/incidents` - Create incident
- `GET /api/incidents/:id` - Get incident by ID
- `PUT /api/incidents/:id/status` - Update status
- `POST /api/resources/assign` - Assign resource

### AI Service (Port 8000)
- `POST /api/ai/severity` - Calculate severity score
- `POST /api/ai/nlp` - Extract keywords
- `POST /api/ai/cluster` - Cluster incidents
- `POST /api/ai/recommend` - Recommend resources

## Tech Stack

- **Frontend**: React, Tailwind CSS, Leaflet, Socket.io-client
- **Backend**: Node.js, Express, MongoDB, Socket.io
- **AI Service**: Python, FastAPI, scikit-learn, spaCy
