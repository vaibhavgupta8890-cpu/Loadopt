from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db, SessionLocal
from app.models.truck import Truck
from app.models.package import Package
from app.seed import seed_demo_dataset
from app.api import (
    auth_router,
    trucks_router,
    packages_router,
    optimization_router,
    simulation_router,
    dashboard_router,
    reports_router,
    users_router,
    tracking_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB schemas and SQL Views across SQLite, PostgreSQL, or SQL Server
    init_db()

    # Bootstrap configured accounts and initial fleet/cargo when database is empty
    db = SessionLocal()
    try:
        is_empty_fleet = db.query(Truck).count() == 0 and db.query(Package).count() == 0
        seed_demo_dataset(
            db,
            reset=False,
            seed_fleet_and_cargo=settings.AUTO_SEED_DEMO and is_empty_fleet,
            run_initial_optimization=settings.AUTO_SEED_DEMO and is_empty_fleet,
        )
    except Exception as e:
        print(f"Notice during bootstrap: {e}")
    finally:
        db.close()

    yield


app = FastAPI(
    title="LoadOpt API",
    description="Smart Truck Loading and Delivery Optimization System - REST API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware (never combine wildcard origins with allow_credentials=True)
cors_kwargs = {
    "allow_origins": settings.CORS_ORIGINS,
    "allow_credentials": settings.CORS_ORIGINS != ["*"],
    "allow_methods": ["*"],
    "allow_headers": ["*"],
}
if settings.CORS_ORIGIN_REGEX:
    cors_kwargs["allow_origin_regex"] = settings.CORS_ORIGIN_REGEX

app.add_middleware(CORSMiddleware, **cors_kwargs)

# Register API Routers
app.include_router(auth_router)
app.include_router(trucks_router)
app.include_router(packages_router)
app.include_router(optimization_router)
app.include_router(simulation_router)
app.include_router(dashboard_router)
app.include_router(reports_router)
app.include_router(users_router)
app.include_router(tracking_router)


@app.get("/")
def root():
    return {
        "system": "LoadOpt — Smart Truck Loading and Delivery Optimization System",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
        "environment": settings.ENVIRONMENT,
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "database": "connected"}
