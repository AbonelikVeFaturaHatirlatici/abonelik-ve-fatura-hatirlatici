# Dosya: backend/app/services/reminders.py
"""Üretilmiş hatırlatmaları salt okunur listeleme (senkron oturum)."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.infra.models import Reminder, Subscription


def list_reminders(db: Session, user_id: uuid.UUID) -> list[Reminder]:
    """Kullanıcının tüm hatırlatmaları (iptal edilen aboneliklerinkiler dahil).

    Sıra: `remindOn` azalan, en yeni önce (sözleşme, AT-28), sonra `daysBefore` artan
    (FR-13). Kalan eşitlikler oluşturulma zamanı ve kimlikle çözülür; sıra her çağrıda aynıdır.
    """
    stmt = (
        select(Reminder)
        .join(Reminder.subscription)
        .where(Subscription.user_id == user_id)
        .order_by(
            Reminder.remind_on.desc(),
            Reminder.days_before,
            Reminder.created_at.desc(),
            Reminder.id,
        )
    )
    return list(db.scalars(stmt))