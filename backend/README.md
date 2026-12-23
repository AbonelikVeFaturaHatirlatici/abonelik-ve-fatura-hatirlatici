# Backend (FastAPI)

Sözleşme: `api/openapi.yaml`. Davranış sözleşmeden sapmaz; gerekiyorsa önce sözleşme PR'ı açılır.

## Docker Compose ile Çalıştırma (Önerilen)

Projeyi sıfırdan çalıştırmak için yalnızca **Docker Desktop** yeterlidir.
Proje kök dizininde:

```bash
# Tek komutla üretim modunda başlat (.env zorunlu değildir; JWT_SECRET yoksa
# konteyner açılışta rastgele 256-bit anahtar üretip api_secrets volume'unda saklar)
docker compose up -d --build

# Geliştirme modunda başlat (bind mount + --reload)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# İsteğe bağlı: özel JWT_SECRET vermek için backend/.env oluşturabilirsiniz:
#   cp backend/.env.example backend/.env   # JWT_SECRET için: openssl rand -hex 32
```

Doğrulama: `http://localhost:8000/health` -> `{"status": "ok"}` (HTTP 200)

Durdurma:
- `docker compose down` (veritabanı verilerini korur)
- `docker compose down -v` (DİKKAT: veritabanı ve `api_secrets` volume'larını siler; veriler ve üretilmiş JWT anahtarı kaybolur)

## Yerelde Çalıştırma (Python ile)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # JWT_SECRET'ı doldur (en az 32 karakter): openssl rand -hex 32
set -a; . ./.env; set +a    # uygulama .env dosyasını kendisi okumaz, ortam değişkeni bekler
alembic upgrade head
uvicorn app.main:app --reload
```

## Test ve Lint
```bash
pip install -r requirements-dev.txt
ruff check .
pytest --cov=app --cov-fail-under=50
```

## Klasörler
- `app/domain/` saf iş kuralları (tarih hesabı, hatırlatma kuralı). Veritabanına ve web'e bağımlı olmaz; sahibi Architect + QA.
- `app/infra/` veritabanı bağlantısı, modeller (`User`, `Subscription`, `Reminder`), ayarlar ve global hata yakalayıcılar.
- `app/main.py` uygulamanın giriş noktası.
- `alembic/` veritabanı şema migrasyonları.
- `tests/` birim ve API testleri.
