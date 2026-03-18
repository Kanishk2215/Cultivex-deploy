import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle
import os

# Note: Ensure 'Crop_recommendation.csv' is in the same directory
CSV_FILE = 'Crop_recommendation.csv'

def train_model():
    if not os.path.exists(CSV_FILE):
        # Check parent directory if not found (sometimes data is one level up)
        parent_csv = os.path.join('..', CSV_FILE)
        if os.path.exists(parent_csv):
            dataset_path = parent_csv
        else:
            print(f"Error: {CSV_FILE} not found. Please ensure the dataset is in the backend folder.")
            return
    else:
        dataset_path = CSV_FILE

    print(f"Loading data from {dataset_path}...")
    df = pd.read_csv(dataset_path)
    
    # Features: N, P, K, temperature, humidity, ph, rainfall
    X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
    y = df['label']

    print("Training Balanced Random Forest Model (Fixing Maize Bias)...")
    model = RandomForestClassifier(
        n_estimators=100, 
        class_weight='balanced', 
        random_state=42
    )
    model.fit(X, y)

    # Save the model
    model_name = 'crop_model.pkl'
    with open(model_name, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"Model saved successfully as {model_name}")

if __name__ == "__main__":
    train_model()
