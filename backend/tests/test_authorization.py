from fastapi import FastAPI, Depends
from fastapi.testclient import TestClient

from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

from app.security.authorization import require_roles

app = FastAPI()

@app.get("/student-only")
def student_endpoint(
    user: AuthenticatedUser = Depends(
        require_roles("student")
    )
):
    return {"message": "Access granted."}

client = TestClient(app)

def test_missing_authentication():
    response = client.get("/student-only")

    assert response.status_code == 401

def test_authentication_not_configured():
    response = client.get(
        "/student-only",
        headers={"Authorization": "Bearer test-token"}
    )

    assert response.status_code == 503

def test_allowed_role():
    app.dependency_overrides[get_current_user] = lambda: (
        AuthenticatedUser(
            user_id=1,
            email="student@example.com",
            role="student"
        )
    )

    try:
        response = client.get("/student-only")

        assert response.status_code == 200
        assert response.json()["message"] == "Access granted."

    finally:
        app.dependency_overrides.clear()

def test_forbidden_role():
    app.dependency_overrides[get_current_user] = lambda: (
        AuthenticatedUser(
            user_id=2,
            email="test@example.com",
            role="guest"
        )
    )

    try:
        response = client.get("/student-only")

        assert response.status_code == 403
        assert response.json()["detail"] == (
            "Insufficient permissions."
        )

    finally:
        app.dependency_overrides.clear()

def test_unknown_role():
    app.dependency_overrides[get_current_user] = lambda: (
        AuthenticatedUser(
            user_id=3,
            email="test@example.com",
            role="unknown"
        )
    )

    try:
        response = client.get("/student-only")

        assert response.status_code == 403

    finally:
        app.dependency_overrides.clear()
