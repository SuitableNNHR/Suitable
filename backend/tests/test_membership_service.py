import pytest
from unittest.mock import MagicMock, patch
from sqlalchemy.exc import IntegrityError

from app.services.membership_service import (
    join_organization,
    leave_organization,
    MembershipError,
    UserNotFoundError,
    OrganizationNotFoundError,
    DuplicateMembershipError,
    MembershipNotFoundError,
    MembershipForbiddenError,
)


# Test joining with a nonexistent user.
def test_join_invalid_user():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.first.return_value = None

        with pytest.raises(UserNotFoundError):
            join_organization(user_id=999999, organization_id=1)

        assert connection.execute.call_count == 1


# Test joining a nonexistent organization.
def test_join_invalid_organization():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        organization_result = MagicMock()
        organization_result.first.return_value = None

        connection.execute.side_effect = [
            user_result,
            organization_result
        ]

        with pytest.raises(OrganizationNotFoundError):
            join_organization(user_id=1, organization_id=999999)

        assert connection.execute.call_count == 2


# Test preventing duplicate memberships.
def test_join_duplicate_membership():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        existing_result = MagicMock()
        existing_result.first.return_value = (1,)

        connection.execute.side_effect = [
            existing_result,
            existing_result,
            existing_result
        ]

        with pytest.raises(DuplicateMembershipError):
            join_organization(user_id=1, organization_id=1)

        assert connection.execute.call_count == 3


# Test successfully joining an organization.
def test_join_organization_success():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        organization_result = MagicMock()
        organization_result.first.return_value = (1,)

        duplicate_result = MagicMock()
        duplicate_result.first.return_value = None

        insert_result = MagicMock()
        insert_result.mappings.return_value.one.return_value = {
            "membership_id": 1,
            "user_id": 1,
            "organization_id": 1,
            "position": "Member"
        }

        connection.execute.side_effect = [
            user_result,
            organization_result,
            duplicate_result,
            insert_result
        ]

        result = join_organization(user_id=1, organization_id=1)

        assert result["membership_id"] == 1
        assert result["user_id"] == 1
        assert result["organization_id"] == 1
        assert result["position"] == "Member"
        assert connection.execute.call_count == 4


# Test database-level duplicate membership error handling.
def test_join_membership_integrity_error():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        user_result = MagicMock()
        user_result.first.return_value = (1,)

        organization_result = MagicMock()
        organization_result.first.return_value = (1,)

        duplicate_result = MagicMock()
        duplicate_result.first.return_value = None

        original_error = Exception("Duplicate membership")
        original_error.sqlstate = "23505"

        database_error = IntegrityError(
            "INSERT INTO memberships",
            {},
            original_error
        )

        connection.execute.side_effect = [
            user_result,
            organization_result,
            duplicate_result,
            database_error
        ]

        with pytest.raises(DuplicateMembershipError):
            join_organization(user_id=1, organization_id=1)

        assert connection.execute.call_count == 4

# Test leaving a nonexistent membership.
def test_leave_nonexistent_membership():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.mappings.return_value.first.return_value = None

        with pytest.raises(MembershipNotFoundError):
            leave_organization(user_id=1, membership_id=999999)

        assert connection.execute.call_count == 1

# Test removing another user's membership.
def test_leave_unauthorized_membership():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.mappings.return_value.first.return_value = {
            "membership_id": 1,
            "user_id": 2,
            "organization_id": 1,
            "position": "Member"
        }

        with pytest.raises(MembershipForbiddenError):
            leave_organization(user_id=1, membership_id=1)

        assert connection.execute.call_count == 1

# Test protecting leadership positions.
def test_leave_leadership_membership():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        connection.execute.return_value.mappings.return_value.first.return_value = {
            "membership_id": 1,
            "user_id": 1,
            "organization_id": 1,
            "position": "President"
        }

        with pytest.raises(
            MembershipError,
            match="Leadership positions must be transferred before leaving."
        ):
            leave_organization(user_id=1, membership_id=1)

        assert connection.execute.call_count == 1

# Test successfully leaving an organization.
def test_leave_organization_success():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        select_result = MagicMock()
        select_result.mappings.return_value.first.return_value = {
            "membership_id": 1,
            "user_id": 1,
            "organization_id": 1,
            "position": "Member"
        }

        delete_result = MagicMock()
        delete_result.first.return_value = (1,)

        connection.execute.side_effect = [
            select_result,
            delete_result
        ]

        result = leave_organization(user_id=1, membership_id=1)

        assert result["message"] == "Successfully left organization."
        assert result["membership_id"] == 1
        assert result["user_id"] == 1
        assert connection.execute.call_count == 2

# Test an unsuccessful membership deletion.
def test_leave_membership_delete_failure():
    with patch("app.services.membership_service.engine") as mock_engine:
        connection = MagicMock()
        mock_engine.begin.return_value.__enter__.return_value = connection

        select_result = MagicMock()
        select_result.mappings.return_value.first.return_value = {
            "membership_id": 1,
            "user_id": 1,
            "organization_id": 1,
            "position": "Member"
        }

        delete_result = MagicMock()
        delete_result.first.return_value = None

        connection.execute.side_effect = [
            select_result,
            delete_result
        ]

        with pytest.raises(MembershipNotFoundError):
            leave_organization(user_id=1, membership_id=1)

        assert connection.execute.call_count == 2
