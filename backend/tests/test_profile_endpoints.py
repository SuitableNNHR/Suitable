from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.user_profiles import router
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
def profile():
    return {
        "user_id": 1,
        "first_name": "Test",
        "last_name": "Student",
        "email": "student@example.com",
        "role": "student",
        "created_at": datetime.now(timezone.utc),
    }

def test_my_profile_unauthenticated():
    response = client.get("/profiles/me")

    assert response.status_code == 401

def test_profile_by_id_unauthenticated():
    response = client.get("/profiles/1")

    assert response.status_code == 401

def test_get_my_profile(authenticated, profile):
    with patch(
        "app.routers.user_profiles.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = profile

        response = client.get("/profiles/me")

        assert response.status_code == 200
        assert response.json()["user_id"] == 1
        assert response.json()["email"] == "student@example.com"

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1
        assert "WHERE user_id = :user_id" in str(query)

def test_get_own_profile_by_id(authenticated, profile):
    with patch(
        "app.routers.user_profiles.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = profile

        response = client.get("/profiles/1")

        assert response.status_code == 200
        assert response.json()["user_id"] == 1

        query, params = connection.execute.call_args.args

        assert params["user_id"] == 1

def test_get_another_users_profile(authenticated):
    with patch(
        "app.routers.user_profiles.engine"
    ) as mock_engine:

        response = client.get("/profiles/2")

        assert response.status_code == 403
        assert response.json()["detail"] == (
            "You cannot access another user's profile."
        )

        mock_engine.connect.assert_not_called()

def test_profile_not_found(authenticated):
    with patch(
        "app.routers.user_profiles.engine"
    ) as mock_engine:

        connection = mock_engine.connect.return_value.__enter__.return_value
        result = connection.execute.return_value
        result.mappings.return_value.first.return_value = None

        response = client.get("/profiles/me")

        assert response.status_code == 404

def test_public_user_directory_removed(authenticated):
    response = client.get("/profiles/")

    assert response.status_code == 404
