"""US-01/02 (#9, #10): AT-01..07, gerçek uygulama ve PostgreSQL.

Ortak client/api/db_session fixture'ları T-14 (#82, PR #89) tarafından sağlanır.
"""

from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import jwt
import pytest
from argon2 import PasswordHasher
from sqlalchemy import func, select

from app.infra import security
from app.infra.config import settings
from app.infra.models import User
from tests.api_assertions import assert_api_error


@pytest.mark.parametrize("password", ["12345678", "test-password-123"])
def test_register_creates_one_user_with_hashed_password(api, db_session, password):
    """AT-01: 8 karakter sınırı, 201 ve parola gizliliği."""
    response = api.register("New.User@example.com", password)
    assert response.status_code == 201, response.text
    body = response.json()
    user_id = UUID(body["id"])
    assert body["email"] == "new.user@example.com"
    assert datetime.fromisoformat(body["createdAt"]).utcoffset() == timedelta(0)
    assert "password" not in body
    assert "passwordHash" not in body
    assert "password_hash" not in body
    user = db_session.get(User, user_id)
    assert user is not None
    assert user.email == body["email"]
    assert user.password_hash != password
    assert PasswordHasher().verify(user.password_hash, password)
    assert db_session.scalar(select(func.count()).select_from(User)) == 1


INVALID_CREDENTIALS = [
    pytest.param({}, id="missing-both"),
    pytest.param({"password": "12345678"}, id="missing-email"),
    pytest.param({"email": "user@example.com"}, id="missing-password"),
    pytest.param({"email": "", "password": "12345678"}, id="empty-email"),
    pytest.param({"email": "plain-text", "password": "12345678"}, id="invalid-email"),
    pytest.param({"email": "user@", "password": "12345678"}, id="missing-domain"),
    pytest.param({"email": "user@example.com", "password": ""}, id="empty-password"),
    pytest.param(
        {"email": "user@example.com", "password": "1234567"}, id="short-password"
    ),
    pytest.param({"email": None, "password": "12345678"}, id="null-email"),
    pytest.param({"email": "user@example.com", "password": None}, id="null-password"),
    pytest.param(
        {
            "email": "a" * 64
            + "@"
            + "b" * 63
            + "."
            + "c" * 63
            + "."
            + "d" * 58
            + ".com",
            "password": "12345678",
        },
        id="email-255",
    ),
]


@pytest.mark.parametrize("payload", INVALID_CREDENTIALS)
@pytest.mark.parametrize("path", ["/auth/register", "/auth/login"])
def test_invalid_credentials_body_returns_400_without_creating_user(
    client, db_session, path, payload
):
    """AT-02/06: tanımlı zorunlu alanlar, biçim ve uzunluk kuralları."""
    assert_api_error(client.post(path, json=payload), 400, "VALIDATION_ERROR")
    assert db_session.scalar(select(func.count()).select_from(User)) == 0


@pytest.mark.parametrize("path", ["/auth/register", "/auth/login"])
def test_malformed_json_returns_validation_error(client, path):
    response = client.post(
        path, content=b"{", headers={"Content-Type": "application/json"}
    )
    assert_api_error(response, 400, "VALIDATION_ERROR")


def test_email_of_exactly_254_characters_is_accepted(api):
    email = "a" * 64 + "@" + "b" * 63 + "." + "c" * 63 + "." + "d" * 57 + ".com"
    assert len(email) == 254
    response = api.register(email)
    assert response.status_code == 201, response.text
    assert response.json()["email"] == email


@pytest.mark.parametrize("email", ["user@example.com", "USER@EXAMPLE.COM"])
def test_duplicate_email_is_case_insensitive(api, db_session, email):
    """AT-03: ikinci hesap oluşmaz, eski parola da korunur."""
    assert api.register("User@example.com").status_code == 201
    response = api.register(email, "different-password-123")
    body = assert_api_error(response, 409, "EMAIL_ALREADY_REGISTERED")
    assert body["message"] == "Bu e-posta ile kayıtlı bir hesap var."
    assert db_session.scalar(select(func.count()).select_from(User)) == 1
    assert api.login("user@example.com").status_code == 200
    assert api.login(email, "different-password-123").status_code == 401


@pytest.mark.parametrize("email", ["user@example.com", "USER@EXAMPLE.COM"])
def test_login_returns_a_valid_24_hour_jwt(api, client, email):
    """AT-04: token gerçek korumalı endpoint'te kullanılabilir."""
    registered = api.register("User@example.com")
    assert registered.status_code == 201
    response = api.login(email)
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["tokenType"] == "bearer"
    claims = jwt.decode(body["accessToken"], settings.JWT_SECRET, algorithms=["HS256"])
    assert claims["sub"] == registered.json()["id"]
    assert claims["exp"] - claims["iat"] == 24 * 60 * 60
    protected = client.get(
        "/subscriptions", headers=api.auth_headers(body["accessToken"])
    )
    assert protected.status_code == 200
    assert protected.json() == []


def test_wrong_password_and_unknown_email_return_the_same_error(api):
    """AT-05: hangi kimlik bilgisinin yanlış olduğu açıklanmaz."""
    assert api.register().status_code == 201
    wrong_password = api.login(password="wrong-password-123")
    unknown_email = api.login(email="unknown@example.com")
    first = assert_api_error(wrong_password, 401, "INVALID_CREDENTIALS")
    second = assert_api_error(unknown_email, 401, "INVALID_CREDENTIALS")
    assert first == second
    assert "accessToken" not in first


@pytest.mark.parametrize(
    "authorization", [None, "Bearer invalid-token", "Basic invalid"]
)
@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", "/subscriptions"),
        ("POST", "/subscriptions"),
        ("GET", "/reminders"),
        ("GET", "/subscriptions/00000000-0000-0000-0000-000000000001"),
        ("POST", "/subscriptions/00000000-0000-0000-0000-000000000001/cancel"),
    ],
)
def test_protected_operations_reject_missing_or_invalid_auth(
    client, method, path, authorization
):
    """AT-07 ve QA-AUTH-07: geçerli gövdeyle yalnızca oturum doğrulanır."""
    headers = {} if authorization is None else {"Authorization": authorization}
    kwargs = {}
    if path == "/subscriptions" and method == "POST":
        kwargs["json"] = {
            "serviceName": "Netflix",
            "amountKurus": 22999,
            "period": "monthly",
            "startDate": "2026-11-01",
        }
    assert_api_error(
        client.request(method, path, headers=headers, **kwargs), 401, "UNAUTHORIZED"
    )


def test_expired_login_token_is_rejected(api, client, monkeypatch):
    """QA-AUTH-09: gerçek girişten alınan token 24 saat sonra geçersizdir."""
    assert api.register().status_code == 201
    yesterday = datetime.now(UTC) - timedelta(hours=25)
    monkeypatch.setattr(security, "now_utc", lambda: yesterday)
    response = api.login()
    assert response.status_code == 200
    headers = api.auth_headers(response.json()["accessToken"])
    assert_api_error(client.get("/subscriptions", headers=headers), 401, "UNAUTHORIZED")


def test_token_with_another_signature_is_rejected(api, client):
    """QA-AUTH-07: doğru biçimdeki JWT'nin imzası da doğrulanır."""
    token = api.register_and_login()
    claims = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    forged = jwt.encode(claims, uuid4().hex + uuid4().hex, algorithm="HS256")
    response = client.get("/subscriptions", headers=api.auth_headers(forged))
    assert_api_error(response, 401, "UNAUTHORIZED")
