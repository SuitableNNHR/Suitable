import pytest
from unittest.mock import MagicMock, patch
from sqlalchemy.exc import IntegrityError

from app.services.rsvp_service import (
    create_rsvp,
    cancel_rsvp,
    RSVPNotFoundError,
    RSVPForbiddenError,
    UserNotFoundError,
    EventNotFoundError,
    DuplicateRSVPError,
)


# Test canceling an RSVP that does not exist.
def test_cancel_nonexistent_rsvp():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.mappings.return_value.first.return_value = None

        with pytest.raises(RSVPNotFoundError):
            cancel_rsvp(user_id=1, rsvp_id=999999)


# Test canceling another user's RSVP.
def test_cancel_unauthorized_rsvp():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.mappings.return_value.first.return_value = {
            "rsvp_id": 1,
            "user_id": 2,
            "event_id": 1,
            "status": "going"
        }

        with pytest.raises(RSVPForbiddenError):
            cancel_rsvp(user_id=1, rsvp_id=1)

        # Verify that no DELETE query was executed.
        assert connection.execute.call_count == 1


# Test successfully canceling your own RSVP.
def test_cancel_own_rsvp():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        select_result = MagicMock()
        select_result.mappings.return_value.first.return_value = {
            "rsvp_id": 1,
            "user_id": 1,
            "event_id": 1,
            "status": "going"
        }

        delete_result = MagicMock()
        delete_result.first.return_value = (1,)

        connection.execute.side_effect = [
            select_result,
            delete_result
        ]

        result = cancel_rsvp(user_id=1, rsvp_id=1)

        assert result["message"] == "RSVP canceled successfully."
        assert result["rsvp_id"] == 1
        assert result["user_id"] == 1
        assert connection.execute.call_count == 2

# Test creating an RSVP for a nonexistent user.
def test_create_rsvp_invalid_user():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.first.return_value = None

        with pytest.raises(UserNotFoundError):
            create_rsvp(user_id=999999, event_id=1)

        assert connection.execute.call_count == 1


# Test creating an RSVP for a nonexistent event.
def test_create_rsvp_invalid_event():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        event_result = MagicMock()
        event_result.first.return_value = None

        connection.execute.side_effect = [
            user_result,
            event_result
        ]

        with pytest.raises(EventNotFoundError):
            create_rsvp(user_id=1, event_id=999999)

        assert connection.execute.call_count == 2


# Test preventing duplicate RSVPs.
def test_create_duplicate_rsvp():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        existing_result = MagicMock()
        existing_result.first.return_value = (1,)

        connection.execute.side_effect = [
            existing_result,
            existing_result,
            existing_result
        ]

        with pytest.raises(DuplicateRSVPError):
            create_rsvp(user_id=1, event_id=1)

        assert connection.execute.call_count == 3


# Test successfully creating an RSVP.
def test_create_rsvp_success():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        event_result = MagicMock()
        event_result.first.return_value = (1,)

        duplicate_result = MagicMock()
        duplicate_result.first.return_value = None

        insert_result = MagicMock()
        insert_result.mappings.return_value.one.return_value = {
            "rsvp_id": 1,
            "user_id": 1,
            "event_id": 1,
            "status": "going"
        }

        connection.execute.side_effect = [
            user_result,
            event_result,
            duplicate_result,
            insert_result
        ]

        result = create_rsvp(user_id=1, event_id=1)

        assert result["rsvp_id"] == 1
        assert result["user_id"] == 1
        assert result["event_id"] == 1
        assert result["status"] == "going"
        assert connection.execute.call_count == 4

# Test database-level duplicate RSVP prevention.
def test_create_rsvp_integrity_error():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        event_result = MagicMock()
        event_result.first.return_value = (1,)

        duplicate_result = MagicMock()
        duplicate_result.first.return_value = None

        original_error = Exception("Duplicate RSVP")
        original_error.sqlstate = "23505"

        database_error = IntegrityError(
            "INSERT INTO rsvps",
            {},
            original_error
        )

        connection.execute.side_effect = [
            user_result,
            event_result,
            duplicate_result,
            database_error
        ]

        with pytest.raises(DuplicateRSVPError):
            create_rsvp(user_id=1, event_id=1)

        assert connection.execute.call_count == 4


# Test an unsuccessful RSVP deletion.
def test_cancel_rsvp_delete_failure():
    with patch("app.services.rsvp_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        select_result = MagicMock()
        select_result.mappings.return_value.first.return_value = {
            "rsvp_id": 1,
            "user_id": 1,
            "event_id": 1,
            "status": "going"
        }

        delete_result = MagicMock()
        delete_result.first.return_value = None

        connection.execute.side_effect = [
            select_result,
            delete_result
        ]

        with pytest.raises(RSVPNotFoundError):
            cancel_rsvp(user_id=1, rsvp_id=1)

        assert connection.execute.call_count == 2
