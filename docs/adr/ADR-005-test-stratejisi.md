# ADR-005: Testler gerçek PostgreSQL'e karşı çalışır, CI'da servis konteyneri kullanılır

Durum: Kabul edildi
Tarih: 08.12.2026
Karar verenler: Architect (Buğra); QA (Nadir) ve DevOps (Ahmet) uygulamada yer aldı

Not: Karar Sprint 3'te uygulandı (#82, #89, #97) ve bu kayıt geriye dönük yazıldı.

## Bağlam
Sistemin kurallarının önemli bir kısmı veritabanında durur: kısmi benzersiz indeks (aynı aktif abonelik, 409), `(subscription_id, renewal_date, days_before)` benzersiz kısıtı, CHECK kısıtları, `ON CONFLICT DO NOTHING` ve `FOR UPDATE SKIP LOCKED` (ADR-002). Bu davranışlar yalnızca PostgreSQL'de doğru sınanır. Kabul senaryoları (AT-01 ile AT-30) API ve günlük iş üzerinden doğrulanmalı. ADR-004 SQLite'ı bu nedenle zaten dışarıda bırakmıştı.

## Karar
- **API ve günlük iş testleri gerçek PostgreSQL 16 üzerinde çalışır** (`backend/tests/conftest.py`). Şema `alembic upgrade head` ile kurulur; böylece migration'lar da her koşuda denenir.
- **Ayrı test veritabanı:** `TEST_DATABASE_URL` verilir veya `DATABASE_URL`'deki ada `_test` eklenir (`abonelik` → `abonelik_test`); yoksa oluşturulur. Adında `test` geçmeyen bir veritabanı reddedilir, geliştirme veritabanı hiçbir zaman temizlenmez.
- **Yalıtım:** Her testten önce tablolar `TRUNCATE` edilir. `SCHEDULER_ENABLED=false` ile günlük zamanlayıcı testlerde başlamaz. "Bugün" sabittir (`2026-12-01`, `get_today` bağımlılığı ezilir); günlük iş `today` parametresiyle çağrılır. Bildirim `RecordingNotifier` ve `FailingNotifier` ile sınanır.
- **Veritabanı yoksa:** Yerelde veritabanı fixture'ı kullanan testler atlanır. CI'da `REQUIRE_TEST_DB=1` verilir; veritabanına ulaşılamazsa test atlanmaz, **başarısız olur**.
- **CI (`.github/workflows/ci.yml`):** `backend-test` işi `postgres:16-alpine` servis konteyneriyle (`TZ=Europe/Istanbul`) çalışır: `ruff check .`, ardından `pytest --cov=app --cov-fail-under=50`. Kapsam raporu artifact olarak yüklenir. `mobile-lint` işi `npm run lint`, `npm run typecheck` ve `npm test -- --coverage` çalıştırır (kapsam eşiği `mobile/package.json` içinde %50). `openapi-lint` işi sözleşmeyi Spectral ile denetler.
- **Kabul testleri:** Her AT satırı için kanıt test dosyası `docs/qa/acceptance-test-results-sprint-3.md` içinde yazılır. Uygulama ekranları gerektiren satırlar ek olarak cihazda elle doğrulanır.

## Seçilmeyen yollar
- **SQLite veya bellek içi veritabanı:** Kısmi benzersiz indeks, `ON CONFLICT` ve satır kilitleri üretimdeki davranışı vermez (ADR-004).
- **Veritabanını taklit eden (mock) katman:** Kısıtlar ve yarış koşulları sınanamaz, testler gerçeği değil taklidi doğrular.
- **Her testte yeni veritabanı veya şema:** Gereksiz yavaş; tablo boşaltma yeterli yalıtımı verir.

## Sonuçlar
- Yerelde testler için PostgreSQL gerekir (`docker compose up -d db`); yoksa veritabanı testleri atlanır ve bu bir başarı sayılmaz. CI'da bu durum hata verir.
- Tam backend paketi (Sprint 3 sonunda 294 test) yaklaşık yarım dakikada çalışır.
- Gerçek veritabanıyla yazılan test gerçek bir hatayı yakaladı: `GET /reminders` sözleşmedeki `remindOn` azalan sırada değil, oluşturulma sırasında dönüyordu (AT-28, düzeltme #96).
- Bilinen boşluklar: zamanlayıcının kurulum kodu (`scheduler.py`) ve uygulama açılış akışı (`main.py` lifespan) henüz doğrudan test edilmiyor; mobilde yalnızca giriş ekranı ekran düzeyinde test edilmiş, diğer ekranlar elle doğrulandı.

## Revizyon notu
- 22.12.2026: Yukarıdaki sayılar ve boşluklar Sprint 3 sonunu anlatır. Sonrasında zamanlayıcı kurulumu ve uygulama açılış akışı için testler eklendi (`backend/tests/test_scheduler.py`, #149) ve CI'a uçtan uca testleri Docker Compose ile çalıştıran `api-e2e` işi girdi (#127, #149). Güncel backend paketi 311 testtir. Mobil ekran testleri boşluğu sürüyor (TB-06). Karar değişmedi.
