"""US-09 (#17): hatırlatma listesi `GET /reminders`, gerçek PostgreSQL üzerinde (AT-28, AT-29).

Sözleşme: yalnızca çağıranın hatırlatmaları, `remindOn` azalan (en yeni önce), token yoksa
401, `/reminders` salt okunurdur. Hatırlatmalar `created_at` değerleri bilerek ters
verilerek doğrudan eklenir; sıralamanın oluşturulma zamanına değil `remindOn`'a bağlı
olduğu böylece görülür.
"""

from datetime import date
from uuid import UUID

import pytest

from tests.factories import (
    cancel_subscription,
    make_reminder,
    make_subscription,
    make_user,
)

RENEWAL = date(2026, 12, 10)


def _assert_unauthorized(response) -> None:
    assert response.status_code == 401, response.text
    body = response.json()
    assert body["code"] == "UNAUTHORIZED"
    assert body["message"]


@pytest.fixture
def owner(api, client):
    """Giriş yapmış kullanıcı: (kullanıcı kimliği, Authorization başlığı)."""
    registered = api.register()
    assert registered.status_code == 201, registered.text
    token = api.login().json()["accessToken"]
    return UUID(registered.json()["id"]), api.auth_headers(token)


def _subscription(db_session, user_id, **overrides):
    class _User:  # make_subscription yalnızca user.id kullanır
        id = user_id

    options = {"start_date": date(2026, 11, 10), "created_on": date(2026, 11, 10)}
    options.update(overrides)
    return make_subscription(db_session, _User, **options)


def test_at28_without_a_token_is_401(client):
    response = client.get("/reminders")
    _assert_unauthorized(response)


def test_at28_with_an_invalid_token_is_401(client):
    response = client.get("/reminders", headers={"Authorization": "Bearer bozuk.token"})
    _assert_unauthorized(response)


def test_at28_new_user_gets_an_empty_list(client, owner):
    _, headers = owner
    response = client.get("/reminders", headers=headers)
    assert response.status_code == 200
    assert response.json() == []


def test_at28_response_has_the_contract_fields(client, owner, db_session):
    user_id, headers = owner
    subscription = _subscription(db_session, user_id)
    make_reminder(
        db_session,
        subscription,
        renewal_date=RENEWAL,
        days_before=3,
        created_on=date(2026, 12, 7),
        status="sent_mock",
    )

    response = client.get("/reminders", headers=headers)

    assert response.status_code == 200
    (item,) = response.json()
    assert set(item) == {
        "id",
        "subscriptionId",
        "renewalDate",
        "daysBefore",
        "remindOn",
        "status",
        "createdAt",
    }
    assert item["subscriptionId"] == str(subscription.id)
    assert item["renewalDate"] == "2026-12-10"
    assert item["daysBefore"] == 3
    assert item["remindOn"] == "2026-12-07"
    assert item["status"] == "sent_mock"
    assert item["createdAt"].endswith("Z")


def test_at28_lists_only_the_callers_reminders(client, owner, db_session):
    user_id, headers = owner
    own = _subscription(db_session, user_id)
    other_user = make_user(db_session, "baska@example.com")
    foreign = _subscription(db_session, other_user.id, service_name="Spotify")
    mine = make_reminder(
        db_session,
        own,
        renewal_date=RENEWAL,
        days_before=3,
        created_on=date(2026, 12, 7),
    )
    make_reminder(
        db_session,
        foreign,
        renewal_date=RENEWAL,
        days_before=3,
        created_on=date(2026, 12, 7),
    )

    response = client.get("/reminders", headers=headers)

    assert [item["id"] for item in response.json()] == [str(mine.id)]


def test_at28_newest_remind_on_first_regardless_of_creation_order(
    client, owner, db_session
):
    """Sözleşme: `remindOn` azalan. Geç oluşturulan ama daha eski tarihli kayıt sonda kalır."""
    user_id, headers = owner
    subscription = _subscription(db_session, user_id)
    late_created_old_date = make_reminder(
        db_session,
        subscription,
        renewal_date=date(2026, 12, 10),
        days_before=3,  # remindOn 7 Aralık
        created_on=date(2026, 12, 20),
    )
    early_created_new_date = make_reminder(
        db_session,
        subscription,
        renewal_date=date(2027, 1, 10),
        days_before=1,  # remindOn 9 Ocak
        created_on=date(2026, 12, 8),
    )
    middle = make_reminder(
        db_session,
        subscription,
        renewal_date=date(2027, 1, 10),
        days_before=3,  # remindOn 7 Ocak
        created_on=date(2026, 12, 9),
    )

    response = client.get("/reminders", headers=headers)

    assert [item["id"] for item in response.json()] == [
        str(early_created_new_date.id),  # 9 Ocak
        str(middle.id),  # 7 Ocak
        str(late_created_old_date.id),  # 7 Aralık
    ]


def test_at26_reminders_of_a_cancelled_subscription_stay_in_the_list(
    client, owner, db_session
):
    user_id, headers = owner
    subscription = _subscription(db_session, user_id)
    reminder = make_reminder(
        db_session,
        subscription,
        renewal_date=RENEWAL,
        days_before=3,
        created_on=date(2026, 12, 7),
        status="sent_mock",
    )
    cancel_subscription(db_session, subscription, on=date(2026, 12, 8))

    response = client.get("/reminders", headers=headers)

    assert [item["id"] for item in response.json()] == [str(reminder.id)]


@pytest.mark.parametrize("method", ["post", "put", "patch", "delete"])
def test_at29_write_methods_on_reminders_are_405(client, owner, method):
    _, headers = owner
    response = getattr(client, method)("/reminders", headers=headers)
    assert response.status_code == 405


@pytest.mark.parametrize("method", ["post", "put", "patch", "delete"])
def test_at29_write_methods_without_a_token_are_still_405(client, method):
    response = getattr(client, method)("/reminders")
    assert response.status_code == 405