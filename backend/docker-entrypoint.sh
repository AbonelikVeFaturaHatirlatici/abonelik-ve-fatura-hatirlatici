#!/bin/sh
set -eu

SECRET_FILE="${JWT_SECRET_FILE:-/var/lib/abonelik/jwt_secret}"

# JWT_SECRET ortamda yoksa (boşsa) kalıcı volume'dan oku; yoksa 256-bit rastgele
# anahtar üretip sakla (NFR-D1: .env olmadan tek komutla güvenli başlatma).
# Kullanıcı açıkça bilinen güvensiz bir değer verdiyse (TB-02) bunu ezmiyoruz;
# uygulama başlangıç doğrulaması açık hata mesajıyla reddeder.
if [ -z "${JWT_SECRET:-}" ]; then
    if [ -s "$SECRET_FILE" ]; then
        JWT_SECRET="$(cat "$SECRET_FILE")"
        export JWT_SECRET
    else
        mkdir -p "$(dirname "$SECRET_FILE")"
        JWT_SECRET="$(python -c 'import secrets; print(secrets.token_hex(32))')"
        umask 077
        printf '%s\n' "$JWT_SECRET" > "$SECRET_FILE"
        export JWT_SECRET
        echo "JWT_SECRET tanımlı değildi; rastgele anahtar üretilip $SECRET_FILE içine kaydedildi." >&2
    fi
fi

exec "$@"
