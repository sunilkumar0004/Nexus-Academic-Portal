import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
import joblib
import os

MODEL_PATH = 'data/mlp_model.pkl'
SCALER_PATH = 'data/scaler.pkl'

def train_model():
    print("Loading data...")
    if not os.path.exists('data/academic_data.csv'):
        print("Data not found. Run generate_data.py first.")
        return

    df = pd.read_csv('data/academic_data.csv')
    
    # Features and Target
    X = df[['CGPA', 'Attendance', 'Internships', 'Extracurriculars', 'TechnicalSkills']]
    y = df['EmploymentPotential']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Initialize and parameter-tune MLP Model
    print("Training Multilayer Perceptron (MLP) model...")
    mlp = MLPRegressor(
        hidden_layer_sizes=(64, 32), # Two hidden layers
        activation='relu',           # Rectified Linear Unit
        solver='adam',               # Adam optimizer
        max_iter=1000,
        random_state=42
    )
    
    mlp.fit(X_train_scaled, y_train)
    
    score = mlp.score(X_test_scaled, y_test)
    print(f"Model trained successfully! R^2 Score on test set: {score:.4f}")
    
    # Save model and scaler
    joblib.dump(mlp, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    print("Model and scaler saved.")

def predict_potential(data_dict):
    """
    data_dict should contain: CGPA, Attendance, Internships, Extracurriculars, TechnicalSkills
    """
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        raise FileNotFoundError("Model files not found. Train the model first.")
        
    mlp = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    
    # Format input
    input_df = pd.DataFrame([data_dict])
    
    # Scale input
    input_scaled = scaler.transform(input_df)
    
    # Predict
    prediction = mlp.predict(input_scaled)
    
    # Clip between 0 and 100
    result = np.clip(prediction[0], 0, 100)
    return float(result)

if __name__ == "__main__":
    train_model()
