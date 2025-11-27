const mongoose = require('mongoose');

const ProfileQuestionAnswer = new mongoose.Schema({
  questionKey: String,
  answer: String
}, { _id: false });

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'therapist'], required: true },
  name: { type: String, default: '' },
  profileAnswers: { type: [ProfileQuestionAnswer], default: [] },
  stars: { type: Number, default: 0 },
  progress: { type: Map, of: Object, default: {} }, // { "speech": { attempts, best } }
  assignedGames: {
    type: [{
      gameId: Number,
      diseaseId: String,
      assignedBy: String,
      assignedAt: { type: Date, default: Date.now }
    }],
    default: []
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
