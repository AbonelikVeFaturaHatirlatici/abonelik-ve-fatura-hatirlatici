# QA Test Senaryoları

**İlgili plan:** [QA Test Planı](test-plan.md)  
**Durum:** Final kabul kaydı (11 Aralık) 306 başarılı backend testi ve %95 satır kapsamı bildiriyor; sonraki entegrasyon koşusu (#149) 311 test ve %97 kapsam bildiriyor. 30 Kasım koşusundaki 254 test ve %88,48 kapsam tarihsel kanıttır. Ayrıntılar [backend test raporunda](backend-test-report-sprint-3.md) ve [final entegrasyon raporunda](integration-test-report.md) yer alır.
**Kaynak:** Teknik belge v4, `api/openapi.yaml`, US-01–US-10 issue'ları ve ders proje yönergesi

Bu senaryolar, mevcut proje kuralları ve Architect/PO kararlarına göre hazırlanmıştır. Beklenen sonuçlar uygulama ve onaylı `api/openapi.yaml` ile doğrulanmadan kesin kabul kriteri sayılmaz. Kalan sözleşme uyumu ve uygulama doğrulamaları belgenin son bölümlerindedir. Bir test başarısız olursa gerçek sonuç, build/commit bilgisi ve kanıt ilgili issue/PR'a eklenmelidir.

## Final izlenebilirlik eki

| Story | Senaryo ve beklenen sonuç | Otomatik test / kanıt |
|---|---|---|
| US-02 | Geçerli giriş JWT döndürür. Hatalı parola ve bilinmeyen e-posta aynı `401` yanıtını verir. | `backend/tests/test_auth_api.py::test_login_returns_a_valid_24_hour_jwt`, `::test_wrong_password_and_unknown_email_return_the_same_error` |
| US-07 | Ay sonu ve artık yıl tarihleri başlangıçtan hesaplanır. Yenileme günü sonraki döneme geçilir. | `backend/tests/test_renewal.py`, `backend/tests/test_renewal_api.py::test_next_renewal_date_through_the_api`, `::test_renewal_on_the_renewal_day_moves_to_the_next_period` |
| US-09 | Hatırlatmalar yalnızca sahibine, en yeni önce döner. Tokensız istek `401`, yazma yöntemleri `405` döndürür. | `backend/tests/test_reminders_api.py::test_at28_lists_only_the_callers_reminders`, `::test_at28_newest_remind_on_first_regardless_of_creation_order`, `::test_at28_without_a_token_is_401`, `::test_at29_write_methods_on_reminders_are_405` |
| US-11 | Çıkış tokenı siler ve sunucu çağrısı yapmaz. Korumalı istekte `401` oturumu kapatır ve giriş mesajını gösterir. | `mobile/src/context/__tests__/AuthContext.test.tsx` (AT-31, AT-32), `mobile/src/screens/__tests__/AuthScreen.test.tsx` (AT-32), `mobile/src/api/__tests__/httpApi.test.ts` |

Backend ve mobil CI sonuçları [final entegrasyon raporunda](integration-test-report.md) ve [kabul kaydında](acceptance-test-results-sprint-3.md) yer alır. AT-31 için geri düğmesi davranışının ayrı cihaz kaydı bulunmadığı kabul kaydında belirtilmiştir.

## PR #4 incelemesi

PR #4, `backend/app/domain/renewal.py` içindeki `add_months` ve `next_renewal` fonksiyonlarını ve `backend/tests/test_renewal.py` dosyasını eklemiş. Kaynak kodu ve test adları incelendi; bu incelemede testler çalıştırılmadı.

| Mevcut test | Bu plandaki karşılığı | İnceleme notu |
|---|---|---|
| `test_add_months_clamps_to_month_end` | QA-DATE-01 | Normal yılda 31 Ocak → 28 Şubat yardımcı fonksiyon düzeyinde kapsanıyor. |
| `test_add_months_leap_year` | QA-DATE-02 | Artık yılda 31 Ocak → 29 Şubat yardımcı fonksiyon düzeyinde kapsanıyor. |
| `test_add_months_crosses_year` | QA-DATE-09 | Ay eklemenin yıl geçişi kapsanıyor. |
| `test_monthly_31st_returns_to_31st_after_short_month` | QA-DATE-01 | 31 Ocak → 28 Şubat → 31 Mart zinciri kapsanıyor. |
| `test_renewal_day_itself_is_not_next` | QA-DATE-08 | `after` yenileme gününe eşitse sonraki dönemin seçilmesi kapsanıyor. |
| `test_yearly_feb_29` | QA-DATE-05, QA-DATE-06 | 29 Şubat başlangıcının normal yılda 28 Şubat'a inmesi ve sonraki artık yıla dönmesi kapsanıyor. |
| `test_after_far_in_the_future` | QA-DATE-09 | Birden fazla dönemi atlayıp gelecekteki ilk tarihin bulunması kapsanıyor. |

## Atanan story'ler için izlenebilirlik

Aşağıdaki eşleme görevde özellikle istenen US-03, US-05, US-06 ve US-08 senaryolarını QA senaryo kimliklerine ve planlanan otomatik testlere bağlar. Tablodaki test adları ilk planın önerileridir. Sprint 3'te uygulanan auth ve abonelik testlerinin gerçek dosyaları, AT eşlemesi ve çalışma sonuçları [backend test raporunda](backend-test-report-sprint-3.md) kayıtlıdır.

| Story | Girdi / durum | QA senaryosu | Beklenen HTTP sonucu | Planlanan otomatik test |
|---|---|---|---|---|
| US-03 | Tutar `0` ile abonelik oluşturma | QA-SUB-05 | `400`; abonelik oluşturulmaz | `backend/tests/test_subscriptions_api.py::test_create_subscription_zero_amount_returns_400` |
| US-04 | Olmayan veya başka kullanıcıya ait aboneliği görüntüleme | QA-SUB-16 | `404`; başka kullanıcının kaydı açığa çıkmaz | `backend/tests/test_subscriptions_api.py::test_get_missing_or_foreign_subscription_returns_404` |
| US-05 | İptal edilmiş aboneliği yeniden iptal etme | QA-SUB-18 | `409`; kayıt durumu değişmez | `backend/tests/test_subscriptions_api.py::test_cancel_already_cancelled_subscription_returns_409` |
| US-05 | Olmayan veya başka kullanıcıya ait aboneliği iptal etme | QA-SUB-18 | `404`; kayıt durumu değişmez | `backend/tests/test_subscriptions_api.py::test_cancel_missing_or_foreign_subscription_returns_404` |
| US-06 | Aynı kullanıcıda aynı servis ve periyotla ikinci aktif abonelik | QA-SUB-10 | `409`; ikinci kayıt oluşmaz | `backend/tests/test_subscriptions_api.py::test_duplicate_active_subscription_returns_409` |
| US-08 | Yenilemeden 3 gün ve 1 gün önce hatırlatma | QA-REM-01/16 | Her eşik için bir hatırlatma; tekrar üretim yok | `backend/tests/test_reminders.py::test_reminders_generated_at_three_and_one_days` |
| US-08 | Geç eklemede yalnızca kalan hatırlatma günleri | QA-REM-17 | Geçmiş eşikler atlanır; kalan eşikler için birer hatırlatma | `backend/tests/test_reminders.py::test_late_added_subscription_gets_only_remaining_reminders` |
| US-08 | İptalden sonra yeni hatırlatma üretmeme | QA-REM-08 | Yeni hatırlatma oluşmaz, notifier çağrılmaz | `backend/tests/test_reminders.py::test_cancelled_subscription_does_not_create_reminder` |

US-03 için `400` ve US-05/US-06 için `404`/`409` görev ekranındaki kabul ölçütlerine göre yazılmıştır. Başkasının aboneliğini görüntüleme US-04 kapsamındadır. US-08 hatırlatma üretimini kapsar; iptal senaryoları US-05'e aittir.

## OpenAPI işlem → senaryo → otomatik test eşlemesi

Bu eşleme, depodaki güncel `develop` branch'inde bulunan `api/openapi.yaml` sözleşmesine göre hazırlandı. Sözleşme OpenAPI 3.0.3 kullanıyor. Auth, abonelik ve reminder endpoint uygulamaları mevcut. Aşağıdaki otomatik test adları ilk planın önerileridir. Sprint 3 auth ve abonelik API testlerinin gerçek dosyaları ve sonuçları [backend test raporunda](backend-test-report-sprint-3.md) yer alır.

| OpenAPI işlemi | Başarı senaryosu / yanıt | Hatalı girdi veya yetki senaryosu / yanıt | Çakışma / bulunamadı | Planlanan test eşlemesi |
|---|---|---|---|---|
| `POST /auth/register` (`registerUser`) | QA-AUTH-01 → `201` | QA-AUTH-02/03 → `400` | QA-AUTH-04 → `409` | `test_auth_api.py::test_register_valid_user`; `::test_register_invalid_credentials_returns_400`; `::test_register_duplicate_email_returns_409` |
| `POST /auth/login` (`login`) | QA-AUTH-05 → `200` | QA-AUTH-10 → `400`; QA-AUTH-06 yanlış kimlik bilgisi → `401` | Sözleşmede conflict yanıtı yok | `test_auth_api.py::test_login_valid_user`; `::test_login_invalid_body_returns_400`; `::test_login_wrong_credentials_returns_401` |
| `POST /subscriptions` (`createSubscription`) | QA-SUB-01/02/08/22 → `201` | QA-SUB-03/05/07/09 → `400`; QA-AUTH-07 → `401` | QA-SUB-10/11/19 → `409` | `test_subscriptions_api.py::test_create_subscription_valid`; `::test_create_subscription_invalid_input_returns_400`; `::test_create_subscription_unauthorized_returns_401`; `::test_duplicate_active_subscription_returns_409`; `::test_future_start_date_is_accepted` |
| `GET /subscriptions` (`listSubscriptions`) | QA-SUB-14/15 → `200` | QA-AUTH-07 → `401` | Sözleşmede `404`/`409` yanıtı yok | `test_subscriptions_api.py::test_list_subscriptions`; `::test_list_subscriptions_unauthorized_returns_401` |
| `GET /subscriptions/{id}` (`getSubscription`) | QA-SUB-16 → `200` (US-04) | QA-AUTH-07 → `401` | QA-SUB-16 → `404` (US-04) | `test_subscriptions_api.py::test_get_subscription`; `::test_get_subscription_unauthorized_returns_401`; `::test_get_missing_or_foreign_subscription_returns_404` |
| `POST /subscriptions/{id}/cancel` (`cancelSubscription`) | QA-SUB-17 → `200` (US-05) | QA-AUTH-07 → `401` | QA-SUB-18 → `404` veya `409` (US-05) | `test_subscriptions_api.py::test_cancel_subscription_marks_cancelled`; `::test_cancel_unauthorized_returns_401`; `::test_cancel_missing_or_foreign_subscription_returns_404`; `::test_cancel_already_cancelled_subscription_returns_409` |
| `GET /reminders` (`listReminders`) | QA-REM-12 → `200` | QA-AUTH-07 → `401` | Sözleşmede `404`/`409` yanıtı yok | `test_reminders_api.py::test_list_reminders`; `::test_list_reminders_unauthorized_returns_401` |

Sözleşmede tanımlanmayan bir conflict yanıtı olan listeleme ve giriş işlemleri için conflict senaryosu eklenmedi. `401` yetkisiz erişimdir; `409` conflict yanıtları kayıt çakışması veya aboneliğin zaten iptal edilmiş olması için ayrı tutulmuştur.

### Güncel develop sözleşme uyum incelemesi

OpenAPI 3.0.3 belgesi yapısal doğrulamadan geçti. Architect/PO kararlarının tümü sözleşmede açıkça temsil edilmiyor; API kodlanmadan önce Architect ile sözleşme sahibi şu noktaları eşleştirmelidir:

- `serviceName` baş/son boşluk kırpma kuralı sözleşmede belirtilmiyor; yinelenen abonelik açıklaması yalnızca harf duyarsız karşılaştırmadan bahsediyor.
- `GET /reminders` açıklaması `remindOn` azalan sıralamayı belirtiyor; aynı `remindOn` tarihindeki kayıtlar için D-08'deki `daysBefore` artan bağlayıcı sırası OpenAPI açıklamasında belirtilmiyor.
- Kullanıcı e-postasının benzersizliğinin harf duyarsız olması ve kayıt/girişte küçük harfe normalize edilmesi gereksinimlerde var; OpenAPI şeması `maxLength: 254` içeriyor ama normalizasyon kuralını açıklamıyor.
- İptal uyarısı son ürün kararında arayüz sorumluluğudur; QA-SUB-17 metni API yanıtından değil, iptal arayüzünden doğrular. Arayüz henüz işlevsel olmadığından bu kontrol UI uygulandığında yürütülür.
- QA-DB-01 veritabanı kısıtlarını doğrular; bu beklentilerin uygulanması migration/model ve entegrasyon testleri hazır olduğunda kontrol edilebilir.

**Kullanıcı teyidi:** E-posta ve servis adı karşılaştırmalarında büyük/küçük harf farkı sonucu değiştirmez; büyük harfler küçük harflerle eşdeğer kabul edilir. Bu kural senaryolarda yer alıyor, ancak e-posta normalizasyonu ve servis adının kırpılması OpenAPI sözleşmesinde açıkça yazılmalı.

İstenen işlem/girdi/beklenen yanıt senaryo özeti:

| İşlem | Senaryo | Girdi | Beklenen yanıt |
|---|---|---|---|
| `POST /auth/register` | QA-AUTH-01 | Yeni e-posta ve en az 8 karakter parola | `201` ve kullanıcı |
| `POST /auth/register` | QA-AUTH-02/03 | Eksik alan veya geçersiz e-posta | `400`, kullanıcı oluşmaz |
| `POST /auth/register` | QA-AUTH-04 | Kayıtlı e-posta ile tekrar kayıt | `409`, ikinci kullanıcı oluşmaz |
| `POST /auth/login` | QA-AUTH-05 | Geçerli e-posta/parola | `200` ve JWT |
| `POST /auth/login` | QA-AUTH-10 | Eksik alan veya geçersiz gövde | `400`, token dönmez |
| `POST /auth/login` | QA-AUTH-06 | Hatalı parola veya bulunmayan e-posta | `401`, token dönmez |
| `POST /subscriptions` | QA-SUB-01/02 | Geçerli abonelik alanları, geçerli JWT | `201` ve abonelik |
| `POST /subscriptions` | QA-SUB-05 | `amountKurus: 0` | `400`, kayıt oluşmaz |
| `POST /subscriptions` | QA-SUB-10/11 | Aynı kullanıcı, servis ve periyot için ikinci aktif abonelik | `409`, ikinci kayıt oluşmaz |
| `POST /subscriptions` | QA-AUTH-07 | Geçerli gövde, token yok/bozuk | `401`, kayıt oluşmaz |
| `GET /subscriptions` | QA-SUB-14/15 | Geçerli JWT; boş veya dolu liste | `200`, yalnızca kullanıcının kayıtları |
| `GET /subscriptions` | QA-AUTH-07 | Token yok/bozuk | `401` |
| `GET /subscriptions/{id}` | QA-SUB-16 | Kullanıcıya ait mevcut UUID ve geçerli JWT | `200` ve abonelik |
| `GET /subscriptions/{id}` | QA-SUB-16 | Olmayan veya başka kullanıcıya ait UUID | `404` |
| `GET /subscriptions/{id}` | QA-AUTH-07 | Token yok/bozuk | `401` |
| `POST /subscriptions/{id}/cancel` | QA-SUB-17 | Aktif ve kullanıcıya ait abonelik | `200`, durum `cancelled` |
| `POST /subscriptions/{id}/cancel` | QA-SUB-18 | Olmayan/başkasına ait UUID ya da zaten iptal edilmiş kayıt | `404` veya `409` |
| `POST /subscriptions/{id}/cancel` | QA-AUTH-07 | Token yok/bozuk | `401` |
| `GET /reminders` | QA-REM-12 | Geçerli JWT | `200`, yalnızca kullanıcının hatırlatmaları |
| `GET /reminders` | QA-AUTH-07 | Token yok/bozuk | `401` |

**Karara bağlanan davranış:** `next_renewal`, `MONTHLY` ve `YEARLY` dışındaki periyotlar için `ValueError` fırlatır; karşılığı QA-DATE-10'dur.

## 1. Kayıt, giriş ve kimlik doğrulama

### QA-AUTH-01 - Geçerli bilgilerle kayıt

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Daha önce kullanılmamış geçerli e-posta ve parola.
- **Adımlar:** Kayıt uç noktasına zorunlu alanlarla istek gönder; ardından veritabanında kullanıcı kaydını kontrol et.
- **Beklenen:** Yanıt `201`; kullanıcı bir kez oluşturulur; parola hash olarak saklanır, düz metin saklanmaz. Yanıtta parola veya hash dönmez.

### QA-AUTH-02 - Zorunlu kayıt alanları

- **Tür:** API
- **Ön koşul/veri:** E-posta veya parola ayrı ayrı eksik, boş ya da yalnızca boşluk karakterlerinden oluşan istekler.
- **Adımlar:** Her alan eksikliği için ayrı istek gönder.
- **Beklenen:** Her istek `400` döndürür, kullanıcı oluşturulmaz ve hata gövdesi OpenAPI'deki Error şemasına uyar.

### QA-AUTH-03 - E-posta biçimi doğrulama

- **Tür:** API
- **Ön koşul/veri:** E-posta alanında hatalı biçimler: `plain-text`, eksik `@`, eksik alan adı.
- **Adımlar:** Her değerle kayıt isteği gönder.
- **Beklenen:** Geçersiz adresler `400` ve `VALIDATION_ERROR` ile reddedilir; kullanıcı oluşturulmaz.

### QA-AUTH-04 - Yinelenen e-posta

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Aynı e-posta ile kayıtlı kullanıcı.
- **Adımlar:** Aynı adresle tekrar kayıt isteği gönder; ayrıca e-posta büyük/küçük harf farkıyla tekrar dene.
- **Beklenen:** E-posta küçük harfe normalize edildiğinden büyük/küçük harf farkı aynı hesabı ifade eder. İkinci kayıt `409` döndürür; yeni kullanıcı oluşturulmaz.

### QA-AUTH-05 - Geçerli bilgilerle giriş

- **Tür:** API
- **Ön koşul/veri:** QA-AUTH-01 ile oluşturulmuş kullanıcı.
- **Adımlar:** Doğru e-posta ve parola ile giriş yap.
- **Beklenen:** Yanıt `200`; geçerli bir JWT döner. Kayıtlı e-postanın büyük harf içeren biçimiyle giriş de başarılı olmalıdır; e-posta harf duyarsızdır. Token korumalı isteklerde kullanılabilir.

### QA-AUTH-06 - Hatalı giriş bilgileri

- **Tür:** API
- **Ön koşul/veri:** Mevcut kullanıcı için hatalı parola; ayrıca kayıtlı olmayan e-posta.
- **Adımlar:** İki durum için ayrı giriş istekleri gönder.
- **Beklenen:** Hatalı parola ve kayıtlı olmayan e-posta aynı `401` yanıtını ve `INVALID_CREDENTIALS` hata kodunu döndürür; token dönmez.

### QA-AUTH-07 - Korunan uç noktada eksik/geçersiz token

- **Tür:** API
- **Ön koşul/veri:** Token olmadan, bozuk token ile ve desteklenmeyen kimlik doğrulama şemasıyla istek.
- **Adımlar:** Her durumla abonelik listeleme ve değiştirme uç noktalarını çağır.
- **Beklenen:** Her istek `401` ile reddedilir; veri okunmaz veya değiştirilmez.

### QA-AUTH-08 - Başka kullanıcı token'ı ve sahiplik kontrolü

- **Tür:** API, güvenlik
- **Ön koşul/veri:** Kullanıcı A ve B; A'ya ait abonelik, iki geçerli token.
- **Adımlar:** B token'ıyla A'nın aboneliğini görüntüleme, iptal etme ve listeleme işlemlerini dene.
- **Beklenen:** B, A'nın kaydını göremez veya değiştiremez. Tekil kayıt erişiminde mevcut mimari taslağı `404` bekliyor; listeleme yalnızca B'nin verisini döndürür.

### QA-AUTH-09 - 24 saat sonra süresi dolmuş token

- **Tür:** API, güvenlik
- **Ön koşul/veri:** Oluşturulmasının üzerinden 24 saat geçmiş JWT.
- **Adımlar:** Süresi dolmuş token ile korumalı uç noktayı çağır.
- **Beklenen:** Token `401` ile reddedilir ve veri erişimi olmaz. Token yenileme akışı yoktur; kullanıcı yeniden giriş yapar.

### QA-AUTH-10 - Giriş isteğinde geçersiz veya eksik alan

- **Tür:** API
- **Ön koşul/veri:** Eksik e-posta, eksik parola veya e-posta biçimi geçersiz JSON gövdesi.
- **Adımlar:** Her gövdeyle `POST /auth/login` isteği gönder.
- **Beklenen:** Sözleşmeye göre `400`; token dönmez ve hata gövdesi ortak Error şemasına uyar.

### QA-AUTH-11 - Sekiz karakterden kısa parola

- **Tür:** API
- **Ön koşul/veri:** Kayıt isteğinde 7 karakterli parola.
- **Adımlar:** Geçerli e-posta ve 7 karakterli parola ile kayıt isteği gönder.
- **Beklenen:** `minLength: 8` kuralı nedeniyle yanıt `400` olur; kullanıcı oluşturulmaz ve hata gövdesi `VALIDATION_ERROR` kodunu taşır.

### QA-AUTH-12 - 254 karakterden uzun e-posta

- **Tür:** API
- **Ön koşul/veri:** Biçim olarak geçerli, toplam 255 karakter uzunluğunda e-posta adresi.
- **Adımlar:** Bu e-posta ve geçerli bir parola ile kayıt isteği gönder.
- **Beklenen:** OpenAPI `maxLength: 254` sınırı nedeniyle `400` ve `VALIDATION_ERROR` döner; kullanıcı oluşturulmaz.

## 2. Abonelik oluşturma ve veri doğrulama

### QA-SUB-01 - Aylık abonelik oluşturma

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Giriş yapmış kullanıcı; geçerli servis adı, pozitif TRY tutarı, aylık periyot ve geçerli başlangıç/yenileme girdisi.
- **Adımlar:** Abonelik oluştur; yanıtı ve kayıtlı veriyi kontrol et.
- **Beklenen:** Yanıt `201`; abonelik doğru kullanıcıya bağlanır, `active` durumundadır ve istek/yanıt şemaya uyar.

### QA-SUB-02 - Yıllık abonelik oluşturma

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** QA-SUB-01'deki gibi, periyot yıllık.
- **Adımlar:** Abonelik oluştur ve kaydedilen periyot ile tarih alanlarını kontrol et.
- **Beklenen:** Yanıt `201`; periyot yıllık olarak saklanır, sonraki yenileme hesabı yıllık kurala göre yapılır.

### QA-SUB-03 - Zorunlu alan eksikliği

- **Tür:** API
- **Ön koşul/veri:** Her zorunlu alanı sırayla eksik bırakan istekler.
- **Adımlar:** Servis, tutar, periyot ve tarih alanlarını ayrı ayrı çıkararak istek gönder.
- **Beklenen:** Her istek reddedilir, kısmi abonelik kaydı oluşmaz ve hata yanıtı sözleşmeye uyar.

### QA-SUB-04 - Boş veya boşluklardan oluşan servis adı

- **Tür:** API, birim
- **Ön koşul/veri:** `""`, yalnızca boşluklar ve başta/sonda boşluk içeren servis adları.
- **Adımlar:** Her değerle abonelik ekle.
- **Beklenen:** Baş/son boşluklar kırpılır; kırpma sonrası boş ad `400` ile reddedilir. Kırpılmış ad saklanır.

### QA-SUB-05 - Sıfır ve negatif tutar

- **Tür:** API, birim
- **Ön koşul/veri:** Sıfır, negatif tam sayı ve negatif ondalıklı tutar.
- **Adımlar:** Her değerle abonelik eklemeyi dene.
- **Beklenen:** Sıfır tutar için görev ölçütüne göre yanıt `400` olur ve abonelik kaydı oluşmaz. Negatif tutar da reddedilir; veritabanı kuralı `amount_kurus > 0` koşulunu korur. Hata gövdesi onaylı OpenAPI şemasına uyar.

### QA-SUB-06 - amountKurus tamsayı doğrulaması

- **Tür:** API, birim, entegrasyon
- **Ön koşul/veri:** Tamsayı `amountKurus: 1234`; ondalıklı `amountKurus: 1234.5`.
- **Adımlar:** İki değeri ayrı abonelik oluşturma isteklerinde gönder.
- **Beklenen:** Tamsayı kuruş değeri kabul edilir; ondalıklı değer `400` ile reddedilir. API kuruş cinsinden tamsayı alır, ondalıklı TL tutarı almaz.

### QA-SUB-07 - Desteklenmeyen periyot ve istekte bulunmayan currency alanı

- **Tür:** API
- **Ön koşul/veri:** Haftalık periyot; ayrıca OpenAPI istek şemasında tanımlı olmayan `currency` alanı.
- **Adımlar:** Haftalık periyotla istek gönder. `currency` alanı davranışını yalnızca sözleşme ek alanları reddediyorsa kontrol et.
- **Beklenen:** Haftalık periyot `400` ile reddedilir. İstekte `currency` alanı yoktur; yanıt para birimini `TRY` olarak taşır. Bilinmeyen alan davranışı sözleşmede tanımlı olmadığından tek başına başarısızlık ölçütü değildir.

### QA-SUB-08 - Aboneliği geç ekleme ve sonraki yenileme tarihini hesaplama

- **Tür:** API, birim
- **Ön koşul/veri:** Saat sabitlenmiş testte bugün `2026-10-22`; aboneliğin `startDate` değeri `2026-01-31`, periyodu `monthly`.
- **Adımlar:** Geçmiş başlangıç tarihiyle abonelik oluştur; yanıtı ve kaydedilen kaydı kontrol et.
- **Beklenen:** Geçmiş `startDate` geç eklenen bir abonelik için kabul edilir ve yanıt `201` olur. `nextRenewalDate` `2026-10-31` olur (başlangıç gününden türetilen bugünden sonraki ilk aylık tarih); tarih hesabı doğrudan saf fonksiyon testiyle de doğrulanır. API gövdesinde istemci tarafından gönderilen `nextRenewalDate` alanı yoktur.

### QA-SUB-09 - Tarih biçimi ve sınırları

- **Tür:** API
- **Ön koşul/veri:** Geçersiz takvim tarihi, yanlış format, saat dilimi içeren timestamp; `2000-01-01`; `1999-12-31`; bugünden 366 gün sonrası ve 367 gün sonrası.
- **Adımlar:** Her örneği abonelik oluşturma isteğinde kullan; test saatini sabitle.
- **Beklenen:** `YYYY-MM-DD` dışında veya takvimde olmayan tarih `400` olur. `2000-01-01` ve bugünden en fazla 366 gün sonraki tarih kabul edilir; daha eski ve 366 günü aşan gelecek tarih `400` olur. Yenileme günü saat dilimi taşıyan timestamp değil takvim tarihidir.

### QA-SUB-22 - Gelecek startDate

- **Tür:** API, birim
- **Ön koşul/veri:** Saat sabitlenmiş testte bugün `2026-10-22`; `startDate` `2026-11-15`, periyot aylık.
- **Adımlar:** Gelecek başlangıç tarihiyle abonelik oluştur; dönen `nextRenewalDate` alanını kontrol et.
- **Beklenen:** İstek `201` olur; izin verilen aralıktaki gelecek başlangıç tarihi kabul edilir ve ilk yenileme `2026-12-15` olarak hesaplanır.

### QA-SUB-23 - 100 karakterden uzun servis adı

- **Tür:** API, birim
- **Ön koşul/veri:** 101 karakter uzunluğunda servis adı.
- **Adımlar:** Geçerli diğer alanlarla birlikte 101 karakterli servis adı gönder.
- **Beklenen:** `maxLength: 100` kuralı nedeniyle `400` ve `VALIDATION_ERROR` döner; veritabanına kayıt yapılmaz ve `500` oluşmaz.

## 3. Yinelenen kayıtlar, listeleme ve durum geçişleri

### QA-SUB-10 - Aynı aktif aboneliğin tekrar eklenmesi

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Aynı kullanıcıda aktif `Netflix` aylık aboneliği.
- **Adımlar:** Aynı servis adı ve periyotla ikinci kez ekle.
- **Beklenen:** Yanıt `409`; ikinci aktif kayıt oluşmaz.

### QA-SUB-11 - Servis adı normalizasyonu ile yinelenme

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** `Netflix` adlı aktif kayıt; varyasyonlar `netflix`, ` NETFLIX `.
- **Adımlar:** Her varyasyonu aynı kullanıcı ve periyotla ekle.
- **Beklenen:** Servis adları baş/son boşluklardan kırpılarak ve büyük/küçük harfe duyarsız karşılaştırılır. Her varyasyon aynı aktif kayda çarpar ve `409` döner.

### QA-SUB-12 - Farklı periyot veya farklı kullanıcı

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Kullanıcı A'da aktif Netflix aylık aboneliği.
- **Adımlar:** A için Netflix yıllık; ardından kullanıcı B için Netflix aylık aboneliği oluştur.
- **Beklenen:** Aynı kullanıcı+servis için farklı periyot ve farklı kullanıcı için ayrı kayıt, diğer kurallara uygunsa kabul edilir. Benzersizlik yanlış kapsamda uygulanmaz.

### QA-SUB-13 - İptal sonrası yeniden abonelik

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Kullanıcının aktif servis aboneliği.
- **Adımlar:** Aboneliği iptal et; aynı servis ve periyotla yeni kayıt oluştur.
- **Beklenen:** Eski kayıt `cancelled` kalır ve silinmez; yeni abonelik ayrı kayıt olarak oluşturulabilir. İptal edilmiş kayıt yeniden aktive edilmez.

### QA-SUB-14 - Boş abonelik listesi ve yalnızca kullanıcı verileri

- **Tür:** API
- **Ön koşul/veri:** Bir hesabın aboneliği yok; diğer senaryoda iki kullanıcıda farklı abonelikler var.
- **Adımlar:** Her kullanıcının listesini çağır.
- **Beklenen:** Boş hesap boş liste alır; her kullanıcı yalnızca kendi kayıtlarını görür. Yanıt `200` ve liste şemasıyla uyumludur.

### QA-SUB-15 - İptal edilmiş kayıtların listelenmesi

- **Tür:** API
- **Ön koşul/veri:** Aynı kullanıcıda aktif ve iptal edilmiş abonelik.
- **Adımlar:** Listeleme uç noktasını çağır.
- **Beklenen:** İptal edilmiş kayıt listede `status: cancelled` ile yer alır. Liste `createdAt` alanına göre azalan sıradadır.

### QA-SUB-16 - Kayıt görüntüleme

- **Tür:** API
- **Ön koşul/veri:** Kullanıcı A'ya ait mevcut kayıt, olmayan bir kimlik ve kullanıcı B'ye ait kayıt.
- **Adımlar:** A token'ıyla her kimliği ayrı ayrı çağır.
- **Beklenen:** A'nın kaydı `200`; olmayan ve B'ye ait kimlikler `404`. B'ye ait kaydın varlığı açığa çıkmaz.

### QA-SUB-17 - Aktif aboneliği takipten çıkarma

- **Tür:** API, entegrasyon, UI
- **Ön koşul/veri:** Kullanıcıya ait aktif abonelik.
- **Adımlar:** İptal işlemini çağır; yanıtı ve kalıcı durumu yeniden okuyarak kontrol et.
- **Beklenen:** API `200` döndürür; durum `cancelled` olur, kayıt fiziksel olarak silinmez. Kullanıcı arayüzü “Servisteki gerçek aboneliğiniz iptal edilmez” uyarısını gösterir. Bu metin API yanıt gövdesinde bulunmak zorunda değildir.

### QA-SUB-18 - İkinci iptal ve iptal yetkisi

- **Tür:** API
- **Ön koşul/veri:** Bir kez iptal edilmiş kayıt; başka kullanıcıya ait aktif kayıt; olmayan kimlik.
- **Adımlar:** Aynı kaydı tekrar iptal et; diğer kullanıcı ve olmayan kimlik için iptal isteği gönder.
- **Beklenen:** Tekrar iptal taslağa göre `409`; başka kullanıcı kaydı ve olmayan kimlik `404`. Yetkisiz işlem durumu değiştirmez.

### QA-SUB-19 - Eşzamanlı yinelenen abonelik isteği

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Aynı kullanıcıda henüz bulunmayan servis/periyot çifti; eşzamanlı istek gönderebilen test ortamı.
- **Adımlar:** Aynı abonelik oluşturma isteğini paralel olarak iki kez gönder.
- **Beklenen:** Benzersiz veritabanı kısıtı nedeniyle yalnızca bir aktif kayıt oluşur; diğer istek belgelenen çakışma yanıtını alır (`409`). Uygulama beklenmeyen `500` üretmez.

### QA-SUB-20 - Kalıcılık

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Oluşturulmuş kullanıcı ve abonelik; test veritabanı yeniden başlatılabilir.
- **Adımlar:** Kaydı oluştur; API/veritabanı servisini test ortamında yeniden başlat; kayıtları tekrar oku.
- **Beklenen:** Kalıcı veritabanında kullanıcı ve abonelik kaydı korunur; uygulama yeniden başladı diye tekrar kayıt oluşmaz veya durum değişmez.

### QA-SUB-21 - İptal fiziksel silme yapmaz

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Aktif abonelik.
- **Adımlar:** Aboneliği iptal et; aynı kimlikle detayını veya liste kaydını yeniden oku.
- **Beklenen:** Kayıt saklanır, durumu `cancelled` görünür. İptal işlemi geçmiş kaydı silmez.

### QA-DB-01 - Veritabanı kısıtları

- **Tür:** Veritabanı, entegrasyon
- **Ön koşul/veri:** Test veritabanı ve doğrudan SQL çalıştırma erişimi.
- **Adımlar:** Doğrudan SQL ile aynı kullanıcı/normalize servis/periyot için ikinci aktif abonelik eklemeyi; aynı hatırlatmayı aynı `subscription_id`, `renewal_date`, `days_before` değerleriyle tekrar eklemeyi; `days_before` değerini 2 vermeyi ve `amount_kurus` değerini 0 veya negatif vermeyi dene.
- **Beklenen:** Kısmi unique indeks ikinci aktif aboneliği engeller. Hatırlatma benzersizliği `(subscription_id, renewal_date, days_before)` üçlüsünde yinelenmeyi engeller ama aynı yenileme için 3 ve 1 günlük kayıtları kabul eder. `days_before` yalnızca `{3, 1}` olabilir ve `amount_kurus > 0` olmalıdır; ihlaller veritabanı kısıtlarıyla reddedilir.

## 4. Yenileme tarihi hesaplama

Bu bölüm saf tarih fonksiyonu için birim testlerini kapsar. Tarihlerin saat içermediği ve `after` parametresinden **sonra gelen ilk** yenilemenin beklendiği teknik taslakla doğrulanmalıdır.

### QA-DATE-01 - 31 Ocak başlangıç, normal yıl

- **Tür:** Birim
- **Veri:** Başlangıç 31 Ocak 2025, periyot aylık.
- **Adımlar:** Şubat yenilemesini hesapla; `after` değerini 28 Şubat'tan önce tutarak sonraki yenilemeyi; sonra `after=28 Şubat` ile bir sonrakini hesapla.
- **Beklenen:** 28 Şubat 2025, ardından 31 Mart 2025. Şubat'a kısalan gün başlangıç tarihi olarak kalıcı değişmez.

### QA-DATE-02 - 31 Ocak başlangıç, artık yıl

- **Tür:** Birim
- **Veri:** Başlangıç 31 Ocak 2024, periyot aylık.
- **Adımlar:** Şubat ve Mart yenilemelerini sırasıyla hesapla.
- **Beklenen:** 29 Şubat 2024, ardından 31 Mart 2024.

### QA-DATE-03 - 30 Ocak başlangıç, artık yıl

- **Tür:** Birim
- **Veri:** Başlangıç 30 Ocak 2024, periyot aylık.
- **Adımlar:** Şubat ve Mart yenilemelerini sırayla hesapla.
- **Beklenen:** 29 Şubat, ardından 30 Mart; tarih Şubat'ın 29'una kalıcı kaymaz.

### QA-DATE-04 - Ayın 29'u ve 28'i

- **Tür:** Birim
- **Veri:** Başlangıç günleri 29 ve 28 olan aylık abonelikler; artık ve normal Şubat.
- **Adımlar:** Şubat ve takip eden ay yenilemelerini hesapla.
- **Beklenen:** Gün mevcutsa korunur; mevcut değilse o ayın son gününe iner; sonraki ayda başlangıç gününe döner.

### QA-DATE-05 - Yıllık 29 Şubat başlangıcı

- **Tür:** Birim
- **Veri:** Başlangıç 29 Şubat 2024, periyot yıllık.
- **Adımlar:** 2025 yenilemesini hesapla.
- **Beklenen:** 28 Şubat 2025.

### QA-DATE-06 - Yıllık 29 Şubat başlangıcından sonraki artık yıla geçiş

- **Tür:** Birim
- **Veri:** Başlangıç 29 Şubat 2024, `after` 28 Şubat 2027.
- **Adımlar:** `after` tarihinden sonraki ilk yıllık yenilemeyi hesapla.
- **Beklenen:** 29 Şubat 2028; önceki kısa yıl tarihi başlangıç gününü kalıcı olarak değiştirmez.

### QA-DATE-07 - `after` ilk yenilemeden önce

- **Tür:** Birim
- **Veri:** Başlangıç 15 Ocak 2025, aylık periyot, `after=14 Ocak 2025`.
- **Adımlar:** İlk sonraki yenilemeyi hesapla.
- **Beklenen:** `startDate` yenileme günü sayılmaz; ilk yenileme 15 Şubat 2025 olur.

### QA-DATE-08 - `after` tam yenileme gününe eşit

- **Tür:** Birim
- **Veri:** Başlangıç 15 Ocak 2025, aylık periyot, `after=15 Şubat 2025`.
- **Adımlar:** `after` tarihinden sonraki ilk yenilemeyi hesapla.
- **Beklenen:** Fonksiyon sözleşmesindeki “sonraki ilk tarih” tanımına göre 15 Mart 2025; eşit tarih yeniden döndürülmez.

### QA-DATE-09 - Birden fazla dönemi atlama

- **Tür:** Birim
- **Veri:** Başlangıç 10 Ocak 2026, aylık periyot, `after=10 Ocak 2027`.
- **Adımlar:** İlk sonraki yenilemeyi hesapla.
- **Beklenen:** 10 Şubat 2027. Hesaplama atlanan dönemlerin üzerinden doğru geçer ve `after` tarihinden sonraki ilk günü döndürür.

### QA-DATE-10 - Desteklenmeyen periyot

- **Tür:** Birim
- **Veri:** Enum dışında bir periyot değeri.
- **Adımlar:** Yenileme fonksiyonunu geçersiz periyotla çağır.
- **Beklenen:** Fonksiyon `ValueError` fırlatır; geçersiz değer sessizce aylık veya yıllık sayılmaz.

### QA-DATE-11 - Tarih ve timestamp saklama

- **Tür:** API, entegrasyon
- **Ön koşul/veri:** Europe/Istanbul gün sınırına yakın işlem zamanı ve geçerli yenileme tarihi.
- **Adımlar:** Abonelik oluştur; veritabanı ve API yanıtındaki yenileme günü ile oluşturulma zamanını karşılaştır.
- **Beklenen:** Yenileme günü saat dilimi dönüşümüyle bir gün ileri/geri kaymaz; takvim tarihi olarak saklanır. Timestamp alanları UTC saklanır ve yanıt sözleşmesine göre serileştirilir.

## 5. Hatırlatma üretimi, zamanlama ve tekillik

### QA-REM-01 - Yenilemeden üç gün önce hatırlatma

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aktif abonelik; yenileme tarihi bugünden üç takvim günü sonrası; ilgili yenileme için hatırlatma yok.
- **Adımlar:** Saat 09:00 Europe/Istanbul'da günlük işi çalıştır.
- **Beklenen:** Yenilemeden üç gün önce tek hatırlatma kaydı oluşur; aynı eşik yinelenmez.

### QA-REM-02 - Üç günlük eşikten önce

- **Tür:** Birim
- **Ön koşul/veri:** Yenileme tarihi bugünden beş gün sonrası; hatırlatma yok.
- **Adımlar:** Günlük üretim fonksiyonunu bugün tarihiyle çalıştır.
- **Beklenen:** Henüz hatırlatma oluşturulmaz.

### QA-REM-03 - Kaçırılmış hatırlatma eşiği

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Abonelik eşik gününden önce oluşturulmuş; sunucu/iş o gün çalışmamış; eşik geçmiş ama yenileme tarihi henüz gelmemiş ve bu eşik için kayıt yok.
- **Adımlar:** Günlük işi eşikten sonraki bir günde, yenileme günü gelmeden çalıştır.
- **Beklenen:** Kaçırılan eşik telafi edilir ve hatırlatma sonraki çalışmada üretilir. Yenileme günü geçmişse o döngü için hiçbir hatırlatma üretilmez. Eşik tarihinden sonra eklenen abonelikte geçmiş eşik üretilmemesi QA-REM-17'de doğrulanır.

### QA-REM-04 - Aynı eşik hatırlatmasının ikinci üretimi

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aynı abonelik, yenileme tarihi ve `days_before` değeri için hatırlatma kaydı mevcut.
- **Adımlar:** Üretim işini tekrar çalıştır.
- **Beklenen:** Aynı eşik için ikinci kayıt ve mock gönderim oluşmaz. Aynı yenileme için diğer eşik (`days_before` 3 ve 1) ayrı bir hatırlatma kaydı olabilir.

### QA-REM-05 - İşin aynı gün iki kez çalışması

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Uygun, henüz hatırlatılmamış aktif abonelik.
- **Adımlar:** Günlük işi aynı tarih için ardışık iki kez çalıştır.
- **Beklenen:** `(subscription_id, renewal_date, days_before)` benzersizliği korunur; her eşik için yinelenen kayıt/gönderim oluşmaz. 3 ve 1 günlük hatırlatmalar aynı yenileme için ayrı kayıtlar olarak bulunabilir.

### QA-REM-06 - Eşzamanlı iş çalıştırma

- **Tür:** Entegrasyon
- **Ön koşul/veri:** QA-REM-01 ile aynı; iki worker/job aynı anda başlatılabilir test ortamı.
- **Adımlar:** İki üretim işlemini eşzamanlı başlat.
- **Beklenen:** Benzersiz veritabanı kısıtı çift kaydı engeller; beklenen yarış durumu kontrollü ele alınır ve uygulama beklenmeyen 500 hatası üretmez.

### QA-REM-07 - Bir sonraki yenileme döngüsü

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aynı aboneliğin önceki yenilemesine ait reminder var; sonraki yenileme tarihi farklı.
- **Adımlar:** Sonraki döngü için hatırlatma eşiğine gelindiğinde üretim işini çalıştır.
- **Beklenen:** `nextRenewalDate`, `startDate` ve `period` üzerinden sonraki döngüye kaymış olarak hesaplanır; sonraki döngü için yeni `renewal_date` ile 3 ve 1 günlük hatırlatmalar oluşur. Önceki döngünün kayıtları yeni döngüyü engellemez.

### QA-REM-08 - İptal edilmiş abonelik

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** İptal edilmiş aboneliğin yenileme tarihi hatırlatma eşiğine gelmiş.
- **Adımlar:** Günlük hatırlatma işini çalıştır.
- **Beklenen:** İptal edilmiş abonelik için yeni hatırlatma oluşturulmaz ve notifier çağrılmaz.

### QA-REM-09 - Birden çok uygun abonelik

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Aynı kullanıcıda iki uygun abonelik; başka kullanıcıda bir uygun abonelik.
- **Adımlar:** Günlük işi bir kez çalıştır; kayıtları kullanıcı ve abonelik bazında incele.
- **Beklenen:** Her uygun abonelik için kendi yenilemesine bağlı bir kayıt oluşur; kayıtlar kullanıcılar/abonelikler arasında karışmaz.

### QA-REM-10 - Yenileme tarihi istek sırasında hesaplanır

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** `startDate` ve `period` belli olan aktif abonelik; bir yenileme günü geçmiş.
- **Adımlar:** `GET /subscriptions` ve `GET /subscriptions/{id}` isteklerini yenileme gününden önce, o gün ve sonrasında yap; dönen `nextRenewalDate` ile reminder kayıtlarını karşılaştır.
- **Beklenen:** `nextRenewalDate` saklanan bir alan değildir; her istekte `startDate` ve `period` üzerinden hesaplanır. Yenileme günü geçince yanıt bir sonraki dönemin tarihini verir. Günlük iş abonelik tarihini güncellemez. Sonraki döngü hatırlatmaları yeni `renewal_date` ile oluşturulur; hesaplama gerçek ödeme/servis yenilemesi anlamına gelmez.

### QA-REM-11 - Bildirim sağlayıcısının mock olması

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Uygun abonelik ve mock notifier.
- **Adımlar:** Hatırlatma üretim işini çalıştır; ağ çağrılarını/çıkışları gözle.
- **Beklenen:** Mock gönderim kaydı oluşur; gerçek push servisine veya cihaz token'ına ihtiyaç duyulmaz.

### QA-REM-12 - Hatırlatma listeleme ve kullanıcı izolasyonu

- **Tür:** API
- **Ön koşul/veri:** Kullanıcı A ve B için abonelik ve hatırlatma kayıtları.
- **Adımlar:** İki kullanıcı `GET /subscriptions`, `GET /subscriptions/{id}` ve `GET /reminders` uç noktalarını ayrı ayrı çağırsın; ayrıca tokensız çağrılar yap. Oluşturulan hatırlatma kaydının durumunu kontrol et.
- **Beklenen:** `GET /subscriptions` ve `GET /subscriptions/{id}` yanıtlarında `reminders` dizisi bulunur; her öğe `daysBefore`, `remindOn`, `status` alanlarını taşır. `GET /reminders` da aynı alanlara sahip hatırlatma kayıtlarını döndürür ve kullanıcı yalnızca kendi kayıtlarını görür. Üretilen hatırlatmanın durumu `sent_mock` olur. Liste `remindOn` azalan, aynı tarihte `daysBefore` artan sıralanır. Başarılı yanıtlar `200`, tokensız çağrılar `401` döner.

### QA-REM-13 - Zamanlayıcı saati ve test edilebilirlik

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Sahte saat/kontrol edilebilir tarih; Europe/Istanbul zaman dilimi.
- **Adımlar:** Günlük iş fonksiyonunu sabit tarihle doğrudan çağır; gerçek saat beklemeden zamanlama koşulunu sınırın öncesi, tam sınır ve sonrası için çalıştır.
- **Beklenen:** Birim testleri duvar saatine veya gerçek scheduler beklemesine bağlı kalmaz; üretim planı günde bir kez 09:00 Europe/Istanbul kuralını izler.

### QA-REM-14 - Bildirim gönderimi başarısızlığı

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Mock notifier hata döndürecek şekilde ayarlanmış; uygun abonelik.
- **Adımlar:** Günlük işi çalıştır ve kayıt durumu ile tekrar çalıştırma davranışını incele.
- **Beklenen:** Hatırlatma kaydı ve mock gönderim tek işlemde yapılır. Gönderim başarısız olursa işlem geri alınır ve hatırlatma kaydı oluşmaz. Sonraki iş çalıştırması gönderimi yeniden dener; başarı halinde tek kayıt `sent_mock` olur.

### QA-REM-15 - Günlük işi aynı yenileme için kayıt durumunu korur

- **Tür:** Entegrasyon
- **Ön koşul/veri:** Reminder kaydı oluşturulmuş ve abonelik yenileme tarihi henüz değişmemiş.
- **Adımlar:** Günlük işi tekrar çalıştır; aboneliğin durumunu ve reminder kayıtlarını kontrol et.
- **Beklenen:** Mevcut reminder korunur, yinelenmez ve hatırlatılmamış yeni bir yenileme döngüsü yoksa gereksiz kayıt oluşturulmaz.

### QA-REM-16 - Yenilemeden bir gün önce hatırlatma

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aktif abonelik; yenileme tarihi yarın; aynı döngünün 3 günlük hatırlatması daha önce oluşturulmuş; 1 günlük hatırlatma henüz yok.
- **Adımlar:** Hatırlatma üretimini sabit tarihle çalıştır.
- **Beklenen:** 1 günlük hatırlatma oluşturulur; önceki 3 günlük kayıt yinelenmez. Saf `due_reminders` fonksiyonu iki eşiği de vadesi gelmiş olarak döndürebilir; günlük iş, veritabanı benzersizliğiyle daha önce kaydedilmiş 3 günlük eşiği atlar.

### QA-REM-17 - Geç eklenen abonelikte yalnızca kalan hatırlatmalar

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Abonelik yenilemeye iki gün kala eklenmiş; üç günlük eşik geçmiş, bir günlük eşik gelecekte.
- **Adımlar:** Hatırlatma üretimini ekleme günü ve bir gün sonra sabit saatle çalıştır.
- **Beklenen:** Geçmiş üç günlük eşik atlanır; yenilemeden bir gün önce kalan hatırlatma bir kez oluşturulur.

### QA-REM-18 - Yenileme günü geçmiş abonelikte hatırlatma üretmeme

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aktif abonelik, `startDate` ve `period` üzerinden hesaplanan yenileme günü geçmiş; o döngü için hatırlatma yok.
- **Adımlar:** Günlük hatırlatma işini yenileme gününden sonraki tarihle çalıştır.
- **Beklenen:** Geçmiş döngünün 3 veya 1 günlük eşikleri için hatırlatma üretilmez. API `nextRenewalDate` değerini yeni dönem için hesaplar; yeni döngünün eşikleri kendi `renewal_date` günlerinde değerlendirilir.

### QA-REM-19 - Hatırlatma gününde 09:00'dan sonra abonelik ekleme

- **Tür:** Birim, entegrasyon
- **Ön koşul/veri:** Aylık yenileme tarihi 15 Kasım; günlük iş 09:00 Europe/Istanbul'da çalışır.
- **Adımlar:** (a) Aboneliği 12 Kasım 09:00'dan sonra ekleyip 13 Kasım iş çalıştırmasını gözle. (b) Ayrı veride aboneliği 14 Kasım 09:00'dan sonra ekleyip 15 Kasım iş çalıştırmasını gözle.
- **Beklenen:** (a) 3 günlük eşik, abonelik eklendiği gün iş zaten çalıştığı için 13 Kasım'daki sonraki çalışmada telafi edilir ve bir kez kaydedilir. (b) Yenileme günü geldiğinde 1 günlük eşik telafi edilmez; o döngü için hatırlatma üretilmez. Her durumda `(subscription_id, renewal_date, days_before)` tekilliği korunur.

### QA-REM-20 - Hatırlatma uç noktasında tanımlanmamış HTTP metotları

- **Tür:** API, sözleşme
- **Ön koşul/veri:** Güncel OpenAPI sözleşmesi ve geçerli kimlik doğrulaması.
- **Adımlar:** `POST`, `PUT`, `PATCH` ve `DELETE` isteklerini `/reminders` uç noktasına ayrı ayrı gönder.
- **Beklenen:** Her istek HTTP `405` döndürür. Yanıttaki `Allow` başlığı `GET` metodunu içerir. Yanıt gövdesi denetlenmez; sözleşme gövde biçimini garanti etmez.

## 6. OpenAPI, kalite kapısı ve regresyon

### QA-CONTRACT-01 - OpenAPI yapısal doğrulama

- **Tür:** Sözleşme/CI
- **Ön koşul/veri:** `api/openapi.yaml` mevcut ve güncel.
- **Adımlar:** YAML/OpenAPI doğrulayıcısı ve repo Spectral kurallarını çalıştır.
- **Beklenen:** Belge geçerli YAML ve OpenAPI 3.0.3 olur; operationId ve tags gibi zorunlu kurallar geçer; her endpoint için istek/yanıt/hata şemaları tanımlıdır.

### QA-CONTRACT-02 - Sözleşme ve uygulama yanıt eşleşmesi

- **Tür:** API, sözleşme
- **Ön koşul/veri:** Uygulanmış API ve onaylanmış sözleşme.
- **Adımlar:** Her operasyonun başarı ve hata yanıtlarını API testlerinden gelen gerçek yanıtlarla karşılaştır.
- **Beklenen:** HTTP kodu, zorunlu alanlar ve hata gövdesi sözleşmeyle eşleşir; belgesiz davranış PR'da düzeltilir veya önce sözleşmeye eklenir.

### QA-CI-01 - Test ve kapsam kalite kapısı

- **Tür:** CI
- **Ön koşul/veri:** Test ve coverage komutları CI'a eklenmiş.
- **Adımlar:** Tüm testlerin geçtiği ve birim kapsamının %50'nin altına düştüğü iki örnek build çalıştır.
- **Beklenen:** Test hatası build'i başarısız yapar; kapsam %50 altına düştüğünde zorunlu kalite kontrolü merge'i engeller. Rapor kapsamı ve hariç tutulan dosyalar görünürdür.

### QA-REG-01 - Düzeltme sonrası regresyon

- **Tür:** İlgili test seviyesi
- **Ön koşul/veri:** Önceden kaydedilmiş ve düzeltilmiş bug issue'su.
- **Adımlar:** Hatanın yeniden üretim senaryosunu çalıştır; ilgili abonelik/tarih/hatırlatma regresyonlarını da çalıştır.
- **Beklenen:** Bug artık yeniden oluşmaz; ilgili regresyonlar geçer ve kanıt issue/PR'a eklenir.

## 7. Kapsam dışı ve bu sürümde test edilmeyecekler

- Gerçek FCM/Expo push bildirimi ve cihaz token'ı.
- Haftalık abonelik periyodu.
- Banka/kart verisi, ödeme, çoklu para birimi, harcama grafiği ve aile paylaşımı.
- Sosyal giriş, e-posta doğrulama, parola sıfırlama ve hesap silme.
- US-10 erteleme/snooze davranışı.

Bu özellikler kapsam değişikliğiyle ilk sürüme alınırsa önce PO backlog'u ve API sözleşmesi güncellenir; sonra ilgili senaryolar eklenir.

## 8. Kalan uygulama doğrulamaları

Architect/PO tarafından bu senaryolarda kullanılan ürün ve teknik kararlar kesinleştirilmiştir. Uygulama hazırlandığında OpenAPI sözleşmesi, veritabanı kısıtları ve gerçek API yanıtları bu beklentilere göre doğrulanmalıdır. Kapsam raporunda ölçülen modüller ve hariç tutma gerekçeleri belirtilmelidir.

