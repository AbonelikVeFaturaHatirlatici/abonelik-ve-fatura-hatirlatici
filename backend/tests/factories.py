"""Testlerde veritabanına doğrudan kayıt eklemek için küçük yardımcılar.

API'nin yazdığı `created_at` gerçek saattir; hatırlatma kuralları ise aboneliğin eklendiği
güne bağlıdır (ADR-002). Bu yüzden iş ve sıralama testleri kayıtları sabit tarihlerle
doğrudan ekler.
"""

import uuid
from datetime import UTC, date, datetime, timedelta

from sqlalchemy.orm import Session

from app.infra.models import (
    REMINDER_STATUS_CREATED,
    SUBSCRIPTION_STATUS_ACTIVE,
    SUBSCRIPTION_STATUS_CANCELLED,
    Reminder,
    Subscription,
    User,
)


def noon_utc(day: date) -> datetime:
    """Günün UTC 12:00'si; Europe/Istanbul'da da aynı takvim günü (15:00) kalır."""
    return datetime(day.year, day.month, day.day, 12, 0, tzinfo=UTC)


def make_user(db: Session, email: str = "kullanici@example.com") -> User:
    user = User(email=email, password_hash="test-hash")
    db.add(user)
    db.commit()
    return user


def make_subscription(
    db: Session,
    user: User,
    *,
    service_name: str = "Netflix",
    period: str = "monthly",
    start_date: date,
    created_on: date,
    status: str = SUBSCRIPTION_STATUS_ACTIVE,
    amount_kurus: int = 22999,
) -> Subscription:
    subscription = Subscription(
        user_id=user.id,
        service_name=service_name,
        amount_kurus=amount_kurus,
        period=period,
        start_date=start_date,
        status=status,
        created_at=noon_utc(created_on),
        cancelled_at=(
            noon_utc(created_on) if status == SUBSCRIPTION_STATUS_CANCELLED else None
        ),
    )
    db.add(subscription)
    db.commit()
    return subscription


def cancel_subscription(db: Session, subscription: Subscription, on: date) -> None:
    subscription.status = SUBSCRIPTION_STATUS_CANCELLED
    subscription.cancelled_at = noon_utc(on)
    db.commit()


def make_reminder(
    db: Session,
    subscription: Subscription,
    *,
    renewal_date: date,
    days_before: int,
    created_on: date,
    status: str = REMINDER_STATUS_CREATED,
) -> Reminder:
    reminder = Reminder(
        id=uuid.uuid4(),
        subscription_id=subscription.id,
        renewal_date=renewal_date,
        days_before=days_before,
        remind_on=renewal_date - timedelta(days=days_before),
        status=status,
        created_at=noon_utc(created_on),
    )
    db.add(reminder)
    db.commit()
    return reminder