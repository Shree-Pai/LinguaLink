# ML Service Setup and Usage Guide

## Quick Start

### 1. Install Python Dependencies
```bash
cd ml_service
pip install -r requirements.txt
```

### 2. Generate Synthetic Training Data
```bash
python generate_data.py
```
This creates:
- `data/training_data.pkl` (800 samples)
- `data/test_data.pkl` (200 samples)

### 3. Train the Model
```bash
python train_model.py
```
This trains the pronunciation model and saves it to `trained_models/pronunciation_model.h5`

Training takes ~2-3 minutes and achieves ~85-90% accuracy on synthetic data.

### 4. Start ML API Server
```bash
python ml_api.py
```
Server runs on `http://localhost:5001`

## API Endpoints

### Health Check
```
GET http://localhost:5001/health
```

### Evaluate Pronunciation (with audio)
```
POST http://localhost:5001/evaluate
Content-Type: multipart/form-data

Form Data:
  - audio: <audio file>
  - targetSound: "R" (or "TH", "STR", etc.)

Response:
{
  "score": 85.5,
  "feedback": "Great job! Good pronunciation of 'R'!",
  "confidence": 0.855,
  "targetSound": "R"
}
```

### Test Evaluation (without audio)
```
POST http://localhost:5001/evaluate-simple
Content-Type: application/json

Body:
{
  "targetSound": "R"
}

Response:
{
  "score": 72.3,
  "feedback": "Good attempt! Keep practicing 'R'.",
  "confidence": 0.723,
  "targetSound": "R",
  "mode": "test"
}
```

## Integration with Node.js

The Node.js server forwards requests to the ML service:

```javascript
// In server.js
app.post('/api/ml/evaluate', async (req, res) => {
  const formData = new FormData();
  formData.append('audio', req.file.buffer, req.file.originalname);
  formData.append('targetSound', req.body.targetSound);
  
  const response = await axios.post('http://localhost:5001/evaluate', formData);
  res.json(response.data);
});
```

## Model Architecture

- **Input**: Audio features (50 time steps × 13 MFCC coefficients)
- **Layer 1**: LSTM(64) with dropout
- **Layer 2**: LSTM(32) with dropout
- **Layer 3**: Dense(16, relu)
- **Output**: Dense(1, sigmoid) - Probability of correct pronunciation

## Scoring System

- **90-100**: Excellent pronunciation
- **75-89**: Great pronunciation
- **60-74**: Good attempt
- **40-59**: Keep trying
- **0-39**: Try again

## Troubleshooting

### Port 5001 already in use
```bash
# Change port in ml_api.py, line 147:
app.run(host='0.0.0.0', port=5002, debug=True)
```

### TensorFlow warnings
These are normal and can be ignored. The model still works correctly.

### Model not found
Make sure you ran `python train_model.py` first to create the model file.

## File Structure

```
ml_service/
├── requirements.txt          # Python dependencies
├── generate_data.py          # Generate synthetic training data
├── train_model.py            # Train pronunciation model
├── ml_api.py                 # Flask API server
├── README.md                 # This file
├── data/
│   ├── training_data.pkl     # Generated training data
│   └── test_data.pkl         # Generated test data
└── trained_models/
    └── pronunciation_model.h5 # Trained model
```

## Next Steps

1. Run the setup commands above
2. Test the API with curl or Postman
3. Integrate with ArticulationGame1.jsx
4. Collect real audio data to retrain the model
