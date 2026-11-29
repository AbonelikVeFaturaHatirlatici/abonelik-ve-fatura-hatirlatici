# Sprint 3 Backend QA Test Report

29 Kasım 2026 tarihinde Nadir'in #9, #10, #11–#14 ve #79 kapsamındaki backend testleri çalıştırıldı. Mevcut 119 birim/altyapı testi geçti. Eklenen 90 API testinin 87'si geçti, üç tarih doğrulama kontrolü başarısız oldu. Tüm paket 209 testte 206 başarılı ve üç başarısız sonuç verdi.

## Test edilen sürüm ve ortam

- Uygulama temeli `develop` commit'i `7955fa3` ve bu çalışma ağacındaki yeni QA testleridir.
- Ortak veritabanı fixture'ı [PR #89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89) içindeki `ff82694` sürümünden alındı. PR test tarihinde açıktı. `conftest.py` doğrulama sırasında geçici yüklendi ve koşu sonunda kaldırıldı. Test dosyalarının normal CI çalıştırması için T-14 fixture'ının `develop`'a alınması gerekir.
- Windows x64, Python 3.11.4, PostgreSQL 16.16, pytest 9.2.0, pytest-cov 7.1.0 ve coverage.py 7.17.5 kullanıldı.
- FastAPI 0.165.0, SQLAlchemy 2.1.9, psycopg2-binary 2.9.13 ve httpx 0.29.0 kullanıldı. Bağımlılıklar ayrı bir Python sanal ortamına kuruldu. Windows saat dilimi verisi için `tzdata` kuruldu.
- PostgreSQL yalnızca yerel test süreci için başlatıldı. Sentetik hesaplar ve ayrılmış, adında `test` geçen bir veritabanı kullanıldı. Alembic migration'ları çalıştırıldı ve fixture her testten önce tabloları temizledi.
- API testlerinde `get_today` bağımlılığı `2026-12-01` tarihine sabitlendi. JWT süresi ve imzası gerçek doğrulama koduyla denetlendi. Günlük zamanlayıcı test sırasında kapalıydı.
- Repodaki CI Python 3.12 kullanıyor. Bu rapordaki sayılar yerel Python 3.11 koşusuna aittir. CI sonucu ilgili test PR'ına ayrıca eklenmelidir.

## Nadir'in görevlerinin durumu

- [PR #81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81) zaten birleşmiş. Kabul testi ve kullanılabilirlik şablonları güncel `develop` içinde mevcut. GitHub'daki onay Buğra'ya ait. Nadir adına yeni review gönderilmedi.
- Auth testleri `backend/tests/test_auth_api.py` içinde, AT-01–AT-07 için hazır. Parametreli örneklerle 49 test geçti. Parola hash'i veritabanından okundu ve Argon2 ile doğrulandı. Kayıt çakışması, 8 karakter sınırı, e-posta uzunluğu, harf duyarsız giriş, 24 saatlik JWT, bozuk/yanlış imzalı/süresi dolmuş token ve korumalı uçlar denetlendi.
- Abonelik testleri `backend/tests/test_subscriptions_api.py` içinde, AT-08–AT-17'nin API bölümleri için hazır. 41 testten 38'i geçti. Oluşturma, sahiplik, liste sırası, iptal, eski hatırlatmaların korunması, yeniden ekleme ve PostgreSQL kısmi benzersiz indeksi denetlendi. Üç tarih doğrulaması aşağıdaki bulgulara karşılık geliyor.
- [#79](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/79) için kapsam ölçümü ve rapor hazır. Başarısız API kontrolleri ürünün tamamlandığı şeklinde işaretlenmedi. Fixture ve CI bağımlılıkları ile ürün hatalarının giderilmesi sonrası sonuçlar yeniden kaydedilmelidir.
- AT-11 ve AT-16'nın mobil ekran bölümleri PO/Implementation tarafından ayrıca yürütülecek. Günlük hatırlatma işi (#16), US-07/US-09 API testleri (#15/#17) ve CI yapılandırması (#83) kendi görev sahiplerinde devam ediyor.

## Kapsam ve kanıt

- Mevcut birim/altyapı paketi tek başına 119 başarılı test verdi. `app` kapsamı 804 satırdan 609'u ile **%75,75** oldu.
- API testleriyle tüm paketin satır kapsamı 804 satırdan 706'sı ile **%87,81** oldu. Eşik olan %50 karşılandı. Bu ikinci ölçüm birim, altyapı ve API entegrasyon testlerinin birleşik sonucudur.
- `app/api/routes/auth.py` ve `app/api/routes/subscriptions.py` satır kapsamı %100 oldu. Servislerde auth 37/44 ve abonelik 53/60 satıra ulaştı. Hatırlatma günlük işinin kapsamı 28/75 satırda kaldı. İlgili görev sahibinin iş testleriyle genişletilmesi bekleniyor.
- Ölçüm `--cov=app` ile tüm uygulama üzerinde yapıldı. Modül bazında kapsam dışı bırakma eklenmedi. Coverage.py mevcut kaynaklardaki iki dışlanan satırı ayrıca raporluyor. Bu ölçüm satır kapsamıdır.
- `ruff check .` geçti. Üç başarısız test nedeniyle tam pytest koşusunun çıkış kodu `1` oldu.
- [Birim/altyapı kapsam dökümü](evidence/sprint-3/backend-unit-coverage.txt), [birleşik kapsam dökümü](evidence/sprint-3/backend-coverage.txt), [Cobertura kapsam XML'i](evidence/sprint-3/backend-coverage.xml) ve [JUnit test sonuçları](evidence/sprint-3/backend-test-results.xml) bu koşuların kanıtlarıdır. XML'deki makineye özgü kaynak yolu `backend/app` olarak yazıldı.
- Starlette/httpx ve Alembic yapılandırması için deprecation uyarıları görüldü. Sonuç sayıları ve kapsam ölçümü yukarıdaki tamamlanmış koşudan alındı.

## Bulgu QA-S3-01 Başlangıç tarihi aralığı API'de uygulanmıyor

Kaynak `api/openapi.yaml` içindeki `SubscriptionCreate.startDate`, BR-10 ve AT-09'dur. Başlangıç tarihi `2000-01-01` ile bugünden 366 gün sonrası arasında kabul edilir.

Tekrarlamak için giriş yapmış kullanıcının geçerli abonelik gövdesinde `startDate` alanını `1999-12-31` yapıp `POST /subscriptions` çağır. İkinci örnekte fixture'ın bugünü `2026-12-01` iken `startDate` alanını `2027-12-03` yap. Bu değer bugünden 367 gün sonrasıdır.

İki örnekte de beklenen `400` ve `VALIDATION_ERROR` iken gerçek yanıt `201` oldu ve kayıt oluştu.

Başarısız testler `test_invalid_subscription_is_400_without_partial_record[before-minimum-date]` ve `test_start_date_more_than_366_days_ahead_is_rejected` oldu. `app/domain/rules.py` içindeki `validate_start_date` fonksiyonu mevcut, fakat gerçek abonelik oluşturma akışında çağrılmıyor. Bulgu Architect/Implementation düzeltmesini bekliyor. GitHub hata issue numarası henüz atanmadı.

## Bulgu QA-S3-02 Saatsiz tarih yerine timestamp kabul ediliyor

Kaynak OpenAPI'nin saatsiz `YYYY-MM-DD` kuralı ve QA-SUB-09'dur. Geçerli abonelik gövdesinde `startDate` alanını `2026-11-01T00:00:00Z` yapıp `POST /subscriptions` çağır.

Beklenen `400` ve `VALIDATION_ERROR` iken gerçek yanıt `201` oldu. API değeri `2026-11-01` tarihine dönüştürerek kaydetti.

Başarısız test `test_invalid_subscription_is_400_without_partial_record[timestamp-instead-of-date]` oldu. `SubscriptionCreate.validate_start_date_string` yalnızca girdinin metin olmasını kontrol ediyor, ardından Pydantic gece yarısı timestamp'ini tarihe dönüştürüyor. Bulgu Architect/Implementation düzeltmesini bekliyor. GitHub hata issue numarası henüz atanmadı.

## Yeniden çalıştırma

Önce PR #89 fixture'ı alınmalı ve ayrı bir PostgreSQL test veritabanı erişilebilir olmalı. `TEST_DATABASE_URL` adında `test` geçen ayrılmış veritabanını göstermeli. Yerel bağlantı bilgileri ortam değişkeninde tutulur. `REQUIRE_TEST_DB=1` verilerek veritabanı erişilemediğinde testlerin atlanması yerine hata üretilir.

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
python -m pytest --ignore=tests/test_auth_api.py --ignore=tests/test_subscriptions_api.py --cov=app --cov-fail-under=50 -q
```

Kabul tablosuna API kanıtları aktarılırken AT-09 için başarısız sonuç ve yukarıdaki iki bulgu belirtilmeli. AT-11 ve AT-16 ancak uygulama üzerindeki kontroller de tamamlandığında bütünüyle kabul edilebilir. PO'nun kabul tablosu ve nihai release kararı bu rapordan yararlanarak güncellenecek.
