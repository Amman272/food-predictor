"""
FastAPI backend for Smart Canteen Demand Predictor.
Serves prediction API + chart data endpoints.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import os

app = FastAPI(title="Smart Canteen Demand Predictor")

# ── CORS (allow React dev server) ─────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load model & encoders ─────────────────────────────────────
MODEL_PATH = "model.joblib"
ENCODERS_PATH = "encoders.joblib"
DATA_PATH = "canteen_data.csv"

model = None
encoders = None
df = None

def load_resources():
    global model, encoders, df
    if os.path.exists(MODEL_PATH) and os.path.exists(ENCODERS_PATH):
        model = joblib.load(MODEL_PATH)
        encoders = joblib.load(ENCODERS_PATH)
        print("✅ Model and encoders loaded")
    else:
        print("⚠️  Model files not found. Run model.py first.")
    if os.path.exists(DATA_PATH):
        df = pd.read_csv(DATA_PATH)
        print(f"📊 Dataset loaded: {len(df)} rows")

load_resources()


# ── Request schema ─────────────────────────────────────────────
class PredictionRequest(BaseModel):
    day: str
    meal_time: str
    food_item: str
    weather: str
    temp: float
    event: int


# ── POST /predict ──────────────────────────────────────────────
@app.post("/predict")
def predict(req: PredictionRequest):
    if model is None or encoders is None:
        raise HTTPException(status_code=500, detail="Model not loaded. Run model.py first.")

    try:
        encoded = {
            "day": encoders["day"].transform([req.day])[0],
            "meal_time": encoders["meal_time"].transform([req.meal_time])[0],
            "food_item": encoders["food_item"].transform([req.food_item])[0],
            "weather": encoders["weather"].transform([req.weather])[0],
            "temp": req.temp,
            "event": req.event,
        }
        features = pd.DataFrame([encoded])
        prediction = model.predict(features)[0]
        return {"predicted_quantity": int(round(prediction))}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid input: {str(e)}")


# ── Request schema for bulk predict ────────────────────────────
class BulkPredictionRequest(BaseModel):
    day: str
    meal_time: str
    weather: str
    temp: float
    event: int


# ── POST /predict-all — predict all food items at once ─────────
@app.post("/predict-all")
def predict_all(req: BulkPredictionRequest):
    if model is None or encoders is None:
        raise HTTPException(status_code=500, detail="Model not loaded. Run model.py first.")

    food_items = list(encoders["food_item"].classes_)
    results = []

    try:
        for food in food_items:
            encoded = {
                "day": encoders["day"].transform([req.day])[0],
                "meal_time": encoders["meal_time"].transform([req.meal_time])[0],
                "food_item": encoders["food_item"].transform([food])[0],
                "weather": encoders["weather"].transform([req.weather])[0],
                "temp": req.temp,
                "event": req.event,
            }
            features = pd.DataFrame([encoded])
            prediction = model.predict(features)[0]
            results.append({"food_item": food, "predicted_quantity": int(round(prediction))})

        results.sort(key=lambda x: x["predicted_quantity"], reverse=True)
        return {"predictions": results}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid input: {str(e)}")


# ── GET /trends — avg demand by day of week ────────────────────
@app.get("/trends")
def get_trends():
    if df is None:
        raise HTTPException(status_code=500, detail="Dataset not loaded.")

    day_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    grouped = df.groupby("day")["quantity_sold"].mean().reindex(day_order).fillna(0)
    return {
        "labels": grouped.index.tolist(),
        "values": [round(v, 1) for v in grouped.values.tolist()]
    }


# ── GET /popular — top food items by total sold ────────────────
@app.get("/popular")
def get_popular():
    if df is None:
        raise HTTPException(status_code=500, detail="Dataset not loaded.")

    grouped = df.groupby("food_item")["quantity_sold"].sum().sort_values(ascending=False)
    return {
        "labels": grouped.index.tolist(),
        "values": grouped.values.tolist()
    }


# ── GET /meal-comparison — demand by meal time ─────────────────
@app.get("/meal-comparison")
def get_meal_comparison():
    if df is None:
        raise HTTPException(status_code=500, detail="Dataset not loaded.")

    grouped = df.groupby("meal_time")["quantity_sold"].sum()
    return {
        "labels": grouped.index.tolist(),
        "values": grouped.values.tolist()
    }


# ── Serve React build (production) ────────────────────────────
build_path = os.path.join("frontend", "dist")
if os.path.exists(build_path):
    app.mount("/", StaticFiles(directory=build_path, html=True), name="static")
