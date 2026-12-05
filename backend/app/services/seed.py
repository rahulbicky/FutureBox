from datetime import datetime, timedelta, timezone
from ..models import Capsule, User, db


def seed_demo_data() -> dict:
    """Create a development-only demo user with locked and unlocked capsules."""
    demo_email = "rahul@futurebox.local"
    user = User.query.filter_by(email=demo_email).first()
    if not user:
        user = User(display_name="Rahul Kumar", email=demo_email)
        user.set_password("FutureBox@123")
        db.session.add(user)
        db.session.flush()

    existing_count = Capsule.query.filter_by(user_id=user.id).count()
    if existing_count > 0:
        db.session.commit()
        return {"created": False, "email": demo_email, "capsules": existing_count}

    now = datetime.now(timezone.utc)
    samples = [
        Capsule(
            user_id=user.id,
            title="My College Memories",
            message=(
                "Late-night hostel coding sessions, canteen chai breaks, and preparing "
                "for our final year cloud computing viva. Never forget how hard we worked!"
            ),
            category="College Memories",
            created_at=now - timedelta(days=30),
            unlock_at=now + timedelta(days=163, hours=4, minutes=37),
        ),
        Capsule(
            user_id=user.id,
            title="A Message to Future Me",
            message=(
                "I hope you kept learning, stayed kind, and built systems you are proud of. "
                "Take a deep breath and look at how far you have come."
            ),
            category="Personal",
            created_at=now - timedelta(days=15),
            unlock_at=now + timedelta(days=394, hours=12, minutes=20),
        ),
        Capsule(
            user_id=user.id,
            title="Final Year Goals",
            message=(
                "1. Complete FutureBox Cloud Time Capsule with clean architecture.\n"
                "2. Ace the final semester cloud computing viva.\n"
                "3. Land a great cloud engineering role and mentor juniors."
            ),
            category="Future Goals",
            created_at=now - timedelta(days=45),
            unlock_at=now - timedelta(days=4),
        ),
        Capsule(
            user_id=user.id,
            title="Family New Year Letter",
            message=(
                "Thank you Mom and Dad for supporting every late night and every dream. "
                "This capsule unlocks right before our next family gathering."
            ),
            category="Family",
            created_at=now - timedelta(days=20),
            unlock_at=now - timedelta(hours=6),
        ),
    ]

    db.session.add_all(samples)
    db.session.commit()
    return {"created": True, "email": demo_email, "capsules": len(samples)}
