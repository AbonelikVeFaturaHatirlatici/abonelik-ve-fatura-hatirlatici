# Teknik Borç Raporu (F-10)

**Sahip:** Yusuf Buğra Yaman (`ybyaman`), Lead Architect · **Tarih:** 8 Aralık 2026
**İncelenen sürüm:** `develop`, commit `0255d9d` (Sprint 3 teslim dosyası birleştirildikten sonra)
**Kapsam:** backend (`backend/`), mobil uygulama (`mobile/`), CI/CD (`.github/workflows/`), Docker, bağımlılıklar ve test altyapısı.

Bu rapor, kodun mevcut hâlinden çıkarılmış ve her kalemi dosya ve satır numarasıyla kanıtlanmış bir listedir. Güvenlik açığı sömürme denemesi yapılmamıştır; güvenlik kalemleri kodda ve yapılandırmada görülen eksikliklerdir. Sözleşme (`api/openapi.yaml`) değişikliği gerektiren kalemler ayrıca işaretlenmiştir.

## 1. Özet

Sprint 3 sonunda sistem çalışıyor: 34 kabul senaryosunun 34'ü geçti, backend 294 test ve %94 satır kapsamıyla, mobil 153 test ve %69 kapsamla ilerliyor. `ruff check .` temiz, kaynak kodda `TODO`/`FIXME` yok. Kalan borç ağırlıklı olarak **teslimden önce kapatılabilecek küçük altyapı işleri** ve **test kapsamındaki dağılım sorunları** olarak toplanıyor.

| Kod | Kalem | Alan | Öncelik | Efor | İlgili görev |
|---|---|---|---|---|---|
| TB-01 | Docker imajı geliştirme modunda çalışıyor (`--reload`, bind mount, root) | Altyapı | Yüksek | S | F-01 |
| TB-02 | `JWT_SECRET` için bilinen varsayılan değer | Güvenlik | Yüksek | S | F-01 |
| TB-03 | Zamanlayıcı bağlantısı testsiz | Güvenilirlik | Yüksek | S | F-05 |
| TB-04 | Backend bağımlılıkları sabitlenmemiş, test araçları üretim imajında | Bağımlılık | Yüksek | S | F-03 |
| TB-05 | `created_at.date()` veritabanı oturum saat dilimine bağlı | Doğruluk | Orta | XS | – |
| TB-06 | Mobilde 10 dosya (5 ekran dahil) %0 kapsamlı | Test | Orta | M | F-05, F-06 |
| TB-07 | CI: SonarCloud, E2E, Docker derlemesi ve sözleşme kontrolü yok | CI | Orta | M | F-02, F-05 |
| TB-08 | Eşzamanlılık yolları (kayıt ve ekleme yarışı) testsiz | Test | Orta | S | F-06 |
| TB-09 | Giriş denemesi sınırı yok, token iptali/yenilemesi yok | Güvenlik | Orta | M | – |
| TB-10 | CI'daki "varsa / henüz yok" korumaları hataları gizleyebilir | CI | Düşük | XS | F-02 |
| TB-11 | Mobil: `jest` paketleri `dependencies` içinde | Bağımlılık | Düşük | XS | F-07 |
| TB-12 | Listelerde sayfalama yok, günlük iş her gün tüm abonelikleri tarıyor | Ölçek | Düşük | M | – |
| TB-13 | Sağlık kontrolü veritabanına bakmıyor, yapılandırılmış log yok | Gözlem | Düşük | S | – |
| TB-14 | Yenileme hesabı mobilde de kopya olarak duruyor | Mimari | Düşük | S | – |
| TB-15 | `CODEOWNERS` mobil test yolu gerçek konumla eşleşmiyor | Süreç | Düşük | XS | – |

Öncelik ölçeği: **Yüksek** = canlı demo veya final release'i etkileyebilir, teslimden önce yapılmalı. **Orta** = doğruluk veya güvence riski, mümkünse teslimden önce. **Düşük** = bilinçli olarak sonraya bırakılabilir. Efor: XS < 1 saat, S ≈ yarım gün, M ≈ 1–2 gün.

## 2. Ölçülen durum

Ölçümler 8 Aralık 2026'da `develop` üzerinde, PostgreSQL 16 ile yerelde alındı.

| Ölçüm | Sonuç |
|---|---|
| Backend testleri | 294 geçti, 0 başarısız, 0 atlanan |
| Backend satır kapsamı | %94 (816 satırdan 770'i). `ruff check .` temiz |
| Mobil testleri | 17 test dosyası, 153 test geçti |
| Mobil kapsam | statement %69,35 · branch %66,66 · fonksiyon %67,25 · satır %69,44 |
| Mobil `npm audit --omit=dev` | 23 uyarı: 1 critical, 21 moderate, 1 low. Hepsi dolaylı bağımlılık veya `jest`/`expo` araç zinciri |
| Python paketleri | Test ortamında `pip list --outdated`: yalnızca patch/minor farkları (ör. fastapi 0.165.0 → 0.165.2); kritik sürüm farkı görülmedi |

## 3. Kalemler

### TB-01 · Docker imajı geliştirme modunda çalışıyor
- **Kanıt:** `backend/Dockerfile:24` ve `docker-compose.yml:38` komutu `uvicorn ... --reload` ile başlatıyor. `docker-compose.yml:37` kaynak klasörü (`./backend:/app`) konteynere bağlıyor. `Dockerfile` içinde `USER` satırı yok, süreç root olarak çalışıyor. `api` servisinde healthcheck yok (yalnızca `db` için var).
- **Etki:** Final release "tek komutla Docker" olarak teslim edilecek (F-01). Dosya izleyicisi ve bind mount geliştirme kolaylığıdır; temiz makinede ve üretimde gereksiz kaynak tüketir, konteyner içinde root yetkisiyle çalışır ve host'taki dosya değişiklikleri çalışan servisi etkiler. Geliştirme sırasında yaşanan eski imaj ve eski bağlama kaynaklı yeniden başlatma döngüsü de bu yapıyla ilişkiliydi.
- **Öneri:** `--reload` ve bind mount'u `docker-compose.override.yml` içine taşı (geliştirme), ana dosya imajı olduğu gibi çalıştırsın. `Dockerfile`'a root olmayan kullanıcı ve `HEALTHCHECK` ekle, compose'a `api` için `healthcheck` ve `depends_on` koşulu tanımla.

### TB-02 · `JWT_SECRET` için bilinen varsayılan değer
- **Kanıt:** `backend/app/infra/config.py:10` ortam değişkeni yoksa `"degistir-beni-uzun-rastgele-bir-deger"` kullanıyor. `backend/.env.example` aynı değeri içeriyor ve `README.md:35` varsayılanların "kutudan çıktığı gibi çalıştığını" söylüyor.
- **Etki:** Kurulumda `.env` değiştirilmezse sistem herkesin bildiği anahtarla çalışır. Bu anahtarı bilen biri geçerli JWT üretebilir. Demo ortamında etkisi sınırlı, ama "çalışan sistem" olarak teslim edilen yapı bunu varsayılan olarak taşıyor.
- **Öneri:** Başlangıçta varsayılan değer algılanırsa uygulamayı açık bir hata mesajıyla durdur ya da `.env.example`'daki değeri boş bırakıp `README`'ye "bir değer üret" komutu ekle (ör. `openssl rand -hex 32`). Aynı değişikliğe bir test eklenmeli.

### TB-03 · Zamanlayıcı bağlantısı testsiz
- **Kanıt:** Kapsam raporunda `backend/app/infra/scheduler.py` %63 (satır 32-35 ve 39-53 çalışmıyor), `backend/app/main.py` %86 (lifespan satırları 27-30 ve 38-39 çalışmıyor).
- **Etki:** İş mantığı (`reminder_job.py`, %97) iyi test edilmiş. Ama "her gün 09:00 Europe/Istanbul'da, tek örnek olarak, kaçırılan tetiklemeler birleştirilerek çalışır" kuralını uygulayan `CronTrigger` kurulumu ve uygulama açılışında zamanlayıcının başlaması hiç test edilmiyor. Saat, saat dilimi veya `SCHEDULER_ENABLED` bayrağı yanlışlıkla değişirse hiçbir test kırmızı olmaz.
- **Öneri:** `create_scheduler` için birim test (tetikleyici saat/dakika, saat dilimi, `max_instances=1`, `coalesce=True`, `misfire_grace_time`), `SCHEDULER_ENABLED=true` ile lifespan testi (başlat, durdur). Ayrıca iş elle tetiklenebilsin diye küçük bir komut satırı giriş noktası eklenebilir (README'deki `python -c` komutunu değiştirir).

### TB-04 · Backend bağımlılıkları sabitlenmemiş
- **Kanıt:** `backend/requirements.txt` tüm paketleri alt sınırla (`fastapi>=0.115`, `sqlalchemy>=2.0`, ...) tanımlıyor, kilit dosyası yok. `pytest`, `pytest-cov` ve `ruff` aynı dosyada olduğu için `Dockerfile` bunları üretim imajına da kuruyor. CI bunları `pip install -r requirements.txt pytest pytest-cov ruff` ile bir kez daha kuruyor.
- **Etki:** Aynı commit farklı günlerde farklı sürümlerle derlenir. F-03 ("temiz makinede kurulum") ve final release sırasında yeni çıkan bir paket sürümü derlemeyi veya testleri bozabilir. Üretim imajı gereksiz büyür.
- **Öneri:** `requirements.txt` sürümleri sabitlensin (`pip freeze` veya `pip-compile` çıktısı). Test araçları `requirements-dev.txt` dosyasına taşınsın, `Dockerfile` yalnızca üretim dosyasını kursun, CI ikisini kursun.

### TB-05 · `created_at.date()` veritabanı oturum saat dilimine bağlı
- **Kanıt:** `backend/app/services/reminder_job.py:71` `created_at.date()` kullanıyor. `created_at` bir `timestamptz` sütunu. Doğrulama: aynı an (`2026-12-01 01:00+03`) bağlantı saat dilimi `Europe/Istanbul` iken `2026-12-01`, `UTC` iken `2026-11-30` tarihini veriyor.
- **Etki:** Şu an doğru çalışıyor, çünkü Docker Compose ve CI veritabanı `TZ=Europe/Istanbul` ile başlıyor. Veritabanı UTC oturumuyla çalışırsa (yönetilen bir veritabanı hizmeti gibi), İstanbul saatiyle 00:00–03:00 arasında eklenen aboneliklerde `created_on` bir gün erken hesaplanır. Bu, eklenme gününden önceki bir eşiğin hatırlatmasının üretilmesine yol açabilir (AT-30'un "eklenme gününden önceki eşikler üretilmez" kuralı).
- **Öneri:** Satırı `created_at.astimezone(APP_TZ).date()` yap ve bu durumu bir testle (UTC oturum, gece yarısından sonra eklenen abonelik) sabitle. Tek satırlık düzeltme; sözleşmeyi etkilemez.

### TB-06 · Mobilde 10 dosya %0 kapsamlı
- **Kanıt:** Jest kapsam raporunda `AddSubscriptionScreen.tsx`, `RemindersScreen.tsx`, `SubscriptionDetailScreen.tsx`, `SubscriptionsScreen.tsx`, `MainTabs.tsx`, `RootNavigator.tsx`, `BottomNav.tsx`, `OverflowMenu.tsx`, `ScreenHeader.tsx` ve `SnackbarContext.tsx` %0. `StateViews.tsx` %42,85. Yalnızca `AuthScreen.tsx` ekran düzeyinde test edilmiş.
- **Etki:** Toplam %69'luk kapsam, saf yardımcı kodların (doğrulama, biçimlendirme, `mockApi`) yüksek kapsamı sayesinde yüksek görünüyor. Kullanıcıya görünen ekranlar (ekleme, detay, hatırlatma listesi, iptal) otomatik testle korunmuyor; bu davranışlar yalnızca 2 Aralık'taki elle cihaz kontrolleriyle doğrulandı (#103). CI eşiği (%50) bu eksikliği yakalamıyor.
- **Öneri:** Testing Library ile `mockApi` üzerinden dört ekran testi (listeleme boş/dolu, ekleme doğrulama hataları, iptal onay penceresi, hatırlatma sırası). Bu işler F-05 (E2E) ve F-06 (test raporları) ile örtüşür; E2E tüm akışı, bu testler ekranları hızlıca korur.

### TB-07 · CI'da SonarCloud, E2E, Docker derlemesi ve sözleşme kontrolü yok
- **Kanıt:** `sonar-project.properties` yok ve `.github/workflows/ci.yml` içinde `sonar` geçmiyor (F-02 bekliyor). CI'da E2E veya entegrasyon adımı yok (F-05). `ci.yml` içinde `docker` geçmiyor: Docker imajı CI'da derlenmiyor. `mobile/package.json` içindeki `generate:api:check` betiği (üretilen tiplerin sözleşmeyle uyumunu denetler) CI'da çağrılmıyor.
- **Etki:** `Dockerfile` bozulursa veya `api/openapi.yaml` değişip `mobile/src/api/schema.d.ts` yeniden üretilmezse CI yeşil kalır, sorun yalnızca elle kurulumda ortaya çıkar. SonarCloud, planlanan bir görev olarak (F-02) henüz başlamadı.
- **Öneri:** CI'ya `docker compose build` (veya `docker build backend`) adımı, `npm run generate:api:check` adımı ve F-02/F-05 kapsamında SonarCloud ve E2E işleri eklensin. `ci.yml` değişiklikleri CODEOWNERS gereği Architect onayı ister.

### TB-08 · Eşzamanlılık yolları testsiz
- **Kanıt:** `backend/app/services/auth.py:47-52` (aynı e-postayla eşzamanlı iki kayıt), `backend/app/services/subscriptions.py:110-115` (eşzamanlı iki ekleme), `backend/app/services/auth.py:67-68` (parola özetinin yeniden hesaplanması) ve `backend/app/infra/db_errors.py` (%50) kapsam dışı.
- **Etki:** Bu dallar, veritabanı kısıtına güvenen yarış durumu korumalarıdır. Bozulursa ikinci istek 500 döner ya da çift kayıt oluşur, ama hiçbir test haber vermez.
- **Öneri:** Aynı anda iki oturum açıp çakışan kaydı deneyen testler (veya `IntegrityError` taklidiyle `violated_constraint` yolu) ve eski parametreli bir özetle giriş yapıp yeniden hesaplamayı doğrulayan test.

### TB-09 · Giriş denemesi sınırı yok, token iptali yok
- **Kanıt:** Kodda hız sınırı veya kilitleme yok (`backend/app` içinde bunlarla ilgili hiçbir kod bulunmuyor). `backend/app/infra/security.py` tek bir 24 saatlik erişim token'ı üretiyor (`JWT_EXPIRE_MINUTES=1440`); yenileme token'ı ve sunucu tarafı iptal listesi yok.
- **Etki:** Parola deneme saldırısına karşı tek koruma Argon2'nin maliyeti. Çalınan telefon veya sızan token, süresi dolana kadar geçerli; çıkış yapmak token'ı yalnızca cihazdan siler.
- **Öneri:** Ürün kapsamı için önce PO kararı gerekir (kısa token ömrü + yenileme, ya da MVP'de mevcut tasarım kabul). Teknik olarak IP/e-posta başına hız sınırı ve kısa ömürlü token önerilir. Sözleşme değişikliği gerektirebilir, bu yüzden teslim sonrasına bırakılması makul.

### TB-10 · CI'daki "varsa / henüz yok" korumaları
- **Kanıt:** `.github/workflows/ci.yml` satır 17-22, 48-66 ve 88-108: `api/`, `backend/`, `mobile/` yoksa veya mobilde `test` betiği yoksa adım "atlandı" mesajıyla başarıyla biter.
- **Etki:** Bu korumalar projenin ilk günlerinde klasörler yokken gerekliydi. Şimdi bir klasör yanlışlıkla yeniden adlandırılırsa veya betik silinirse CI testleri sessizce atlar ve yeşil kalır.
- **Öneri:** Koşullu dalları kaldır; dosya yoksa adım hata versin. F-02'de `ci.yml` zaten değiştirileceği için aynı PR'a eklenebilir.

### TB-11 · Mobil: `jest` paketleri `dependencies` içinde
- **Kanıt:** `mobile/package.json:9,13,14` `@types/jest`, `jest` ve `jest-expo` paketlerini `dependencies` altında tutuyor. `npm audit --omit=dev` bu yüzden test araç zincirinden gelen (ör. `@jest/core`, `babel-jest`, `cross-spawn`) uyarıları üretim bağımlılığı gibi gösteriyor (23 uyarı, 1 critical).
- **Etki:** Üretim riskinin gerçek boyutu görünmez hâle geliyor ve F-07 (SonarCloud bulguları) kapsamında gereksiz gürültü oluşuyor. Uyarıların tamamı dolaylı bağımlılıklar; APK'ya girip girmedikleri ayrıca incelenmedi.
- **Öneri:** Üç paketi `devDependencies`'e taşı, `package-lock.json`'ı yenile ve `npm audit --omit=dev` çıktısını yeniden değerlendir.

### TB-12 · Listelerde sayfalama yok, günlük iş her gün tüm abonelikleri tarıyor
- **Kanıt:** `backend/app/services/subscriptions.py:49` ve `backend/app/services/reminders.py:12` tüm kayıtları döndürüyor; `api/openapi.yaml` içinde `limit`/`offset` parametresi yok. `reminder_job.py` her gün tüm aktif abonelikleri okuyup `rows = list(...)` ile belleğe alıyor (satır 89). Hatırlatmalar silinmiyor.
- **Etki:** MVP ölçeğinde (kullanıcı başına birkaç abonelik) sorun yok. Hatırlatma sayısı zamanla sürekli artar (her abonelik her dönem iki kayıt), liste yanıtı büyür.
- **Öneri:** Sayfalama sözleşme değişikliği olduğundan teslim sonrası bırakılsın. Günlük iş için `yield_per` ile akış zaten başlatılmış, `rows` listesi parça parça yazılacak şekilde sadeleştirilebilir.

### TB-13 · Sağlık kontrolü ve gözlemlenebilirlik
- **Kanıt:** `backend/app/main.py:60` `/health` sabit `{"status": "ok"}` döndürüyor, veritabanına bakmıyor. Günlük iş sonucu ve gönderim hataları yalnızca `logging` ile yazılıyor; `basicConfig`/yapılandırılmış log veya sayaç yok.
- **Etki:** Veritabanı çökse bile `/health` "ok" der. Başarısız gönderim yalnızca günlüğe düşer, kimse görmez.
- **Öneri:** `/health`'e basit bir `SELECT 1` ekle (veya ayrı `/ready` ucu). İş sonucu için günlük satırı yeterli kalabilir.

### TB-14 · Yenileme hesabı mobilde de kopya olarak duruyor
- **Kanıt:** `mobile/src/domain/renewal.ts`, `backend/app/domain/renewal.py` ile "aynı kural" olarak belgelenmiş bir kopya. Yalnızca mock sunucu, kalan gün sayısı ve tarih aralığı doğrulaması için kullanılıyor. `mockApi`/`mockData` üretim paketinin içinde ve `EXPO_PUBLIC_USE_MOCK_API` ile açılıyor (`mobile/src/config/env.ts:27`).
- **Etki:** Kopya bilinçli ve dosyada açıklanmış. Risk, backend kuralı değişirse mobil kopyanın sessizce ayrışması ve iki tarafın aynı test vektörlerini paylaşmaması.
- **Öneri:** AT-18…AT-21 tarih vektörlerini her iki tarafta da kullanan testler; mock'un üretim paketinden ayrıştırılması isteğe bağlı.

### TB-15 · `CODEOWNERS` mobil test yolu eşleşmiyor
- **Kanıt:** `.github/CODEOWNERS:13` `/mobile/__tests__/` yolunu tanımlıyor. Mobil testler gerçekte `mobile/src/**/__tests__/` ve `mobile/test/` altında.
- **Etki:** Mobil test PR'larında QA (`@nadirtaskiran`) otomatik review istenmiyor; `/mobile/` kuralındaki sahipler yine istenir, yani kapsam düşmez.
- **Öneri:** Kuralı `/mobile/src/**/__tests__/` ve `/mobile/test/` olarak güncelle. `CODEOWNERS` değişikliği yalnızca Architect onayı ister.

## 4. Bilinçli kabul edilen sınırlar (borç sayılmaz)

Bunlar eksiklik değil, belgelenmiş kararlardır. Rapora yalnızca savunma sunumunda sorulursa diye ekleniyor.

- **Bildirimler mock.** Hatırlatmalar gerçek kanaldan gönderilmez, `MockNotifier` günlüğe yazar ve kayıt `sent_mock` olarak işaretlenir. Bu, sözleşmedeki durum değeridir. `NotificationPort` arayüzü gerçek bir kanalın (push, e-posta) sonradan eklenmesine izin verir (`backend/app/domain/notifications.py`).
- **Zamanlayıcı API ile aynı süreçte.** Modüler monolit kararına (ADR-001) ve hatırlatma üretimi kararına (ADR-002) uygun. Birden fazla API kopyası çalışsa bile çift kayıt veya çift gönderim olmaz (`ON CONFLICT DO NOTHING` ve `FOR UPDATE SKIP LOCKED`), yalnızca iş her kopyada çalışır. Bu, yatay ölçekte gereksiz tarama yapar ama doğruluğu bozmaz.
- **Tek para birimi ve iki periyot.** Yalnızca TRY, aylık ve yıllık (ADR-003). Çok para birimi ve diğer periyotlar kapsam dışı.

## 5. Önerilen sıra

1. **Hemen, küçük ve riskli (F-01 / F-03 ile birlikte, Ahmet ve Buğra):** TB-01, TB-02, TB-04. Final release'in "tek komutla Docker" ve "temiz makine" şartlarını doğrudan etkiliyorlar.
2. **Bu hafta, ucuz düzeltmeler:** TB-05 (tek satır), TB-10, TB-11, TB-15. Her biri bir saatten kısa; sözleşmeye dokunmaz.
3. **Test güvencesi (F-05 / F-06, Nadir ve Emre):** TB-03, TB-06, TB-08. Zamanlayıcı ve ekran testleri E2E'nin yakalamayacağı hataları hızlı koruyor.
4. **CI genişletme (F-02, Ahmet):** TB-07, TB-10 aynı PR'da. SonarCloud bulgularıyla (F-07, Emre) çakışırsa önce Sonar çıktısına bakılır.
5. **Teslim sonrası, ürün kararı gerekenler:** TB-09, TB-12, TB-13, TB-14.

## 6. Doğrulama komutları

Raporun sayıları şu komutlarla yeniden üretilebilir:

```bash
# Backend: testler ve kapsam (PostgreSQL gerekir)
cd backend
REQUIRE_TEST_DB=1 pytest --cov=app --cov-report=term-missing
ruff check .

# Mobil: testler, kapsam ve bağımlılık denetimi
cd mobile
npm ci
npx jest --coverage --coverageReporters=text
npm audit --omit=dev

# Zaman dilimi gözlemi (TB-05)
# Aynı timestamptz değerini farklı bağlantı saat dilimleriyle okuyun:
#   psycopg2.connect(..., options="-c timezone=UTC")  -> 2026-11-30
#   psycopg2.connect(..., options="-c timezone=Europe/Istanbul") -> 2026-12-01
```
