import os
from dataclasses import dataclass

# Reddedilen yer tutucu değerler (.env.example ve yaygın örnekler). Bunlar gerçek bir
# kimlik bilgisi değil, kabul edilmeyen değerlerin listesidir; ad bilinçli olarak
# "secret/password" içermez (Sonar S2068/S6418 yanlış pozitifi).
PLACEHOLDER_JWT_VALUES = frozenset(
    {
        "degistir-beni-uzun-rastgele-bir-deger",
        "change-me",
        "changeme",
        "secret",
    }
)
# Geriye dönük uyumluluk: mevcut kod ve testler bu adı kullanıyor olabilir.
INSECURE_JWT_SECRETS = PLACEHOLDER_JWT_VALUES
MIN_JWT_SECRET_LENGTH = 32


def _load_database_url() -> str:
    url = (os.getenv("DATABASE_URL") or "").strip()
    if not url:
        raise RuntimeError(
            "DATABASE_URL ortam değişkeni tanımlanmalıdır (örn. backend/.env)."
        )
    return url


def _load_jwt_secret() -> str:
    raw = os.getenv("JWT_SECRET")
    if not (raw or "").strip():
        secret_file = os.getenv("JWT_SECRET_FILE")
        if secret_file and os.path.isfile(secret_file):
            with open(secret_file, encoding="utf-8") as fh:
                raw = fh.read()
    secret = (raw or "").strip()
    if not secret or secret.lower() in PLACEHOLDER_JWT_VALUES:
        raise RuntimeError(
            "JWT_SECRET ortam değişkeni tanımlanmalı ve varsayılan/yer tutucu değer "
            "kullanılmamalıdır. Örnek üretim komutu: openssl rand -hex 32"
        )
    if len(secret) < MIN_JWT_SECRET_LENGTH:
        raise RuntimeError(
            f"JWT_SECRET en az {MIN_JWT_SECRET_LENGTH} karakter olmalıdır. "
            "Örnek üretim komutu: openssl rand -hex 32"
        )
    return secret


@dataclass(frozen=True)
class Settings:
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_EXPIRE_MINUTES: int
    TZ: str
    # Günlük hatırlatma zamanlayıcısı; testlerde veya ikinci bir API kopyasında "false" yapılır.
    SCHEDULER_ENABLED: bool

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            DATABASE_URL=_load_database_url(),
            JWT_SECRET=_load_jwt_secret(),
            JWT_EXPIRE_MINUTES=int(os.getenv("JWT_EXPIRE_MINUTES", "1440")),
            TZ=os.getenv("TZ", "Europe/Istanbul"),
            SCHEDULER_ENABLED=os.getenv("SCHEDULER_ENABLED", "true")
            .strip()
            .lower()
            in ("1", "true", "yes"),
        )


settings = Settings.from_env()
