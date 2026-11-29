"""US-03..06 (#11..14): AT-08..17, gerçek uygulama ve PostgreSQL.

Günlük iş ve hatırlatma listeleme testleri ilgili görev sahiplerinde kalır.
Burada hazır hatırlatmaların abonelik yanıtlarında korunması doğrulanır.
T-14 fixture'ı bugünü 2026-12-01 olarak sabitler.
"""

from datetime import UTC, date, datetime, timedelta
from uuid import UUID

import pytest
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app.infra.models import Reminder, Subscription
from tests.api_assertions import assert_api_error


@pytest.fixture
def subscription(api, auth_headers):
    response = api.create_subscription(auth_headers)
    assert response.status_code == 201, response.text
    return response.json()


@pytest.mark.parametrize(
    "period,start_date,next_renewal",
    [
        ("monthly", "2026-11-15", "2026-12-15"),
        ("yearly", "2026-11-15", "2027-11-15"),
        ("monthly", "2026-12-15", "2027-01-15"),
    ],
    ids=["monthly-past", "yearly-past", "monthly-future"],
)
def test_create_subscription_persists_contract_fields(
    api, auth_headers, db_session, period, start_date, next_renewal
):
    """AT-08: pozitif tamsayı kuruş, TRY, durum, hesaplanan yenileme."""
    response = api.create_subscription(
        auth_headers, period=period, startDate=start_date
    )
    assert response.status_code == 201, response.text
    body = response.json()
    assert {
        "id",
        "serviceName",
        "amountKurus",
        "currency",
        "period",
        "startDate",
        "nextRenewalDate",
        "status",
        "reminders",
        "createdAt",
    } <= body.keys()
    assert body["serviceName"] == "Netflix"
    assert body["amountKurus"] == 22999
    assert type(body["amountKurus"]) is int
    assert body["currency"] == "TRY"
    assert body["period"] == period
    assert body["startDate"] == start_date
    assert body["nextRenewalDate"] == next_renewal
    assert body["status"] == "active"
    assert body["reminders"] == []
    assert body.get("cancelledAt") is None
    assert datetime.fromisoformat(body["createdAt"]).utcoffset() == timedelta(0)
    record = db_session.get(Subscription, UUID(body["id"]))
    assert record is not None
    assert record.amount_kurus == 22999
    assert record.period == period
    assert record.start_date == date.fromisoformat(start_date)
    assert record.user.email == "ayse@example.com"
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 1


@pytest.mark.parametrize("field", ["serviceName", "amountKurus", "period", "startDate"])
def test_missing_subscription_field_is_400(client, auth_headers, db_session, field):
    """AT-09: her zorunlu alan ayrı ayrı eksik bırakılır."""
    body = {
        "serviceName": "Netflix",
        "amountKurus": 22999,
        "period": "monthly",
        "startDate": "2026-11-01",
    }
    del body[field]
    response = client.post("/subscriptions", json=body, headers=auth_headers)
    assert_api_error(response, 400, "VALIDATION_ERROR")
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 0


@pytest.mark.parametrize(
    "overrides",
    [
        pytest.param({"serviceName": ""}, id="empty-name"),
        pytest.param({"serviceName": "   "}, id="blank-name"),
        pytest.param({"serviceName": "a" * 101}, id="name-101"),
        pytest.param({"amountKurus": 0}, id="zero-amount"),
        pytest.param({"amountKurus": -1}, id="negative-amount"),
        pytest.param({"amountKurus": 229.99}, id="decimal-amount"),
        pytest.param({"amountKurus": "22999"}, id="string-amount"),
        pytest.param({"amountKurus": True}, id="boolean-amount"),
        pytest.param({"period": "weekly"}, id="unsupported-period"),
        pytest.param({"startDate": "2026-02-30"}, id="invalid-calendar-date"),
        pytest.param({"startDate": "01/11/2026"}, id="invalid-date-format"),
        pytest.param(
            {"startDate": "2026-11-01T00:00:00Z"}, id="timestamp-instead-of-date"
        ),
        pytest.param({"startDate": "1999-12-31"}, id="before-minimum-date"),
        pytest.param({"startDate": None}, id="null-date"),
    ],
)
def test_invalid_subscription_is_400_without_partial_record(
    api, auth_headers, db_session, overrides
):
    """AT-09/QA-SUB-06/09: doğrudan HTTP üzerinden doğrulama."""
    assert_api_error(
        api.create_subscription(auth_headers, **overrides), 400, "VALIDATION_ERROR"
    )
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 0


def test_start_date_more_than_366_days_ahead_is_rejected(
    api, auth_headers, db_session, today
):
    response = api.create_subscription(
        auth_headers, startDate=(today + timedelta(days=367)).isoformat()
    )
    assert_api_error(response, 400, "VALIDATION_ERROR")
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 0


@pytest.mark.parametrize("boundary", ["earliest", "latest"])
def test_start_date_boundaries_are_inclusive(api, auth_headers, today, boundary):
    start = date(2000, 1, 1) if boundary == "earliest" else today + timedelta(days=366)
    response = api.create_subscription(auth_headers, startDate=start.isoformat())
    assert response.status_code == 201, response.text
    assert response.json()["startDate"] == start.isoformat()
    assert date.fromisoformat(response.json()["nextRenewalDate"]) > today


@pytest.mark.parametrize("name", ["a", "a" * 100, " Netflix "])
def test_service_name_boundaries_and_trimming(api, auth_headers, db_session, name):
    response = api.create_subscription(auth_headers, serviceName=name)
    assert response.status_code == 201, response.text
    assert response.json()["serviceName"] == name.strip()
    record = db_session.get(Subscription, UUID(response.json()["id"]))
    assert record.service_name == name.strip()


def test_list_is_empty_for_a_user_without_subscriptions(client, auth_headers):
    response = client.get("/subscriptions", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == []


def test_list_is_private_newest_first_and_keeps_cancelled_records(
    api, client, auth_headers, db_session, subscription
):
    """AT-11: sahiplik, createdAt azalan sıra ve cancelled kaydın korunması."""
    newer = api.create_subscription(auth_headers, serviceName="Spotify")
    assert newer.status_code == 201
    older_record = db_session.get(Subscription, UUID(subscription["id"]))
    older_record.created_at = datetime.now(UTC) - timedelta(days=1)
    db_session.commit()
    cancelled = client.post(
        f"/subscriptions/{subscription['id']}/cancel", headers=auth_headers
    )
    assert cancelled.status_code == 200
    other_headers = api.headers_for("other@example.com")
    assert api.create_subscription(other_headers).status_code == 201
    response = client.get("/subscriptions", headers=auth_headers)
    assert response.status_code == 200
    rows = response.json()
    assert [row["id"] for row in rows] == [newer.json()["id"], subscription["id"]]
    assert [row["status"] for row in rows] == ["active", "cancelled"]
    for row in rows:
        assert {
            "serviceName",
            "amountKurus",
            "period",
            "nextRenewalDate",
            "reminders",
        } <= row.keys()
        assert row["reminders"] == []


def test_get_returns_owned_subscription(client, auth_headers, subscription):
    response = client.get(f"/subscriptions/{subscription['id']}", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == subscription


@pytest.mark.parametrize("action", ["get", "cancel"])
def test_foreign_and_missing_subscriptions_have_the_same_404(
    api, client, auth_headers, db_session, subscription, action
):
    """AT-10/17: başka kullanıcı kaydının varlığı açığa çıkmaz ve durum değişmez."""
    other_headers = api.headers_for("other@example.com")
    foreign = api.create_subscription(other_headers)
    assert foreign.status_code == 201
    bodies = []
    for subscription_id in [
        foreign.json()["id"],
        "00000000-0000-0000-0000-000000000001",
    ]:
        path = f"/subscriptions/{subscription_id}"
        response = (
            client.get(path, headers=auth_headers)
            if action == "get"
            else client.post(f"{path}/cancel", headers=auth_headers)
        )
        bodies.append(assert_api_error(response, 404, "NOT_FOUND"))
    assert bodies[0] == bodies[1]
    for subscription_id in [foreign.json()["id"], subscription["id"]]:
        record = db_session.get(Subscription, UUID(subscription_id))
        assert record.status == "active"
        assert record.cancelled_at is None


@pytest.mark.parametrize("name", ["Netflix", "netflix", " NETFLIX "])
def test_duplicate_active_subscription_is_409(
    api, auth_headers, db_session, subscription, name
):
    """AT-12: aynı kullanıcı, harf duyarsız servis adı ve aynı periyot."""
    response = api.create_subscription(auth_headers, serviceName=name)
    body = assert_api_error(response, 409, "SUBSCRIPTION_ALREADY_ACTIVE")
    assert body["message"] == "Bu servis ve periyot için aktif bir abonelik zaten var."
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 1


def test_same_service_with_different_period_is_allowed(api, auth_headers, subscription):
    """AT-13."""
    response = api.create_subscription(
        auth_headers, serviceName="netflix", period="yearly"
    )
    assert response.status_code == 201, response.text
    assert response.json()["period"] == "yearly"
    assert response.json()["id"] != subscription["id"]


def test_same_service_and_period_for_another_user_is_allowed(api, subscription):
    """AT-14."""
    other_headers = api.headers_for("other@example.com")
    response = api.create_subscription(other_headers)
    assert response.status_code == 201, response.text
    assert response.json()["id"] != subscription["id"]


def test_cancel_marks_record_and_allows_adding_same_service_again(
    api, client, auth_headers, db_session, subscription
):
    """AT-15/16: takip iptali kalıcıdır, kayıt fiziksel olarak silinmez."""
    path = f"/subscriptions/{subscription['id']}"
    response = client.post(f"{path}/cancel", headers=auth_headers)
    assert response.status_code == 200, response.text
    cancelled = response.json()
    assert cancelled["id"] == subscription["id"]
    assert cancelled["status"] == "cancelled"
    assert datetime.fromisoformat(cancelled["cancelledAt"]).utcoffset() == timedelta(0)
    assert client.get(path, headers=auth_headers).json() == cancelled
    record = db_session.get(Subscription, UUID(subscription["id"]))
    assert record.status == "cancelled"
    assert record.cancelled_at is not None
    replacement = api.create_subscription(auth_headers, serviceName="netflix")
    assert replacement.status_code == 201, replacement.text
    assert replacement.json()["id"] != subscription["id"]
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 2


def test_cancelling_twice_is_409_without_changing_cancelled_at(
    client, auth_headers, subscription
):
    """AT-17."""
    path = f"/subscriptions/{subscription['id']}"
    first = client.post(f"{path}/cancel", headers=auth_headers)
    assert first.status_code == 200
    second = client.post(f"{path}/cancel", headers=auth_headers)
    assert_api_error(second, 409, "ALREADY_CANCELLED")
    assert client.get(path, headers=auth_headers).json() == first.json()


def test_subscription_list_and_detail_keep_existing_reminders_after_cancellation(
    client, auth_headers, db_session, subscription
):
    """AT-11 ve US-05: önceki hatırlatmalar iptal yanıtında ve listede kalır."""
    renewal = date(2026, 12, 1)
    db_session.add_all(
        [
            Reminder(
                subscription_id=UUID(subscription["id"]),
                renewal_date=renewal,
                days_before=days,
                remind_on=renewal - timedelta(days=days),
                status="sent_mock",
            )
            for days in (3, 1)
        ]
    )
    db_session.commit()
    expected = [
        {"daysBefore": 3, "remindOn": "2026-11-28", "status": "sent_mock"},
        {"daysBefore": 1, "remindOn": "2026-11-30", "status": "sent_mock"},
    ]
    path = f"/subscriptions/{subscription['id']}"
    for response in [
        client.get(path, headers=auth_headers),
        client.post(f"{path}/cancel", headers=auth_headers),
        client.get(path, headers=auth_headers),
    ]:
        assert response.status_code == 200
        assert (
            sorted(response.json()["reminders"], key=lambda r: -r["daysBefore"])
            == expected
        )
    listed = client.get("/subscriptions", headers=auth_headers)
    assert listed.status_code == 200
    assert (
        sorted(listed.json()[0]["reminders"], key=lambda r: -r["daysBefore"])
        == expected
    )
    assert db_session.scalar(select(func.count()).select_from(Reminder)) == 2


def test_database_partial_unique_index_rejects_duplicate_even_without_api(
    db_session, subscription
):
    """US-06 (#14): uygulama kontrolü atlansa da kısmi unique indeks korur."""
    original = db_session.get(Subscription, UUID(subscription["id"]))
    duplicate = Subscription(
        user_id=original.user_id,
        service_name="netflix",
        amount_kurus=22999,
        period="monthly",
        start_date=original.start_date,
        status="active",
    )
    db_session.add(duplicate)
    with pytest.raises(IntegrityError) as exc:
        db_session.commit()
    assert exc.value.orig.diag.constraint_name == "uq_active_user_service_period"
    db_session.rollback()
    assert db_session.scalar(select(func.count()).select_from(Subscription)) == 1
