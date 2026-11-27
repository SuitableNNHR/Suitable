from fastapi import FastAPI

from app.routers import health, users, events, organizations, memberships, rsvps, menu_items
from app.routers import notifications, user_profiles, buildings, dining_halls, shuttle_routes, shuttle_stops, shuttle_schedules
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="SP-30 Red Campus Companion API",
    description="Backend API for the campus companion application.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


app.include_router(users.router)
app.include_router(health.router)
app.include_router(user_profiles.router)
app.include_router(events.router)
app.include_router(organizations.router)
app.include_router(memberships.router)
app.include_router(rsvps.router)
app.include_router(notifications.router)
app.include_router(buildings.router)
app.include_router(dining_halls.router)
app.include_router(menu_items.router)
app.include_router(shuttle_routes.router)
app.include_router(shuttle_stops.router)
app.include_router(shuttle_schedules.router)



@app.get("/")
def root():
    return {
        "message": "SP-30 Red Campus Companion API is running!"
    }
