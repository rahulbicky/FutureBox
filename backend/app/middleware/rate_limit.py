import time
from collections import defaultdict, deque
from functools import wraps
from flask import jsonify, request

# Simple in-memory sliding window rate limiter suitable for single-instance/academic deployment
_REQUEST_LOG: dict[str, deque[float]] = defaultdict(deque)


def clear_rate_limits() -> None:
    _REQUEST_LOG.clear()


def rate_limit(max_requests: int = 15, window_seconds: int = 60, key_prefix: str = "auth"):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            client_ip = request.headers.get("X-Forwarded-For", request.remote_addr or "unknown")
            client_ip = client_ip.split(",")[0].strip()
            bucket_key = f"{key_prefix}:{client_ip}"
            now = time.monotonic()
            q = _REQUEST_LOG[bucket_key]

            while q and (now - q[0]) > window_seconds:
                q.popleft()

            if len(q) >= max_requests:
                return (
                    jsonify(
                        {
                            "error": "Too many attempts. Please wait a moment and try again."
                        }
                    ),
                    429,
                )

            q.append(now)
            return fn(*args, **kwargs)

        return wrapper

    return decorator
