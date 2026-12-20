# Teknik Borç Raporu (F-10)

**Sahip:** Yusuf Buğra Yaman (`ybyaman`), Lead Architect · **Tarih:** 8 Aralık 2026 · **Güncelleme:** 12 Aralık 2026
**İncelenen sürüm:** ilk sürüm `develop` `0255d9d` (Sprint 3 teslim dosyası birleştirildikten sonra); 12 Aralık güncellemesi `develop` `b0144e1` (F-01, F-02, F-03, F-05, F-07 ve F-08 sonrası)
**Kapsam:** backend (`backend/`), mobil uygulama (`mobile/`), CI/CD (`.github/workflows/`), Docker, bağımlılıklar ve test altyapısı.

Bu rapor, kodun mevcut hâlinden çıkarılmış ve her kalemi dosya ve satır numarasıyla kanıtlanmış bir listedir. Güvenlik açığı sömürme denemesi yapılmamıştır; güvenlik kalemleri kodda ve yapılandırmada görülen eksikliklerdir. Sözleşme (`api/openapi.yaml`) değişikliği gerektiren kalemler ayrıca işaretlenmiştir.

## 1. Özet

**20 Aralık güncellemesi.** 16 kalemin 8'i giderildi (TB-01, TB-02, TB-03, TB-04, TB-08, TB-10, TB-11, TB-15), 1'i kısmen giderildi (TB-07), 7'si açık (yeni eklenen TB-16 dahil). Açıkların 5'i teslim sonrasına bilinçli olarak bırakıldı (TB-09, TB-12, TB-13, TB-14, TB-16). Dört yüksek öncelikli kalemin dördü de (TB-01, TB-02, TB-03, TB-04) kapandı. Backend testleri 294'ten 311'e (%94 → %97), mobil testler 153'ten 185'e (%69 → %70) çıktı. SonarCloud CI'a bağlandı; `develop` üzerinde 12 Aralık'ta (#149 öncesi) kalite kapısı geçti, güvenlik, güvenilirlik ve bakım kolaylığında 0 sorun ve A notu, kapsam %79,5 (bölüm 3). Kalan açık kalemler aşağıdaki tabloda ve bölüm 5'te.

**8 Aralık özeti (ilk sürüm).** Sprint 3 sonunda sistem çalışıyor: 34 kabul senaryosunun 34'ü geçti, backend 294 test ve %94 satır kapsamıyla, mobil 153 test ve %69 kapsamla ilerliyor. `ruff check .` temiz, kaynak kodda `TODO`/`FIXME` yok. Kalan borç ağırlıklı olarak **teslimden önce kapatılabilecek küçük altyapı işleri** ve **test kapsamındaki dağılım sorunları** olarak toplanıyor.

| Kod | Kalem | Alan | Öncelik | Efor | İlgili görev | Durum (12 Aralık) |
|---|---|---|---|---|---|---|
| TB-01 | Docker imajı geliştirme modunda çalışıyor (`--reload`, bind mount, root) | Altyapı | Yüksek | S | F-01 | Giderildi (#129) |
| TB-02 | `JWT_SECRET` için bilinen varsayılan değer | Güvenlik | Yüksek | S | F-01 | Giderildi (#129) |
| TB-03 | Zamanlayıcı bağlantısı testsiz | Güvenilirlik | Yüksek | S | F-05 | Giderildi (#149) |
| TB-04 | Backend bağımlılıkları sabitlenmemiş, test araçları üretim imajında | Bağımlılık | Yüksek | S | F-03 | Giderildi (#131) |
| TB-05 | `created_at.date()` veritabanı oturum saat dilimine bağlı | Doğruluk | Orta | XS | – | Açık |
| TB-06 | Mobilde 10 dosya (5 ekran dahil) %0 kapsamlı | Test | Orta | M | F-05, F-06 | Açık |
| TB-07 | CI: SonarCloud, E2E, Docker derlemesi ve sözleşme kontrolü yok | CI | Orta | M | F-02, F-05 | Kısmen (#128, #130, #127, #149) |
| TB-08 | Eşzamanlılık yolları (kayıt ve ekleme yarışı) testsiz | Test | Orta | S | F-06 | Giderildi (#149) |
| TB-09 | Giriş denemesi sınırı yok, token iptali/yenilemesi yok | Güvenlik | Orta | M | – | Açık (teslim sonrası) |
| TB-10 | CI'daki "varsa / henüz yok" korumaları hataları gizleyebilir | CI | Düşük | XS | F-02 | Giderildi (#131) |
| TB-11 | Mobil: `jest` paketleri `dependencies` içinde | Bağımlılık | Düşük | XS | F-07 | Giderildi (#136) |
| TB-12 | Listelerde sayfalama yok, günlük iş her gün tüm abonelikleri tarıyor | Ölçek | Düşük | M | – | Açık (teslim sonrası) |
| TB-13 | Sağlık kontrolü veritabanına bakmıyor, yapılandırılmış log yok | Gözlem | Düşük | S | – | Açık (teslim sonrası) |
| TB-14 | Yenileme hesabı mobilde de kopya olarak duruyor | Mimari | Düşük | S | – | Açık (teslim sonrası) |
| TB-15 | `CODEOWNERS` mobil test yolu gerçek konumla eşleşmiyor | Süreç | Düşük | XS | – | Giderildi (#131) |
| TB-16 | CI: `sonarcloud` işinde `actions/setup-node@v4` (Node.js 20 uyarısı) | CI | Düşük | XS | F-02 | Açık (teslim sonrası) |

Öncelik ölçeği: **Yüksek** = canlı demo veya final release'i etkileyebilir, teslimden önce yapılmalı. **Orta** = doğruluk veya güvence riski, mümkünse teslimden önce. **Düşük** = bilinçli olarak sonraya bırakılabilir. Efor: XS < 1 saat, S ≈ yarım gün, M ≈ 1–2 gün.

**Kapanan kalemler ve ilgili PR'lar (12 Aralık).**

| Kalem | Nasıl kapandı | PR |
|---|---|---|
| TB-01 | Root olmayan kullanıcı, sağlık denetimi; `--reload` ve bind mount yalnızca `docker-compose.dev.yml` içinde | [#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129) |
| TB-02 | `JWT_SECRET` zorunlu, yer tutucu reddedilir; `.env` yoksa kalıcı anahtar otomatik üretilir | [#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129) |
| TB-04 | Bağımlılıklar sabitlendi, test araçları `requirements-dev.txt` içine taşındı | [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131) |
| TB-03 | Zamanlayıcı kurulumu ve yaşam döngüsü için testler (`test_scheduler.py`, 3 test); `scheduler.py` %100 | [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149) |
| TB-08 | Eşzamanlı kayıt ve eşzamanlı abonelik ekleme testleri (`test_concurrency.py`, 2 test); `db_errors.py` %100 | [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149) |
| TB-10 | `ci.yml` içindeki "varsa / henüz yok" korumaları kaldırıldı | [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131) |
| TB-15 | `CODEOWNERS` mobil test yolları düzeltildi | [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131) |
| TB-11 | `jest` paketleri `devDependencies` içine taşındı | [#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136) |
| TB-07 (kısmen) | SonarCloud ve E2E işi eklendi; `api-e2e` artık `docker compose up --build --wait` ile imajı derliyor (#149). `generate:api:check` hâlâ yok | [#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130), [#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127), [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149) |

TB-03 (zamanlayıcı bağlantısı testsiz) ve TB-08 (eşzamanlılık testleri) #149 ile giderildi: `develop` `f9ebd70` üzerinde 311 backend testi geçti, backend satır kapsamı %97, `scheduler.py` %100 ([integration-test-report.md](../qa/integration-test-report.md)). Bölüm 2'deki ölçümler 12 Aralık (`b0144e1`) durumunu gösterir; kalemlerin ayrıntılarındaki "Kanıt" satırları o günkü tespiti korur.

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

Aynı komutlarla 12 Aralık 2026'da `develop` `b0144e1` üzerinde, PostgreSQL 16 ile yerelde yeniden ölçüldü:

| Ölçüm | 8 Aralık | 12 Aralık |
|---|---|---|
| Backend testleri | 294 geçti | 306 geçti, 0 başarısız |
| Backend satır kapsamı | %94 (770/816) | %95 (794/840) · `ruff check .` temiz |
| Mobil testleri | 153 test, 17 dosya | 185 test, 18 dosya |
| Mobil kapsam | statement %69,35 · satır %69,44 | statement %70,09 · branch %67,55 · fonksiyon %67,67 · satır %70,17 |
| Mobil `npm audit --omit=dev` | 23 uyarı (1 critical, 21 moderate, 1 low) | 6 uyarı (1 critical, 4 moderate, 1 low). Doğrudan olan yalnızca `expo` (moderate); `cross-spawn`, `minimatch`, `terser`, `node-forge` ve `@expo/fingerprint` dolaylı |

Uyarı sayısının düşmesinin nedeni TB-11: test araç zinciri `devDependencies`'e taşındı. Kalan altı uyarı Expo/React Native zincirinden geliyor; çözümü Expo sürüm yükseltmesidir ve teslim sonrasına bırakıldı.

**NFR-P3: günlük iş 10.000 abonelikte (15 Aralık).** Ölçümü QA yaptı ([PR #145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145), `backend/scripts/benchmark_reminder_job.py`, [yük test raporu](../qa/load-test-report.md#nfr-p3-daily-job)): gerçek PostgreSQL 16 üzerinde 10.000 aktif abonelik için 10.000 hatırlatma üretildi ve gönderildi, süre 16,5 sn (hedef ≤ 60 sn), başarısız gönderim yok, tek seferde ve 1.000'lik gruplarla çalıştırma aynı hatırlatmaları üretti. Tek yerel ölçüm, Docker Desktop.

Mimar tarafında ek bir ön ölçüm yapıldı (depoya eklenmedi): 2 çekirdekli paylaşımlı bir ortamda, yenilemeleri 28 güne yayılmış 10.000 abonelikte iş 1.145 hatırlatmayı 4,2 sn'de, hepsinin aynı gün yenilendiği en kötü durumda 20.000 hatırlatmayı 104 sn'de işledi. Süre hatırlatma sayısıyla doğrusal artıyor (bu ortamda hatırlatma başına yaklaşık 5 ms, QA'nın makinesinde yaklaşık 1,7 ms), çünkü gönderim aşamasında her hatırlatma ayrı bir işlemde kilitleniyor. Bu bilinçli bir tasarım: bir hatırlatma iki kez gönderilmez. Sonuç donanıma bağlı: gerçekçi dağılımda ve QA'nın ölçümünde şart karşılanıyor, yavaş bir makinede ve tüm abonelerin aynı gün yenilendiği uç durumda 60 sn aşılabilir. Çözüm yolu TB-12'de.

## 3. SonarCloud sonuçları (F-02, F-07)

SonarCloud 10 Aralık'ta CI'a bağlandı. Aşağıdaki son durum `develop` dalındaki analizdir (12 Aralık 2026). Panel: [SonarCloud, `develop`](https://sonarcloud.io/dashboard?id=AbonelikVeFaturaHatirlatici_abonelik-ve-fatura-hatirlatici&branch=develop).

| Ölçüt | İlk otomatik analiz (`main`, F-02 ve F-07 öncesi) | Son durum (`develop`, 12 Aralık) |
|---|---|---|
| Kalite kapısı | – | **Passed (geçti)** |
| Güvenlik | 13 sorun (E) | 0 sorun, **A** |
| Güvenilirlik | 7 sorun (C) | 0 sorun, **A** |
| Bakım kolaylığı | 0 sorun (A) | 0 sorun, **A** |
| Güvenlik noktaları (hotspot) | %100 incelenmiş | 0 açık hotspot |
| Kapsam | – (rapor henüz içe aktarılmıyordu) | **%79,5** |
| Tekrar (duplication) | %0,5 | %1,0 |
| Kabul edilen sorun (Accepted) | – | 1 (aşağıda) |

**Nasıl ulaşıldı.** Entegrasyon `sonar-project.properties` ve `ci.yml` içindeki `sonarcloud` işiyle yapıldı (PR #128, #130; backend `coverage.xml` ve mobil `lcov.info` içe aktarılıyor, yol dönüşümü CI içinde). Güvenlik ve güvenilirlik bulguları F-07 kapsamında PR #132 ile giderildi: Docker imajında bağlamın tamamı yerine yalnızca çalışma zamanı dosyaları kopyalanıyor ve kod root'a ait kalıyor (S6470, S6504); `JWT_SECRET` yer tutucu listesinin adı yanlış pozitifi önlemek için değiştirildi (S2068/S6418, davranış aynı); mobilde düzenli ifade yerine doğrusal e-posta/metin denetimi (`mobile/src/utils/text.ts`, testli); `AuthContext` içinde bilerek beklenmeyen söz için açık `void` ve hata yakalama (S4822); bir testte aynı ifadenin kendisiyle karşılaştırılması beklenen değerle değiştirildi.

**Kabul edilen sorun (Accepted issues: 1).** Kural `typescript:S5332` ("Using http protocol is insecure"), dosya `mobile/src/config/env.ts` satır 14, eski adıyla güvenlik noktası (hotspot). Sonar'da 11 Aralık'ta "Won't fix" olarak kabul edildi. Satırdaki değer `DEFAULT_API_BASE_URL = 'http://10.0.2.2:8000'`: Android emülatöründen geliştirme makinesindeki yerel backend'e erişim adresi. Bu adres yalnızca emülatörün kendi makineye açılan iç ağında geçerlidir, gerçek bir ağa çıkmaz ve açık metin trafiği dışarıdan izlenemez. Bilerek düzeltilmedi, çünkü `https` yapılırsa yerel geliştirmede sertifika gerekir ve emülatör bağlantısı kopar. Gerçek ortamda adres `EXPO_PUBLIC_API_BASE_URL` ile derleme sırasında verilir; bu değişken `https` adresi alabilir. Risk düşük (Sonar'da önem: MINOR, etki: LOW).

**Sonar %79,5 ile CI'daki %95 neden farklı.** İki sayı farklı şeyleri ölçüyor. CI'daki %95 yalnızca backend'in satır kapsamıdır (`pytest --cov`, 794/840 satır, %94,5). SonarCloud ise backend ve mobili birlikte ölçer ve tek bir yüzde verir. Mobil satır kapsamı %70,2'dir (494/704 satır), kapsamı düşük olan ekran dosyaları (TB-06) toplamı aşağı çeker. Aynı satır verilerinin birleşik oranı yaklaşık %83,4'tür ((794+494)/(840+704)). Sonar'ın gösterdiği %79,5, bu basit birleşimden yaklaşık 4 puan düşüktür; fark Sonar'ın "kapsanacak satır" sayımının `coverage.py` ve Jest'ten farklı olmasından geliyor olabilir, bu raporda kesin nedeni doğrulanmadı. Backend için kapsam eşiği CI'da %50 olarak sürer. 20 Aralık notu: #149 sonrası backend satır kapsamı %97'dir (817/840 satır); Sonar'ın bu değişiklik sonrası yeni değeri bu bölüme henüz işlenmedi.

**Sınırlar.** SonarCloud takım deneme sürümünde çalışıyor; deneme süresi bittikten sonra plan sınırları ayrıca kontrol edilmelidir. `sonarcloud` işi şu an CI'da çalışır ama PR'ları engelleyen zorunlu bir kontrol olarak tanımlanıp tanımlanmadığı depo ayarlarından doğrulanmalıdır.

## 4. Kalemler

*Her kalemin ilk satırı 12 Aralık durumudur. "Kanıt", "Etki" ve "Öneri" satırları 8 Aralık incelemesinden korunmuştur ve dosya/satır numaraları o sürüme aittir.*

### TB-01 · Docker imajı geliştirme modunda çalışıyor
- **Durum (12 Aralık): giderildi (#129).** `Dockerfile` artık root olmayan `appuser` ile çalışıyor, `--reload` yok, `HEALTHCHECK` ve compose `healthcheck` + `depends_on: service_healthy` tanımlı. `--reload` ve bind mount yalnızca `docker-compose.dev.yml` içinde.
- **Kanıt:** `backend/Dockerfile:24` ve `docker-compose.yml:38` komutu `uvicorn ... --reload` ile başlatıyor. `docker-compose.yml:37` kaynak klasörü (`./backend:/app`) konteynere bağlıyor. `Dockerfile` içinde `USER` satırı yok, süreç root olarak çalışıyor. `api` servisinde healthcheck yok (yalnızca `db` için var).
- **Etki:** Final release "tek komutla Docker" olarak teslim edilecek (F-01). Dosya izleyicisi ve bind mount geliştirme kolaylığıdır; temiz makinede ve üretimde gereksiz kaynak tüketir, konteyner içinde root yetkisiyle çalışır ve host'taki dosya değişiklikleri çalışan servisi etkiler. Geliştirme sırasında yaşanan eski imaj ve eski bağlama kaynaklı yeniden başlatma döngüsü de bu yapıyla ilişkiliydi.
- **Öneri:** `--reload` ve bind mount'u `docker-compose.override.yml` içine taşı (geliştirme), ana dosya imajı olduğu gibi çalıştırsın. `Dockerfile`'a root olmayan kullanıcı ve `HEALTHCHECK` ekle, compose'a `api` için `healthcheck` ve `depends_on` koşulu tanımla.

### TB-02 · `JWT_SECRET` için bilinen varsayılan değer
- **Durum (12 Aralık): giderildi (#129).** `JWT_SECRET` zorunlu (en az 32 karakter, yer tutucu değer reddedilir). `.env` yoksa imaj girişi kalıcı bir anahtarı `api_secrets` hacminde kendisi üretir; 10 yeni test (`test_config.py`). Not: `docker compose down -v` anahtarı yeniden üretir ve mevcut oturumlar geçersiz olur.
- **Kanıt:** `backend/app/infra/config.py:10` ortam değişkeni yoksa `"degistir-beni-uzun-rastgele-bir-deger"` kullanıyor. `backend/.env.example` aynı değeri içeriyor ve `README.md:35` varsayılanların "kutudan çıktığı gibi çalıştığını" söylüyor.
- **Etki:** Kurulumda `.env` değiştirilmezse sistem herkesin bildiği anahtarla çalışır. Bu anahtarı bilen biri geçerli JWT üretebilir. Demo ortamında etkisi sınırlı, ama "çalışan sistem" olarak teslim edilen yapı bunu varsayılan olarak taşıyor.
- **Öneri:** Başlangıçta varsayılan değer algılanırsa uygulamayı açık bir hata mesajıyla durdur ya da `.env.example`'daki değeri boş bırakıp `README`'ye "bir değer üret" komutu ekle (ör. `openssl rand -hex 32`). Aynı değişikliğe bir test eklenmeli.

### TB-03 · Zamanlayıcı bağlantısı testsiz
- **Durum (20 Aralık): giderildi (#149).** `test_scheduler.py` üç test ekledi: günlük işin tetikleyici ayarları ve hata sonrası toparlanma, `SCHEDULER_ENABLED=true` ile yaşam döngüsü, bayrak kapalıyken zamanlayıcının başlamaması. `scheduler.py` kapsamı %63'ten %100'e çıktı. Aşağıdaki kanıt ve etki, 12 Aralık'taki tespiti anlatır.
- **Kanıt:** Kapsam raporunda `backend/app/infra/scheduler.py` %63 (satır 32-35 ve 39-53 çalışmıyor), `backend/app/main.py` %86 (lifespan satırları 27-30 ve 38-39 çalışmıyor).
- **Etki:** İş mantığı (`reminder_job.py`, %97) iyi test edilmiş. Ama "her gün 09:00 Europe/Istanbul'da, tek örnek olarak, kaçırılan tetiklemeler birleştirilerek çalışır" kuralını uygulayan `CronTrigger` kurulumu ve uygulama açılışında zamanlayıcının başlaması hiç test edilmiyor. Saat, saat dilimi veya `SCHEDULER_ENABLED` bayrağı yanlışlıkla değişirse hiçbir test kırmızı olmaz.
- **Öneri:** `create_scheduler` için birim test (tetikleyici saat/dakika, saat dilimi, `max_instances=1`, `coalesce=True`, `misfire_grace_time`), `SCHEDULER_ENABLED=true` ile lifespan testi (başlat, durdur). Ayrıca iş elle tetiklenebilsin diye küçük bir komut satırı giriş noktası eklenebilir (README'deki `python -c` komutunu değiştirir).

### TB-04 · Backend bağımlılıkları sabitlenmemiş
- **Durum (12 Aralık): giderildi (#131).** `requirements.txt` sürümleri sabitlendi, test/lint araçları `requirements-dev.txt` dosyasına taşındı; imaj yalnızca üretim dosyasını kuruyor, CI dev dosyasını kuruyor.
- **Kanıt:** `backend/requirements.txt` tüm paketleri alt sınırla (`fastapi>=0.115`, `sqlalchemy>=2.0`, ...) tanımlıyor, kilit dosyası yok. `pytest`, `pytest-cov` ve `ruff` aynı dosyada olduğu için `Dockerfile` bunları üretim imajına da kuruyor. CI bunları `pip install -r requirements.txt pytest pytest-cov ruff` ile bir kez daha kuruyor.
- **Etki:** Aynı commit farklı günlerde farklı sürümlerle derlenir. F-03 ("temiz makinede kurulum") ve final release sırasında yeni çıkan bir paket sürümü derlemeyi veya testleri bozabilir. Üretim imajı gereksiz büyür.
- **Öneri:** `requirements.txt` sürümleri sabitlensin (`pip freeze` veya `pip-compile` çıktısı). Test araçları `requirements-dev.txt` dosyasına taşınsın, `Dockerfile` yalnızca üretim dosyasını kursun, CI ikisini kursun.

### TB-05 · `created_at.date()` veritabanı oturum saat dilimine bağlı
- **Durum (12 Aralık): açık.** `reminder_job.py:71` hâlâ `created_at.date()` kullanıyor; Compose ve CI `TZ=Europe/Istanbul` ile çalıştığı için bugün sonucu doğru.
- **Kanıt:** `backend/app/services/reminder_job.py:71` `created_at.date()` kullanıyor. `created_at` bir `timestamptz` sütunu. Doğrulama: aynı an (`2026-12-01 01:00+03`) bağlantı saat dilimi `Europe/Istanbul` iken `2026-12-01`, `UTC` iken `2026-11-30` tarihini veriyor.
- **Etki:** Şu an doğru çalışıyor, çünkü Docker Compose ve CI veritabanı `TZ=Europe/Istanbul` ile başlıyor. Veritabanı UTC oturumuyla çalışırsa (yönetilen bir veritabanı hizmeti gibi), İstanbul saatiyle 00:00–03:00 arasında eklenen aboneliklerde `created_on` bir gün erken hesaplanır. Bu, eklenme gününden önceki bir eşiğin hatırlatmasının üretilmesine yol açabilir (AT-30'un "eklenme gününden önceki eşikler üretilmez" kuralı).
- **Öneri:** Satırı `created_at.astimezone(APP_TZ).date()` yap ve bu durumu bir testle (UTC oturum, gece yarısından sonra eklenen abonelik) sabitle. Tek satırlık düzeltme; sözleşmeyi etkilemez.

### TB-06 · Mobilde 10 dosya %0 kapsamlı
- **Durum (12 Aralık): açık.** Dokuz ekran/gezinme dosyası hâlâ %0 (`AddSubscriptionScreen`, `RemindersScreen`, `SubscriptionDetailScreen`, `SubscriptionsScreen`, `MainTabs`, `RootNavigator`, `BottomNav`, `OverflowMenu`, `ScreenHeader`, `SnackbarContext`); `StateViews` %42,85. Yeni `backend-e2e.ts` (14 senaryo, #127; #149 ile 15) akışı API düzeyinde korur, ekranları değil. `SubscriptionCard` testleri F-08 ile genişledi.
- **Kanıt:** Jest kapsam raporunda `AddSubscriptionScreen.tsx`, `RemindersScreen.tsx`, `SubscriptionDetailScreen.tsx`, `SubscriptionsScreen.tsx`, `MainTabs.tsx`, `RootNavigator.tsx`, `BottomNav.tsx`, `OverflowMenu.tsx`, `ScreenHeader.tsx` ve `SnackbarContext.tsx` %0. `StateViews.tsx` %42,85. Yalnızca `AuthScreen.tsx` ekran düzeyinde test edilmiş.
- **Etki:** Toplam %69'luk kapsam, saf yardımcı kodların (doğrulama, biçimlendirme, `mockApi`) yüksek kapsamı sayesinde yüksek görünüyor. Kullanıcıya görünen ekranlar (ekleme, detay, hatırlatma listesi, iptal) otomatik testle korunmuyor; bu davranışlar yalnızca 2 Aralık'taki elle cihaz kontrolleriyle doğrulandı (#103). CI eşiği (%50) bu eksikliği yakalamıyor.
- **Öneri:** Testing Library ile `mockApi` üzerinden dört ekran testi (listeleme boş/dolu, ekleme doğrulama hataları, iptal onay penceresi, hatırlatma sırası). Bu işler F-05 (E2E) ve F-06 (test raporları) ile örtüşür; E2E tüm akışı, bu testler ekranları hızlıca korur.

### TB-07 · CI'da SonarCloud, E2E, Docker derlemesi ve sözleşme kontrolü yok
- **Durum (20 Aralık): kısmen giderildi.** SonarCloud (#128, #130) ve CI'da E2E işi `api-e2e` (#127) eklendi. #149 ile `api-e2e` işi API'yi `docker compose up --build --wait` ile derleyip çalıştırıyor; böylece bozuk bir `Dockerfile` CI'da yakalanıyor. Hâlâ yok: `npm run generate:api:check` adımı.
- **Kanıt:** `sonar-project.properties` yok ve `.github/workflows/ci.yml` içinde `sonar` geçmiyor (F-02 bekliyor). CI'da E2E veya entegrasyon adımı yok (F-05). `ci.yml` içinde `docker` geçmiyor: Docker imajı CI'da derlenmiyor. `mobile/package.json` içindeki `generate:api:check` betiği (üretilen tiplerin sözleşmeyle uyumunu denetler) CI'da çağrılmıyor.
- **Etki:** `Dockerfile` bozulursa veya `api/openapi.yaml` değişip `mobile/src/api/schema.d.ts` yeniden üretilmezse CI yeşil kalır, sorun yalnızca elle kurulumda ortaya çıkar. SonarCloud, planlanan bir görev olarak (F-02) henüz başlamadı.
- **Öneri:** CI'ya `docker compose build` (veya `docker build backend`) adımı, `npm run generate:api:check` adımı ve F-02/F-05 kapsamında SonarCloud ve E2E işleri eklensin. `ci.yml` değişiklikleri CODEOWNERS gereği Architect onayı ister.

### TB-08 · Eşzamanlılık yolları testsiz
- **Durum (20 Aralık): giderildi (#149).** `test_concurrency.py` iki test ekledi: aynı e-postayla eşzamanlı iki kayıt ve eşzamanlı iki abonelik ekleme; her biri bir 201, bir 409 ve tek kayıt üretiyor. `db_errors.py` kapsamı %50'den %100'e çıktı. Aşağıdaki kanıt ve etki, 12 Aralık'taki tespiti anlatır.
- **Kanıt:** `backend/app/services/auth.py:47-52` (aynı e-postayla eşzamanlı iki kayıt), `backend/app/services/subscriptions.py:110-115` (eşzamanlı iki ekleme), `backend/app/services/auth.py:67-68` (parola özetinin yeniden hesaplanması) ve `backend/app/infra/db_errors.py` (%50) kapsam dışı.
- **Etki:** Bu dallar, veritabanı kısıtına güvenen yarış durumu korumalarıdır. Bozulursa ikinci istek 500 döner ya da çift kayıt oluşur, ama hiçbir test haber vermez.
- **Öneri:** Aynı anda iki oturum açıp çakışan kaydı deneyen testler (veya `IntegrityError` taklidiyle `violated_constraint` yolu) ve eski parametreli bir özetle giriş yapıp yeniden hesaplamayı doğrulayan test.

### TB-09 · Giriş denemesi sınırı yok, token iptali yok
- **Durum (12 Aralık): açık.** Ürün kararı gerektirdiği için teslim sonrasına bırakıldı.
- **Kanıt:** Kodda hız sınırı veya kilitleme yok (`backend/app` içinde bunlarla ilgili hiçbir kod bulunmuyor). `backend/app/infra/security.py` tek bir 24 saatlik erişim token'ı üretiyor (`JWT_EXPIRE_MINUTES=1440`); yenileme token'ı ve sunucu tarafı iptal listesi yok.
- **Etki:** Parola deneme saldırısına karşı tek koruma Argon2'nin maliyeti. Çalınan telefon veya sızan token, süresi dolana kadar geçerli; çıkış yapmak token'ı yalnızca cihazdan siler.
- **Öneri:** Ürün kapsamı için önce PO kararı gerekir (kısa token ömrü + yenileme, ya da MVP'de mevcut tasarım kabul). Teknik olarak IP/e-posta başına hız sınırı ve kısa ömürlü token önerilir. Sözleşme değişikliği gerektirebilir, bu yüzden teslim sonrasına bırakılması makul.

### TB-10 · CI'daki "varsa / henüz yok" korumaları
- **Durum (12 Aralık): giderildi (#131).** `ci.yml` içindeki "varsa / henüz yok" korumaları kaldırıldı; yalnızca kapsam/test çıktısı yüklemesi dosya varlığına bağlı.
- **Kanıt:** `.github/workflows/ci.yml` satır 17-22, 48-66 ve 88-108: `api/`, `backend/`, `mobile/` yoksa veya mobilde `test` betiği yoksa adım "atlandı" mesajıyla başarıyla biter.
- **Etki:** Bu korumalar projenin ilk günlerinde klasörler yokken gerekliydi. Şimdi bir klasör yanlışlıkla yeniden adlandırılırsa veya betik silinirse CI testleri sessizce atlar ve yeşil kalır.
- **Öneri:** Koşullu dalları kaldır; dosya yoksa adım hata versin. F-02'de `ci.yml` zaten değiştirileceği için aynı PR'a eklenebilir.

### TB-11 · Mobil: `jest` paketleri `dependencies` içinde
- **Durum (12 Aralık): giderildi (#136).** `jest`, `jest-expo` ve `@types/jest` `devDependencies`'e taşındı; `npm audit --omit=dev` 23'ten 6 uyarıya indi (bölüm 2).
- **Kanıt:** `mobile/package.json:9,13,14` `@types/jest`, `jest` ve `jest-expo` paketlerini `dependencies` altında tutuyor. `npm audit --omit=dev` bu yüzden test araç zincirinden gelen (ör. `@jest/core`, `babel-jest`, `cross-spawn`) uyarıları üretim bağımlılığı gibi gösteriyor (23 uyarı, 1 critical).
- **Etki:** Üretim riskinin gerçek boyutu görünmez hâle geliyor ve F-07 (SonarCloud bulguları) kapsamında gereksiz gürültü oluşuyor. Uyarıların tamamı dolaylı bağımlılıklar; APK'ya girip girmedikleri ayrıca incelenmedi.
- **Öneri:** Üç paketi `devDependencies`'e taşı, `package-lock.json`'ı yenile ve `npm audit --omit=dev` çıktısını yeniden değerlendir.

### TB-12 · Listelerde sayfalama yok, günlük iş her gün tüm abonelikleri tarıyor
- **Durum (12 Aralık): açık.** Sözleşme değişikliği gerektirdiği için teslim sonrası.
- **Kanıt:** `backend/app/services/subscriptions.py:49` ve `backend/app/services/reminders.py:12` tüm kayıtları döndürüyor; `api/openapi.yaml` içinde `limit`/`offset` parametresi yok. `reminder_job.py` her gün tüm aktif abonelikleri okuyup `rows = list(...)` ile belleğe alıyor (satır 89). Hatırlatmalar silinmiyor.
- **Etki:** MVP ölçeğinde (kullanıcı başına birkaç abonelik) sorun yok. Hatırlatma sayısı zamanla sürekli artar (her abonelik her dönem iki kayıt), liste yanıtı büyür.
- **Öneri:** Sayfalama sözleşme değişikliği olduğundan teslim sonrası bırakılsın. Günlük iş için `yield_per` ile akış zaten başlatılmış, `rows` listesi parça parça yazılacak şekilde sadeleştirilebilir. Gönderim aşamasının her hatırlatma için ayrı işlem açması, çok sayıda hatırlatmanın aynı gün işlendiği uç durumda süreyi uzatıyor (NFR-P3 ölçümüne bakın); gruplu kilitleme bu süreyi kısaltması beklenen çözümdür, ama ölçülmedi.

### TB-13 · Sağlık kontrolü ve gözlemlenebilirlik
- **Durum (12 Aralık): açık.** `/health` hâlâ sabit yanıt veriyor; konteyner sağlık denetimi bu uca bağlı olduğundan veritabanı kesintisini göstermez.
- **Kanıt:** `backend/app/main.py:60` `/health` sabit `{"status": "ok"}` döndürüyor, veritabanına bakmıyor. Günlük iş sonucu ve gönderim hataları yalnızca `logging` ile yazılıyor; `basicConfig`/yapılandırılmış log veya sayaç yok.
- **Etki:** Veritabanı çökse bile `/health` "ok" der. Başarısız gönderim yalnızca günlüğe düşer, kimse görmez.
- **Öneri:** `/health`'e basit bir `SELECT 1` ekle (veya ayrı `/ready` ucu). İş sonucu için günlük satırı yeterli kalabilir.

### TB-14 · Yenileme hesabı mobilde de kopya olarak duruyor
- **Durum (12 Aralık): açık.** Teslim sonrası.
- **Kanıt:** `mobile/src/domain/renewal.ts`, `backend/app/domain/renewal.py` ile "aynı kural" olarak belgelenmiş bir kopya. Yalnızca mock sunucu, kalan gün sayısı ve tarih aralığı doğrulaması için kullanılıyor. `mockApi`/`mockData` üretim paketinin içinde ve `EXPO_PUBLIC_USE_MOCK_API` ile açılıyor (`mobile/src/config/env.ts:27`).
- **Etki:** Kopya bilinçli ve dosyada açıklanmış. Risk, backend kuralı değişirse mobil kopyanın sessizce ayrışması ve iki tarafın aynı test vektörlerini paylaşmaması.
- **Öneri:** AT-18…AT-21 tarih vektörlerini her iki tarafta da kullanan testler; mock'un üretim paketinden ayrıştırılması isteğe bağlı.

### TB-15 · `CODEOWNERS` mobil test yolu eşleşmiyor
- **Durum (12 Aralık): giderildi (#131).** `CODEOWNERS` mobil test yolları `/mobile/src/**/__tests__/` ve `/mobile/test/` olarak güncellendi.
- **Kanıt:** `.github/CODEOWNERS:13` `/mobile/__tests__/` yolunu tanımlıyor. Mobil testler gerçekte `mobile/src/**/__tests__/` ve `mobile/test/` altında.
- **Etki:** Mobil test PR'larında QA (`@nadirtaskiran`) otomatik review istenmiyor; `/mobile/` kuralındaki sahipler yine istenir, yani kapsam düşmez.
- **Öneri:** Kuralı `/mobile/src/**/__tests__/` ve `/mobile/test/` olarak güncelle. `CODEOWNERS` değişikliği yalnızca Architect onayı ister.

### TB-16 · CI: `sonarcloud` işinde `actions/setup-node@v4`
- **Durum (12 Aralık): açık, teslim sonrası.**
- **Kanıt:** `.github/workflows/ci.yml` içindeki `sonarcloud` işi `actions/setup-node@v4` kullanıyor; diğer işler `@v7`. SonarCloud işinin günlüğünde Node.js 20 uyarısı görülüyor; uyarının kaynağı Actions günlüğünden ayrıca doğrulanmalı.
- **Etki:** Şimdilik yalnızca uyarı. Node.js 20 tabanlı eylemler ilerleyen zamanda GitHub tarafından kaldırılırsa iş başarısız olabilir.
- **Öneri:** `setup-node` sürümünü diğer işlerle aynı (`@v7`) yap ve Sonar eylemi için güncel sürümü kontrol et. Tek satırlık değişiklik; `ci.yml` değişikliği Architect onayı ister.

## 5. Bilinçli kabul edilen sınırlar (borç sayılmaz)

Bunlar eksiklik değil, belgelenmiş kararlardır. Rapora yalnızca savunma sunumunda sorulursa diye ekleniyor.

- **Bildirimler mock.** Hatırlatmalar gerçek kanaldan gönderilmez, `MockNotifier` günlüğe yazar ve kayıt `sent_mock` olarak işaretlenir. Bu, sözleşmedeki durum değeridir. `NotificationPort` arayüzü gerçek bir kanalın (push, e-posta) sonradan eklenmesine izin verir (`backend/app/domain/notifications.py`).
- **Zamanlayıcı API ile aynı süreçte.** Modüler monolit kararına (ADR-001) ve hatırlatma üretimi kararına (ADR-002) uygun. Birden fazla API kopyası çalışsa bile çift kayıt veya çift gönderim olmaz (`ON CONFLICT DO NOTHING` ve `FOR UPDATE SKIP LOCKED`), yalnızca iş her kopyada çalışır. Bu, yatay ölçekte gereksiz tarama yapar ama doğruluğu bozmaz.
- **Tek para birimi ve iki periyot.** Yalnızca TRY, aylık ve yıllık (ADR-003). Çok para birimi ve diğer periyotlar kapsam dışı.

## 6. Önerilen sıra

12 Aralık durumu: 1. maddedeki kalemler (TB-01, TB-02, TB-04) ve 2. maddedeki TB-10, TB-11, TB-15 kapandı. TB-03 ve TB-08 20 Aralık'ta #149 ile kapandı. Kalan iş TB-05, TB-06 ve TB-07'nin eksik adımı (`generate:api:check`); zaman kalırsa bu sırayla ele alınır, aksi hâlde teslim sonrası listesinde kalır.

1. **Hemen, küçük ve riskli (F-01 / F-03 ile birlikte, Ahmet ve Buğra):** TB-01, TB-02, TB-04. Final release'in "tek komutla Docker" ve "temiz makine" şartlarını doğrudan etkiliyorlar.
2. **Bu hafta, ucuz düzeltmeler:** TB-05 (tek satır), TB-10, TB-11, TB-15. Her biri bir saatten kısa; sözleşmeye dokunmaz.
3. **Test güvencesi (F-05 / F-06, Nadir ve Emre):** TB-03 ve TB-08 kapandı (#149); TB-06 açık. Ekran testleri E2E'nin yakalamayacağı hataları hızlı korur.
4. **CI genişletme (F-02, Ahmet):** TB-07, TB-10 aynı PR'da. SonarCloud bulgularıyla (F-07, Emre) çakışırsa önce Sonar çıktısına bakılır.
5. **Teslim sonrası, ürün kararı gerekenler:** TB-09, TB-12, TB-13, TB-14.

## 7. Doğrulama komutları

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

# SonarCloud (genel durum ve bulgular; dal: main)
#   https://sonarcloud.io/summary/overall?id=AbonelikVeFaturaHatirlatici_abonelik-ve-fatura-hatirlatici&branch=main

# Zaman dilimi gözlemi (TB-05)
# Aynı timestamptz değerini farklı bağlantı saat dilimleriyle okuyun:
#   psycopg2.connect(..., options="-c timezone=UTC")  -> 2026-11-30
#   psycopg2.connect(..., options="-c timezone=Europe/Istanbul") -> 2026-12-01
```
