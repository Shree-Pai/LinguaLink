require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const nodemailer = require('nodemailer');
const shortid = require('shortid');
const path = require('path');

const User = require('./models/User');
const ChatMessage = require('./models/ChatMessage');
const TherapistRequest = require('./models/TherapistRequest');

const app = express();
const server = http.createServer(app);
const io = new socketIo.Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lingualink';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors());
app.use(express.json());

/* ---------- Mailer ---------- */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

/* ---------- Mongo ---------- */
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error', err);
    process.exit(1);
  });

/* ---------- Middleware ---------- */
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing auth header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Malformed auth header' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { uid, email, role }
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/* ---------- Predefined profile questions ---------- */
const PROFILE_QUESTIONS = [
  { key: 'age', q: 'Age' },
  { key: 'primary_language', q: 'Primary language' },
  { key: 'main_concern', q: 'Main speech/language concern' },
  { key: 'onset', q: 'When did the issue start?' }
];

/* ---------- AUTH ---------- */
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, role, name } = req.body;
    if (!email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
    if (!['patient', 'therapist'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'User exists' });
    const hash = await bcrypt.hash(password, 8);
    const user = await User.create({ email, password: hash, role, name: name || '' });
    const token = jwt.sign({ uid: user._id.toString(), email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ uid: user._id.toString(), email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Profile questions endpoints ---------- */

// Get questions (frontend uses this to render the set)
app.get('/api/profile-questions', (req, res) => {
  res.json(PROFILE_QUESTIONS);
});

// Save profile answers (protected)
app.post('/api/profile', authMiddleware, async (req, res) => {
  try {
    const answers = req.body.answers || []; // array [{questionKey, answer}]
    const user = await User.findById(req.user.uid);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.profileAnswers = answers;
    await user.save();
    res.json({ ok: true, profileAnswers: user.profileAnswers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Therapist listing (patient) ---------- */
app.get('/api/therapists', authMiddleware, async (req, res) => {
  try {
    // only allow patient to call
    if (req.user.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
    // return only therapist users with minimal info
    const therapists = await User.find({ role: 'therapist' }).select('name email').lean();
    res.json(therapists);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Request therapist (patient selects therapist) ---------- */
app.post('/api/request-therapist', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
    const { therapistId } = req.body;
    const patient = await User.findById(req.user.uid);
    const therapist = await User.findById(therapistId);
    if (!therapist) return res.status(404).json({ error: 'Therapist not found' });

    // create a room id
    const roomId = shortid.generate();

    const tr = await TherapistRequest.create({
      patientId: patient._id.toString(),
      patientName: patient.name || patient.email,
      therapistId: therapist._id.toString(),
      therapistName: therapist.name || therapist.email,
      roomId
    });

    // send email to therapist (async)
    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to: therapist.email,
      subject: `New therapy request from ${patient.name || patient.email}`,
      text: `You have a new therapy request.\n\nPatient: ${patient.name || patient.email}\nRoom ID: ${roomId}\n\nOpen dashboard: ${FRONTEND_URL}\n\n(Please login to accept)`
    };
    transporter.sendMail(mailOptions).catch(err => console.error('Mail send error', err));

    res.json({ ok: true, tr });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Therapist: list requests ---------- */
app.get('/api/requests', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'therapist') return res.status(403).json({ error: 'Forbidden' });
    const reqs = await TherapistRequest.find({ therapistId: req.user.uid }).sort({ createdAt: -1 }).lean();
    res.json(reqs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Patient: list accepted requests ---------- */
app.get('/api/my-sessions', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
    const sessions = await TherapistRequest.find({ patientId: req.user.uid, status: 'accepted' }).sort({ createdAt: -1 }).lean();
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Accept/reject request ---------- */
app.post('/api/requests/:id/respond', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'therapist') return res.status(403).json({ error: 'Forbidden' });
    const id = req.params.id;
    const { action } = req.body; // 'accept' or 'reject'
    const tr = await TherapistRequest.findById(id);
    if (!tr) return res.status(404).json({ error: 'Not found' });
    if (tr.therapistId !== req.user.uid) return res.status(403).json({ error: 'Forbidden' });
    tr.status = action === 'accept' ? 'accepted' : 'rejected';
    await tr.save();

    // Send email to patient when accepted
    if (action === 'accept') {
      const patient = await User.findById(tr.patientId);
      if (patient && patient.email) {
        const mailOptions = {
          from: process.env.FROM_EMAIL || process.env.SMTP_USER,
          to: patient.email,
          subject: `Your therapy request has been accepted!`,
          text: `Good news! Therapist ${tr.therapistName} has accepted your therapy request.\n\nYou can now start your session.\n\nRoom ID: ${tr.roomId}\n\nLogin to LinguaLink: ${FRONTEND_URL}\n\nYou'll be able to chat with your therapist and access speech therapy games.`
        };
        transporter.sendMail(mailOptions).catch(err => console.error('Mail send error', err));
      }
    }

    res.json({ ok: true, tr });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Delete Session (Both) ---------- */
app.delete('/api/sessions/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const tr = await TherapistRequest.findById(id);
    if (!tr) return res.status(404).json({ error: 'Not found' });

    // Allow if user is the patient OR the therapist
    if (tr.patientId !== req.user.uid && tr.therapistId !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await TherapistRequest.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Profile / me ---------- */
app.get('/api/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.uid).lean();
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Award/progress endpoints ---------- */
app.post('/api/award', authMiddleware, async (req, res) => {
  try {
    const { stars = 0, game = 'speech', details = {} } = req.body;
    const user = await User.findById(req.user.uid);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.stars = (user.stars || 0) + Number(stars);
    const existing = user.progress.get(game) || { attempts: 0, best: 0 };
    existing.attempts = (existing.attempts || 0) + 1;
    existing.best = Math.max(existing.best || 0, details.score || 0);
    user.progress.set(game, existing);
    await user.save();
    res.json({ stars: user.stars, progress: Object.fromEntries(user.progress) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Game Assignment & Progress ---------- */
app.post('/api/assign-game', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'therapist') return res.status(403).json({ error: 'Forbidden' });
    const { patientId, gameId, diseaseId } = req.body;
    console.log('Assigning game:', { patientId, gameId, diseaseId });

    const patient = await User.findById(patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    // Check if already assigned
    const exists = patient.assignedGames.find(g => g.gameId === gameId && g.diseaseId === diseaseId);
    if (!exists) {
      patient.assignedGames.push({
        gameId,
        diseaseId,
        assignedBy: req.user.uid
      });
      await patient.save();
    }

    res.json({ ok: true, assignedGames: patient.assignedGames });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/unassign-game', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'therapist') return res.status(403).json({ error: 'Forbidden' });
    const { patientId, gameId, diseaseId } = req.body;

    const patient = await User.findById(patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    patient.assignedGames = patient.assignedGames.filter(
      g => !(Number(g.gameId) === Number(gameId) && String(g.diseaseId) === String(diseaseId))
    );

    await patient.save();
    res.json({ ok: true, assignedGames: patient.assignedGames });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/patient-progress/:patientId', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'therapist') return res.status(403).json({ error: 'Forbidden' });
    const patient = await User.findById(req.params.patientId);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    const progressObj = (patient.progress && patient.progress instanceof Map)
      ? Object.fromEntries(patient.progress)
      : (patient.progress || {});

    res.json({
      progress: progressObj,
      assignedGames: patient.assignedGames,
      stars: patient.stars
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Chat endpoints & socket.io ---------- */
app.get('/api/chats/:roomId', authMiddleware, async (req, res) => {
  try {
    const roomId = req.params.roomId;
    const msgs = await ChatMessage.find({ roomId }).sort({ createdAt: 1 }).lean();
    res.json(msgs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

io.use(async (socket, next) => {
  // authenticate via token passed in handshake auth
  const token = socket.handshake.auth?.token;
  if (!token) {
    console.log('No token provided in socket connection');
    return next(new Error('Authentication error'));
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.user = payload;
    // Get user details from database
    const user = await User.findById(payload.uid);
    if (user) {
      socket.user.name = user.name || user.email;
      socket.user.role = user.role;
    }
    console.log('Socket authenticated:', socket.user.email);
    next();
  } catch (e) {
    console.error('Socket auth error:', e.message);
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id, 'user:', socket.user?.email || 'unknown', 'role:', socket.user?.role || 'unknown');

  socket.on('join', ({ roomId }) => {
    console.log(`User ${socket.user?.email} joined room ${roomId}`);
    socket.join(roomId);
    // Notify others in the room
    socket.to(roomId).emit('user-joined', {
      userName: socket.user?.name || socket.user?.email,
      userId: socket.user?.uid
    });
  });

  socket.on('message', async ({ roomId, text }) => {
    try {
      if (!text || !text.trim()) {
        console.log('Empty message, ignoring');
        return;
      }

      const senderId = socket.user?.uid;
      const senderName = socket.user?.name || socket.user?.email || 'User';

      console.log(`Message from ${senderName} in room ${roomId}: ${text}`);

      const msg = new ChatMessage({
        roomId,
        senderId,
        senderName,
        text: text.trim()
      });
      await msg.save();

      // Broadcast to all users in the room (including sender)
      io.to(roomId).emit('message', {
        id: msg._id.toString(),
        _id: msg._id.toString(),
        roomId,
        senderId,
        senderName,
        text: msg.text,
        createdAt: msg.createdAt
      });

      console.log(`Message broadcasted to room ${roomId}`);
    } catch (err) {
      console.error('Error handling message:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('socket disconnected', socket.id, 'user:', socket.user?.email || 'unknown');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

/* ---------- ML Service Integration ---------- */
const axios = require('axios');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// Evaluate pronunciation with ML
app.post('/api/ml/evaluate', authMiddleware, upload.single('audio'), async (req, res) => {
  try {
    const { targetSound } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    // Forward to ML service
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('audio', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });
    formData.append('targetSound', targetSound);

    const response = await axios.post(`${ML_SERVICE_URL}/evaluate`, formData, {
      headers: formData.getHeaders()
    });

    res.json(response.data);
  } catch (err) {
    console.error('ML evaluation error:', err.message);
    res.status(500).json({ error: 'ML service error', details: err.message });
  }
});

// Simple test evaluation (no audio needed)
app.post('/api/ml/evaluate-simple', authMiddleware, async (req, res) => {
  try {
    const { targetSound } = req.body;

    const response = await axios.post(`${ML_SERVICE_URL}/evaluate-simple`, {
      targetSound
    });

    res.json(response.data);
  } catch (err) {
    console.error('ML evaluation error:', err.message);
    res.status(500).json({ error: 'ML service error', details: err.message });
  }
});

// Text-based evaluation (uses transcript from Web Speech API)
app.post('/api/ml/evaluate-text', authMiddleware, async (req, res) => {
  try {
    const { transcript, targetSound } = req.body;

    const response = await axios.post(`${ML_SERVICE_URL}/evaluate-text`, {
      transcript,
      targetSound
    });

    res.json(response.data);
  } catch (err) {
    console.error('ML text evaluation error:', err.message);
    res.status(500).json({ error: 'ML service error', details: err.message });
  }
});

// Health check for ML service
app.get('/api/ml/health', async (req, res) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`);
    res.json({ ...response.data, ml_service_url: ML_SERVICE_URL });
  } catch (err) {
    res.status(503).json({
      status: 'unhealthy',
      error: 'ML service not available',
      ml_service_url: ML_SERVICE_URL
    });
  }
});

/* ---------- Start ---------- */
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
