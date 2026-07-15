from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text, Enum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import enum

DATABASE_URL = "sqlite:///./ai_school.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class UserRole(str, enum.Enum):
    admin = "admin"
    lecturer = "lecturer"
    student = "student"


class ApprovalStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class PredictionLabel(str, enum.Enum):
    pass_ = "Pass"
    at_risk = "At Risk"
    fail = "Fail"


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # admin | lecturer | student
    status = Column(String, default="pending")  # pending | approved | rejected
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    student_id_number = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    department = relationship("Department", back_populates="users")
    scores = relationship("Score", back_populates="student", foreign_keys="Score.student_id")
    predictions = relationship("Prediction", back_populates="student")


class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    code = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship("User", back_populates="department")
    courses = relationship("Course", back_populates="department")


class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"))
    lecturer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    semester = Column(String, nullable=True)
    academic_year = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    department = relationship("Department", back_populates="courses")
    lecturer = relationship("User", foreign_keys=[lecturer_id])
    scores = relationship("Score", back_populates="course")


class Score(Base):
    __tablename__ = "scores"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    lecturer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    attendance_percent = Column(Float, default=0)
    assignment_score = Column(Float, default=0)
    cat_score = Column(Float, default=0)
    quiz_score = Column(Float, default=0)
    practical_score = Column(Float, default=0)
    exam_score = Column(Float, nullable=True)
    previous_gpa = Column(Float, default=0)
    participation = Column(Float, default=0)   # 0-10 scale
    study_hours = Column(Float, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = relationship("User", back_populates="scores", foreign_keys=[student_id])
    course = relationship("Course", back_populates="scores")
    lecturer = relationship("User", foreign_keys=[lecturer_id])


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    label = Column(String, nullable=False)       # Pass | At Risk | Fail
    confidence = Column(Float, nullable=False)
    recommendations = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User", back_populates="predictions")
    course = relationship("Course")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
