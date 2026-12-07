# Dosya: backend/app/services/reminders.py
"""Üretilmiş hatırlatmaları salt okunur listeleme (senkron oturum)."""

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.infra.models import Reminder, Subscription


def list_reminders(db: Session, user_id: uuid.UUID) -> list[Reminder]:
    """Kullanıcının tüm hatırlatmaları (iptal edilen aboneliklerinkiler dahil).

    Sıra sözleşmedeki gibidir: `remindOn` azalan, en yeni önce (AT-28). Aynı güne düşenler
    oluşturulma zamanına ve kimliğe göre sıralanır, böylece sıra her çağrıda aynıdır.
    """
    stmt = (
        select(Reminder)
        .join(Reminder.subscription)
        .where(Subscription.user_id == user_id)
        .order_by(Reminder.remind_on.desc(), Reminder.created_at.desc(), Reminder.id)
    )
    return list(db.scalars(stmt))