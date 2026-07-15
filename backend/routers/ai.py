from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db, Score, Prediction
from auth import require_role
from ml.predict import predict_student

router = APIRouter(prefix="/api/ai", tags=["AI Prediction"])


class PredictRequest(BaseModel):
    attendance_percent: float
    assignment_score: float
    cat_score: float
    quiz_score: float
    previous_gpa: float
    practical_score: float
    participation: float
    study_hours: float


@router.post("/predict")
def predict_manual(data: PredictRequest, _=Depends(require_role("admin", "lecturer"))):
    """Run a manual prediction without saving to DB (for testing)"""
    class MockScore:
        pass

    mock = MockScore()
    for k, v in data.dict().items():
        setattr(mock, k, v)

    try:
        result = predict_student(mock)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@router.post("/retrain")
def retrain_model(_=Depends(require_role("admin"))):
    """Retrain the ML model (admin only)"""
    try:
        import subprocess, sys
        result = subprocess.run(
            [sys.executable, "ml/train.py"],
            capture_output=True, text=True
        )
        if result.returncode == 0:
            return {"message": "Model retrained successfully", "output": result.stdout}
        else:
            raise HTTPException(status_code=500, detail=result.stderr)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
