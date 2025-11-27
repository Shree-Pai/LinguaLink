# ML Games Overview

## Introduction
The Lingualink platform includes eight speech‑therapy games, each targeting a specific speech disorder. The games are implemented as React components and rely on the backend API and the Python ML service for evaluation and scoring.

## Game List
| ID | Game Component | Disease Category | Emoji | Description |
|----|----------------|------------------|-------|-------------|
| 1 | `ArticulationGame1` | Articulation | 🦁 | Practice phoneme articulation with visual feedback. |
| 2 | `ArticulationGame2` | Articulation | 👂 | Listening‑based articulation challenges. |
| 3 | `StutteringGame1` | Stuttering | 🌊 | Rhythm‑based breathing exercises. |
| 4 | `StutteringGame2` | Stuttering | 🧘 | Breath‑pacer game to improve fluency. |
| 5 | `PhonoGame1` | Phonological | 🕵️‍♀️ | Minimal pairs discrimination. |
| 6 | `PhonoGame2` | Phonological | 🃏 | Word‑level phonological puzzles. |
| 7 | `ApraxiaGame1` | Apraxia | 🏄‍♂️ | Syllable sequencing tasks. |
| 8 | `ApraxiaGame2` | Apraxia | 🏗️ | Build‑a‑sentence construction game. |

## Architecture Overview (Mermaid)
```mermaid
flowchart LR
    subgraph Frontend[React Frontend]
        UI[Game UI Components]
    end
    subgraph Backend[Node.js API]
        API[REST Endpoints]
        DB[(MongoDB)]
    end
    subgraph ML[Python ML Service]
        Model[Trained Speech Model]
        Infer[Inference Endpoint]
    end
    UI -->|apiPost('/assign-game')| API
    UI -->|apiPost('/api/ml/evaluate')| API
    API --> DB
    API -->|HTTP| Infer
    Infer --> Model
    Model --> Infer
    Infer -->|JSON result| API
    API -->|JSON result| UI
```

## Per‑Game Data Flow
Each game follows the same high‑level flow:
1. **User Interaction** – The therapist or patient interacts with the game UI.
2. **API Call** – The game component calls `/api/ml/evaluate` (or `/api/ml/evaluate-simple` / `/api/ml/evaluate-text`) to send audio or transcript data.
3. **ML Service** – The ML service receives the request, runs the appropriate model inference, and returns a score and feedback.
4. **Result Handling** – The game component receives the response, updates the UI, and optionally awards stars via `/api/award`.

### Example Flow for `ArticulationGame1`
```mermaid
sequenceDiagram
    participant G as ArticulationGame1 (React)
    participant A as Backend API
    participant M as ML Service
    G->>A: POST /api/ml/evaluate (audio, targetSound)
    A->>M: Forward request to /evaluate
    M->>A: JSON { score, feedback }
    A->>G: JSON response
    G->>A: POST /api/award (stars, game='articulation')
    A->>G: Confirmation
```

## Integration Points
- **Frontend** – Game components are imported in `TherapistDashboard.jsx` and rendered in the "Games" tab.
- **Backend** – `/api/assign-game` stores the assignment in the patient document. `/api/award` updates the patient’s star count and progress map.
- **ML Service** – Exposes `/evaluate`, `/evaluate-simple`, and `/evaluate-text`. The service is containerised and runs on port `5001` (configurable via `ML_SERVICE_URL`).

## Extending the Games
To add a new game:
1. Create a new React component under `frontend/src/components/`.
2. Add the component to `GAME_COMPONENTS` in `TherapistDashboard.jsx`.
3. Define a new entry in `ALL_GAMES` with a unique `id`, `name`, `disease`, and `emoji`.
4. Ensure the backend `/api/assign-game` can accept the new `diseaseId`.
5. Implement any required ML inference endpoints in the Python service.

---
> **Note**: The diagrams above use Mermaid syntax which is rendered in GitHub‑flavoured markdown. They illustrate the high‑level interactions without exposing internal implementation details.
