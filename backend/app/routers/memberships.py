from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine

router = APIRouter(
    prefix="/memberships",
    tags=["Memberships"],
)

@router.get("/")
def get_memberships(
    user_id: int | None = None,
    organization_id: int | None = None,
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        membership_id,
                        user_id,
                        organization_id,
                        position,
                        joined_at
                    FROM memberships
                    WHERE (
                        CAST(:user_id AS INTEGER) IS NULL
                        OR user_id = :user_id
                    )
                    AND (
                        CAST(:organization_id AS INTEGER) IS NULL
                        OR organization_id = :organization_id
                    )
                    ORDER BY joined_at DESC
                """),
                {
                    "user_id": user_id,
                    "organization_id": organization_id,
                },
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving memberships: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve memberships.",
        ) from error


@router.get("/{membership_id}")
def get_membership(membership_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        membership_id,
                        user_id,
                        organization_id,
                        position,
                        joined_at
                    FROM memberships
                    WHERE membership_id = :membership_id
                """),
                {"membership_id": membership_id},
            )

            membership = result.mappings().first()

            if membership is None:
                raise HTTPException(
                    status_code=404,
                    detail="Membership not found.",
                )

            return dict(membership)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving membership: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve membership.",
        ) from error
