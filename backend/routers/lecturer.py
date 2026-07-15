from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db, User, Score, Course, Prediction, Department
from auth import require_role, get_current_user
from ml.predict import predict_student

router = APIRouter(prefix="/api/lecturer", tags=["Lecturer"])
lecturer_required = require_role("lecturer")


class ScoreUpload(BaseModel):
    student_id: int
    course_id: int
    attendance_percent: Optional[float] = 0
    assignment_score: Optional[float] = 0
    cat_score: Optional[float] = 0
    quiz_score: Optional[float] = 0
    practical_score: Optional[float] = 0
    exam_score: Optional[float] = None
    previous_gpa: Optional[float] = 0
    participation: Optional[float] = 0
    study_hours: Optional[float] = 0


@router.get("/my-courses")
def get_my_courses(db: Session = Depends(get_db), current_user: User = Depends(lecturer_required)):
    courses = db.query(Course).filter(Course.lecturer_id == current_user.id).all()
    return [
        {
            "id": c.id, "name": c.name, "code": c.code,
            "semester": c.semester, "academic_year": c.academic_year,
            "department_name": c.department.name if c.department else None,
        }
        for c in courses
    ]


@router.get("/students/{course_id}")
def get_students_in_course(course_id: int, db: Session = Depends(get_db), current_user: User = Depends(lecturer_required)):
    course = db.query(Course).filter(Course.id == course_id, Course.lecturer_id == current_user.id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found or not assigned to you")

    students = db.query(User).filter(
        User.role == "student", User.status == "approved",
        User.department_id == course.department_id
    ).all()

    result = []
    for s in students:
        score = db.query(Score).filter(Score.student_id == s.id, Score.course_id == course_id).first()
        pred = db.query(Prediction).filter(Prediction.student_id == s.id, Prediction.course_id == course_id).first()
        result.append({
            "id": s.id,
            "full_name": s.full_name,
            "student_id_number": s.student_id_number,
            "email": s.email,
            "scores": {
                "attendance_percent": score.attendance_percent if score else None,
                "assignment_score": score.assignment_score if score else None,
                "cat_score": score.cat_score if score else None,
                "quiz_score": score.quiz_score if score else None,
                "practical_score": score.practical_score if score else None,
                "exam_score": score.exam_score if score else None,
                "previous_gpa": score.previous_gpa if score else None,
                "participation": score.participation if score else None,
                "study_hours": score.study_hours if score else None,
            } if score else None,
            "prediction": {
                "label": pred.label,
                "confidence": pred.confidence,
            } if pred else None,
        })
    return result


@router.post("/upload-scores")
def upload_scores(data: ScoreUpload, db: Session = Depends(get_db), current_user: User = Depends(lecturer_required)):
    course = db.query(Course).filter(Course.id == data.course_id, Course.lecturer_id == current_user.id).first()
    if not course:
        raise HTTPException(status_code=403, detail="Not your course")

    student = db.query(User).filter(User.id == data.student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    score = db.query(Score).filter(Score.student_id == data.student_id, Score.course_id == data.course_id).first()
    if score:
        for k, v in data.dict().items():
            if k not in ("student_id", "course_id") and v is not None:
                setattr(score, k, v)
    else:
        score = Score(lecturer_id=current_user.id, **data.dict())
        db.add(score)

    db.commit()
    db.refresh(score)

    # Auto-run prediction
    try:
        result = predict_student(score)
        existing_pred = db.query(Prediction).filter(
            Prediction.student_id == data.student_id,
            Prediction.course_id == data.course_id
        ).first()
        if existing_pred:
            existing_pred.label = result["label"]
            existing_pred.confidence = result["confidence"]
            existing_pred.recommendations = result["recommendations"]
        else:
            pred = Prediction(
                student_id=data.student_id,
                course_id=data.course_id,
                label=result["label"],
                confidence=result["confidence"],
                recommendations=result["recommendations"],
            )
            db.add(pred)
        db.commit()
    except Exception as e:
        pass  # Prediction fails gracefully if model not trained yet

    return {"message": "Scores uploaded successfully", "score_id": score.id}


@router.get("/at-risk/{course_id}")
def get_at_risk_students(course_id: int, db: Session = Depends(get_db), current_user: User = Depends(lecturer_required)):
    preds = db.query(Prediction).filter(
        Prediction.course_id == course_id,
        Prediction.label.in_(["At Risk", "Fail"])
    ).all()
    return [
        {
            "student_name": p.student.full_name,
            "student_id": p.student.student_id_number,
            "label": p.label,
            "confidence": p.confidence,
            "recommendations": p.recommendations,
        }
        for p in preds
    ]


@router.get("/departments")
def get_departments(db: Session = Depends(get_db), _=Depends(lecturer_required)):
    return db.query(Department).all()
