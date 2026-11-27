from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.rsvps import router
from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)
from app.services.rsvp_service import (
    DuplicateRSVPError,
    EventNotFoundError,
    RSVPNotFoundError,
    RSVPForbiddenError,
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

def test_create_rsvp_unauthenticated():
    response = client.post(
        "/rsvps/",
        json={"event_id": 1},
    )

    assert response.status_code == 401

def test_create_rsvp_success(authenticated):
    with patch(
        "app.routers.rsvps.create_rsvp"
    ) as mock_create:

        mock_create.return_value = {
            "rsvp_id": 1,
            "user_id": 1,
            "event_id": 2,
            "status": "going",
            "created_at": datetime.now(timezone.utc),
        }

        response = client.post(
            "/rsvps/",
            json={"event_id": 2},
        )

        assert response.status_code == 201
        assert response.json()["user_id"] == 1
        assert response.json()["status"] == "going"

        mock_create.assert_called_once_with(
            user_id=1,
            event_id=2,
        )

def test_create_duplicate_rsvp(authenticated):
    with patch(
        "app.routers.rsvps.create_rsvp"
    ) as mock_create:

        mock_create.side_effect = DuplicateRSVPError(
            "RSVP already exists."
        )

        response = client.post(
            "/rsvps/",
            json={"event_id": 2},
        )

        assert response.status_code == 409

def test_create_rsvp_missing_event(authenticated):
    with patch(
        "app.routers.rsvps.create_rsvp"
    ) as mock_create:

        mock_create.side_effect = EventNotFoundError(
            "Event not found."
        )

        response = client.post(
            "/rsvps/",
            json={"event_id": 999},
        )

        assert response.status_code == 404

def test_create_rsvp_invalid_event_id(authenticated):
    response = client.post(
        "/rsvps/",
        json={"event_id": -1},
    )

    assert response.status_code == 422

def test_cancel_rsvp_unauthenticated():
    response = client.delete("/rsvps/1")

    assert response.status_code == 401

def test_cancel_rsvp_success(authenticated):
    with patch(
        "app.routers.rsvps.cancel_rsvp"
    ) as mock_cancel:

        mock_cancel.return_value = {
            "message": "RSVP canceled successfully.",
            "rsvp_id": 1,
            "user_id": 1,
        }

        response = client.delete("/rsvps/1")

        assert response.status_code == 200
        assert response.json()["rsvp_id"] == 1

        mock_cancel.assert_called_once_with(
            user_id=1,
            rsvp_id=1,
        )

def test_cancel_another_users_rsvp(authenticated):
    with patch(
        "app.routers.rsvps.cancel_rsvp"
    ) as mock_cancel:

        mock_cancel.side_effect = RSVPForbiddenError(
            "Access denied."
        )

        response = client.delete("/rsvps/2")

        assert response.status_code == 403

def test_cancel_missing_rsvp(authenticated):
    with patch(
        "app.routers.rsvps.cancel_rsvp"
    ) as mock_cancel:

        mock_cancel.side_effect = RSVPNotFoundError(
            "RSVP not found."
        )

        response = client.delete("/rsvps/999")

        assert response.status_code == 404
