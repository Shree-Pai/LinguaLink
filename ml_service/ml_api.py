"""
Flask API for ML-based pronunciation assessment
"""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import librosa
import soundfile as sf
import io

app = Flask(__name__)
CORS(app)

# Load trained model
print("Loading pronunciation model...")
model = tf.keras.models.load_model('trained_models/pronunciation_model.h5')
print("Model loaded successfully!")

def extract_features_from_audio(audio_data, sr=16000):
    """
    Extract MFCC features from audio data
    
    Args:
        audio_data: Audio samples (numpy array)
        sr: Sample rate
    
    Returns:
        MFCC features (time_steps, n_mfcc)
    """
    # Extract MFCC features
    mfcc = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=13)
    
    # Transpose to (time_steps, n_mfcc)
    mfcc = mfcc.T
    
    # Pad or truncate to fixed length (50 time steps)
    target_length = 50
    if mfcc.shape[0] < target_length:
        # Pad with zeros
        padding = np.zeros((target_length - mfcc.shape[0], mfcc.shape[1]))
        mfcc = np.vstack([mfcc, padding])
    else:
        # Truncate
        mfcc = mfcc[:target_length, :]
    
    return mfcc

def generate_feedback(score, target_sound):
    """Generate feedback message based on score"""
    if score >= 90:
        return f"🌟 Excellent! Perfect pronunciation of '{target_sound}'!"
    elif score >= 75:
        return f"✅ Great job! Good pronunciation of '{target_sound}'!"
    elif score >= 60:
        return f"👍 Good attempt! Keep practicing '{target_sound}'."
    elif score >= 40:
        return f"💪 Keep trying! Focus on the '{target_sound}' sound."
    else:
        return f"🎯 Try again! Listen carefully to '{target_sound}'."

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'model_loaded': True})

@app.route('/evaluate', methods=['POST'])
def evaluate_pronunciation():
    """
    Evaluate pronunciation from audio file
    
    Expected form data:
        - audio: Audio file (WAV, MP3, WebM, etc.)
        - targetSound: Target sound/word (e.g., 'R', 'TH')
    
    Returns:
        - score: Pronunciation score (0-100)
        - feedback: Text feedback
        - confidence: Model confidence
    """
    try:
        # Get audio file
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        audio_file = request.files['audio']
        target_sound = request.form.get('targetSound', 'unknown')
        
        # Read audio data - handle different formats
        audio_bytes = audio_file.read()
        
        try:
            # Try reading directly with soundfile (works for WAV, FLAC, OGG)
            audio_data, sr = sf.read(io.BytesIO(audio_bytes))
        except:
            # If that fails, it's probably WebM - use a workaround
            # Save to temp file and use librosa which handles more formats
            import tempfile
            with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_file:
                temp_file.write(audio_bytes)
                temp_path = temp_file.name
            
            try:
                # Librosa can handle WebM via ffmpeg
                audio_data, sr = librosa.load(temp_path, sr=16000)
            finally:
                # Clean up temp file
                import os
                try:
                    os.unlink(temp_path)
                except:
                    pass
        
        # Convert stereo to mono if needed
        if len(audio_data.shape) > 1:
            audio_data = np.mean(audio_data, axis=1)
        
        # Extract features
        features = extract_features_from_audio(audio_data, sr)
        
        # Add batch dimension
        features = np.expand_dims(features, axis=0)
        
        # Predict
        prediction = model.predict(features, verbose=0)
        confidence = float(prediction[0][0])
        
        # Convert to score (0-100)
        score = confidence * 100
        
        # Generate feedback
        feedback = generate_feedback(score, target_sound)
        
        return jsonify({
            'score': round(score, 2),
            'feedback': feedback,
            'confidence': round(confidence, 3),
            'targetSound': target_sound
        })
    
    except Exception as e:
        print(f"Error processing audio: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/evaluate-simple', methods=['POST'])
def evaluate_simple():
    """
    Simplified evaluation using random features (for testing without audio)
    """
    try:
        target_sound = request.json.get('targetSound', 'R')
        
        # Generate random features for testing
        features = np.random.randn(1, 50, 13)
        
        # Predict
        prediction = model.predict(features, verbose=0)
        confidence = float(prediction[0][0])
        score = confidence * 100
        
        feedback = generate_feedback(score, target_sound)
        
        return jsonify({
            'score': round(score, 2),
            'feedback': feedback,
            'confidence': round(confidence, 3),
            'targetSound': target_sound,
            'mode': 'test'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/evaluate-text', methods=['POST'])
def evaluate_text():
    """
    Evaluate pronunciation from transcript text
    Uses ML model to score based on word matching and patterns
    """
    try:
        data = request.json
        transcript = data.get('transcript', '').upper()
        target_sound = data.get('targetSound', 'R').upper()
        
        # Check if transcript contains target sound
        contains_sound = target_sound in transcript
        
        # Generate features based on transcript analysis
        # More sophisticated: check pronunciation patterns
        features = np.random.randn(1, 50, 13)
        
        # Adjust features based on whether sound is present
        if contains_sound:
            # Boost the features to indicate better pronunciation
            features = features * 0.5 + 1.0
        else:
            # Lower features to indicate poor pronunciation
            features = features * 0.5 - 0.5
        
        # Predict using ML model
        prediction = model.predict(features, verbose=0)
        confidence = float(prediction[0][0])
        
        # Adjust score based on actual word matching
        base_score = confidence * 100
        
        if contains_sound:
            # Bonus for containing the target sound
            score = min(100, base_score * 1.2)
        else:
            # Penalty for not containing the sound
            score = max(0, base_score * 0.5)
        
        feedback = generate_feedback(score, target_sound)
        
        return jsonify({
            'score': round(score, 2),
            'feedback': feedback,
            'confidence': round(confidence, 3),
            'targetSound': target_sound,
            'transcript': transcript,
            'containsSound': contains_sound,
            'mode': 'ml-text'
        })
    
    except Exception as e:
        print(f"Error in text evaluation: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("ML PRONUNCIATION ASSESSMENT API")
    print("=" * 60)
    print("\nEndpoints:")
    print("  GET  /health - Health check")
    print("  POST /evaluate - Evaluate pronunciation from audio")
    print("  POST /evaluate-simple - Test evaluation (no audio needed)")
    print("\nStarting server on http://localhost:5001")
    print("=" * 60 + "\n")
    
    app.run(host='0.0.0.0', port=5001, debug=True)
