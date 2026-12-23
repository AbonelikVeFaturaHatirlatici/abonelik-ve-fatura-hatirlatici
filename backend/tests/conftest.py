# Dosya: backend/tests/conftest.py
"""Ortak test fixture'ları: gerçek PostgreSQL üzerinde API testleri (T-14).

Veritabanı
- Test veritabanı `TEST_DATABASE_URL` ile verilir. Verilmezse `DATABASE_URL`'deki veritabanı
  adının sonuna `_test` eklenir (örn. `abonelik` -> `abonelik_test`); yoksa oluşturulur.
  Geliştirme veritabanı hiçbir zaman temizlenmez: adında "test" geçmeyen bir veritabanı
  reddedilir.
- Şema Alembic ile (`alembic upgrade head`) kurulur; böylece migrasyonlar da denenmiş olur.
- Her testten önce tablolar boşaltılır (TRUNCATE), testler birbirinden bağımsızdır.
- PostgreSQL'e ulaşılamazsa veritabanı fixture'ı kullanan testler atlanır.
  Atlama yerine hata istenirse (CI) `REQUIRE_TEST_DB=1` verilir.

Bu dosya `app` modüllerinden ÖNCE ortam değişkenlerini ayarlar: `app.infra.db.engine` bu
yüzden de test veritabanına bağlanır ve günlük zamanlayıcı testlerde başlamaz.
"""

import logging
import os
from collections.abc import Generator
from datetime import date
from pathlib import Path
from typing import Any

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine, make_url
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker

BACKEND_DIR = Path(__file__).resolve().parents[1]
DEFAULT_DATABASE_URL = "postgresql://abonelik:abonelik@localhost:5432/abonelik"
# Testlerde "bugün" sabittir; yenileme ve hatırlatma hesapları tekrarlanabilir olur.
FIXED_TODAY = date(2026, 12, 1)


def _test_database_url() -> str:
    explicit = os.getenv("TEST_DATABASE_URL")
    if explicit:
        url = make_url(explicit)
    else:
        url = make_url(os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL))
        url = url.set(database=f"{url.database or 'abonelik'}_test")
    if "test" not in (url.database or ""):
        pytest.exit(
            f"Test veritabanı adı 'test' içermeli (bulunan: {url.database!r}); "
            "geliştirme veritabanı silinmesin diye durduruldu.",
            returncode=2,
        )
    return url.render_as_string(hide_password=False)


TEST_DATABASE_URL = _test_database_url()
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["SCHEDULER_ENABLED"] = "false"
os.environ.setdefault(
    "JWT_SECRET", "test-only-jwt-secret-key-not-for-production-32bytes"
)

from alembic.config import Config
from fastapi.testclient import TestClient
from httpx import Response

from alembic import command
from app.api.deps import get_today
from app.infra.db import get_db, get_sqlalchemy_url
from app.main import app

TABLES = "reminders, subscriptions, users"


def _skip_or_fail(reason: str) -> None:
    if os.getenv("REQUIRE_TEST_DB") == "1":
        pytest.fail(reason, pytrace=False)
    pytest.skip(reason)


def _create_database_if_missing() -> None:
    url = make_url(get_sqlalchemy_url(TEST_DATABASE_URL))
    admin = create_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    try:
        with admin.connect() as conn:
            exists = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :name"),
                {"name": url.database},
            ).scalar()
            if not exists:
                conn.execute(text(f'CREATE DATABASE "{url.database}"'))
    finally:
        admin.dispose()


def _upgrade_schema() -> None:
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    command.upgrade(config, "head")
    # alembic/env.py logging ayarını yeniden yükler ve var olan logger'ları kapatır;
    # diğer testlerin caplog kullanabilmesi için geri açılır.
    for existing in logging.root.manager.loggerDict.values():
        if isinstance(existing, logging.Logger):
            existing.disabled = False


@pytest.fixture(scope="session")
def db_engine() -> Generator[Engine, None, None]:
    """Şeması kurulmuş test veritabanına bağlı motor (oturum başına bir kez)."""
    try:
        _create_database_if_missing()
        engine = create_engine(
            get_sqlalchemy_url(TEST_DATABASE_URL), pool_pre_ping=True
        )
        with engine.connect():
            pass
    except OperationalError as exc:
        _skip_or_fail(f"Test veritabanına bağlanılamadı: {exc.orig}")
    _upgrade_schema()
    yield engine
    engine.dispose()


@pytest.fixture
def clean_db(db_engine: Engine) -> Engine:
    """Her testten önce tabloları boşaltır."""
    with db_engine.begin() as conn:
        conn.execute(text(f"TRUNCATE {TABLES} RESTART IDENTITY CASCADE"))
    return db_engine


@pytest.fixture
def db_session(clean_db: Engine) -> Generator[Session, None, None]:
    """Testin doğrudan veritabanını okuması/yazması için oturum."""
    session = sessionmaker(bind=clean_db, autoflush=False)()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def today() -> date:
    return FIXED_TODAY


@pytest.fixture
def client(clean_db: Engine, today: date) -> Generator[TestClient, None, None]:
    """`get_db` test veritabanına, `get_today` sabit tarihe yönlendirilmiş TestClient."""
    factory = sessionmaker(bind=clean_db, autoflush=False)

    def override_get_db() -> Generator[Session, None, None]:
        session = factory()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_today] = lambda: today
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)
        app.dependency_overrides.pop(get_today, None)


class ApiHelper:
    """Sözleşmedeki uçlar için kısa yollar; yanıtlar `httpx.Response` olarak döner."""

    DEFAULT_EMAIL = "ayse@example.com"
    DEFAULT_PASSWORD = "gizli-sifre-123"

    def __init__(self, client: TestClient) -> None:
        self.client = client

    def register(
        self, email: str = DEFAULT_EMAIL, password: str = DEFAULT_PASSWORD
    ) -> Response:
        return self.client.post(
            "/auth/register", json={"email": email, "password": password}
        )

    def login(
        self, email: str = DEFAULT_EMAIL, password: str = DEFAULT_PASSWORD
    ) -> Response:
        return self.client.post(
            "/auth/login", json={"email": email, "password": password}
        )

    def register_and_login(
        self, email: str = DEFAULT_EMAIL, password: str = DEFAULT_PASSWORD
    ) -> str:
        """Kullanıcıyı kaydedip giriş yapar; JWT (`accessToken`) döndürür."""
        registered = self.register(email, password)
        assert registered.status_code == 201, registered.text
        logged_in = self.login(email, password)
        assert logged_in.status_code == 200, logged_in.text
        return logged_in.json()["accessToken"]

    @staticmethod
    def auth_headers(token: str) -> dict[str, str]:
        return {"Authorization": f"Bearer {token}"}

    def headers_for(
        self, email: str = DEFAULT_EMAIL, password: str = DEFAULT_PASSWORD
    ) -> dict[str, str]:
        """Kullanıcıyı kaydedip giriş yapar; `Authorization` başlığını döndürür."""
        return self.auth_headers(self.register_and_login(email, password))

    def create_subscription(
        self, headers: dict[str, str], **overrides: Any
    ) -> Response:
        body: dict[str, Any] = {
            "serviceName": "Netflix",
            "amountKurus": 22999,
            "period": "monthly",
            "startDate": "2026-11-01",
        }
        body.update(overrides)
        return self.client.post("/subscriptions", json=body, headers=headers)


@pytest.fixture
def api(client: TestClient) -> ApiHelper:
    return ApiHelper(client)


@pytest.fixture
def auth_headers(api: ApiHelper) -> dict[str, str]:
    """Varsayılan kullanıcı kayıtlı ve giriş yapmış; `Authorization` başlığı hazır."""
    return api.headers_for()