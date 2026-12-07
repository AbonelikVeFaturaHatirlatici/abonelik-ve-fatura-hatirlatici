"""US-07 (#15): sonraki yenileme tarihi API üzerinden (AT-18 ile AT-21).

Saf fonksiyon testleri `test_renewal.py` içindedir. Burada aynı örnekler gerçek uygulama ve
PostgreSQL üzerinden doğrulanır: `nextRenewalDate` hem `createSubscription` yanıtında hem
de `getSubscription` ve `listSubscriptions` yanıtlarında aynı olmalıdır. "Bugün"
`get_today` bağımlılığıyla her örnek için ayrı sabitlenir.
"""

from datetime import date

import pytest

from app.api.deps import get_today


def _set_today(client, day: str) -> None:
    client.app.dependency_overrides[get_today] = lambda: date.fromisoformat(day)


def _next_renewal_dates(api, client, headers, today: str, **subscription) -> tuple:
    """Aboneliği ekler; (create, get, list) yanıtlarındaki nextRenewalDate değerlerini verir."""
    _set_today(client, today)
    created = api.create_subscription(headers, **subscription)
    assert created.status_code == 201, created.text
    subscription_id = created.json()["id"]
    fetched = client.get(f"/subscriptions/{subscription_id}", headers=headers)
    listed = client.get("/subscriptions", headers=headers)
    assert fetched.status_code == 200 and listed.status_code == 200
    from_list = next(s for s in listed.json() if s["id"] == subscription_id)
    return (
        created.json()["nextRenewalDate"],
        fetched.json()["nextRenewalDate"],
        from_list["nextRenewalDate"],
    )


@pytest.mark.parametrize(
    ("start", "period", "today", "expected"),
    [
        # AT-18: 31 Ocak -> 28 Şubat, sonra 31 Mart
        ("2027-01-31", "monthly", "2027-02-01", "2027-02-28"),
        ("2027-01-31", "monthly", "2027-03-01", "2027-03-31"),
        # AT-19: artık yıl, 31 Ocak 2028 -> 29 Şubat 2028, sonra 31 Mart 2028
        ("2028-01-31", "monthly", "2028-02-01", "2028-02-29"),
        ("2028-01-31", "monthly", "2028-03-01", "2028-03-31"),
        # AT-20: 29 Şubat 2028 -> 28 Şubat 2029, 2030, 2031, sonra 29 Şubat 2032
        ("2028-02-29", "yearly", "2028-03-01", "2029-02-28"),
        ("2028-02-29", "yearly", "2029-03-01", "2030-02-28"),
        ("2028-02-29", "yearly", "2030-03-01", "2031-02-28"),
        ("2028-02-29", "yearly", "2031-03-01", "2032-02-29"),
        # AT-21: sapma yok, her ay başlangıç gününden hesaplanır (31 Mart, 30 Nisan, 31 Mayıs)
        ("2027-01-31", "monthly", "2027-04-01", "2027-04-30"),
        ("2027-01-31", "monthly", "2027-05-01", "2027-05-31"),
    ],
)
def test_next_renewal_date_through_the_api(
    api, client, auth_headers, start, period, today, expected
):
    values = _next_renewal_dates(
        api,
        client,
        auth_headers,
        today,
        period=period,
        startDate=start,
    )
    assert values == (expected, expected, expected)


def test_renewal_on_the_renewal_day_moves_to_the_next_period(api, client, auth_headers):
    """Bugün yenileme günüyse bir sonraki yenileme bir dönem sonrasıdır (kesin sonraki gün)."""
    values = _next_renewal_dates(
        api,
        client,
        auth_headers,
        "2027-02-28",
        period="monthly",
        startDate="2027-01-31",
    )
    assert values == ("2027-03-31",) * 3