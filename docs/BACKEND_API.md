# Backend API Documentation

## Overview
The backend is a Node.js/Express server that provides RESTful endpoints for authentication, therapist‑patient interactions, game assignment, progress tracking, and ML service integration. All routes are prefixed with `/api` and protected by JWT authentication where required.

## Authentication
- **POST `/api/register`** – Register a new user (patient or therapist). Returns JWT token.
- **POST `/api/login`** – Login and receive JWT token.
- **GET `/api/me`** – Retrieve current user profile (requires auth).

## Profile
- **GET `/api/profile-questions`** – Returns list of predefined profile questions.
- **POST `/api/profile`** – Save patient profile answers (auth required).

## Therapist‑Patient Workflow
- **GET `/api/therapists`** – List available therapists (patient auth).
- **POST `/api/request-therapist`** – Patient requests a therapist, creates a session with a unique room ID.
- **GET `/api/requests`** – Therapist fetches pending requests.
- **POST `/api/requests/:id/respond`** – Therapist accepts/rejects a request.
- **DELETE `/api/sessions/:id`** – Delete a therapy session (patient or therapist).

## Game Management
- **POST `/api/assign-game`** – Therapist assigns a game to a patient.
- **POST `/api/unassign-game`** – Therapist removes an assigned game.
- **GET `/api/patient-progress/:patientId`** – Therapist retrieves a patient’s progress and assigned games.
- **POST `/api/award`** – Award stars/points to a patient after a game.

## Chat (Socket.io)
- **GET `/api/chats/:roomId`** – Load chat history for a session.
- **Socket.io events**:
  - `join` – Join a room.
  - `message` – Send a chat message.
  - `user-joined` – Notify others when a user joins.

## ML Service Integration
- **POST `/api/ml/evaluate`** – Upload audio for pronunciation evaluation.
- **POST `/api/ml/evaluate-simple`** – Simple evaluation without audio.
- **POST `/api/ml/evaluate-text`** – Evaluate based on transcript.
- **GET `/api/ml/health`** – Health check for the ML service.

## Error Handling
All endpoints return JSON with either the requested data or an `{ error: "..." }` object and appropriate HTTP status codes (400, 401, 403, 404, 500).

## Data Models (Mongoose)
- **User** – Stores email, password hash, role, profile answers, assigned games, progress map, stars.
- **TherapistRequest** – Stores patient/therapist IDs, status, room ID.
- **ChatMessage** – Stores room ID, sender ID, sender name, text, timestamps.

---
> **Note**: The frontend interacts with these endpoints via the `apiGet`, `apiPost`, and `apiDelete` helper functions.
