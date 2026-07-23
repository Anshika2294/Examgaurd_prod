"""Create or promote an admin account. Run from the Backend directory."""

import argparse
from getpass import getpass

from app.database import engine, SessionLocal
from app.models import Base, User
from app.utils.security import hash_password


def main() -> None:
    parser = argparse.ArgumentParser(description="Create an ExamGuard admin user")
    parser.add_argument("--name", required=True)
    parser.add_argument("--email", required=True)
    parser.add_argument("--password", help="Prompted securely when omitted")
    args = parser.parse_args()

    password = args.password or getpass("Admin password: ")
    if len(password) < 8:
        parser.error("Password must be at least 8 characters")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == args.email).first()
        if user:
            user.full_name = args.name
            user.hashed_password = hash_password(password)
            user.role = "admin"
            user.is_active = True
            action = "updated"
        else:
            db.add(User(
                full_name=args.name,
                email=args.email,
                hashed_password=hash_password(password),
                role="admin",
            ))
            action = "created"
        db.commit()
        print(f"Admin {action}: {args.email}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
