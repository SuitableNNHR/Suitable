# SP-30 Red Campus Companion — Backend

## Project Overview

The Red Campus Companion backend provides a centralized REST API for accessing campus resources, student organizations, events, dining information, shuttle schedules, and personalized student services.

The backend is developed using FastAPI and integrates with a PostgreSQL database hosted through Supabase. It is designed to support frontend integration and AWS-based authentication.

## Technology Stack

- Python 3.14
- FastAPI
- Uvicorn
- PostgreSQL
- Supabase
- SQLAlchemy
- Psycopg
- Pydantic
- Pytest
- Git and GitHub

## Implemented Features

### Campus Information

- Campus event retrieval and filtering
- Student organization information
- Campus building information
- Dining hall information
- Dining menu retrieval and filtering
- Shuttle routes
- Shuttle stops
- Shuttle schedules

### Personalized Student Services

- Student profile retrieval
- Event RSVP creation and cancellation
- Organization membership registration and cancellation
- Notification retrieval
- Notification read-status updates

### Security and Validation

- Authentication dependency framework
- Role-based authorization framework
- User-specific resource ownership restrictions
- Pydantic request and response validation
- Parameterized SQL queries
- Duplicate RSVP and membership prevention
- CORS configuration for local frontend development
- HTTP error handling

## Backend Architecture

The backend follows a modular architecture that separates API routing, database connectivity, business logic, validation, and security.

```text
backend/
├── app/
│   ├── main.py
│   ├── database/
│   │   └── connection.py
│   ├── routers/
│   ├── schemas/
│   ├── security/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   └── authorization.py
│   └── services/
│       ├── membership_service.py
│       └── rsvp_service.py
├── tests/
├── docs/
├── requirements.txt
└── README.md
```

### Architecture Components

| Component | Responsibility |
|---|---|
| Routers | HTTP endpoints and request handling |
| Database | PostgreSQL connection management |
| Schemas | Request and response validation |
| Security | Authentication and authorization dependencies |
| Services | Business logic and database transactions |
| Tests | Automated functionality and security verification |

## Database Integration

The backend supports the following 12 PostgreSQL tables:

1. Users
2. Organizations
3. Memberships
4. Events
5. RSVPs
6. Notifications
7. Buildings
8. Dining halls
9. Menu items
10. Shuttle routes
11. Shuttle stops
12. Shuttle schedules

Database credentials are managed through environment variables and must not be committed to source control.

## Installation and Setup

### 1. Clone the repository

Clone the team GitHub repository and navigate to the backend directory.

```bash
cd Suitable-1/backend
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the virtual environment

Windows Command Prompt:

```bat
venv\Scripts\activate.bat
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

macOS or Linux:

```bash
source venv/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file inside the backend directory.

```env
DATABASE_URL=postgresql+psycopg://USERNAME:PASSWORD@HOST:PORT/DATABASE
```

Replace the placeholder values with authorized database connection information.

Never commit the `.env` file or expose database credentials.

### 6. Start the backend server

```bash
python -m uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

## Interactive API Documentation

FastAPI automatically generates interactive API documentation.

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- OpenAPI specification: http://127.0.0.1:8000/openapi.json

Additional API documentation is provided in `docs/API_REFERENCE.md`.

## Automated Testing

Run the complete automated test suite from the backend directory:

```bash
python -m pytest tests/ -v
```

### Current Test Results

| Test Category | Passing Tests |
|---|---:|
| RSVP service tests | 9 |
| Membership service tests | 10 |
| Schema validation tests | 8 |
| Authentication tests | 4 |
| Role-based authorization tests | 5 |
| RSVP write endpoint tests | 9 |
| Membership write endpoint tests | 10 |
| Notification endpoint tests | 9 |
| Private profile endpoint tests | 7 |
| Protected read endpoint tests | 12 |
| CORS tests | 12 |
| **Total** | **95** |

The automated test suite verifies business logic, request validation, HTTP response handling, authentication requirements, ownership restrictions, and CORS configuration.

Database-dependent automated tests use mocked database operations. Authentication-dependent tests use simulated authenticated identities where appropriate.

These tests do not replace live database or end-to-end integration testing.

## Authentication Status

The backend includes a centralized authentication dependency designed for AWS authentication integration.

Protected endpoints currently reject unauthenticated requests with HTTP 401. Bearer-token requests return HTTP 503 until the authentication provider is configured.

The backend does not currently verify real AWS-issued tokens.

## Frontend Integration

The backend currently permits the following local development origins:

- http://localhost:3000
- http://127.0.0.1:3000
- http://localhost:5173
- http://127.0.0.1:5173

These origins may be updated once the frontend deployment configuration is finalized.

Additional integration instructions are provided in `docs/INTEGRATION_GUIDE.md`.

## Current Development Status

### Completed

- Database connectivity
- Campus information retrieval APIs
- RSVP business logic
- Membership business logic
- Notification management
- Response schema implementation
- Authentication and authorization preparation
- Resource ownership restrictions
- Automated backend testing
- Local CORS configuration

### Pending Integration

- AWS token verification
- Authenticated identity mapping to database users
- Frontend integration
- Live database integration testing
- End-to-end system testing
- Final deployment configuration
- Team confirmation of privacy and membership leadership rules

## Project Scope

This application is a senior project prototype. Campus information is managed through the project's PostgreSQL database rather than official university API integrations.

Shuttle information represents stored routes, stops, and schedules rather than real-time vehicle tracking.

## Project

SP-30 — Red Campus Companion

Kennesaw State University — Senior Project