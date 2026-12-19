"""TB-08: synchronize two independent API requests before PostgreSQL writes."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from sqlalchemy import event, func, select
from sqlalchemy.orm import Session

from app.infra.models import Subscription, User


def assert_write_race(request, model, code, db_session):
    barrier = Barrier(2, timeout=10)

    def wait_for_both_prechecks(session):
        if any(isinstance(row, model) for row in session.new):
            barrier.wait()

    event.listen(Session, "before_commit", wait_for_both_prechecks)
    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(request) for _ in range(2)]
            responses = sorted((f.result() for f in futures), key=lambda r: r.status_code)
    finally:
        event.remove(Session, "before_commit", wait_for_both_prechecks)

    assert [r.status_code for r in responses] == [201, 409]
    assert responses[1].json()["code"] == code
    assert db_session.scalar(select(func.count()).select_from(model)) == 1


def test_concurrent_registration(api, db_session):
    assert_write_race(api.register, User, "EMAIL_ALREADY_REGISTERED", db_session)


def test_concurrent_subscription_creation(api, auth_headers, db_session):
    assert_write_race(
        lambda: api.create_subscription(auth_headers),
        Subscription,
        "SUBSCRIPTION_ALREADY_ACTIVE",
        db_session,
    )
