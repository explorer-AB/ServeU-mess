import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
import math

def forecast_attendance_and_requirements(history, active_leaves, total_active_students, recipes):
    """
    Predict next day attendance, food quantities, and waste risk using Linear Regression.
    
    :param history: List of dicts with keys: date, day_of_week, breakfast, lunch, dinner, total_students
    :param active_leaves: Integer, number of approved leaves for the target day
    :param total_active_students: Integer, total number of active registered students
    :param recipes: Dict mapping meal -> ingredient -> grams per student
    """
    
    # 1. Fallback / Default predictions if history is insufficient
    default_attendance = max(1, total_active_students - active_leaves)
    
    if len(history) < 3:
        # Insufficient data, return default calculations
        expected_att = default_attendance
        waste_risk = 5
        recs = ["Prepare meals normally based on registered strength.", "Monitor attendance for 3+ days to enable AI forecasting."]
        return format_output(expected_att, waste_risk, recs, recipes)

    # 2. Build DataFrame
    df = pd.DataFrame(history)
    df['total_attendance'] = df['lunch']  # Use lunch as the primary proxy for daily attendance
    
    # Encode day of week (Monday=0, Sunday=6)
    days_map = {'Monday':0, 'Tuesday':1, 'Wednesday':2, 'Thursday':3, 'Friday':4, 'Saturday':5, 'Sunday':6}
    df['day_num'] = df['day_of_week'].map(days_map)
    
    # 3. Fit Linear Regression Model
    # We predict total daily attendance based on day of the week
    X = df[['day_num']].values
    y = df['total_attendance'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    # Determine target day of week (tomorrow)
    # Assume target day is the next day from the last day in history
    last_day_num = df['day_num'].iloc[-1]
    target_day_num = (last_day_num + 1) % 7
    target_day_name = [k for k, v in days_map.items() if v == target_day_num][0]
    
    # Predict raw attendance
    raw_pred = model.predict([[target_day_num]])[0]
    
    # Apply corrections (clamp between bounds)
    # Predicted attendance cannot exceed active students minus leaves
    max_possible = max(0, total_active_students - active_leaves)
    predicted_attendance = float(np.clip(raw_pred, 1, max_possible))
    
    # Round to nearest integer for realistic count
    expected_attendance = int(round(predicted_attendance))
    
    # 4. Compute Waste Risk Score (0 - 100)
    # Default preparation level is usually 90% of total active students (assuming no leave)
    default_prep = max(1, int(round(total_active_students * 0.90)))
    leftovers = max(0, default_prep - expected_attendance)
    waste_risk_score = int(round((leftovers / default_prep) * 100)) if default_prep > 0 else 0
    
    # 5. Generate Recommendations
    recs = []
    
    # Attendance recommendations
    if active_leaves > 0:
        recs.append(f"Adjust preparations down by {active_leaves} portions due to approved leave requests.")
    
    # Waste warnings
    if waste_risk_score > 25:
        percent_reduction = int(round((leftovers / default_prep) * 100))
        recs.append(f"Reduce overall food preparation by {percent_reduction}% tomorrow to avoid high waste risk ({waste_risk_score}% score).")
    elif waste_risk_score > 10:
        recs.append(f"Trim preparation buffer slightly. Attendance is projected to be lower than usual for {target_day_name}.")
    else:
        recs.append("Standard preparation sizes recommended. Attendance trends match normal dining capacity.")
        
    # Recipe recommendations
    bf_recipes = recipes.get('breakfast', [])
    lu_recipes = recipes.get('lunch', [])
    
    # Suggest specific raw material scaling details
    rice_per_student = next((i['amountGrams'] for i in lu_recipes if i['ingredientName'].lower() == 'rice'), 200)
    scaled_rice_kg = (expected_attendance * rice_per_student) / 1000
    recs.append(f"Prepare exactly {scaled_rice_kg:.1f} kg of Rice for Lunch tomorrow to satisfy expected {expected_attendance} students.")

    return format_output(expected_attendance, waste_risk_score, recs, recipes)

def format_output(expected_attendance, waste_risk_score, recommendations, recipes):
    """
    Format prediction output and compute exact ingredient weights.
    """
    bf_recipes = recipes.get('breakfast', [])
    lu_recipes = recipes.get('lunch', [])
    di_recipes = recipes.get('dinner', [])
    
    # Compute next-day totals in Kg/grams
    def get_qty(recipes_list, name):
        item = next((i for i in recipes_list if i['ingredientName'].lower() == name.lower()), None)
        return item['amountGrams'] if item else 0

    # Calculate next day total weights in kilograms (using Lunch as primary meal requirement)
    rice_g = get_qty(lu_recipes, 'rice') * expected_attendance
    dal_g = get_qty(lu_recipes, 'dal') * expected_attendance
    veg_g = get_qty(lu_recipes, 'vegetables') * expected_attendance

    return {
        "expectedAttendance": expected_attendance,
        "requirements": {
            "riceKg": float(round(rice_g / 1000, 2)),
            "dalKg": float(round(dal_g / 1000, 2)),
            "vegKg": float(round(veg_g / 1000, 2))
        },
        "wasteRiskScore": waste_risk_score,
        "recommendations": recommendations
    }
