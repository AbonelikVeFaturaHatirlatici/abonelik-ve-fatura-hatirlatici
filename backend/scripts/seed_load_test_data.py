"""Seed a disposable load-test database with the NFR-P1 dataset.

Only writes to the explicitly named abonelik_load_test database. It refuses to
run against any other database or a database that already contains records.
"""

import os
import uuid

from sqlalchemy import func, select
from sqlalchemy.engine import make_url

from app.infra.config import settings
from app.infra.clock import today_local
from app.infra.db import SessionLocal
from app.infra.models import Subscription, User
from app.infra.security import hash_password

USER_COUNT = 1_000
SUBSCRIPTIONS_PER_USER = 20
EMAIL_DOMAIN = "example.com"


def seed() -> None:
    database_name = make_url(settings.DATABASE_URL).database
    if database_name != "abonelik_load_test":
        raise SystemExit(
            "Refusing to seed: DATABASE_URL must target abonelik_load_test, "
            f"not {database_name!r}."
        )

    password = os.getenv("LOADTEST_PASSWORD", "")
    if len(password) < 8:
        raise SystemExit("Set LOADTEST_PASSWORD to a synthetic password of 8+ characters.")

    with SessionLocal() as session:
        existing_users = session.scalar(select(func.count()).select_from(User)) or 0
        existing_subscriptions = (
            session.scalar(select(func.count()).select_from(Subscription)) or 0
        )
        if existing_users or existing_subscriptions:
            raise SystemExit(
                "Refusing to seed a non-empty load-test database. "
                "Remove only the isolated load-test volume, then start again."
            )

        password_hash = hash_password(password)
        users = [
            User(
                id=uuid.uuid4(),
                email=f"loadtest-user-{index:04d}@{EMAIL_DOMAIN}",
                password_hash=password_hash,
            )
            for index in range(USER_COUNT)
        ]
        session.add_all(users)
        session.flush()

        start_date = today_local()
        subscriptions = [
            Subscription(
                user_id=user.id,
                service_name=f"Load service {service_index:02d}",
                amount_kurus=22999 + service_index,
                period="monthly" if service_index % 2 == 0 else "yearly",
                start_date=start_date,
                status="active",
            )
            for user in users
            for service_index in range(SUBSCRIPTIONS_PER_USER)
        ]
        session.add_all(subscriptions)
        session.commit()

    print(
        f"Seeded {USER_COUNT} synthetic users and "
        f"{USER_COUNT * SUBSCRIPTIONS_PER_USER} active subscriptions "
        f"in {database_name}. Password is not printed."
    )


if __name__ == "__main__":
    seed()
