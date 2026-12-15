"""Measure NFR-P3 on an empty, disposable PostgreSQL database.

Run migrations first, then execute as a module with DATABASE_URL pointing to
abonelik_p3_test. The script compares the full run with ten smaller runs.
"""

import json
import logging
import time
import uuid
from datetime import date, datetime, timezone

from sqlalchemy import delete, func, insert, select, update
from sqlalchemy.engine import make_url

from app.infra.config import settings
from app.infra.db import SessionLocal
from app.infra.models import Reminder, Subscription, User
from app.infra.notifier import MockNotifier
from app.services.reminder_job import run_daily_reminder_job

COUNT = 10_000
BATCH_SIZE = 1_000
TODAY = date(2026, 12, 15)
CREATED = datetime(2026, 11, 1, tzinfo=timezone.utc)


def reminder_keys() -> set[tuple]:
    with SessionLocal() as db:
        rows = db.execute(
            select(
                Reminder.subscription_id,
                Reminder.renewal_date,
                Reminder.days_before,
                Reminder.remind_on,
                Reminder.status,
            )
        )
        return {tuple(row) for row in rows}


def main() -> None:
    if make_url(settings.DATABASE_URL).database != "abonelik_p3_test":
        raise SystemExit(
            "Refusing to run outside the disposable abonelik_p3_test database."
        )
    logging.getLogger("app.infra.notifier").setLevel(logging.WARNING)
    with SessionLocal() as db:
        for model in (User, Subscription, Reminder):
            if db.scalar(select(func.count()).select_from(model)):
                raise SystemExit("Refusing to run on a nonempty database.")
        user_ids = [uuid.uuid4() for _ in range(100)]
        db.execute(
            insert(User),
            [
                {"id": uid, "email": f"p3-{i}@example.com", "password_hash": "unused"}
                for i, uid in enumerate(user_ids)
            ],
        )
        subscription_ids = [uuid.uuid4() for _ in range(COUNT)]
        db.execute(
            insert(Subscription),
            [
                {
                    "id": sid,
                    "user_id": user_ids[i // 100],
                    "service_name": f"Service {i % 100}",
                    "amount_kurus": 100,
                    "period": "monthly",
                    "start_date": date(2026, 11, 18),
                    "status": "active",
                    "created_at": CREATED,
                }
                for i, sid in enumerate(subscription_ids)
            ],
        )
        db.commit()

    started = time.perf_counter()
    full = run_daily_reminder_job(MockNotifier(), today=TODAY)
    elapsed = time.perf_counter() - started
    full_keys = reminder_keys()
    with SessionLocal() as db:
        db.execute(delete(Reminder))
        db.execute(update(Subscription).values(status="cancelled", cancelled_at=CREATED))
        db.commit()

    batch_keys: set[tuple] = set()
    batch_generated = batch_sent = batch_failed = 0
    for offset in range(0, COUNT, BATCH_SIZE):
        ids = subscription_ids[offset : offset + BATCH_SIZE]
        with SessionLocal() as db:
            db.execute(
                update(Subscription)
                .where(Subscription.id.in_(ids))
                .values(status="active", cancelled_at=None)
            )
            db.commit()
        result = run_daily_reminder_job(MockNotifier(), today=TODAY)
        batch_generated += result.generated
        batch_sent += result.sent
        batch_failed += result.failed
        with SessionLocal() as db:
            rows = db.execute(
                select(
                    Reminder.subscription_id,
                    Reminder.renewal_date,
                    Reminder.days_before,
                    Reminder.remind_on,
                    Reminder.status,
                )
            )
            batch_keys.update(tuple(row) for row in rows)
            db.execute(
                update(Subscription)
                .where(Subscription.id.in_(ids))
                .values(status="cancelled", cancelled_at=CREATED)
            )
            db.commit()

    equivalent = full_keys == batch_keys and len(full_keys) == COUNT
    passed = (
        elapsed <= 60
        and equivalent
        and full.failed == batch_failed == 0
        and full.generated == full.sent == batch_generated == batch_sent == COUNT
    )
    print(
        json.dumps(
            {
                "subscriptions": COUNT,
                "batch_size": BATCH_SIZE,
                "date": TODAY.isoformat(),
                "full_seconds": round(elapsed, 3),
                "full_generated": full.generated,
                "full_sent": full.sent,
                "full_failed": full.failed,
                "batch_generated": batch_generated,
                "batch_sent": batch_sent,
                "batch_failed": batch_failed,
                "matching_reminders": equivalent,
                "passed": passed,
            },
            indent=2,
        )
    )
    if not passed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
