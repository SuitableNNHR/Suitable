from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


@router.get("/")
def get_notifications(
    user_id: int,
    is_read: bool | None = None,
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        notification_id,
                        user_id,
                        title,
                        message,
                        notification_type,
                        is_read,
                        created_at
                    FROM notifications
                    WHERE user_id = :user_id
                      AND (
                        CAST(:is_read AS BOOLEAN) IS NULL
                        OR is_read = :is_read
                      )
                    ORDER BY created_at DESC
                """),
                {
                    "user_id": user_id,
                    "is_read": is_read,
                },
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving notifications: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve notifications.",
        ) from error


@router.get("/{notification_id}")
def get_notification(notification_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        notification_id,
                        user_id,
                        title,
                        message,
                        notification_type,
                        is_read,
                        created_at
                    FROM notifications
                    WHERE notification_id = :notification_id
                """),
                {"notification_id": notification_id},
            )

            notification = result.mappings().first()

            if notification is None:
                raise HTTPException(
                    status_code=404,
                    detail="Notification not found.",
                )

            return dict(notification)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving notification: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve notification.",
        ) from error


@router.patch("/{notification_id}/read")
def mark_notification_as_read(notification_id: int):
    try:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    UPDATE notifications
                    SET is_read = TRUE
                    WHERE notification_id = :notification_id
                    RETURNING
                        notification_id,
                        user_id,
                        title,
                        message,
                        notification_type,
                        is_read,
                        created_at
                """),
                {"notification_id": notification_id},
            )

            notification = result.mappings().first()

            if notification is None:
                raise HTTPException(
                    status_code=404,
                    detail="Notification not found.",
                )

            return dict(notification)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error updating notification: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to update notification.",
        ) from error
