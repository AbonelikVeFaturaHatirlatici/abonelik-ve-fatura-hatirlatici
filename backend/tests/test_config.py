# Dosya: backend/tests/test_config.py
"""Ortam yapılandırması ve JWT_SECRET doğrulama testleri (TB-02)."""

import pytest

from app.infra.config import MIN_JWT_SECRET_LENGTH, Settings


def test_jwt_secret_missing_raises(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("JWT_SECRET", raising=False)
    with pytest.raises(RuntimeError, match="JWT_SECRET"):
        Settings.from_env()


@pytest.mark.parametrize(
    "bad_secret",
    [
        "",
        "   ",
        "degistir-beni-uzun-rastgele-bir-deger",
        "DEGISTIR-BENI-UZUN-RASTGELE-BIR-DEGER",
        "change-me",
        "changeme",
        "secret",
    ],
)
def test_jwt_secret_default_or_empty_raises(
    monkeypatch: pytest.MonkeyPatch, bad_secret: str
) -> None:
    monkeypatch.setenv("JWT_SECRET", bad_secret)
    with pytest.raises(RuntimeError, match="JWT_SECRET"):
        Settings.from_env()


def test_jwt_secret_too_short_raises(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("JWT_SECRET", "a" * (MIN_JWT_SECRET_LENGTH - 1))
    with pytest.raises(RuntimeError, match=str(MIN_JWT_SECRET_LENGTH)):
        Settings.from_env()


def test_jwt_secret_valid_loads_and_strips(monkeypatch: pytest.MonkeyPatch) -> None:
    valid = "9f2c7e1a4b6d8035c1e2a3b4d5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718"
    monkeypatch.setenv("JWT_SECRET", f"  {valid}  ")
    loaded = Settings.from_env()
    assert loaded.JWT_SECRET == valid
