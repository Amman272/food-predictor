"""
Train a Random Forest Regression model on canteen demand data.
Saves trained model and label encoders for use by the API.
"""

import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error


def train_model():
    # ── Load data ──────────────────────────────────────────────
    df = pd.read_csv("canteen_data.csv")
    print(f"📊 Loaded {len(df)} rows from canteen_data.csv")

    # ── Encode categorical variables ──────────────────────────
    categorical_cols = ["day", "meal_time", "food_item", "weather"]
    encoders = {}

    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le
        print(f"   Encoded '{col}': {list(le.classes_)}")

    # ── Features & target ─────────────────────────────────────
    feature_cols = ["day", "meal_time", "food_item", "weather", "temp", "event"]
    X = df[feature_cols]
    y = df["quantity_sold"]

    # ── Train/test split ──────────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"\n🔀 Split: {len(X_train)} train / {len(X_test)} test")

    # ── Train Random Forest ───────────────────────────────────
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)
    print("✅ Model trained (Random Forest, 200 trees)")

    # ── Evaluate ──────────────────────────────────────────────
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    print(f"\n📈 Performance on test set:")
    print(f"   MAE  = {mae:.2f}")
    print(f"   RMSE = {rmse:.2f}")

    # ── Feature importance ────────────────────────────────────
    importances = model.feature_importances_
    print(f"\n🔍 Feature Importances:")
    for feat, imp in sorted(zip(feature_cols, importances), key=lambda x: -x[1]):
        print(f"   {feat:15s} {imp:.4f}")

    # ── Save model & encoders ─────────────────────────────────
    joblib.dump(model, "model.joblib")
    joblib.dump(encoders, "encoders.joblib")
    print("\n💾 Saved model.joblib and encoders.joblib")

    return model, encoders


def predict_demand(model, encoders, day, meal_time, food_item, weather, temp, event):
    """Predict demand for a single input."""
    encoded = {
        "day": encoders["day"].transform([day])[0],
        "meal_time": encoders["meal_time"].transform([meal_time])[0],
        "food_item": encoders["food_item"].transform([food_item])[0],
        "weather": encoders["weather"].transform([weather])[0],
        "temp": temp,
        "event": event
    }
    features = pd.DataFrame([encoded])
    prediction = model.predict(features)[0]
    return int(round(prediction))


if __name__ == "__main__":
    model, encoders = train_model()

    # Quick test prediction
    test_qty = predict_demand(
        model, encoders,
        day="Monday", meal_time="Lunch", food_item="Biryani",
        weather="Sunny", temp=30, event=0
    )
    print(f"\n🧪 Test prediction (Mon/Lunch/Biryani/Sunny/30°C/no event): {test_qty} plates")
