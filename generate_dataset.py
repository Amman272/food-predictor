"""
Generate a synthetic canteen demand dataset with 10,000 rows of Indian food data.
"""

import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# Configuration
NUM_ROWS = 10000
START_DATE = datetime(2024, 1, 1)

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
MEAL_TIMES = ["Breakfast", "Lunch", "Dinner"]
FOOD_ITEMS = [
    "Idli", "Dosa", "Vada", "Poha", "Upma",             # Breakfast-heavy
    "Meals", "Biryani", "Curd Rice", "Sambar Rice",       # Lunch-heavy
    "Chapati", "Parotta", "Fried Rice",                   # Dinner-heavy
    "Paneer Butter Masala", "Chicken Curry", "Pongal"     # All-day
]
WEATHER_OPTIONS = ["Sunny", "Rainy", "Cloudy"]

# Base demand ranges per food item (min, max)
BASE_DEMAND = {
    "Idli": (80, 180), "Dosa": (70, 160), "Vada": (50, 120),
    "Poha": (60, 130), "Upma": (40, 100), "Meals": (120, 250),
    "Biryani": (100, 220), "Curd Rice": (60, 140), "Sambar Rice": (80, 170),
    "Chapati": (90, 190), "Parotta": (70, 150), "Fried Rice": (80, 170),
    "Paneer Butter Masala": (60, 140), "Chicken Curry": (70, 160), "Pongal": (50, 130)
}

# Meal-time affinity multipliers
MEAL_AFFINITY = {
    "Breakfast": {"Idli": 1.4, "Dosa": 1.3, "Vada": 1.3, "Poha": 1.5, "Upma": 1.4, "Pongal": 1.4},
    "Lunch":    {"Meals": 1.5, "Biryani": 1.4, "Curd Rice": 1.3, "Sambar Rice": 1.4, "Paneer Butter Masala": 1.2, "Chicken Curry": 1.3},
    "Dinner":   {"Chapati": 1.4, "Parotta": 1.3, "Fried Rice": 1.4, "Paneer Butter Masala": 1.3, "Chicken Curry": 1.4, "Biryani": 1.2}
}

def generate_quantity(food_item, meal_time, weather, temp, event, day):
    """Generate a realistic quantity_sold value based on conditions."""
    lo, hi = BASE_DEMAND[food_item]
    base = random.randint(lo, hi)

    # Meal affinity
    affinity = MEAL_AFFINITY.get(meal_time, {}).get(food_item, 0.7)
    base = int(base * affinity)

    # Weather effects
    if weather == "Rainy":
        base = int(base * random.uniform(0.75, 0.90))  # Less demand in rain
    elif weather == "Sunny" and temp > 35:
        base = int(base * random.uniform(0.85, 0.95))  # Slightly less in extreme heat
        # But cold items get a boost
        if food_item in ["Curd Rice", "Fried Rice"]:
            base = int(base * 1.15)

    # Temperature effect
    if temp < 20:
        if food_item in ["Pongal", "Upma", "Sambar Rice"]:
            base = int(base * 1.15)  # Hot foods popular in cold weather

    # Event boost
    if event == 1:
        base = int(base * random.uniform(1.2, 1.5))

    # Weekend effect (slightly lower for weekdays like Mon, higher on Fri/Sat)
    if day in ["Saturday", "Sunday"]:
        base = int(base * random.uniform(0.6, 0.8))  # Fewer people on weekends
    elif day == "Friday":
        base = int(base * random.uniform(1.05, 1.15))

    # Add noise
    noise = random.randint(-10, 10)
    return max(10, base + noise)


def main():
    rows = []
    for _ in range(NUM_ROWS):
        # Random date within a year
        date = START_DATE + timedelta(days=random.randint(0, 364))
        day = DAYS[date.weekday()]
        meal_time = random.choice(MEAL_TIMES)
        food_item = random.choice(FOOD_ITEMS)
        weather = random.choice(WEATHER_OPTIONS)
        temp = round(random.uniform(15, 42), 1)
        event = random.choices([0, 1], weights=[85, 15])[0]

        quantity = generate_quantity(food_item, meal_time, weather, temp, event, day)

        rows.append({
            "date": date.strftime("%Y-%m-%d"),
            "day": day,
            "meal_time": meal_time,
            "food_item": food_item,
            "weather": weather,
            "temp": temp,
            "event": event,
            "quantity_sold": quantity
        })

    df = pd.DataFrame(rows)
    df.to_csv("canteen_data.csv", index=False)
    print(f"✅ Generated {len(df)} rows -> canteen_data.csv")
    print(df.head(10))
    print(f"\nFood items: {df['food_item'].nunique()}")
    print(f"Date range: {df['date'].min()} to {df['date'].max()}")


if __name__ == "__main__":
    main()
