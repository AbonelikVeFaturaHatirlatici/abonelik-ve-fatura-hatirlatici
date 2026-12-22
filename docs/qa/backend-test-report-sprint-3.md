# Sprint 3 QA Test Report

## Latest QA results — 12 December 2026

For the F-06 issue [#116](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/116) closeout, the backend results were **306 tests** and **95% line coverage**; after PR #149 they are **311 tests** and **97% line coverage** ([integration test report](integration-test-report.md)). The earlier 1–2 December results below are retained as historical evidence.

## Historical QA results — 1–2 December 2026

Sprint 3 kabul raporunda test edilen `develop` commit'i `52b918d` (PR #96 sonrası) için backend paketi **288 passed, 6 skipped** ve satır kapsamı **%94** olarak kaydedildi. Mobil Jest koşusunda **153 test geçti**. 2 Aralık tarihli Android cihaz kontrollerinden sonra güncel kabul raporu **34/34 senaryonun geçtiğini, 0 başarısız ve 0 kısmi senaryo kaldığını** kaydediyor. Son commit `5ac6fd4`, bu kabul sonuçlarını dokümante eden PR #104'tür; test edilen uygulama kodu `52b918d`'dir.

Bu sonuçlarla #79'un en az %50 backend kapsam hedefi karşılanmıştır. Mobil test sayısı backend coverage yüzdesinden ayrıdır. 5 Aralık 2026 tarihli GitHub Actions `mobile-coverage` artifact'ında mobil kapsam **satırlarda %69,44** (475/684), **statement'larda %69,35** (498/718), **branch'lerde %66,66** (268/402) ve **fonksiyonlarda %67,25** (152/226) olarak ölçülmüştür. Artifact, Istanbul tarafından `2026-12-05T09:18:11.708Z` tarihinde oluşturulmuştur.

## Regression run after PRs #89 and #92 — 30 November 2026

PR #89 (shared PostgreSQL test fixture) ve PR #92 (start-date validation fix) `develop`'a alındıktan sonra test paketi yeniden çalıştırıldı. Sonuç: **254 passed, 0 failed, 0 skipped**; birleşik backend satır kapsamı **722/816 (%88,48)**. Önceki koşuda başarısız olan üç tarih doğrulaması bu koşuda geçti. Makine çıktıları aşağıdaki tarihsel kanıt bağlantılarında korunmuştur.

## Historical local verification — 30 November 2026

30 Kasım 2026 tarihinde Nadir'in #9, #10, #11–#14 ve #79 kapsamındaki testleri o tarihteki `develop` değişiklikleriyle tekrar çalıştırıldı. Auth ve abonelik için eklenen 90 API testinin tamamı geçti. Tam backend paketi **254 başarılı, sıfır başarısız ve sıfır atlanan test** verdi. Bu yerel koşunun birleşik satır kapsamı **%88,48** oldu.

**Önceki koşu notu:** 29 Kasım koşusu PR #89 ve PR #92 `develop`'a birleşmeden önce alındı. Bu nedenle ortak PostgreSQL fixture'ı ve tarih doğrulama düzeltmesini içermiyordu; 209 testin 206'sı geçti, üç tarih doğrulaması başarısız oldu. 30 Kasım'daki yukarıdaki yeniden koşuda aynı üç doğrulama geçti. Aşağıdaki makine kanıt dosyaları 30 Kasım koşusuna aittir.

## Test edilen sürüm ve ortam

- Test edilen çalışma ağacı, QA commit'i `5af2253` ile `develop` commit'i `f68d274` birleştirilerek hazırlandı. Testler merge commit'i oluşturulmadan önce bu gerçek çalışma ağacı üzerinde çalıştırıldı.
- Ortak veritabanı fixture'ı [PR #89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89) ile `develop`'a birleşmiş durumda. Koşuda repodaki `backend/tests/conftest.py` kullanıldı.
- Emre'nin tarih doğrulama düzeltmesi [PR #92](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/92) ve PostgreSQL/kapsam raporu CI kurulumu [PR #97](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/97) test edilen sürüme dahil.
- Windows x64, Python 3.11.4, PostgreSQL 16.16, pytest 9.2.0, pytest-cov 7.1.0 ve coverage.py 7.17.5 kullanıldı.
- FastAPI 0.165.0, SQLAlchemy 2.1.9, psycopg2-binary 2.9.13 ve httpx 0.29.0 kullanıldı. Bağımlılıklar ayrı bir Python sanal ortamına kuruldu. Windows saat dilimi verisi için `tzdata` kuruldu.
- PostgreSQL yalnızca yerel test süreci için başlatıldı. Sentetik hesaplar ve ayrılmış, adında `test` geçen bir veritabanı kullanıldı. Alembic migration'ları çalıştırıldı ve fixture her testten önce tabloları temizledi.
- API testlerinde `get_today` bağımlılığı `2026-12-01` tarihine sabitlendi. JWT süresi ve imzası gerçek doğrulama koduyla denetlendi. Günlük zamanlayıcı test sırasında kapalıydı.
- Repodaki CI Python 3.12 kullanır. Bu bölümdeki makine çıktıları yerel Python 3.11 koşusuna aittir; son `develop` CI/acceptance özeti üst bölümde ayrıca verilmiştir.

## Nadir'in görevlerinin durumu

- [PR #81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81) zaten birleşmiş. Kabul testi ve kullanılabilirlik şablonları güncel `develop` içinde mevcut. GitHub'daki onay Buğra'ya ait. Nadir adına yeni review gönderilmedi.
- Auth testleri `backend/tests/test_auth_api.py` içinde, AT-01–AT-07 için hazır. Parametreli örneklerle 49 test geçti. Parola hash'i veritabanından okundu ve Argon2 ile doğrulandı. Kayıt çakışması, 8 karakter sınırı, e-posta uzunluğu, harf duyarsız giriş, 24 saatlik JWT, bozuk/yanlış imzalı/süresi dolmuş token ve korumalı uçlar denetlendi.
- Abonelik testleri `backend/tests/test_subscriptions_api.py` içinde, AT-08–AT-17'nin API bölümleri için hazır. 41 testin tamamı geçti. Oluşturma, sahiplik, liste sırası, iptal, eski hatırlatmaların korunması, yeniden ekleme ve PostgreSQL kısmi benzersiz indeksi denetlendi. Önceden başarısız üç tarih kontrolü aynı testlerle yeniden doğrulandı.
- [#79](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/79) kapsam hedefi son `develop` CI bildiriminde %94 ile karşılanmıştır; mobil sonuç 153 başarılı testtir. 30 Kasım yerel koşusu %88,48 backend kapsam ve 254 başarılı test kanıtı olarak tarihsel tutulmuştur.
- PR #96'daki US-07/08/09 testleri, 1 Aralık'ta test edilen `develop` commit'i `52b918d`'ye dahildir. 2 Aralık Android cihaz kontrolleri sonrası acceptance raporu AT-11 ve AT-16 dahil tüm 34 senaryoyu geçti olarak işaretler. CI yapılandırması #83, PR #97 ile alınmıştır.

## Historical local coverage and evidence — 30 November 2026

- Birim/altyapı paketi ayrı koşuda 158 başarılı test verdi. `app` kapsamı 816 satırdan 630'u ile **%77,21** oldu. Bu ayrı koşuda auth/abonelik API testleri ve veritabanı fixture entegrasyon testleri çalıştırılmadı. Tam paket bu testlerin tümünü içerir.
- API ve veritabanı fixture testleriyle 30 Kasım'daki paketin satır kapsamı 816 satırdan 722'si ile **%88,48** oldu. Eşik olan %50 karşılandı. Bu ölçüm 254 başarılı testlik tarihsel çalıştırmanın sonucudur; #96 sonrası 1 Aralık ölçümü %94'tür.
- `app/api/routes/auth.py` ve `app/api/routes/subscriptions.py` satır kapsamı %100 oldu. Servislerde auth 37/44 ve abonelik 56/61 satıra ulaştı. Hatırlatma günlük işinin kapsamı 28/75 satırda kaldı. Bunlar 30 Kasım tarihli tarihsel modül ölçümleridir; PR #96 sonrası güncel toplam kapsam %94 olarak acceptance raporunda kaydedilmiştir.
- Ölçüm `--cov=app` ile tüm uygulama üzerinde yapıldı. Modül bazında kapsam dışı bırakma eklenmedi. Coverage.py mevcut kaynaklardaki iki dışlanan satırı ayrıca raporluyor. Bu ölçüm satır kapsamıdır.
- `ruff check .` geçti. Tam pytest koşusu ve ayrı birim/altyapı koşusu çıkış kodu `0` verdi.
- [Birim/altyapı kapsam dökümü](evidence/sprint-3/backend-unit-coverage.txt), [birleşik kapsam dökümü](evidence/sprint-3/backend-coverage.txt), [Cobertura kapsam XML'i](evidence/sprint-3/backend-coverage.xml) ve [JUnit test sonuçları](evidence/sprint-3/backend-test-results.xml) 30 Kasım koşusunun kanıtlarıdır. XML'deki makineye özgü kaynak yolu `backend/app` olarak yazıldı. 1 Aralık koşusunun coverage/test çıktıları acceptance tablosundaki özetle sınırlıdır.
- Starlette/httpx ve Alembic yapılandırması için deprecation uyarıları görüldü. Sonuç sayıları ve kapsam ölçümü yukarıdaki tamamlanmış koşudan alındı.

## Bulgu QA-S3-01 Başlangıç tarihi aralığı düzeltmesi doğrulandı

Kaynak `api/openapi.yaml` içindeki `SubscriptionCreate.startDate`, BR-10 ve AT-09'dur. Başlangıç tarihi `2000-01-01` ile bugünden 366 gün sonrası arasında kabul edilir.

Tekrarlamak için giriş yapmış kullanıcının geçerli abonelik gövdesinde `startDate` alanını `1999-12-31` yapıp `POST /subscriptions` çağır. İkinci örnekte fixture'ın bugünü `2026-12-01` iken `startDate` alanını `2027-12-03` yap. Bu değer bugünden 367 gün sonrasıdır.

29 Kasım ilk koşusunda iki örnekte de beklenen `400` ve `VALIDATION_ERROR` iken gerçek yanıt `201` olmuş ve kayıt oluşmuştu. 30 Kasım yeniden koşusunda iki örnek de `400` ve `VALIDATION_ERROR` döndürdü, kısmi abonelik kaydı oluşmadı.

Regresyon testleri `test_invalid_subscription_is_400_without_partial_record[before-minimum-date]` ve `test_start_date_more_than_366_days_ahead_is_rejected` geçti. PR #92 ile `validate_start_date` gerçek abonelik oluşturma akışına bağlandı. İlgili hata kaydı [#94](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/94) yeniden doğrulandı. GitHub issue'su kontrol tarihinde açık görünüyor, kapanışı görev sahibi yapabilir.

## Bulgu QA-S3-02 Timestamp reddi düzeltmesi doğrulandı

Kaynak OpenAPI'nin saatsiz `YYYY-MM-DD` kuralı ve QA-SUB-09'dur. Geçerli abonelik gövdesinde `startDate` alanını `2026-11-01T00:00:00Z` yapıp `POST /subscriptions` çağır.

29 Kasım ilk koşusunda beklenen `400` ve `VALIDATION_ERROR` iken gerçek yanıt `201` olmuştu. API değeri `2026-11-01` tarihine dönüştürerek kaydetmişti. 30 Kasım yeniden koşusunda aynı girdi `400` ve `VALIDATION_ERROR` ile reddedildi, kayıt oluşmadı.

Regresyon testi `test_invalid_subscription_is_400_without_partial_record[timestamp-instead-of-date]` geçti. PR #92 ile `SubscriptionCreate.parse_start_date_string` yalnızca saatsiz `YYYY-MM-DD` girdisini kabul ediyor. İlgili hata kaydı [#95](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/95) yeniden doğrulandı. GitHub issue'su kontrol tarihinde açık görünüyor, kapanışı görev sahibi yapabilir.

## Yeniden çalıştırma

Ayrı bir PostgreSQL test veritabanı erişilebilir olmalı. `TEST_DATABASE_URL` adında `test` geçen ayrılmış veritabanını göstermeli. Yerel bağlantı bilgileri ortam değişkeninde tutulur. `REQUIRE_TEST_DB=1` verilerek veritabanı erişilemediğinde testlerin atlanması yerine hata üretilir. PR #89 fixture'ı test edilen çalışma ağacında mevcut.

Proje kökünden backend klasörüne geçip kurulu sanal ortamda çalıştırılacak komutlar aşağıdadır.

```powershell
cd backend
$env:REQUIRE_TEST_DB = "1"
python -m ruff check .
python -m pytest tests/test_auth_api.py -q
python -m pytest tests/test_subscriptions_api.py -q
python -m pytest --cov=app --cov-fail-under=50 --cov-report=term-missing --cov-report=xml -q
```

Mevcut birim/altyapı paketinin ayrı ölçümü için aşağıdaki komut kullanıldı.

```powershell
python -m pytest --ignore=tests/test_auth_api.py --ignore=tests/test_subscriptions_api.py --ignore=tests/test_db_fixtures.py --cov=app --cov-fail-under=50 -q
```

Kabul tablosundaki AT-09, PR #92 sonrası yeniden koşuda başarılıdır. AT-11 ve AT-16, 2 Aralık Android cihaz kontrolleriyle de tamamlanmış ve Sprint 3 acceptance raporunda `Pass` olarak kaydedilmiştir. PO'nun kabul kararı acceptance raporunun 4. bölümündedir.
