# Project Overview

## Repository Structure
```
lingualink/
├─ frontend/            # React frontend application
│   └─ src/            # Source code for UI components
│       └─ components/ # React components (TherapistDashboard, games, etc.)
├─ server/              # Node.js/Express backend API
│   ├─ server.js        # Main entry point for the API server
│   └─ models/          # Mongoose models for MongoDB (User, Session, etc.)
├─ ml_service/          # Python ML service for game inference
│   ├─ generate_data.py # Script to generate synthetic speech data
│   ├─ train_model.py   # Training script for speech‑therapy models
│   └─ README.md        # Documentation for the ML service
├─ README.md            # Top‑level project README
└─ UserManual.md        # End‑user guide
```

## Tech Stack
- **Frontend:** React (JavaScript), Recharts for charts, custom CSS with glass‑morphism styling.
- **Backend:** Node.js, Express, MongoDB (via Mongoose), JWT authentication.
- **ML Service:** Python, scikit‑learn / PyTorch (depending on model), FastAPI (or Flask) exposing a `/predict` endpoint.
- **Communication:** Frontend ↔ Backend via REST API (`/api/...`). Backend ↔ ML Service via HTTP calls to the ML inference endpoint.

## Data Flow
1. **Therapist UI** (React) makes API calls to the backend for patient data, requests, and game assignments.
2. **Backend** validates the request, stores/retrieves data from MongoDB, and forwards any inference requests to the ML service.
3. **ML Service** receives input (e.g., audio features), runs the trained model, and returns predictions or scores.
4. **Backend** returns the result to the frontend, which updates the UI (charts, progress bars, etc.).

## High‑Level Architecture Diagram
```mermaid
flowchart LR
    subgraph Frontend[React Frontend]
        UI[UI Components]
    end
    subgraph Backend[Node.js API]
        API[Express Routes]
        DB[MongoDB]
    end
    subgraph ML[Python ML Service]
        Model[Trained Model]
        Infer[Inference Endpoint]
    end
    UI -->|REST| API
    API -->|CRUD| DB
    API -->|HTTP| Infer
    Infer --> Model
    Model --> Infer
    Infer -->|JSON Response| API
    API -->|JSON Response| UI
```
