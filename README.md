# 🗣️ LinguaLink

LinguaLink is a comprehensive speech therapy platform designed to bridge the gap between patients and therapists. It provides an interactive environment where patients can practice speech exercises through gamified activities, while therapists can monitor progress, assign specific tasks, and communicate in real-time.

## 🌟 Features

### For Patients 👤
*   **Interactive Dashboard:** View your progress, assigned games, and upcoming sessions.
*   **Gamified Therapy:** Play engaging games tailored for different speech conditions:
    *   **Apraxia Games:** Exercises for motor planning and coordination.
    *   **Articulation Games:** Practice specific sounds and pronunciation.
    *   **Phonological Games:** Focus on sound patterns and structures.
    *   **Stuttering Games:** Techniques for fluency and pacing.
*   **Progress Tracking:** Earn stars and track your improvement over time.
*   **Therapist Connection:** Browse available therapists and send connection requests.
*   **Real-time Chat:** Secure messaging with your assigned therapist.

### For Therapists 👨‍⚕️
*   **Patient Management:** View and manage patient requests and active connections.
*   **Game Assignment:** Assign specific games to patients based on their needs.
*   **Progress Monitoring:** View detailed analytics of patient performance and game attempts.
*   **Session Management:** Accept or reject patient requests.
*   **Real-time Chat:** Communicate directly with patients to provide feedback and support.

## 🛠️ Technology Stack

*   **Frontend:** React (Vite), React Router, Recharts (for analytics), Socket.io Client.
*   **Backend:** Node.js, Express.js.
*   **Database:** MongoDB (Mongoose ODM).
*   **Authentication:** JWT (JSON Web Tokens).
*   **Real-time Communication:** Socket.io.
*   **Email Services:** Nodemailer.
*   **Styling:** CSS Modules / Vanilla CSS with modern glassmorphism design.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (v14 or higher)
*   [MongoDB](https://www.mongodb.com/try/download/community) (Local or Atlas)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd lingualink
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory with the following variables:
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/lingualink
JWT_SECRET=your_jwt_secret_key_here
FRONTEND_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_app_password
```
*Note: For email functionality to work, you need to provide valid SMTP credentials.*

Start the backend server:
```bash
npm start
```
The server will run on `http://localhost:4000`.

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 📂 Project Structure

```
lingualink/
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # React Components (Auth, Dashboard, Games, etc.)
│   │   ├── App.jsx          # Main Application Component
│   │   ├── App.css          # Global Styles
│   │   └── api.js           # API Utility functions
│   └── package.json
│
├── server/                  # Node.js Backend
│   ├── models/              # Mongoose Models (User, ChatMessage, etc.)
│   ├── server.js            # Main Server File (API Routes, Socket.io)
│   └── package.json
│
└── README.md                # Project Documentation
```

## 📚 Documentation
Detailed documentation is available in the `docs/` directory:
- [Project Overview](docs/PROJECT_OVERVIEW.md) – Architecture, tech stack, and data flow.
- [Backend API](docs/BACKEND_API.md) – API endpoints, authentication, and models.
- [ML Games Overview](docs/ML_GAMES_OVERVIEW.md) – Detailed guide to the 8 speech therapy games and their architecture.


## 🎮 Games Overview

The platform includes 8 specialized games:
1.  **Apraxia:** Sequence matching and rhythm exercises.
2.  **Articulation:** Sound repetition and clarity challenges.
3.  **Phonological:** Rhyme matching and sound discrimination.
4.  **Stuttering:** Breathing pacing and smooth speech drills.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## 📄 License

This project is licensed under the MIT License.
