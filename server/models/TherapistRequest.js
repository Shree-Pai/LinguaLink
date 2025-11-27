const mongoose = require('mongoose');

const TRSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  patientName: { type: String },
  therapistId: { type: String, required: true },
  therapistName: { type: String },
  roomId: { type: String, required: true }, // used for chat / session
  status: { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TherapistRequest', TRSchema);
