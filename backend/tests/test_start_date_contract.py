"""createSubscription `startDate` sözleşmesi (api/openapi.yaml, SubscriptionCreate):

- Yalnızca saatsiz YYYY-MM-DD; `2026-11-01T00:00:00Z` gibi zaman damgaları 400.
- Aralık 2000-01-01 .. bugün (Europe/Istanbul) + 366 gün, iki uç dahil; dışı 400.
- 400 gövdesi `{"code": "VALIDATION_ERROR", "message": "<Türkçe>"}`.

Gerçek abonelik router'ı ve hata işleyicileri kullanılır; veritabanı gerekmez. Oturum
bağımlılığı sahte kullanıcıyla değiştirilir. Veritabanı yerine konan nesne ilk
kullanımda `ReachedDatabase` fırlatır: geçerli tarih doğrulamayı geçip servisin
veritabanı adımına ulaştığını, geçersiz tarih ise veritabanına hiç dokunmadan 400
döndüğünü (409 mükerrer kontrolünden önce) gösterir.
"""

import uuid
from datetime import date, datetime, timedelta
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.deps import get_current_user, get_today
from app.api.routes.subscriptions import router as subscriptions_router
from app.domain.rules import START_DATE_FORMAT_MESSAGE, START_DATE_RANGE_MESSAGE
from app.infra.db import get_db
from app.infra.errors import register_error_handlers


class ReachedDatabase(Exception):
    """Doğrulama geçti; servis veritabanı adımına ulaştı."""


class _UnreachableSession:
    def __getattr__(self, name: str):
        if name.startswith("__"):
            raise AttributeError(name)  # hasattr/inspect sorguları veritabanı sayılmaz
        raise ReachedDatabase(name)


def _istanbul_today() -> date:
    return datetime.now(ZoneInfo("Europe/Istanbul")).date()


def _client(today: date | None = None) -> TestClient:
    app = FastAPI()
    register_error_handlers(app)
    app.include_router(subscriptions_router)
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(
        id=uuid.uuid4()
    )
    app.dependency_overrides[get_db] = _UnreachableSession
    if today is not None:
        app.dependency_overrides[get_today] = lambda: today
    return TestClient(app)


def _post(client: TestClient, start_date: str):
    return client.post(
        "/subscriptions",
        json={
            "serviceName": "Netflix",
            "amountKurus": 22999,
            "period": "monthly",
            "startDate": start_date,
        },
    )


def _assert_validation_error(response, message: str) -> None:
    assert response.status_code == 400
    assert response.json() == {"code": "VALIDATION_ERROR", "message": message}


def test_today_is_taken_from_the_europe_istanbul_calendar():
    # Uygulamanın "bugün"ü sözleşmedeki takvimle aynı olmalı.
    assert get_today() == _istanbul_today()


def test_start_date_before_2000_01_01_is_400():
    _assert_validation_error(_post(_client(), "1999-12-31"), START_DATE_RANGE_MESSAGE)


def test_start_date_367_days_after_today_is_400():
    start = _istanbul_today() + timedelta(days=367)
    _assert_validation_error(
        _post(_client(), start.isoformat()), START_DATE_RANGE_MESSAGE
    )


@pytest.mark.parametrize(
    "start_date",
    ["2026-11-01T00:00:00Z", "2026-11-01T00:00:00", "2026-11-01T00:00:00+03:00"],
)
def test_start_date_with_time_component_is_400(start_date: str):
    _assert_validation_error(_post(_client(), start_date), START_DATE_FORMAT_MESSAGE)


@pytest.mark.parametrize("start_date", ["2026-02-30", "2026-11-1", 1793000000])
def test_start_date_that_is_not_a_calendar_date_is_400(start_date):
    _assert_validation_error(_post(_client(), start_date), START_DATE_FORMAT_MESSAGE)


def test_earliest_start_date_2000_01_01_is_accepted():
    with pytest.raises(ReachedDatabase):
        _post(_client(), "2000-01-01")


def test_start_date_366_days_after_today_is_accepted():
    start = _istanbul_today() + timedelta(days=366)
    with pytest.raises(ReachedDatabase):
        _post(_client(), start.isoformat())


def test_upper_bound_follows_the_injected_today():
    # 2027-03-01 + 366 gün = 2028-03-01 (2028 artık yıl).
    client = _client(today=date(2027, 3, 1))
    with pytest.raises(ReachedDatabase):
        _post(client, "2028-03-01")
    _assert_validation_error(_post(client, "2028-03-02"), START_DATE_RANGE_MESSAGE)
