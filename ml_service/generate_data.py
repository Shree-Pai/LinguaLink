"""
Generate synthetic training data for pronunciation assessment
This creates audio features and labels for training the ML model
"""
import numpy as np
import pickle
import os

def generate_synthetic_data(num_samples=1000):
    """
    Generate synthetic MFCC-like features for pronunciation training
    
    Simulates:
    - Correct pronunciations (label=1): Clear, consistent features
    - Incorrect pronunciations (label=0): Noisy, inconsistent features
    """
    print(f"Generating {num_samples} synthetic training samples...")
    
    X_data = []
    y_labels = []
    
    for i in range(num_samples):
        # Randomly decide if this is correct (1) or incorrect (0) pronunciation
        is_correct = np.random.choice([0, 1], p=[0.4, 0.6])
        
        # Generate features (simulating MFCC features)
        # Shape: (time_steps, n_mfcc) = (50, 13)
        time_steps = 50
        n_mfcc = 13
        
        if is_correct:
            # Correct pronunciation: more consistent, lower variance
            base_pattern = np.random.randn(n_mfcc) * 2
            features = np.array([base_pattern + np.random.randn(n_mfcc) * 0.5 
                                for _ in range(time_steps)])
        else:
            # Incorrect pronunciation: more random, higher variance
            features = np.random.randn(time_steps, n_mfcc) * 3
        
        X_data.append(features)
        y_labels.append(is_correct)
    
    X_data = np.array(X_data)
    y_labels = np.array(y_labels)
    
    print(f"Generated data shape: {X_data.shape}")
    print(f"Labels shape: {y_labels.shape}")
    print(f"Correct samples: {np.sum(y_labels)}, Incorrect samples: {len(y_labels) - np.sum(y_labels)}")
    
    return X_data, y_labels

def save_data(X, y, filepath='data/training_data.pkl'):
    """Save generated data to file"""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'wb') as f:
        pickle.dump({'X': X, 'y': y}, f)
    print(f"Data saved to {filepath}")

if __name__ == "__main__":
    # Generate training data
    X_train, y_train = generate_synthetic_data(num_samples=800)
    save_data(X_train, y_train, 'data/training_data.pkl')
    
    # Generate test data
    X_test, y_test = generate_synthetic_data(num_samples=200)
    save_data(X_test, y_test, 'data/test_data.pkl')
    
    print("\nSynthetic data generation complete!")
    print("Files created:")
    print("  - data/training_data.pkl (800 samples)")
    print("  - data/test_data.pkl (200 samples)")
