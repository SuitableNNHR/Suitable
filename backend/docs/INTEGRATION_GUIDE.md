# SP-30 Red Campus Companion — Integration Guide

Backend API version: 0.1.0

## 1. Current status

The FastAPI backend supports 12 PostgreSQL tables hosted on Supabase. The planned automated test suite has 95 passing tests, as reported by the backend developer. Database-dependent tests use mocks and authenticated tests use simulated identities. Real AWS authentication and end-to-end integration remain pending.

See [Backend README](../README.md) for installation and [API Reference](API_REFERENCE.md) for endpoint contracts.

## 2. Local backend setup

From the repository's backend directory, using Windows Command Prompt:

```bat
python -m venv venv
venv\Scripts\activate.bat
python -m pip install -r requirements.txt
```

Create a local `.env` containing an authorized `DATABASE_URL`. Do not commit credentials or share them with the browser frontend.

```bat
python -m uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- OpenAPI: `http://127.0.0.1:8000/openapi.json`

## 3. Frontend integration — Nadia

Configure the frontend's API base URL using its existing environment configuration. Keep API calls centralized where practical. The browser should communicate with FastAPI, not use backend database credentials.

The current CORS allowlist is:

- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://localhost:5173`
- `http://127.0.0.1:5173`

Confirm the actual frontend origin before deployment. Authorization and Content-Type headers are allowed. Cookie credentials are currently disabled. CORS is not authentication.

### Public campus information

| Feature | GET endpoint | Optional query filters |
|---|---|---|
| Events | `/events/` | `organization_id`, `event_date` |
| Organizations | `/organizations/` | None |
| Buildings | `/buildings/` | None |
| Dining halls | `/dining-halls/` | None |
| Menu items | `/menu-items/` | `dining_hall_id`, `menu_date`, `category`, `is_available` |
| Shuttle routes | `/shuttle-routes/` | None |
| Shuttle stops | `/shuttle-stops/` | `route_id` |
| Shuttle schedules | `/shuttle-schedules/` | `route_id`, `stop_id`, `day_of_week` |

These list endpoints can be integrated before AWS authentication is finished. Each also has a corresponding single-record GET endpoint; consult the API reference for its path parameter.

Example JavaScript (framework independent):

```javascript
const API_BASE = "http://127.0.0.1:8000";

async function apiRequest(path, { token, headers, ...options } = {}) {
  const requestHeaders = new Headers(headers);
  if (options.body != null) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: requestHeaders,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(`API request failed (${response.status})`);
    error.status = response.status;
    error.detail = data?.detail;
    throw error;
  }
  return data;
}

const events = await apiRequest("/events/");
const stops = await apiRequest("/shuttle-stops/?route_id=1");
```

The example is a proposed integration pattern, not a change to the existing frontend. Adapt it to the team's framework and token lifecycle.

### Protected student features

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/profiles/me` | Current student's profile |
| GET | `/profiles/{user_id}` | Own profile by ID |
| GET | `/rsvps/` | Own RSVPs; optional `event_id` |
| GET | `/rsvps/{rsvp_id}` | Own RSVP |
| POST | `/rsvps/` | Create RSVP |
| DELETE | `/rsvps/{rsvp_id}` | Cancel RSVP |
| GET | `/memberships/` | Own memberships; optional `organization_id` |
| GET | `/memberships/{membership_id}` | Own membership |
| POST | `/memberships/` | Join organization |
| DELETE | `/memberships/{membership_id}` | Leave organization |
| GET | `/notifications/` | Own notifications; optional `is_read` |
| GET | `/notifications/{notification_id}` | Own notification |
| PATCH | `/notifications/{notification_id}/read` | Mark own notification read |

After authentication integration, send `Authorization: Bearer <verified-provider-token>` using the agreed token type. The backend determines the user ID from the verified identity; do not supply a user ID in RSVP or membership creation requests.

```javascript
// These calls require completed AWS authentication integration.
await apiRequest("/profiles/me", { token });
await apiRequest("/rsvps/", {
  method: "POST", token,
  body: JSON.stringify({ event_id: 2 }),
});
await apiRequest("/memberships/", {
  method: "POST", token,
  body: JSON.stringify({ organization_id: 2 }),
});
await apiRequest("/notifications/1/read", { method: "PATCH", token });
```

IDs are illustrative; use actual records. RSVP creation currently creates `going` status. Status updates are not implemented. Cancellation uses the RSVP ID, and leaving an organization uses the membership ID, not the event or organization ID.

### Frontend error handling

| Status | Suggested handling |
|---|---|
| 200 / 201 | Update UI with returned data |
| 401 | Prompt for authentication or refresh according to provider flow |
| 403 | Display permission-denied message |
| 404 | Display missing or inaccessible record |
| 409 | Display duplicate or business-rule conflict |
| 422 | Display validation feedback; `detail` may be an array |
| 500 | Display generic server error |
| 503 | Authentication service not configured or unavailable; do not treat as successful login |

Handle loading, empty lists, network failures and nullable response fields. Dates use ISO-style strings, times are serialized strings, and RSVP response status is `going` or `interested`. Shuttle schedules are stored timetable data, not live vehicle positions.

## 4. AWS authentication integration — Rutu and backend developer

The current integration point is `app/security/auth.py`, specifically `get_current_user`. It returns an `AuthenticatedUser` model containing `user_id`, `email`, and `role` after successful authentication is implemented.

Current behavior is deliberately fail-closed:

- Missing or unsupported authentication: HTTP 401.
- Bearer token supplied: HTTP 503 until provider verification is configured.
- No real token is accepted by the current placeholder.

Confirm the AWS identity provider, issuer, application/client identifier, token type, signing algorithms, and expected claims with the authentication developer. Do not assume Cognito or a particular token type without confirmation.

Recommended implementation requirements:

1. Verify the token signature against trusted provider keys and an explicitly allowed algorithm; handle key rotation safely.
2. Validate issuer, expiration, applicable audience/client identifier, token type and other provider-required claims. Reject invalid tokens; distinguish provider outages from invalid credentials.
3. Resolve the verified stable external identity to a local database user. Agree on the identity mapping and account provisioning strategy before changing the database. Do not trust a client-supplied user ID or role, or rely solely on an unverified email.
4. Obtain the local user's role from an authoritative source and return `AuthenticatedUser`.
5. Preserve the existing ownership restrictions and use `require_roles` in `app/security/authorization.py` when the team defines role-specific permissions. Only the student role has been confirmed so far.
6. Keep configuration and secrets server-side. Never log tokens or passwords. Use HTTPS outside local development.
7. Add tests for valid, expired, malformed, wrong-issuer, wrong-client/audience and wrong-token-type cases, missing local users, and cross-user access. Use provider-appropriate validation rules.

The existing `POST /users/register` route is a prototype validation endpoint, not a complete account provisioning or AWS registration flow. Do not use it as proof of account creation. Agree on whether to replace, remove, or integrate it with the AWS registration workflow.

## 5. Database coordination

The backend uses SQLAlchemy and Psycopg with Supabase PostgreSQL. Preserve unique constraints on `(user_id, event_id)` for RSVPs and `(user_id, organization_id)` for memberships. Coordinate schema migrations and identity mapping with the database owner. Do not run destructive tests against the shared database.

## 6. Team decisions requiring confirmation

- Actual frontend development and deployment origins.
- AWS provider configuration, token type, identity mapping and registration flow.
- Whether private RSVP and membership data need separate authorized attendee or organization roster endpoints.
- Whether non-member leadership positions must be transferred before leaving an organization (current provisional rule).
- Whether additional roles or administrative endpoints are required.
- Deployment settings and a safe integration-test database.

## 7. Integration acceptance checklist

- [ ] Confirm backend starts and `/health` responds.
- [ ] Connect public frontend screens and verify filters and nullable fields.
- [ ] Confirm browser CORS behavior from the actual frontend origin.
- [ ] Complete real AWS token verification and local identity mapping.
- [ ] Verify login, logout and token expiration handling in the frontend.
- [ ] Verify profile, RSVP, membership and notification flows with two distinct test users.
- [ ] Confirm duplicate prevention and cross-user access denial against a controlled test database.
- [ ] Run `python -m pytest tests/ -v` and add integration tests.
- [ ] Review environment configuration, secrets handling and deployment settings.
- [ ] Update API documentation and merge through the team's agreed Git workflow.

## 8. Handoff summary

The backend developer's independent implementation is ready for integration work, not production deployment. Public campus information can be connected now; protected features require the real authentication implementation. The examples and proposed integration decisions in this guide must be reconciled with the actual frontend and AWS configuration.
