import os
from datetime import datetime, timedelta, timezone
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.database import engine
from app.models.user import User, UserRole
from app.models.truck import Truck, TruckStatus
from app.models.package import Package, PackagePriority, PackageStatus
from app.models.optimization import Assignment, OptimizationRun, Delivery, Route
from app.models.audit import AuditLog
from app.schemas.optimization import OptimizationRequest
from app.api.optimization import execute_load_optimization
from app.security import hash_password


def _env_users() -> list[dict]:
    """Read bootstrap users from environment variables without hardcoding credentials in source."""
    specs = [
        ("ADMIN_NAME", "Admin User", "ADMIN_EMAIL", "admin@loadopt.io", "ADMIN_PASSWORD", UserRole.ADMIN.value),
        ("MANAGER_NAME", "Fleet Manager", "MANAGER_EMAIL", "manager@loadopt.io", "MANAGER_PASSWORD", UserRole.LOGISTICS_MANAGER.value),
        ("VIEWER_NAME", "Operations Viewer", "VIEWER_EMAIL", "viewer@loadopt.io", "VIEWER_PASSWORD", UserRole.VIEWER.value),
    ]
    users = []
    for name_key, default_name, email_key, default_email, pass_key, role in specs:
        password = os.getenv(pass_key, "").strip()
        if password:
            users.append({
                "name": os.getenv(name_key, default_name).strip() or default_name,
                "email": os.getenv(email_key, default_email).strip().lower() or default_email,
                "password": password,
                "role": role,
            })
    return users


def demo_trucks_spec() -> list[dict]:
    return [
        {
            "truck_number": "TRK-1",
            "truck_model": "Large Truck",
            "max_weight_kg": 6000.0,
            "max_volume_m3": 20.0,
            "status": TruckStatus.AVAILABLE.value,
            "starting_location": "Delhi Depot",
        },
        {
            "truck_number": "TRK-2",
            "truck_model": "Heavy Truck",
            "max_weight_kg": 5000.0,
            "max_volume_m3": 15.0,
            "status": TruckStatus.AVAILABLE.value,
            "starting_location": "Delhi Depot",
        },
        {
            "truck_number": "TRK-3",
            "truck_model": "Medium Truck",
            "max_weight_kg": 3000.0,
            "max_volume_m3": 10.0,
            "status": TruckStatus.AVAILABLE.value,
            "starting_location": "Delhi Depot",
        },
        {
            "truck_number": "TRK-4",
            "truck_model": "Small Truck",
            "max_weight_kg": 2000.0,
            "max_volume_m3": 8.0,
            "status": TruckStatus.AVAILABLE.value,
            "starting_location": "Delhi Depot",
        },
        {
            "truck_number": "TRK-5",
            "truck_model": "Mini Van",
            "max_weight_kg": 1000.0,
            "max_volume_m3": 5.0,
            "status": TruckStatus.AVAILABLE.value,
            "starting_location": "Delhi Depot",
        },
        {
            "truck_number": "TRK-6",
            "truck_model": "Cold Truck",
            "max_weight_kg": 4000.0,
            "max_volume_m3": 15.0,
            "status": TruckStatus.MAINTENANCE.value,
            "starting_location": "Delhi Depot",
        },
    ]


def demo_packages_spec() -> list[dict]:
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    return [
        {
            "description": "Medicine Boxes",
            "weight_kg": 500.0,
            "length_cm": 100.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Gurgaon",
            "destination_latitude": 28.4595,
            "destination_longitude": 77.0266,
            "priority": PackagePriority.HIGH.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=8),
        },
        {
            "description": "Hospital Supplies",
            "weight_kg": 600.0,
            "length_cm": 100.0,
            "width_cm": 100.0,
            "height_cm": 150.0,
            "destination": "Gurgaon",
            "destination_latitude": 28.4595,
            "destination_longitude": 77.0266,
            "priority": PackagePriority.HIGH.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=10),
        },
        {
            "description": "Computer Parts",
            "weight_kg": 800.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Noida",
            "destination_latitude": 28.5355,
            "destination_longitude": 77.3910,
            "priority": PackagePriority.HIGH.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=12),
        },
        {
            "description": "First Aid Kits",
            "weight_kg": 400.0,
            "length_cm": 100.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Delhi",
            "destination_latitude": 28.6139,
            "destination_longitude": 77.2090,
            "priority": PackagePriority.HIGH.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=6),
        },
        {
            "description": "Solar Panels",
            "weight_kg": 1500.0,
            "length_cm": 200.0,
            "width_cm": 150.0,
            "height_cm": 100.0,
            "destination": "Jaipur",
            "destination_latitude": 26.9124,
            "destination_longitude": 75.7873,
            "priority": PackagePriority.MEDIUM.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=24),
        },
        {
            "description": "Machine Tools",
            "weight_kg": 2000.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 200.0,
            "destination": "Jaipur",
            "destination_latitude": 26.9124,
            "destination_longitude": 75.7873,
            "priority": PackagePriority.MEDIUM.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=24),
        },
        {
            "description": "Car Parts",
            "weight_kg": 1200.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 150.0,
            "destination": "Noida",
            "destination_latitude": 28.5355,
            "destination_longitude": 77.3910,
            "priority": PackagePriority.MEDIUM.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=36),
        },
        {
            "description": "Kitchen Fridge",
            "weight_kg": 900.0,
            "length_cm": 150.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Chandigarh",
            "destination_latitude": 30.7333,
            "destination_longitude": 76.7794,
            "priority": PackagePriority.MEDIUM.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=30),
        },
        {
            "description": "Cloth Bundles",
            "weight_kg": 1000.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Agra",
            "destination_latitude": 27.1767,
            "destination_longitude": 78.0081,
            "priority": PackagePriority.MEDIUM.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=48),
        },
        {
            "description": "Floor Tiles",
            "weight_kg": 1800.0,
            "length_cm": 200.0,
            "width_cm": 150.0,
            "height_cm": 100.0,
            "destination": "Agra",
            "destination_latitude": 27.1767,
            "destination_longitude": 78.0081,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=72),
        },
        {
            "description": "Paper Rolls",
            "weight_kg": 700.0,
            "length_cm": 100.0,
            "width_cm": 100.0,
            "height_cm": 150.0,
            "destination": "Delhi",
            "destination_latitude": 28.6139,
            "destination_longitude": 77.2090,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=72),
        },
        {
            "description": "Office Chairs",
            "weight_kg": 800.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Noida",
            "destination_latitude": 28.5355,
            "destination_longitude": 77.3910,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=60),
        },
        {
            "description": "Home Electronics",
            "weight_kg": 600.0,
            "length_cm": 150.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Chandigarh",
            "destination_latitude": 30.7333,
            "destination_longitude": 76.7794,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=50),
        },
        {
            "description": "Food Cartons",
            "weight_kg": 1100.0,
            "length_cm": 200.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Delhi",
            "destination_latitude": 28.6139,
            "destination_longitude": 77.2090,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=60),
        },
        {
            "description": "Clothing Boxes",
            "weight_kg": 500.0,
            "length_cm": 100.0,
            "width_cm": 100.0,
            "height_cm": 100.0,
            "destination": "Agra",
            "destination_latitude": 27.1767,
            "destination_longitude": 78.0081,
            "priority": PackagePriority.LOW.value,
            "status": PackageStatus.DELIVERED.value,
            "requested_delivery_deadline": now + timedelta(hours=72),
        },
        {
            "description": "Heavy Machine (Oversize)",
            "weight_kg": 8000.0,
            "length_cm": 500.0,
            "width_cm": 300.0,
            "height_cm": 400.0,
            "destination": "Chandigarh",
            "destination_latitude": 30.7333,
            "destination_longitude": 76.7794,
            "priority": PackagePriority.HIGH.value,
            "status": PackageStatus.PENDING.value,
            "requested_delivery_deadline": now + timedelta(hours=12),
        },
    ]


def seed_demo_dataset(
    db: Session,
    *,
    reset: bool = False,
    seed_fleet_and_cargo: bool = True,
    run_initial_optimization: bool = True,
) -> dict:
    """Populate users, simple fleet trucks, packages, and initial optimization safely."""
    if reset:
        db.query(Delivery).delete()
        db.query(Route).delete()
        db.query(Assignment).delete()
        db.query(OptimizationRun).delete()
        db.query(AuditLog).delete()
        db.query(Package).delete()
        db.query(Truck).delete()
        db.query(User).delete()
        db.commit()
        if "sqlite" in str(engine.url):
            try:
                db.execute(text("DELETE FROM sqlite_sequence;"))
                db.commit()
            except Exception:
                db.rollback()

    created_users = 0
    for u in _env_users():
        existing = db.query(User).filter(User.email == u["email"]).first()
        if not existing:
            db.add(
                User(
                    name=u["name"],
                    email=u["email"],
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                    is_active=True,
                )
            )
            created_users += 1
    db.commit()

    created_trucks = 0
    created_packages = 0
    assigned_count = 0

    if seed_fleet_and_cargo:
        for t in demo_trucks_spec():
            if not db.query(Truck).filter(Truck.truck_number == t["truck_number"]).first():
                db.add(Truck(**t))
                created_trucks += 1
        db.commit()

        for p in demo_packages_spec():
            if not db.query(Package).filter(Package.description == p["description"]).first():
                vol = round((p["length_cm"] * p["width_cm"] * p["height_cm"]) / 1_000_000.0, 4)
                db.add(Package(volume_m3=vol, **p))
                created_packages += 1
        db.commit()

        admin_u = db.query(User).filter(User.role == UserRole.ADMIN.value).first()
        if created_trucks or created_packages:
            db.add(
                AuditLog(
                    user_id=admin_u.user_id if admin_u else None,
                    action="SEED_DEMO_DATA",
                    entity_type="SYSTEM",
                    entity_id="ALL",
                    details="Initialized fleet dataset (6 trucks, 16 packages).",
                )
            )
            db.commit()

        if (
            run_initial_optimization
            and admin_u
            and db.query(Assignment).count() == 0
            and db.query(Truck).count() > 0
            and db.query(Package).count() > 0
        ):
            opt_res = execute_load_optimization(OptimizationRequest(), db=db, current_user=admin_u)
            assigned_count = opt_res.assigned_packages_count

    return {
        "created_users": created_users,
        "created_trucks": created_trucks,
        "created_packages": created_packages,
        "assigned_packages": assigned_count,
    }
