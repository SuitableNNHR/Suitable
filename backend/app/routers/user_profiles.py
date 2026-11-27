from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text

from app.database.connection import engine
from app.schemas.user_profile import UserProfileResponse
from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

router = APIRouter(
    prefix="/profiles",
    tags=["User Profiles"],
)


def retrieve_profile(user_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        user_id,
                        first_name,
                        last_name,
                        email,
                        role,
                        created_at
                    FROM users
                    WHERE user_id = :user_id
                """),
                {"user_id": user_id},
            )

            profile = result.mappings().first()

            if profile is None:
                raise HTTPException(
                    status_code=404,
                    detail="User not found.",
                )

            return dict(profile)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving user: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve user.",
        ) from error


@router.get("/me", response_model=UserProfileResponse)
def get_my_profile(
    user: AuthenticatedUser = Depends(get_current_user),
):
    return retrieve_profile(user.user_id)


@router.get("/{user_id}", response_model=UserProfileResponse)
def get_user_profile(
    user_id: int,
    user: AuthenticatedUser = Depends(get_current_user),
):
    if user_id != user.user_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot access another user's profile.",
        )

    return retrieve_profile(user.user_id)
