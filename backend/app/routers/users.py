from fastapi import APIRouter, status
from app.schemas.user import UserCreate

router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate):
    return {
        "message": "Registration data validated successfully!",
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    }
