"""
Train pronunciation assessment model using synthetic data
"""
import numpy as np
import pickle
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Suppress TensorFlow warnings

import tensorflow as tf
from tensorflow import keras
from sklearn.model_selection import train_test_split

def load_data(filepath):
    """Load training data from pickle file"""
    with open(filepath, 'rb') as f:
        data = pickle.load(f)
    return data['X'], data['y']

def build_pronunciation_model(input_shape):
    """
    Build LSTM-based pronunciation assessment model
    
    Input: Audio features (time_steps, n_mfcc)
    Output: Probability of correct pronunciation (0-1)
    """
    model = keras.Sequential([
        keras.layers.Input(shape=input_shape),
        keras.layers.LSTM(64, return_sequences=True),
        keras.layers.Dropout(0.3),
        keras.layers.LSTM(32),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(16, activation='relu'),
        keras.layers.Dense(1, activation='sigmoid')
    ])
    
    model.compile(
        optimizer='adam',
        loss='binary_crossentropy',
        metrics=['accuracy']
    )
    
    return model

def train_model():
    """Train the pronunciation model"""
    print("Loading training data...")
    X_train, y_train = load_data('data/training_data.pkl')
    X_test, y_test = load_data('data/test_data.pkl')
    
    print(f"Training data shape: {X_train.shape}")
    print(f"Test data shape: {X_test.shape}")
    
    # Split training data for validation
    X_train, X_val, y_train, y_val = train_test_split(
        X_train, y_train, test_size=0.2, random_state=42
    )
    
    print("\nBuilding model...")
    input_shape = (X_train.shape[1], X_train.shape[2])  # (time_steps, n_mfcc)
    model = build_pronunciation_model(input_shape)
    
    print(model.summary())
    
    print("\nTraining model...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=20,
        batch_size=32,
        verbose=1
    )
    
    print("\nEvaluating on test set...")
    test_loss, test_accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"Test Accuracy: {test_accuracy*100:.2f}%")
    print(f"Test Loss: {test_loss:.4f}")
    
    # Save model
    os.makedirs('trained_models', exist_ok=True)
    model.save('trained_models/pronunciation_model.h5')
    print("\nModel saved to: trained_models/pronunciation_model.h5")
    
    return model, history

if __name__ == "__main__":
    print("=" * 60)
    print("PRONUNCIATION ASSESSMENT MODEL TRAINING")
    print("=" * 60)
    
    model, history = train_model()
    
    print("\n" + "=" * 60)
    print("TRAINING COMPLETE!")
    print("=" * 60)
    print("\nModel is ready for inference.")
    print("You can now run: python ml_api.py")
