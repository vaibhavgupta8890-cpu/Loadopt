"""
Seed Demo Data Script for LoadOpt System
Populates configured users, simple fleet trucks, packages, and initial dispatch optimization.
Run with: python scripts/seed_demo_data.py [--reset]
Requires ADMIN_PASSWORD / MANAGER_PASSWORD / VIEWER_PASSWORD env vars (e.g. in backend/.env).
"""

import sys
from pathlib import Path

# Add backend directory to sys.path
backend_path = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(backend_path))

from app.database import SessionLocal, init_db
from app.seed import seed_demo_dataset


def seed_data(reset: bool = False):
    print("==================================================")
    print("      LoadOpt Demo Data Seeding Script            ")
    print("==================================================")

    init_db()
    db = SessionLocal()

    try:
        summary = seed_demo_dataset(
            db,
            reset=reset,
            seed_fleet_and_cargo=True,
            run_initial_optimization=True,
        )
        print(
            f"Completed: users={summary['created_users']}, "
            f"trucks={summary['created_trucks']}, "
            f"packages={summary['created_packages']}, "
            f"assigned={summary['assigned_packages']}"
        )
        if summary["created_users"] == 0 and reset:
            print(
                "Note: No users created because ADMIN_PASSWORD / MANAGER_PASSWORD / "
                "VIEWER_PASSWORD environment variables are not set."
            )
    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    reset_flag = "--reset" in sys.argv
    seed_data(reset=reset_flag)
