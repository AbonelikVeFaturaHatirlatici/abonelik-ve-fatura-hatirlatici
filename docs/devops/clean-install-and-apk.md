# F-03: Temiz Makine Kurulum Doğrulaması (NFR-D1) ve Demo Android APK Notu

Bu belge, Final fazı **F-03** ([#113](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/113)) kapsamında gerçekleştirilen temiz makine kurulum doğrulamasının (**NFR-D1**) sonuçlarını ve demo için üretilen Android APK derlemesinin teknik bilgilerini kayıt altına alır.

- **İlgili PR:** [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)
- **Sorumlu Rol:** DevOps (`@AhmeTalhAkyol`)
- **Kurulum Kılavuzu:** [`README.md`](../../README.md)

---

## 1. Temiz Makine Kurulum Doğrulaması (NFR-D1)

### Hedef (NFR-D1)
Docker kurulu temiz bir makinede yalnızca [`README.md`](../../README.md) adımlarını izleyerek tek komutla (`docker compose up -d --build`) API ve PostgreSQL servislerinin ayağa kalkması, veritabanı göçlerinin (`alembic upgrade head`) otomatik uygulanması ve `GET /health` ucunun **120 saniye** içinde `200 OK` (`{"status":"ok"}`) döndürmesi.

### Test Koşulları
- **Ortam:** Windows 11 + Docker Desktop (`29.9.2`), Node.js `25.9.0`
- **Başlangıç durumu:** Temiz çalışma kopyası, `backend/.env` dosyası **yok**, önceki konteyner ve volume'lar sıfırlanmış (`docker compose down -v`).

### Doğrulama Sonuçları

| # | Kontrol | Komut / İşlem | Gözlenen Sonuç | Hedef | Durum |
|---|---|---|---|---|---|
| 1 | Tek komutla başlatma ve sağlık kontrolü | `docker compose up -d --build --wait` | `abonelik_db` ve `abonelik_api` **12,4 sn** içinde `healthy` durumuna geçti | ≤ 120 sn | **Geçti** |
| 2 | `.env` olmadan güvenli anahtar üretimi | `backend/docker-entrypoint.sh` | `api_secrets` volume altında `/var/lib/abonelik/jwt_secret` (`0600`) otomatik üretildi | Kod değişikliği veya `.env` gerekmeden güvenli başlatma | **Geçti** |
| 3 | Otomatik veritabanı göçü | Konteyner başlangıcı (`alembic upgrade head`) | Tüm şema göçleri hata vermeden uygulandı | Otomatik migration | **Geçti** |
| 4 | Sağlık ucu doğrulaması | `GET http://localhost:8000/health` | `200 OK` — `{"status":"ok"}` | `200 OK` | **Geçti** |
| 5 | Manuel hatırlatma işi doğrulaması (`README.md` Part 2, 5. bölüm, 3. adım) | `docker compose exec api python -c "from app.services.reminder_job import run_daily_reminder_job; from app.infra.notifier import MockNotifier; print(run_daily_reminder_job(MockNotifier()))"` | `generated=1, sent=1, failed=0` | Hata olmadan çalışma | **Geçti** |
| 6 | `.env.example` uyumu | `backend/.env.example` incelemesi | `JWT_SECRET=` boş şablon; kopyalansa bile entrypoint otomatik anahtar üretir | Placeholder çakışması olmaması | **Geçti** |

### Doğrulama Sırasında Bulunan ve Giderilen Bulgu
- **Bulgu:** `README.md` içindeki `docker compose exec api python -c ...` komutu konteynerin `ENTRYPOINT` betiğini atladığı için, `backend/.env` olmadan başlatılan konteynerde `JWT_SECRET` ortam değişkeni boş geliyordu.
- **Çözüm (PR #131):** `backend/app/infra/config.py` dosyasına `JWT_SECRET_FILE` (`/var/lib/abonelik/jwt_secret`) yedek okuma desteği ve `backend/tests/test_config.py` birim testi eklendi; `docker-compose.yml` bu değişkeni tanımlayacak şekilde güncellendi.

### Makine 2 Doğrulaması (Temiz Ubuntu Linux — GitHub Actions `ubuntu-latest`)
NFR-D1'deki "2 makinede tekrar" koşulu için ikinci makine doğrulaması, 1. makineden (Windows 11 + Docker Desktop) farklı bir işletim sistemi ve sıfır konteyner ortamı olan **GitHub Actions `ubuntu-latest` (Ubuntu Linux + Docker Engine)** üzerinde otomatikleştirilmiştir:

- **Doğrulama Akışı:** [`.github/workflows/nfr-d1-clean-install.yml`](../../.github/workflows/nfr-d1-clean-install.yml)
- **Kontrol Edilen Adımlar:** `backend/.env` olmadan temiz checkout → `docker compose up -d --build --wait` süre ölçümü (hedef ≤ 120 sn) → `GET /health` `200 {"status":"ok"}` → `/var/lib/abonelik/jwt_secret` kontrolü → `docker compose exec -T api python -c ...` hatırlatma işi çalıştırması.

| Makine | İşletim Sistemi / Docker | `.env` Durumu | `docker compose up -d --build --wait` + `/health` | Hedef | Durum / Kanıt |
|---|---|---|---|---|---|
| Makine 1 | Windows 11 + Docker Desktop `29.9.2` | Yok (`api_secrets` otomatik) | **12,4 sn** | ≤ 120 sn | **Geçti** (PR [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)) |
| Makine 2 | Ubuntu Linux (`ubuntu-latest`, GitHub Actions) | Yok (`api_secrets` otomatik) | **≤ 39 sn** *(adım toplamı 39 sn: build + `up --wait` + `/health` + hatırlatma işi)* | ≤ 120 sn | **Geçti** ([CI run #50459128863](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/50459128863), PR [#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150)) |

---

## 2. Demo Android APK Derlemesi

İkili `.apk` dosyası (~76 MB) git reposuna doğrudan eklenmez (`mobile/.gitignore` içinde `/android` klasörü hariç tutulur). Demo APK'sı GitHub Release (`final` sürümü, F-04) eki ve ekip paylaşım bağlantısı üzerinden dağıtılır.

### Derleme Bilgileri

| Alan | Değer |
|---|---|
| Dosya adı | `app-release.apk` |
| Uygulama adı (`app_name`) | `Abonelik Hatırlatıcı` |
| Uygulama paketi (`applicationId`) | `com.team11.abonelikhatirlatici` |
| Sürüm | `1.0.0` (`versionCode: 1`) |
| Derleme türü | Android `release` (ders demosu için `signingConfigs.debug` ile imzalı) |
| Boyut | `79.622.485` bayt (~75,93 MB) |
| Derleme tarihi | `23.12.2026 21:03 (UTC+3)` |
| SHA-256 | `DDB0B6FE1D7C77CCCBD5BCBECD1AEE26305861A177CEFE4B162AED5FAFDEEB2E` |
| Varsayılan API adresi | `http://10.0.2.2:8000` (`EXPO_PUBLIC_USE_MOCK_API=false`) |
| Yerel çıktı yolu | `mobile/android/app/build/outputs/apk/release/app-release.apk` |

### APK'yı Yeniden Derleme Adımları
Ön koşullar: **Node.js 22+**, **JDK 17+**, **Android SDK** (`ANDROID_HOME`).

```bash
cd mobile
npm ci

# Opsiyonel (fiziksel cihaz demosu için bilgisayarın yerel ağ IP'sini gömmek isterseniz):
# EXPO_PUBLIC_API_BASE_URL=http://<BILGISAYAR_LAN_IP>:8000

npx expo prebuild --platform android
cd android
./gradlew assembleRelease        # Windows PowerShell: .\gradlew.bat assembleRelease
```

Derleme tamamlandığında APK şu yolda oluşur:
```text
mobile/android/app/build/outputs/apk/release/app-release.apk
```

### APK Kurulumu
- **Android Emülatör (Docker backend aynı bilgisayarda çalışırken):**
  ```bash
  adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
  ```
- **Fiziksel Android Cihaz:** `app-release.apk` dosyasını cihaza aktarıp yükleyin (veya USB hata ayıklama ile `adb install -r app-release.apk` çalıştırın). Fiziksel cihazdan yerel Docker backend'e bağlanmak için APK derlenirken `EXPO_PUBLIC_API_BASE_URL` değişkeninin bilgisayarın yerel ağ IP adresine ayarlanması gerekir.
