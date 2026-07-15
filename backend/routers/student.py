from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db, User, Score, Prediction, Course
from auth import require_role, get_current_user

router = APIRouter(prefix="/api/student", tags=["Student"])
student_required = require_role("student")


@router.get("/my-scores")
def get_my_scores(db: Session = Depends(get_db), current_user: User = Depends(student_required)):
    scores = db.query(Score).filter(Score.student_id == current_user.id).all()
    result = []
    for s in scores:
        result.append({
            "course_id": s.course_id,
            "course_name": s.course.name if s.course else None,
            "course_code": s.course.code if s.course else None,
            "attendance_percent": s.attendance_percent,
            "assignment_score": s.assignment_score,
            "cat_score": s.cat_score,
            "quiz_score": s.quiz_score,
            "practical_score": s.practical_score,
            "exam_score": s.exam_score,
            "previous_gpa": s.previous_gpa,
        })
    return result


@router.get("/my-predictions")
def get_my_predictions(db: Session = Depends(get_db), current_user: User = Depends(student_required)):
    preds = db.query(Prediction).filter(Prediction.student_id == current_user.id).all()
    result = []
    for p in preds:
        result.append({
            "course_id": p.course_id,
            "course_name": p.course.name if p.course else None,
            "label": p.label,
            "confidence": round(p.confidence * 100, 1),
            "recommendations": p.recommendations,
            "created_at": p.created_at.isoformat() if p.created_at else None,
        })
    return result


@router.get("/profile")
def get_profile(db: Session = Depends(get_db), current_user: User = Depends(student_required)):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "student_id_number": current_user.student_id_number,
        "phone": current_user.phone,
        "department": current_user.department.name if current_user.department else None,
        "status": current_user.status,
    }


@router.get("/dashboard")
def student_dashboard(db: Session = Depends(get_db), current_user: User = Depends(student_required)):
    scores = db.query(Score).filter(Score.student_id == current_user.id).all()
    predictions = db.query(Prediction).filter(Prediction.student_id == current_user.id).all()

    latest_pred = predictions[-1] if predictions else None
    avg_attendance = sum(s.attendance_percent for s in scores) / len(scores) if scores else 0
    avg_cat = sum(s.cat_score for s in scores) / len(scores) if scores else 0

    return {
        "profile": {
            "full_name": current_user.full_name,
            "student_id_number": current_user.student_id_number,
            "department": current_user.department.name if current_user.department else None,
        },
        "stats": {
            "avg_attendance": round(avg_attendance, 1),
            "avg_cat": round(avg_cat, 1),
            "courses_count": len(scores),
            "predictions_count": len(predictions),
        },
        "latest_prediction": {
            "label": latest_pred.label,
            "confidence": round(latest_pred.confidence * 100, 1),
            "course": latest_pred.course.name if latest_pred.course else None,
            "recommendations": latest_pred.recommendations,
        } if latest_pred else None,
    }
