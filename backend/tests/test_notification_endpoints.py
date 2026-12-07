from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.notifications import router
from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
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

@pytest.fixture
def notification():
    return {
        "notification_id": 1,
        "user_id": 1,
        "title": "Campus Event",
        "message": "An event is coming up.",
        "notification_type": "event",
        "is_read": False,
        "created_at": datetime.now(timezone.utc),
    }

def test_list_unauthenticated():
    response = client.get("/notifications/")
    assert response.status_code == 401

def test_get_unauthenticated():
    response = client.get("/notifications/1")
    assert response.status_code == 401

def test_mark_read_unauthenticated():
    response = client.patch("/notifications/1/read")
    assert response.status_code == 401

def test_list_own_notifications(authenticated, notification):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value = [notification]

        response = client.get("/notifications/")

        assert response.status_code == 200
        assert response.json()[0]["user_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert "WHERE user_id = :user_id" in str(query)

def test_notification_read_filter(authenticated):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        connection.execute.return_value.mappings.return_value = []

        response = client.get(
            "/notifications/?is_read=false"
        )

        assert response.status_code == 200

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["is_read"] is False
        assert "is_read = :is_read" in str(query)

def test_get_own_notification(authenticated, notification):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = notification

        response = client.get("/notifications/1")

        assert response.status_code == 200
        assert response.json()["notification_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["notification_id"] == 1
        assert "AND user_id = :user_id" in str(query)

def test_get_another_users_notification(authenticated):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = None

        response = client.get("/notifications/2")

        assert response.status_code == 404

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["notification_id"] == 2
        assert "AND user_id = :user_id" in str(query)

def test_mark_own_notification_read(authenticated, notification):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        notification["is_read"] = True

        connection = mock_engine.begin.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = notification

        response = client.patch("/notifications/1/read")

        assert response.status_code == 200
        assert response.json()["is_read"] is True

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["notification_id"] == 1
        assert "AND user_id = :user_id" in str(query)

def test_mark_another_users_notification_read(authenticated):
    with patch(
        "app.routers.notifications.engine"
    ) as mock_engine:

        connection = mock_engine.begin.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = None

        response = client.patch("/notifications/2/read")

        assert response.status_code == 404

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert params["notification_id"] == 2
        assert "AND user_id = :user_id" in str(query)
