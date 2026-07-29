import os
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Interview Integrity Assessment Service")

# Load model once at startup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "cheating_model.pkl")

try:
    model = joblib.load(MODEL_PATH)
    print(f"Successfully loaded cheating model from {MODEL_PATH}")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

class PredictInput(BaseModel):
    eyeContact: float
    lookingAway: float
    blinkRate: float
    faceMissing: float
    tabSwitches: float

@app.post("/predict")
def predict_integrity(data: PredictInput):
    if model is None:
        raise HTTPException(status_code=500, detail="Cheating model is not loaded on server.")
    
    try:
        # Features mapping to trained columns in exact order
        # Column names in trained model: ['Eye Contact', 'Looking Away', 'Blink Rate', 'Face Missing', 'Tab Switches']
        features = pd.DataFrame(
            [[data.eyeContact, data.lookingAway, data.blinkRate, data.faceMissing, data.tabSwitches]],
            columns=['Eye Contact', 'Looking Away', 'Blink Rate', 'Face Missing', 'Tab Switches']
        )
        
        # Predict class (0 or 1)
        pred = int(model.predict(features)[0])
        
        # Predict class probabilities
        probs = model.predict_proba(features)[0]
        
        # Probability is the probability of the predicted class
        # (probability of 0 if pred is 0, or probability of 1 if pred is 1)
        prob = float(probs[pred])
        confidence = int(round(prob * 100))
        
        # Determine risk level based on cheating probability (class 1)
        cheating_prob = float(probs[1])
        if cheating_prob >= 0.7:
            risk_level = "High"
        elif cheating_prob >= 0.35:
            risk_level = "Medium"
        else:
            risk_level = "Low"
            
        return {
            "riskLevel": risk_level,
            "probability": round(prob, 4),
            "confidence": confidence,
            "prediction": pred
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=5000, reload=True)
