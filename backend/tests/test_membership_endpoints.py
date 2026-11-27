from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.memberships import router
from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)
from app.services.membership_service import (
    MembershipError,
    DuplicateMembershipError,
    OrganizationNotFoundError,
    MembershipNotFoundError,
    MembershipForbiddenError,
)

app = FastAPI()
app.include_router(router)

client = TestClient(app)

@pytest.fixture
def authenticated():
    app.dependency_overrides[get_current_user] = lambda: (
        AuthenticatedUser(
            user_id=1,
            email="student@example.com",
            role="student",
        )
    )

    yield

    app.dependency_overrides.clear()

def test_join_unauthenticated():
    response = client.post(
        "/memberships/",
        json={"organization_id": 1},
    )

    assert response.status_code == 401

def test_join_success(authenticated):
    with patch(
        "app.routers.memberships.join_organization"
    ) as mock_join:

        mock_join.return_value = {
            "membership_id": 1,
            "user_id": 1,
            "organization_id": 2,
            "position": "Member",
            "joined_at": datetime.now(timezone.utc),
        }

        response = client.post(
            "/memberships/",
            json={"organization_id": 2},
        )

        assert response.status_code == 201
        assert response.json()["user_id"] == 1
        assert response.json()["position"] == "Member"

        mock_join.assert_called_once_with(
            user_id=1,
            organization_id=2,
        )

def test_join_duplicate(authenticated):
    with patch(
        "app.routers.memberships.join_organization"
    ) as mock_join:

        mock_join.side_effect = DuplicateMembershipError(
            "Membership already exists."
        )

        response = client.post(
            "/memberships/",
            json={"organization_id": 2},
        )

        assert response.status_code == 409

def test_join_missing_organization(authenticated):
    with patch(
        "app.routers.memberships.join_organization"
    ) as mock_join:

        mock_join.side_effect = OrganizationNotFoundError(
            "Organization not found."
        )

        response = client.post(
            "/memberships/",
            json={"organization_id": 999},
        )

        assert response.status_code == 404

def test_join_invalid_organization_id(authenticated):
    response = client.post(
        "/memberships/",
        json={"organization_id": -1},
    )

    assert response.status_code == 422

def test_leave_unauthenticated():
    response = client.delete("/memberships/1")

    assert response.status_code == 401

def test_leave_success(authenticated):
    with patch(
        "app.routers.memberships.leave_organization"
    ) as mock_leave:

        mock_leave.return_value = {
            "message": "Successfully left organization.",
            "membership_id": 1,
            "user_id": 1,
        }

        response = client.delete("/memberships/1")

        assert response.status_code == 200
        assert response.json()["membership_id"] == 1

        mock_leave.assert_called_once_with(
            user_id=1,
            membership_id=1,
        )

def test_leave_another_users_membership(authenticated):
    with patch(
        "app.routers.memberships.leave_organization"
    ) as mock_leave:

        mock_leave.side_effect = MembershipForbiddenError(
            "Access denied."
        )

        response = client.delete("/memberships/2")

        assert response.status_code == 403

def test_leave_missing_membership(authenticated):
    with patch(
        "app.routers.memberships.leave_organization"
    ) as mock_leave:

        mock_leave.side_effect = MembershipNotFoundError(
            "Membership not found."
        )

        response = client.delete("/memberships/999")

        assert response.status_code == 404

def test_leave_leadership_position(authenticated):
    with patch(
        "app.routers.memberships.leave_organization"
    ) as mock_leave:

        mock_leave.side_effect = MembershipError(
            "Leadership positions must be transferred before leaving."
        )

        response = client.delete("/memberships/1")

        assert response.status_code == 409
