import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

@pytest.mark.parametrize("origin", [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
])
def test_allowed_origin(origin):
    response = client.options(
        "/rsvps/",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.status_code == 200
    assert response.headers[
        "access-control-allow-origin"
    ] == origin

def test_disallowed_origin():
    response = client.options(
        "/rsvps/",
        headers={
            "Origin": "https://unapproved.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers

def test_authorization_header_allowed():
    response = client.options(
        "/rsvps/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": (
                "Authorization, Content-Type"
            ),
        },
    )

    assert response.status_code == 200

    allowed_headers = response.headers[
        "access-control-allow-headers"
    ].lower()

    assert "authorization" in allowed_headers
    assert "content-type" in allowed_headers

@pytest.mark.parametrize("method", [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
])
def test_allowed_methods(method):
    response = client.options(
        "/rsvps/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": method,
        },
    )

    assert response.status_code == 200

    assert method in response.headers[
        "access-control-allow-methods"
    ]

def test_disallowed_method():
    response = client.options(
        "/rsvps/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "TRACE",
        },
    )

    assert response.status_code == 400
