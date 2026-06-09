from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
from app.predictor import forecast_attendance_and_requirements

app = FastAPI(
    title="ServeU AI Forecasting Service",
    description="Microservice built with FastAPI, Pandas, NumPy, and Scikit-Learn to predict mess attendance and inventory usage.",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class HistoryItem(BaseModel):
    date: str
    day_of_week: str
    breakfast: int
    lunch: int
    dinner: int
    total_students: int

class PredictRequest(BaseModel):
    history: List[HistoryItem]
    activeLeaves: int
    totalActiveStudents: int
    recipeMapping: Dict[str, List[Dict[str, Any]]]

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "serveu-ai-forecaster"}

@app.post("/predict")
def predict_attendance_and_food_requirements(request: PredictRequest):
    try:
        # Convert request items to list of dicts
        history_list = [item.model_dump() for item in request.history]
        
        # Run forecast algorithm
        predictions = forecast_attendance_and_requirements(
            history=history_list,
            active_leaves=request.activeLeaves,
            total_active_students=request.totalActiveStudents,
            recipes=request.recipeMapping
        )
        
        return {
            "success": True,
            "data": predictions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
