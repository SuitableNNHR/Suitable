# SP-30 Red Campus Companion — API Reference

API version: `0.1.0` · OpenAPI 3.1.0

## Overview

Local base URL: `http://127.0.0.1:8000`

Interactive documentation: `/docs`, `/redoc`. Machine-readable specification: `/openapi.json`.

This reference covers 32 operations (13 Bearer-protected). Endpoint paths, parameters and schemas are derived from the exported OpenAPI specification. Runtime notes below reflect the previously implemented and tested backend behavior, not additional OpenAPI declarations.

## Authentication and runtime limitations

Protected requests require `Authorization: Bearer <access_token>`. AWS verification is not configured yet: missing credentials return 401 and Bearer credentials return 503. Automated tests simulate authenticated identities. Do not use mock identities in production. The registration endpoint is a prototype, not a working AWS registration flow.

## Endpoint summary

| Method | Path | Authentication | Success | Response |
|---|---|---|---|---|
| POST | `/users/register` | None declared | 201 | unspecified |
| GET | `/health` | None declared | 200 | unspecified |
| GET | `/profiles/me` | Bearer | 200 | UserProfileResponse |
| GET | `/profiles/{user_id}` | Bearer | 200 | UserProfileResponse |
| GET | `/events/` | None declared | 200 | array of EventResponse |
| GET | `/events/{event_id}` | None declared | 200 | EventResponse |
| GET | `/organizations/` | None declared | 200 | array of OrganizationResponse |
| GET | `/organizations/{organization_id}` | None declared | 200 | OrganizationResponse |
| GET | `/memberships/` | Bearer | 200 | array of MembershipResponse |
| POST | `/memberships/` | Bearer | 201 | MembershipResponse |
| GET | `/memberships/{membership_id}` | Bearer | 200 | MembershipResponse |
| DELETE | `/memberships/{membership_id}` | Bearer | 200 | MembershipLeaveResponse |
| GET | `/rsvps/` | Bearer | 200 | array of RSVPResponse |
| POST | `/rsvps/` | Bearer | 201 | RSVPResponse |
| GET | `/rsvps/{rsvp_id}` | Bearer | 200 | RSVPResponse |
| DELETE | `/rsvps/{rsvp_id}` | Bearer | 200 | RSVPCancelResponse |
| GET | `/notifications/` | Bearer | 200 | array of NotificationResponse |
| GET | `/notifications/{notification_id}` | Bearer | 200 | NotificationResponse |
| PATCH | `/notifications/{notification_id}/read` | Bearer | 200 | NotificationResponse |
| GET | `/buildings/` | None declared | 200 | array of BuildingResponse |
| GET | `/buildings/{building_id}` | None declared | 200 | BuildingResponse |
| GET | `/dining-halls/` | None declared | 200 | array of DiningHallResponse |
| GET | `/dining-halls/{dining_hall_id}` | None declared | 200 | DiningHallResponse |
| GET | `/menu-items/` | None declared | 200 | array of MenuItemResponse |
| GET | `/menu-items/{menu_item_id}` | None declared | 200 | MenuItemResponse |
| GET | `/shuttle-routes/` | None declared | 200 | array of ShuttleRouteResponse |
| GET | `/shuttle-routes/{route_id}` | None declared | 200 | ShuttleRouteResponse |
| GET | `/shuttle-stops/` | None declared | 200 | array of ShuttleStopResponse |
| GET | `/shuttle-stops/{stop_id}` | None declared | 200 | ShuttleStopResponse |
| GET | `/shuttle-schedules/` | None declared | 200 | array of ShuttleScheduleResponse |
| GET | `/shuttle-schedules/{schedule_id}` | None declared | 200 | ShuttleScheduleResponse |
| GET | `/` | None declared | 200 | unspecified |

## Endpoint details

### POST `/users/register`

Register User.

Authentication: None declared.

JSON request body: `UserCreate`. See schema definitions below.

Declared responses: **201** Successful Response, **422** Validation Error.

### GET `/health`

Health Check.

Authentication: None declared.

Declared responses: **200** Successful Response.

### GET `/profiles/me`

Get My Profile.

Authentication: Bearer required.

Declared responses: **200** Successful Response.

### GET `/profiles/{user_id}`

Get User Profile.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `user_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/events/`

Get Events.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `organization_id` | query | integer / null | No |
| `event_date` | query | string / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/events/{event_id}`

Get Event.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `event_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/organizations/`

Get Organizations.

Authentication: None declared.

Declared responses: **200** Successful Response.

### GET `/organizations/{organization_id}`

Get Organization.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `organization_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/memberships/`

Get Memberships.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `organization_id` | query | integer / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### POST `/memberships/`

Post Membership.

Authentication: Bearer required.

JSON request body: `MembershipCreate`. See schema definitions below.

Declared responses: **201** Successful Response, **422** Validation Error.

### GET `/memberships/{membership_id}`

Get Membership.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `membership_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### DELETE `/memberships/{membership_id}`

Delete Membership.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `membership_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/rsvps/`

Get Rsvps.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `event_id` | query | integer / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### POST `/rsvps/`

Post Rsvp.

Authentication: Bearer required.

JSON request body: `RSVPCreate`. See schema definitions below.

Declared responses: **201** Successful Response, **422** Validation Error.

### GET `/rsvps/{rsvp_id}`

Get Rsvp.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `rsvp_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### DELETE `/rsvps/{rsvp_id}`

Delete Rsvp.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `rsvp_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/notifications/`

Get Notifications.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `is_read` | query | boolean / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/notifications/{notification_id}`

Get Notification.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `notification_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### PATCH `/notifications/{notification_id}/read`

Mark Notification As Read.

Authentication: Bearer required.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `notification_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/buildings/`

Get Buildings.

Authentication: None declared.

Declared responses: **200** Successful Response.

### GET `/buildings/{building_id}`

Get Building.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `building_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/dining-halls/`

Get Dining Halls.

Authentication: None declared.

Declared responses: **200** Successful Response.

### GET `/dining-halls/{dining_hall_id}`

Get Dining Hall.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `dining_hall_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/menu-items/`

Get Menu Items.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `dining_hall_id` | query | integer / null | No |
| `menu_date` | query | string (date) / null | No |
| `category` | query | string / null | No |
| `is_available` | query | boolean / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/menu-items/{menu_item_id}`

Get Menu Item.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `menu_item_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/shuttle-routes/`

Get Shuttle Routes.

Authentication: None declared.

Declared responses: **200** Successful Response.

### GET `/shuttle-routes/{route_id}`

Get Shuttle Route.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `route_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/shuttle-stops/`

Get Shuttle Stops.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `route_id` | query | integer / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/shuttle-stops/{stop_id}`

Get Shuttle Stop.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `stop_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/shuttle-schedules/`

Get Shuttle Schedules.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `route_id` | query | integer / null | No |
| `stop_id` | query | integer / null | No |
| `day_of_week` | query | string / null | No |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/shuttle-schedules/{schedule_id}`

Get Shuttle Schedule.

Authentication: None declared.

| Parameter | Location | Type | Required |
|---|---|---|---|
| `schedule_id` | path | integer | Yes |

Declared responses: **200** Successful Response, **422** Validation Error.

### GET `/`

Root.

Authentication: None declared.

Declared responses: **200** Successful Response.

## Example requests

Examples use fictional IDs and local development URLs. Protected examples require completed authentication integration.

```http
GET /events/?organization_id=1&event_date=2026-11-26
GET /menu-items/?dining_hall_id=1&is_available=true
GET /shuttle-schedules/?route_id=1&day_of_week=Monday
```

Create RSVP:

```http
POST /rsvps/
Authorization: Bearer <access_token>
Content-Type: application/json

{"event_id": 2}
```

Join organization:

```http
POST /memberships/
Authorization: Bearer <access_token>
Content-Type: application/json

{"organization_id": 2}
```

Retrieve profile and mark notification read:

```http
GET /profiles/me
Authorization: Bearer <access_token>

PATCH /notifications/1/read
Authorization: Bearer <access_token>
```

## Runtime behavior and error handling

The following notes supplement the exported specification based on prior implementation and testing. Not all runtime errors are explicitly declared in OpenAPI.

| Status | Meaning |
|---|---|
| 200 | Successful retrieval, cancellation, or update |
| 201 | Successful creation response |
| 401 | Authentication required |
| 403 | Insufficient permission, including certain ownership violations |
| 404 | Missing resource or inaccessible protected record |
| 409 | Duplicate RSVP/membership or membership leadership restriction |
| 422 | Request validation error |
| 500 | Unexpected server/database error |
| 503 | Authentication provider not configured |

RSVP creation defaults to `going`; membership creation defaults to `Member`. RSVP and membership deletion use the RSVP or membership record ID, not the event or organization ID. Private lists are scoped to the authenticated user. The leadership restriction and private-by-default membership/RSVP policy are provisional team decisions. No RSVP status-update operation is exposed.

## Schema definitions

Required indicates whether the field appears in the OpenAPI required list. Nullable fields may contain JSON `null`. Dates and times are JSON strings.

### BuildingResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `building_id` | integer | Yes | — |
| `building_name` | string | Yes | — |
| `building_code` | string / null | No | — |
| `address` | string / null | No | — |
| `description` | string / null | No | — |
| `latitude` | number / null | No | — |
| `longitude` | number / null | No | — |
| `created_at` | string (date-time) | Yes | — |

### DiningHallResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `dining_hall_id` | integer | Yes | — |
| `building_id` | integer / null | No | — |
| `name` | string | Yes | — |
| `description` | string / null | No | — |
| `opening_time` | string (time) / null | No | — |
| `closing_time` | string (time) / null | No | — |

### EventResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `event_id` | integer | Yes | — |
| `organization_id` | integer | Yes | — |
| `event_name` | string | Yes | — |
| `description` | string / null | No | — |
| `event_date` | string (date) | Yes | — |
| `event_time` | string (time) | Yes | — |
| `location` | string / null | No | — |
| `created_at` | string (date-time) | Yes | — |

### HTTPValidationError

| Field | Type | Required | Constraints |
|---|---|---|---|
| `detail` | array of ValidationError | No | — |

### MembershipCreate

| Field | Type | Required | Constraints |
|---|---|---|---|
| `organization_id` | integer | Yes | exclusiveMinimum: 0.0 |

### MembershipLeaveResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `message` | string | Yes | — |
| `membership_id` | integer | Yes | — |
| `user_id` | integer | Yes | — |

### MembershipResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `membership_id` | integer | Yes | — |
| `user_id` | integer | Yes | — |
| `organization_id` | integer | Yes | — |
| `position` | string | Yes | — |
| `joined_at` | string (date-time) | Yes | — |

### MenuItemResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `menu_item_id` | integer | Yes | — |
| `dining_hall_id` | integer | Yes | — |
| `item_name` | string | Yes | — |
| `description` | string / null | No | — |
| `price` | number / null | No | — |
| `category` | string / null | No | — |
| `is_available` | boolean | Yes | — |
| `menu_date` | string (date) / null | No | — |

### NotificationResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `notification_id` | integer | Yes | — |
| `user_id` | integer | Yes | — |
| `title` | string | Yes | — |
| `message` | string | Yes | — |
| `notification_type` | string | Yes | — |
| `is_read` | boolean | Yes | — |
| `created_at` | string (date-time) | Yes | — |

### OrganizationResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `organization_id` | integer | Yes | — |
| `name` | string | Yes | — |
| `description` | string / null | No | — |
| `contact_email` | string / null | No | — |
| `created_at` | string (date-time) | Yes | — |

### RSVPCancelResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `message` | string | Yes | — |
| `rsvp_id` | integer | Yes | — |
| `user_id` | integer | Yes | — |

### RSVPCreate

| Field | Type | Required | Constraints |
|---|---|---|---|
| `event_id` | integer | Yes | exclusiveMinimum: 0.0 |

### RSVPResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `rsvp_id` | integer | Yes | — |
| `user_id` | integer | Yes | — |
| `event_id` | integer | Yes | — |
| `status` | string | Yes | enum: ['going', 'interested'] |
| `created_at` | string (date-time) | Yes | — |

### ShuttleRouteResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `route_id` | integer | Yes | — |
| `route_name` | string | Yes | — |
| `description` | string / null | No | — |
| `start_location` | string / null | No | — |
| `end_location` | string / null | No | — |
| `is_active` | boolean | Yes | — |
| `created_at` | string (date-time) | Yes | — |

### ShuttleScheduleResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `schedule_id` | integer | Yes | — |
| `stop_id` | integer | Yes | — |
| `route_id` | integer | Yes | — |
| `stop_name` | string | Yes | — |
| `arrival_time` | string (time) | Yes | — |
| `departure_time` | string (time) | Yes | — |
| `day_of_week` | string | Yes | — |
| `is_active` | boolean | Yes | — |

### ShuttleStopResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `stop_id` | integer | Yes | — |
| `route_id` | integer | Yes | — |
| `stop_name` | string | Yes | — |
| `building_id` | integer / null | No | — |
| `stop_order` | integer | Yes | — |
| `latitude` | number / null | No | — |
| `longitude` | number / null | No | — |

### UserCreate

| Field | Type | Required | Constraints |
|---|---|---|---|
| `email` | string (email) | Yes | — |
| `password` | string | Yes | minLength: 8; maxLength: 128 |
| `first_name` | string | Yes | minLength: 1; maxLength: 50 |
| `last_name` | string | Yes | minLength: 1; maxLength: 50 |

### UserProfileResponse

| Field | Type | Required | Constraints |
|---|---|---|---|
| `user_id` | integer | Yes | — |
| `first_name` | string | Yes | — |
| `last_name` | string | Yes | — |
| `email` | string | Yes | — |
| `role` | string | Yes | — |
| `created_at` | string (date-time) | Yes | — |

### ValidationError

| Field | Type | Required | Constraints |
|---|---|---|---|
| `loc` | array of string / integer | Yes | — |
| `msg` | string | Yes | — |
| `type` | string | Yes | — |
| `input` | unspecified | No | — |
| `ctx` | object | No | — |

## Integration notes

- Use the exact endpoint paths, including trailing slashes on collection endpoints.
- Handle nullable response fields and non-success HTTP responses.
- Do not send database credentials or trust client-supplied user IDs for authorization.
- Campus data is project-managed; shuttle schedules are not live vehicle tracking.
- Real AWS authentication, live database integration testing and frontend integration remain pending.
- Regenerate this reference when the API contract changes.
