from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.rsvps import router as rsvp_router
from app.routers.memberships import router as membership_router

from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

app = FastAPI()
app.include_router(rsvp_router)
app.include_router(membership_router)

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

@pytest.fixture
def rsvp():
    return {
        "rsvp_id": 1,
        "user_id": 1,
        "event_id": 2,
        "status": "going",
        "created_at": datetime.now(timezone.utc),
    }

@pytest.fixture
def membership():
    return {
        "membership_id": 1,
        "user_id": 1,
        "organization_id": 2,
        "position": "Member",
        "joined_at": datetime.now(timezone.utc),
    }

@pytest.mark.parametrize("endpoint", [
    "/rsvps/",
    "/rsvps/1",
    "/memberships/",
    "/memberships/1",
])
def test_unauthenticated_reads(endpoint):
    response = client.get(endpoint)
    assert response.status_code == 401

def test_list_own_rsvps(authenticated, rsvp):
    with patch("app.routers.rsvps.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value = [rsvp]

        response = client.get("/rsvps/")

        assert response.status_code == 200
        assert response.json()[0]["user_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert "WHERE user_id = :user_id" in str(query)

def test_rsvp_event_filter(authenticated):
    with patch("app.routers.rsvps.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value = []

        response = client.get("/rsvps/?event_id=2")

        assert response.status_code == 200

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["event_id"] == 2
        assert "event_id = :event_id" in str(query)

def test_get_own_rsvp(authenticated, rsvp):
    with patch("app.routers.rsvps.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value.first.return_value = rsvp

        response = client.get("/rsvps/1")

        assert response.status_code == 200
        assert response.json()["rsvp_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["rsvp_id"] == 1
        assert "AND user_id = :user_id" in str(query)

def test_get_another_users_rsvp(authenticated):
    with patch("app.routers.rsvps.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value.first.return_value = None

        response = client.get("/rsvps/2")

        assert response.status_code == 404

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["rsvp_id"] == 2
        assert "AND user_id = :user_id" in str(query)

def test_list_own_memberships(authenticated, membership):
    with patch("app.routers.memberships.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value = [membership]

        response = client.get("/memberships/")

        assert response.status_code == 200
        assert response.json()[0]["user_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert "WHERE user_id = :user_id" in str(query)

def test_membership_organization_filter(authenticated):
    with patch("app.routers.memberships.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value = []

        response = client.get(
            "/memberships/?organization_id=2"
        )

        assert response.status_code == 200

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["organization_id"] == 2
        assert "organization_id = :organization_id" in str(query)

def test_get_own_membership(authenticated, membership):
    with patch("app.routers.memberships.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value.first.return_value = membership

        response = client.get("/memberships/1")

        assert response.status_code == 200
        assert response.json()["membership_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["membership_id"] == 1
        assert "AND user_id = :user_id" in str(query)

def test_get_another_users_membership(authenticated):
    with patch("app.routers.memberships.engine") as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value.first.return_value = None

        response = client.get("/memberships/2")

        assert response.status_code == 404

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["membership_id"] == 2
        assert "AND user_id = :user_id" in str(query)
