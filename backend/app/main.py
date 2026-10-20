from fastapi import FastAPI

from app.routers import health, users, events, organizations, memberships, rsvps, notifications, user_profiles, buildings, dining_halls

app = FastAPI(
    title="SP-30 Red Campus Companion API",
    description="Backend API for the campus companion application.",
    version="0.1.0",
)

app.include_router(users.router)
app.include_router(health.router)
app.include_router(events.router)
app.include_router(organizations.router)
app.include_router(memberships.router)
app.include_router(rsvps.router)
app.include_router(notifications.router)
app.include_router(buildings.router)
app.include_router(dining_halls.router)

@app.get("/")
def root():
    return {
        "message": "SP-30 Red Campus Companion API is running!"
    }
