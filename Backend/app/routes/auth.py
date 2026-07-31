"""
app/routes/auth.py — Registration, login, forgot/reset password endpoints.
Students register via /auth/register. Admin accounts are NOT publicly
registrable — create them via a seed script (see create_admin.py) for security.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.database import get_db
from app.schemas_auth import (
    RegisterRequest, LoginRequest, TokenResponse, UserOut,
    ForgotPasswordRequest, ResetPasswordRequest, CreateUserAdminRequest,
)
from app.service import auth_service
from app.utils.security import (
    create_access_token, decode_token,
    get_current_payload, require_role,
)
from app.utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


# ── Student registration ───────────────────────────────────────────
@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: DBSession = Depends(get_db)):
    user = auth_service.create_user(
        db, payload.full_name, payload.email, payload.password,
        university=payload.university, role="student",
    )
    logger.info("New student registered: %s", user.email)
    return user


# ── Student login ───────────────────────────────────────────────────
@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: DBSession = Depends(get_db)):
    user = auth_service.authenticate_user(
        db, payload.email, payload.password, expected_role="student",
    )
    token = create_access_token(user.id, user.email, user.role)
    return TokenResponse(
        access_token=token, role=user.role,
        full_name=user.full_name, email=user.email,
    )


# ── Admin login (separate endpoint, same table, role check) ────────
@router.post("/admin/login", response_model=TokenResponse)
def admin_login(payload: LoginRequest, db: DBSession = Depends(get_db)):
    user = auth_service.authenticate_user(
        db, payload.email, payload.password, expected_role="admin",
    )
    token = create_access_token(user.id, user.email, user.role)
    return TokenResponse(
        access_token=token, role=user.role,
        full_name=user.full_name, email=user.email,
    )


# ── Current user ─────────────────────────────────────────────────────
@router.get("/me", response_model=UserOut)
def me(payload: dict = Depends(get_current_payload), db: DBSession = Depends(get_db)):
    user = auth_service.get_user_by_email(db, payload["email"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ── Forgot password ──────────────────────────────────────────────────
@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: DBSession = Depends(get_db)):
    user = auth_service.get_user_by_email(db, payload.email)
    # Always return success (don't leak which emails exist)
    if not user:
        return {"message": "If that email exists, a reset link has been sent."}

    # Integrate an email provider before enabling self-service password reset.
    # Never expose reset tokens in an HTTP response or application log.
    logger.info("Password reset requested for %s", user.email)
    return {"message": "Password reset is not configured. Contact support."}


# ── Reset password ───────────────────────────────────────────────────
@router.post("/reset-password")
def reset_password_endpoint(payload: ResetPasswordRequest, db: DBSession = Depends(get_db)):
    data = decode_token(payload.token, expected_type="reset")
    user = auth_service.get_user_by_email(db, data["email"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    auth_service.reset_password(db, user, payload.new_password)
    logger.info("Password reset for %s", user.email)
    return {"message": "Password reset successful. Please log in."}


# ── Admin User Management Endpoints ─────────────────────────────────
@router.get("/users", response_model=list[UserOut])
def get_users(_: dict = Depends(require_role("admin")), db: DBSession = Depends(get_db)):
    return auth_service.get_all_users(db)


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user_by_admin(
    payload: CreateUserAdminRequest,
    _: dict = Depends(require_role("admin")),
    db: DBSession = Depends(get_db)
):
    user = auth_service.create_user(
        db,
        full_name=payload.full_name,
        email=payload.email,
        password=payload.password,
        university=payload.university,
        role=payload.role,
    )
    logger.info("Admin created user account: %s (%s)", user.email, user.role)
    return user


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    _: dict = Depends(require_role("admin")),
    db: DBSession = Depends(get_db)
):
    success = auth_service.delete_user_by_id(db, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User account not found")
    return {"message": "User deleted successfully"}

