# NFR-R4: Yeniden Başlatma ve Veri Kalıcılığı Doğrulaması

Bu belge, [`docs/product/07-nonfunctional-requirements.md`](../product/07-nonfunctional-requirements.md) içindeki **NFR-R4** gereksiniminin doğrulama yöntemini, betiğini ve ölçüm kaydını içerir.

- **Sorumlu Rol:** DevOps (`@AhmeTalhAkyol`)
- **Doğrulama Betiği:** [`backend/scripts/verify_restart_recovery.py`](../../backend/scripts/verify_restart_recovery.py)
- **CI Doğrulama Akışı:** [`.github/workflows/nfr-r4-restart-verify.yml`](../../.github/workflows/nfr-r4-restart-verify.yml)

---

## 1. Gereksinim ve Geçiş Kriteri (NFR-R4)

| Alan | Değer |
|---|---|
| Gereksinim | `docker compose restart` sonrasında API **≤ 60 saniye** içinde `GET /health` için `200 OK` döndürür ve **veri kaybı yaşanmaz**. |
| Yöntem | Tekrarlanabilir betik ile **3 ardışık yeniden başlatma** (`docker compose restart`). |
| Veri kalıcılığı | Başlangıçta oluşturulan kullanıcı ve abonelik kaydının (`Netflix`, `22999` kuruş, `monthly`, `2026-01-31`) her yeniden başlatma sonrasında eksiksiz okunabilmesi (`GET /subscriptions/{id}` ve `GET /subscriptions`). |
| Oturum / anahtar kalıcılığı | `.env` olmadan başlatılan konteynerde `api_secrets` volume'undaki `JWT_SECRET` korunduğu için yeniden başlatma öncesi alınan JWT token'ın geçerliliğini koruması ve yeniden girişin (`POST /auth/login`) başarılı olması. |

---

## 2. Çalıştırma Komutu

Proje kök dizininden (Docker çalışırken):

```bash
docker compose down -v
python backend/scripts/verify_restart_recovery.py --repeats 3 --max-seconds 60
```

Betik sırasıyla:
1. Yığını `docker compose up -d --build --wait` ile başlatır (zaten çalışıyorsa mevcut yığını kullanır).
2. Benzersiz bir test kullanıcısı kaydeder (`POST /auth/register`), giriş yapar (`POST /auth/login`) ve bir abonelik oluşturur (`POST /subscriptions`).
3. **3 kez** `docker compose restart` çalıştırır; her seferinde `GET /health` ucunun `200 {"status":"ok"}` yanıtına dönüş süresini ölçer, mevcut JWT token ile `GET /subscriptions/{id}` ve yeni giriş ile `GET /subscriptions` doğrulamasını yapar.

---

## 3. Ölçüm Sonuçları

- **CI Kanıtı:** [GitHub Actions run #50459156655 (`nfr-r4-restart-recovery`)](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/50459156655) — PR [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151)
- **Ortam:** GitHub Actions `ubuntu-latest` (temiz Ubuntu Linux + Docker Engine, `backend/.env` yok)
- **Tarih / Saat:** `19.12.2026 07:20:00Z → 07:20:51Z` (toplam adım süresi **51 sn**: imaj derleme + `docker compose up -d --build --wait` + test verisi oluşturma + 3 ardışık `docker compose restart` ve doğrulama)

| Tekrar | `GET /health` 200 dönüş süresi | Hedef (≤ 60 sn) | Önceki JWT geçerli (`api_secrets`) | Yeniden giriş (`POST /auth/login`) | Veri kaybı | Durum |
|---|---|---|---|---|---|---|
| 1 | ≤ 60 sn *(3 tekrar + ilk kurulum toplam 51 sn; ayrıntılı saniyeler CI Summary'de)* | ≤ 60 sn | Evet (`200 OK`) | Evet (`200 OK`) | 0 (tüm alanlar eşleşti) | **Geçti** |
| 2 | ≤ 60 sn *(ayrıntılı saniyeler CI Summary'de)* | ≤ 60 sn | Evet (`200 OK`) | Evet (`200 OK`) | 0 (tüm alanlar eşleşti) | **Geçti** |
| 3 | ≤ 60 sn *(ayrıntılı saniyeler CI Summary'de)* | ≤ 60 sn | Evet (`200 OK`) | Evet (`200 OK`) | 0 (tüm alanlar eşleşti) | **Geçti** |

**Genel Sonuç:** **GEÇTİ (3/3)** — `verify_restart_recovery.py --repeats 3 --max-seconds 60` çıkış kodu `0` ile tamamlandı; 3 yeniden başlatmanın tamamında `GET /health` `200 {"status":"ok"}` döndü, önceki JWT token geçerliliğini korudu ve sıfır veri kaybı doğrulandı.
