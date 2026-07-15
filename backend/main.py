from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db, SessionLocal, User
from auth import get_password_hash
from routers import auth, admin, lecturer, student, ai

app = FastAPI(
    title="AI School Assistant API",
    description="Intelligent Student Performance Prediction System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(lecturer.router)
app.include_router(student.router)
app.include_router(ai.router)


@app.on_event("startup")
def on_startup():
    init_db()
    # Seed admin user if not present
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == "admin@school.edu").first()
        if not admin_user:
            admin_user = User(
                full_name="System Administrator",
                email="admin@school.edu",
                hashed_password=get_password_hash("Admin@1234"),
                role="admin",
                status="approved",
            )
            db.add(admin_user)
            db.commit()
            print("[OK] Admin user seeded: admin@school.edu / Admin@1234")
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "message": "AI School Assistant API",
        "docs": "/docs",
        "version": "1.0.0",
    }
