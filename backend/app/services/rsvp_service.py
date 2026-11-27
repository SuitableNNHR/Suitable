from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from app.database.connection import engine

class RSVPError(Exception):
    pass

class EventNotFoundError(RSVPError):
    pass

class UserNotFoundError(RSVPError):
    pass

class DuplicateRSVPError(RSVPError):
    pass

class RSVPNotFoundError(RSVPError):
    pass

class RSVPForbiddenError(RSVPError):
    pass


def create_rsvp(user_id: int, event_id: int):
    try:
        with engine.begin() as connection:
            # Check whether the user exists.
            user = connection.execute(
                text("""
                    SELECT user_id
                    FROM users
                    WHERE user_id = :user_id
                """),
                {"user_id": user_id}
            ).first()

            if user is None:
                raise UserNotFoundError("User not found.")

            # Check whether the event exists.
            event = connection.execute(
                text("""
                    SELECT event_id
                    FROM events
                    WHERE event_id = :event_id
                """),
                {"event_id": event_id}
            ).first()

            if event is None:
                raise EventNotFoundError("Event not found.")

            # Check for an existing RSVP.
            existing = connection.execute(
                text("""
                    SELECT rsvp_id
                    FROM rsvps
                    WHERE user_id = :user_id
                    AND event_id = :event_id
                """),
                {
                    "user_id": user_id,
                    "event_id": event_id
                }
            ).first()

            if existing is not None:
                raise DuplicateRSVPError(
                    "User has already RSVP'd to this event."
                )

            # Create the RSVP.
            result = connection.execute(
                text("""
                    INSERT INTO rsvps (
                        user_id,
                        event_id,
                        status
                    )
                    VALUES (
                        :user_id,
                        :event_id,
                        :status
                    )
                    RETURNING
                        rsvp_id,
                        user_id,
                        event_id,
                        status,
                        created_at
                """),
                {
                    "user_id": user_id,
                    "event_id": event_id,
                    "status": "going"
                }
            )

            return dict(result.mappings().one())
    except IntegrityError as error:
        if getattr(error.orig, "sqlstate", None) == "23505":
            raise DuplicateRSVPError(
                "User has already RSVP'd to this event."
            ) from error

        raise
    
def cancel_rsvp(user_id: int, rsvp_id: int):
    with engine.begin() as connection:

        # Find the RSVP before deleting it.
        result = connection.execute(
            text("""
                SELECT
                    rsvp_id,
                    user_id,
                    event_id,
                    status
                FROM rsvps
                WHERE rsvp_id = :rsvp_id
            """),
            {"rsvp_id": rsvp_id}
        )

        rsvp = result.mappings().first()

        # Check whether the RSVP exists.
        if rsvp is None:
            raise RSVPNotFoundError(
                "RSVP not found."
            )

        # Verify that the RSVP belongs to the user.
        if rsvp["user_id"] != user_id:
            raise RSVPForbiddenError(
                "You cannot cancel another user's RSVP."
            )

        # Delete only if the RSVP belongs to this user.
        deleted = connection.execute(
            text("""
                DELETE FROM rsvps
                WHERE rsvp_id = :rsvp_id
                  AND user_id = :user_id
                RETURNING rsvp_id
            """),
            {
                "rsvp_id": rsvp_id,
                "user_id": user_id
            }
        ).first()

        if deleted is None:
            raise RSVPNotFoundError(
                "RSVP could not be canceled."
            )

        return {
            "message": "RSVP canceled successfully.",
            "rsvp_id": rsvp_id,
            "user_id": user_id
        }

