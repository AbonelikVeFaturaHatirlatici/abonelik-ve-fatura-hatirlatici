"""NFR-P3: günlük hatırlatma işi gösteri boyutunda ölçeklenir (F-06, #116).

Gereksinim (docs/product/07-nonfunctional-requirements.md): 10.000 aktif abonelik üzerinde
tek çalıştırma en çok 60 sn sürer ve küçük gruplarla çalıştırmayla aynı hatırlatmaları üretir.

Gerçek PostgreSQL üzerinde, `run_daily_reminder_job` bütün akışıyla (üretim ve gönderim)
çalıştırılır. İki veri dağılımı denenir:

- `spread` (her çalıştırmada): aylık ve yıllık abonelikler, yenileme günleri 28 güne yayılmış
  (gerçekçi dağılım). NFR-P3'ün 60 sn sınırı bu senaryoda sınanır.
- `same_day` (yalnızca `RUN_SCALE_TESTS=1` ile): bütün abonelikler aynı gün yenilenir; en
  kötü durum, 10.000 abonelik için 20.000 hatırlatmanın hepsi aynı çalışmada üretilir ve
  gönderilir. Bu senaryoda doğruluk ve tekrar çalıştırma sınanır, süre yalnızca yazdırılır
  (teknik borç raporu, TB-12); yavaş olduğu için CI'da varsayılan olarak atlanır.

Beklenen küme, işten bağımsız olarak `domain.reminders.due_reminders` ile hesaplanır.
Süre `time.perf_counter` ile ölçülür ve `-s` ile çalıştırılınca yazdırılır.
"""

import os
import time
import uuid
from datetime import date, timedelta

import pytest
from sqlalchemy import func, insert, select
from sqlalchemy.orm import Session, sessionmaker

from app.domain.notifications import ReminderNotification
from app.domain.reminders import due_reminders
from app.domain.renewal import Period
from app.infra.models import (
    SUBSCRIPTION_STATUS_ACTIVE,
    Reminder,
    Subscription,
    User,
)
from app.services.reminder_job import run_daily_reminder_job
from tests.factories import noon_utc

SUBSCRIPTION_COUNT = 10_000
USER_COUNT = 1_000
TIME_LIMIT_SECONDS = 60
TODAY = date(2026, 12, 1)
CREATED_ON = date(2026, 10, 1)


class CountingNotifier:
    def __init__(self) -> None:
        self.count = 0

    def send_reminder(self, notification: ReminderNotification) -> None:
        self.count += 1


def _start_date(index: int, scenario: str) -> date:
    if scenario == "same_day":
        return date(2026, 11, 2)  # aylık: yenileme 2 Aralık, yani yarın
    # Aylık abonelikler, 2 Kasım'dan 28 güne yayılır; yenilemeler 2..29 Aralık'a düşer.
    return date(2026, 11, 2) + timedelta(days=index % 28)


def _seed(db: Session, scenario: str) -> list[dict]:
    user_ids = [uuid.uuid4() for _ in range(USER_COUNT)]
    db.execute(
        insert(User),
        [
            {"id": user_id, "email": f"olcek-{n:04d}@example.com", "password_hash": "x"}
            for n, user_id in enumerate(user_ids)
        ],
    )
    rows = []
    for index in range(SUBSCRIPTION_COUNT):
        rows.append(
            {
                "id": uuid.uuid4(),
                "user_id": user_ids[index % USER_COUNT],
                "service_name": f"Servis {index}",
                "amount_kurus": 10_000 + index,
                "period": "yearly"
                if scenario == "spread" and index % 5 == 0
                else "monthly",
                "start_date": _start_date(index, scenario),
                "status": SUBSCRIPTION_STATUS_ACTIVE,
                "created_at": noon_utc(CREATED_ON),
            }
        )
    db.execute(insert(Subscription), rows)
    db.commit()
    return rows


def _expected(rows: list[dict]) -> set[tuple[uuid.UUID, date, int]]:
    expected = set()
    for row in rows:
        for planned in due_reminders(
            start_date=row["start_date"],
            period=Period(row["period"]),
            created_on=CREATED_ON,
            today=TODAY,
        ):
            expected.add((row["id"], planned.renewal_date, planned.days_before))
    return expected


@pytest.mark.parametrize(
    "scenario",
    [
        "spread",
        pytest.param(
            "same_day",
            marks=pytest.mark.skipif(
                os.getenv("RUN_SCALE_TESTS") != "1",
                reason="en kötü durum ölçümü; RUN_SCALE_TESTS=1 ile çalışır",
            ),
        ),
    ],
)
def test_daily_job_handles_10000_subscriptions(clean_db, scenario: str) -> None:
    factory = sessionmaker(bind=clean_db, autoflush=False)
    with factory() as db:
        rows = _seed(db, scenario)
    expected = _expected(rows)
    assert expected, "senaryo hiç hatırlatma üretmiyor"

    notifier = CountingNotifier()
    started = time.perf_counter()
    result = run_daily_reminder_job(notifier, session_factory=factory, today=TODAY)
    elapsed = time.perf_counter() - started
    print(
        f"\n[NFR-P3] senaryo={scenario} abonelik={SUBSCRIPTION_COUNT} "
        f"uretilen={result.generated} gonderilen={result.sent} "
        f"basarisiz={result.failed} sure={elapsed:.2f} sn"
    )

    if scenario == "spread":
        assert elapsed <= TIME_LIMIT_SECONDS
    assert result.failed == 0
    assert result.generated == len(expected)
    assert notifier.count == result.sent

    with factory() as db:
        stored = {
            (r.subscription_id, r.renewal_date, r.days_before)
            for r in db.scalars(select(Reminder))
        }
        total = db.scalar(select(func.count()).select_from(Reminder))
    assert stored == expected
    assert total == len(expected)  # çift kayıt yok

    # Tekrar çalıştırma (idempotent): yeni kayıt ve yeni gönderim olmaz.
    second = run_daily_reminder_job(
        CountingNotifier(), session_factory=factory, today=TODAY
    )
    assert second.generated == 0
    assert second.sent == 0
    with factory() as db:
        assert db.scalar(select(func.count()).select_from(Reminder)) == len(expected)
