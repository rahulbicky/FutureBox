import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app import create_app  # noqa: E402
from app.services.seed import seed_demo_data  # noqa: E402


def main():
    if os.getenv("APP_ENV", "development").strip().lower() == "production":
        print("Refusing to seed demo data in production environment.")
        sys.exit(1)

    app = create_app()
    with app.app_context():
        result = seed_demo_data()
        print(f"Demo seed result: {result}")


if __name__ == "__main__":
    main()
