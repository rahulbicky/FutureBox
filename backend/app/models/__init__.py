from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

from .user import User  # noqa: E402, F401
from .capsule import Capsule, ALLOWED_CATEGORIES  # noqa: E402, F401
