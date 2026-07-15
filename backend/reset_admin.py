from database import SessionLocal, User
from auth import get_password_hash

db = SessionLocal()
try:
    admin_user = db.query(User).filter(User.email == "admin@school.edu").first()
    if admin_user:
        admin_user.hashed_password = get_password_hash("Admin@1234")
        db.commit()
        print("Admin password reset successfully.")
    else:
        print("Admin user not found.")
finally:
    db.close()
