from fastapi import FastAPI, Depends
from fastapi.testclient import TestClient

from app.security.auth import (
    get_current_user,
    AuthenticatedUser
)

app = FastAPI()

@app.get("/protected")
def protected_endpoint(
    user: AuthenticatedUser = Depends(get_current_user)
):
    return {"user_id": user.user_id}


client = TestClient(app)

# Test a request without authentication.
def test_missing_token():
    response = client.get("/protected")

    assert response.status_code == 401
    assert response.json()["detail"] == "Authentication required."
    assert response.headers["WWW-Authenticate"] == "Bearer"

# Test a request with an unsupported authentication scheme.
def test_invalid_authentication_scheme():
    response = client.get(
        "/protected",
        headers={"Authorization": "Basic test"}
    )

    assert response.status_code == 401

# Test a Bearer token before AWS is configured.
def test_authentication_not_configured():
    response = client.get(
        "/protected",
        headers={"Authorization": "Bearer test-token"}
    )

    assert response.status_code == 503
    assert response.json()["detail"] == (
        "Authentication service is not configured."
    )

# Simulate a successfully authenticated user.
def test_authenticated_user():
    app.dependency_overrides[get_current_user] = lambda: (
        AuthenticatedUser(
            user_id=1,
            email="test@example.com",
            role="student"
        )
    )

    try:
        response = client.get("/protected")

        assert response.status_code == 200
        assert response.json()["user_id"] == 1

    finally:
        app.dependency_overrides.clear()
