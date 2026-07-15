from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db, User, Department, Course, Score, Prediction
from auth import require_role

router = APIRouter(prefix="/api/admin", tags=["Admin"])
admin_required = require_role("admin")


# ── Pending Users ─────────────────────────────────────────────────────────────

@router.get("/pending-users")
def get_pending_users(db: Session = Depends(get_db), _=Depends(admin_required)):
    users = db.query(User).filter(User.status == "pending").all()
    return [
        {
            "id": u.id, "full_name": u.full_name, "email": u.email,
            "role": u.role, "status": u.status,
            "student_id_number": u.student_id_number, "phone": u.phone,
            "department_id": u.department_id,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.patch("/users/{user_id}/approve")
def approve_user(user_id: int, db: Session = Depends(get_db), _=Depends(admin_required)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.status = "approved"
    db.commit()
    return {"message": f"{user.full_name} has been approved"}


@router.patch("/users/{user_id}/reject")
def reject_user(user_id: int, db: Session = Depends(get_db), _=Depends(admin_required)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.status = "rejected"
    db.commit()
    return {"message": f"{user.full_name} has been rejected"}


@router.get("/users")
def get_all_users(db: Session = Depends(get_db), _=Depends(admin_required)):
    users = db.query(User).filter(User.role != "admin").all()
    return [
        {
            "id": u.id, "full_name": u.full_name, "email": u.email,
            "role": u.role, "status": u.status,
            "student_id_number": u.student_id_number,
            "department_id": u.department_id,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


# ── Departments ───────────────────────────────────────────────────────────────

class DepartmentCreate(BaseModel):
    name: str
    code: str


@router.get("/departments")
def get_departments(db: Session = Depends(get_db), _=Depends(admin_required)):
    return db.query(Department).all()


@router.post("/departments", status_code=201)
def create_department(data: DepartmentCreate, db: Session = Depends(get_db), _=Depends(admin_required)):
    existing = db.query(Department).filter(Department.code == data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Department code already exists")
    dept = Department(name=data.name, code=data.code)
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept


@router.delete("/departments/{dept_id}")
def delete_department(dept_id: int, db: Session = Depends(get_db), _=Depends(admin_required)):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    db.delete(dept)
    db.commit()
    return {"message": "Deleted"}


# ── Courses ───────────────────────────────────────────────────────────────────

class CourseCreate(BaseModel):
    name: str
    code: str
    department_id: int
    lecturer_id: Optional[int] = None
    semester: Optional[str] = None
    academic_year: Optional[str] = None


@router.get("/courses")
def get_courses(db: Session = Depends(get_db), _=Depends(admin_required)):
    courses = db.query(Course).all()
    result = []
    for c in courses:
        result.append({
            "id": c.id, "name": c.name, "code": c.code,
            "department_id": c.department_id, "lecturer_id": c.lecturer_id,
            "semester": c.semester, "academic_year": c.academic_year,
            "lecturer_name": c.lecturer.full_name if c.lecturer else None,
            "department_name": c.department.name if c.department else None,
        })
    return result


@router.post("/courses", status_code=201)
def create_course(data: CourseCreate, db: Session = Depends(get_db), _=Depends(admin_required)):
    existing = db.query(Course).filter(Course.code == data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Course code already exists")
    course = Course(**data.dict())
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


@router.patch("/courses/{course_id}/assign-lecturer")
def assign_lecturer(course_id: int, lecturer_id: int, db: Session = Depends(get_db), _=Depends(admin_required)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    course.lecturer_id = lecturer_id
    db.commit()
    return {"message": "Lecturer assigned"}


# ── Reports ───────────────────────────────────────────────────────────────────

@router.get("/reports/summary")
def summary_report(db: Session = Depends(get_db), _=Depends(admin_required)):
    total_students = db.query(User).filter(User.role == "student", User.status == "approved").count()
    total_lecturers = db.query(User).filter(User.role == "lecturer", User.status == "approved").count()
    pending = db.query(User).filter(User.status == "pending").count()
    total_courses = db.query(Course).count()
    total_depts = db.query(Department).count()

    predictions = db.query(Prediction).all()
    pass_count = sum(1 for p in predictions if p.label == "Pass")
    risk_count = sum(1 for p in predictions if p.label == "At Risk")
    fail_count = sum(1 for p in predictions if p.label == "Fail")

    return {
        "total_students": total_students,
        "total_lecturers": total_lecturers,
        "pending_approvals": pending,
        "total_courses": total_courses,
        "total_departments": total_depts,
        "predictions": {
            "pass": pass_count,
            "at_risk": risk_count,
            "fail": fail_count,
        },
    }


@router.get("/reports/all-predictions")
def all_predictions(db: Session = Depends(get_db), _=Depends(admin_required)):
    preds = db.query(Prediction).all()
    return [
        {
            "id": p.id,
            "student_name": p.student.full_name,
            "student_id": p.student.student_id_number,
            "course": p.course.name if p.course else None,
            "label": p.label,
            "confidence": p.confidence,
            "created_at": p.created_at.isoformat() if p.created_at else None,
        }
        for p in preds
    ]
