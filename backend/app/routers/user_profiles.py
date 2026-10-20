from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine

router = APIRouter(
    prefix="/profiles",
    tags=["User Profiles"],
)


@router.get("/")
def get_users():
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
                    ORDER BY last_name, first_name
                """)
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving users: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve users.",
        ) from error


@router.get("/{user_id}")
def get_user_profile(user_id: int):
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

            user = result.mappings().first()

            if user is None:
                raise HTTPException(
                    status_code=404,
                    detail="User not found.",
                )

            return dict(user)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving user: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve user.",
        ) from error
