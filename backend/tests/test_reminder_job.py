"""US-08 (#16): günlük hatırlatma işi, gerçek PostgreSQL üzerinde (AT-22 ile AT-27, AT-30).

Saf kural testleri `test_reminders.py` içindedir. Burada `run_daily_reminder_job` bütün
akışıyla çalışır: üretim, gönderim, benzersiz kısıt ve iptal. İş günleri gerçek saatten
bağımsızdır: `today` parametresi verilir, abonelikler sabit `created_at` ile eklenir.

Ortak örnek: aylık abonelik, başlangıç 2026-11-10 -> yenileme R = 2026-12-10;
3 gün önce = 7 Aralık, 1 gün önce = 9 Aralık.
"""

from datetime import date

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from app.domain.notifications import NotificationError, ReminderNotification
from app.infra.models import Reminder
from app.services.reminder_job import ReminderJobResult, run_daily_reminder_job
from tests.factories import cancel_subscription, make_subscription, make_user

START = date(2026, 11, 10)
RENEWAL = date(2026, 12, 10)
THREE_DAYS_BEFORE = date(2026, 12, 7)
ONE_DAY_BEFORE = date(2026, 12, 9)


class RecordingNotifier:
    def __init__(self) -> None:
        self.sent: list[ReminderNotification] = []

    def send_reminder(self, notification: ReminderNotification) -> None:
        self.sent.append(notification)


class FailingNotifier:
    def send_reminder(self, notification: ReminderNotification) -> None:
        raise NotificationError("gönderim hatası")


@pytest.fixture
def factory(clean_db) -> sessionmaker[Session]:
    return sessionmaker(bind=clean_db, autoflush=False)


@pytest.fixture
def db(factory) -> Session:
    session = factory()
    yield session
    session.close()


def _run(factory, day: date, notifier=None) -> ReminderJobResult:
    return run_daily_reminder_job(
        notifier if notifier is not None else RecordingNotifier(),
        session_factory=factory,
        today=day,
    )


def _reminders(factory) -> list[Reminder]:
    with factory() as session:
        return list(
            session.scalars(
                select(Reminder).order_by(
                    Reminder.renewal_date, Reminder.days_before.desc()
                )
            )
        )


def _summary(reminders: list[Reminder]) -> list[tuple[date, int, str]]:
    return [(r.renewal_date, r.days_before, r.status) for r in reminders]


@pytest.fixture
def subscription(db):
    user = make_user(db)
    return make_subscription(db, user, start_date=START, created_on=START)


def test_at22_job_on_three_days_before_creates_one_sent_mock_reminder(
    factory, subscription
):
    notifier = RecordingNotifier()
    result = _run(factory, THREE_DAYS_BEFORE, notifier)

    assert (result.generated, result.sent, result.failed) == (1, 1, 0)
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "sent_mock")]
    assert [n.days_before for n in notifier.sent] == [3]
    assert notifier.sent[0].subscription_id == subscription.id
    assert notifier.sent[0].renewal_date == RENEWAL


def test_at23_job_on_one_day_before_creates_the_one_day_reminder(factory, subscription):
    _run(factory, THREE_DAYS_BEFORE)
    notifier = RecordingNotifier()
    result = _run(factory, ONE_DAY_BEFORE, notifier)

    assert (result.generated, result.sent) == (1, 1)
    assert [n.days_before for n in notifier.sent] == [1]
    assert _summary(_reminders(factory)) == [
        (RENEWAL, 3, "sent_mock"),
        (RENEWAL, 1, "sent_mock"),
    ]


def test_at24_running_the_job_twice_for_the_same_date_creates_no_duplicates(
    factory, subscription
):
    first_notifier = RecordingNotifier()
    second_notifier = RecordingNotifier()

    first = _run(factory, THREE_DAYS_BEFORE, first_notifier)
    second = _run(factory, THREE_DAYS_BEFORE, second_notifier)

    assert (first.generated, first.sent) == (1, 1)
    assert (second.generated, second.sent, second.failed) == (0, 0, 0)
    assert len(_reminders(factory)) == 1
    assert (
        second_notifier.sent == []
    )  # ikinci çalışma aynı hatırlatmayı yeniden göndermez


def test_job_does_nothing_before_the_first_reminder_date(factory, subscription):
    result = _run(factory, date(2026, 12, 6))
    assert (result.generated, result.sent, result.failed) == (0, 0, 0)
    assert _reminders(factory) == []


def test_at25_subscription_added_two_days_before_renewal_gets_only_the_one_day_reminder(
    factory, db
):
    user = make_user(db)
    make_subscription(db, user, start_date=START, created_on=date(2026, 12, 8))

    _run(factory, date(2026, 12, 8))
    assert _reminders(factory) == []  # 3 gün önceki eşik eklenmeden önce geçti
    _run(factory, ONE_DAY_BEFORE)

    assert _summary(_reminders(factory)) == [(RENEWAL, 1, "sent_mock")]


def test_at26_cancelling_stops_new_reminders_and_keeps_earlier_ones(
    factory, db, subscription
):
    _run(factory, THREE_DAYS_BEFORE)
    cancel_subscription(db, subscription, on=date(2026, 12, 8))

    notifier = RecordingNotifier()
    result = _run(factory, ONE_DAY_BEFORE, notifier)

    assert (result.generated, result.sent) == (0, 0)
    assert notifier.sent == []
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "sent_mock")]


def test_at26_cancelled_before_sending_leaves_a_created_reminder_unsent(
    factory, db, subscription
):
    """Üretilmiş ama gönderilmemiş hatırlatma iptalden sonra gönderilmez, listede kalır."""
    _run(factory, THREE_DAYS_BEFORE, FailingNotifier())  # üretilir, gönderilemez
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "created")]
    cancel_subscription(db, subscription, on=date(2026, 12, 8))

    notifier = RecordingNotifier()
    result = _run(factory, ONE_DAY_BEFORE, notifier)

    assert (result.generated, result.sent) == (0, 0)
    assert notifier.sent == []
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "created")]


def test_at27_next_cycle_gets_its_own_two_reminders(factory, subscription):
    _run(factory, THREE_DAYS_BEFORE)
    _run(factory, ONE_DAY_BEFORE)
    on_renewal_day = _run(factory, RENEWAL)  # yenileme günü: yeni hatırlatma yok
    assert (on_renewal_day.generated, on_renewal_day.sent) == (0, 0)

    next_renewal = date(2027, 1, 10)
    _run(factory, date(2027, 1, 7))
    _run(factory, date(2027, 1, 9))

    assert _summary(_reminders(factory)) == [
        (RENEWAL, 3, "sent_mock"),
        (RENEWAL, 1, "sent_mock"),
        (next_renewal, 3, "sent_mock"),
        (next_renewal, 1, "sent_mock"),
    ]


def test_at30_added_after_the_job_on_its_three_day_date_is_made_up_next_run(
    factory, db
):
    _run(factory, THREE_DAYS_BEFORE)  # 09:00 işi: abonelik henüz yok
    user = make_user(db)
    make_subscription(db, user, start_date=START, created_on=THREE_DAYS_BEFORE)

    result = _run(factory, date(2026, 12, 8))  # bir sonraki çalışma

    assert (result.generated, result.sent) == (1, 1)
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "sent_mock")]


def test_at30_added_after_the_job_on_its_one_day_date_gets_no_catch_up(factory, db):
    _run(factory, ONE_DAY_BEFORE)  # 09:00 işi: abonelik henüz yok
    user = make_user(db)
    make_subscription(db, user, start_date=START, created_on=ONE_DAY_BEFORE)

    _run(
        factory, RENEWAL
    )  # bir sonraki çalışma yenileme günü: R bir sonraki döneme kayar

    assert _reminders(factory) == []


def test_at30_thresholds_before_the_add_date_are_never_created(factory, db):
    user = make_user(db)
    make_subscription(db, user, start_date=START, created_on=date(2026, 12, 8))

    _run(factory, date(2026, 12, 8))
    _run(factory, ONE_DAY_BEFORE)

    assert [r.days_before for r in _reminders(factory)] == [1]


def test_failed_send_keeps_the_reminder_created_and_is_retried_next_run(
    factory, subscription
):
    failed = _run(factory, THREE_DAYS_BEFORE, FailingNotifier())
    assert (failed.generated, failed.sent, failed.failed) == (1, 0, 1)
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "created")]

    notifier = RecordingNotifier()
    retried = _run(factory, date(2026, 12, 8), notifier)

    assert (retried.generated, retried.sent, retried.failed) == (0, 1, 0)
    assert [n.days_before for n in notifier.sent] == [3]
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "sent_mock")]


def test_missed_days_are_made_up_when_the_server_was_down(factory, subscription):
    """Sunucu 7 Aralık 09:00'da kapalıydı: 8 Aralık çalışması 3 günlük hatırlatmayı gönderir."""
    result = _run(factory, date(2026, 12, 8))
    assert (result.generated, result.sent) == (1, 1)
    assert _summary(_reminders(factory)) == [(RENEWAL, 3, "sent_mock")]


def test_job_handles_each_subscription_of_each_user(factory, db):
    first = make_user(db, "bir@example.com")
    second = make_user(db, "iki@example.com")
    make_subscription(db, first, start_date=START, created_on=START)
    make_subscription(
        db, second, service_name="Spotify", start_date=START, created_on=START
    )

    result = _run(factory, THREE_DAYS_BEFORE)

    assert (result.generated, result.sent) == (2, 2)
    assert len(_reminders(factory)) == 2