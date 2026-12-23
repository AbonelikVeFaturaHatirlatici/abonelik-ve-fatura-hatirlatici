# Veritabanı Şeması (PostgreSQL)

Bu belge `api/openapi.yaml` sözleşmesiyle birebir uyumludur. Şemanın tek kaynağı bu belgedir; kod (SQLAlchemy modelleri + Alembic migration) bu belgeye uyar. Değişiklik gerekirse önce bu belge PR ile güncellenir.

- Sahip: Architect (Buğra) · Kodlayan: Implementation (Faldozn) · DB ortamı: DevOps (Ahmet)
- İlgili kararlar: ADR-002 (hatırlatma üretimi), ADR-003 (para ve tarih)
- Son karşılaştırma: 8 Aralık 2026, `backend/app/infra/models.py` ve Alembic migration'ları `0001_initial_schema` ile `0002_align_with_models` (develop `0255d9d`) ile birebir kontrol edildi.

## ER Diyagramı

```mermaid
erDiagram
    USERS ||--o{ SUBSCRIPTIONS : "sahip"
    SUBSCRIPTIONS ||--o{ REMINDERS : "üretir"

    USERS {
        uuid id PK
        text email UK "küçük harfe çevrilmiş"
        text password_hash "argon2"
        timestamptz created_at "UTC"
    }
    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        varchar100 service_name "trim edilmiş"
        integer amount_kurus "> 0"
        varchar20 period "monthly | yearly"
        date start_date
        varchar20 status "active | cancelled"
        timestamptz created_at "UTC"
        timestamptz cancelled_at "UTC, null olabilir"
    }
    REMINDERS {
        uuid id PK
        uuid subscription_id FK
        date renewal_date
        smallint days_before "3 | 1"
        date remind_on "renewal_date - days_before"
        varchar20 status "created | sent_mock"
        timestamptz created_at "UTC"
    }
```

## Tablolar

### users
| Alan | Tip | Kısıt |
| --- | --- | --- |
| id | uuid | PK, varsayılan `gen_random_uuid()` |
| email | text | NOT NULL, UNIQUE `uq_users_email`, CHECK `chk_users_email_lowercase` (`email = lower(email)`); kayıtta küçük harfe çevrilir |
| password_hash | text | NOT NULL (argon2) |
| created_at | timestamptz | NOT NULL, varsayılan now() |

### subscriptions
| Alan | Tip | Kısıt |
| --- | --- | --- |
| id | uuid | PK, varsayılan `gen_random_uuid()` |
| user_id | uuid | NOT NULL, FK `fk_subscriptions_user_id` → users(id) ON DELETE CASCADE |
| service_name | varchar(100) | NOT NULL, CHECK `chk_subscriptions_service_name_trimmed` (`service_name = btrim(service_name) AND length(service_name) > 0`) |
| amount_kurus | integer | NOT NULL, CHECK `chk_subscriptions_amount_positive` (`amount_kurus > 0`); üst sınır INTEGER tipinin kendisidir, uygulama 1 ile 100.000.000 kuruş arasını kabul eder |
| period | varchar(20) | NOT NULL, CHECK `chk_subscriptions_period` (`period IN ('monthly','yearly')`) |
| start_date | date | NOT NULL |
| status | varchar(20) | NOT NULL, CHECK `chk_subscriptions_status` (`status IN ('active','cancelled')`), varsayılan 'active' |
| created_at | timestamptz | NOT NULL, varsayılan now() |
| cancelled_at | timestamptz | NULL (iptalde doldurulur); CHECK `chk_subscriptions_cancelled_at_consistency` (`(status = 'cancelled') = (cancelled_at IS NOT NULL)`) |

Yenileme tarihi saklanmaz; `backend/app/domain/renewal.py` ile `start_date`'ten hesaplanır.

### reminders
| Alan | Tip | Kısıt |
| --- | --- | --- |
| id | uuid | PK, varsayılan `gen_random_uuid()` |
| subscription_id | uuid | NOT NULL, FK `fk_reminders_subscription_id` → subscriptions(id) ON DELETE CASCADE |
| renewal_date | date | NOT NULL |
| days_before | smallint | NOT NULL, CHECK `chk_reminders_days_before` (`days_before IN (3, 1)`) |
| remind_on | date | NOT NULL, CHECK `chk_reminders_remind_on_matches` (`remind_on = renewal_date - days_before`); zamanlayıcı bu alanı sorgular |
| status | varchar(20) | NOT NULL, CHECK `chk_reminders_status` (`status IN ('created','sent_mock')`), varsayılan 'created' |
| created_at | timestamptz | NOT NULL, varsayılan now() |

## Kısıtlar ve indeksler (iş kurallarının karşılığı)

| Kural | Veritabanı karşılığı |
| --- | --- |
| Aynı kullanıcıda aynı servis adı + periyotla tek aktif abonelik (409) | Kısmi unique indeks `uq_active_user_service_period`: `UNIQUE (user_id, lower(service_name), period) WHERE status = 'active'` |
| Her hatırlatma yalnızca bir kez üretilir | `uq_reminder_subscription_renewal_days`: `UNIQUE (subscription_id, renewal_date, days_before)` |
| Tutar pozitif tam sayı (kuruş) | `CHECK (amount_kurus > 0)` |
| Yalnızca 3 ve 1 gün kala hatırlatma | `CHECK (days_before IN (3, 1))` |
| E-posta tekrar kaydedilemez, harf duyarsızdır | `uq_users_email` + `chk_users_email_lowercase` (her zaman küçük harfle saklanır) |
| Servis adı kırpılmış ve boş değil | `chk_subscriptions_service_name_trimmed` |
| `cancelled_at` yalnızca iptal edilmiş kayıtta dolu | `chk_subscriptions_cancelled_at_consistency` |
| `remind_on` her zaman yenileme günü eksi gün sayısı | `chk_reminders_remind_on_matches` |
| Günlük iş (09:00) bugünün hatırlatmalarını bulur | İndeks `ix_reminders_remind_on_status`: `reminders (remind_on, status)` |
| Kullanıcının abonelik listesi | İndeks `ix_subscriptions_user_status`: `subscriptions (user_id, status)` |

## Davranış kuralları

- İptal (`cancel`): `status='cancelled'`, `cancelled_at` doldurulur. Satır silinmez; mevcut hatırlatmalar kalır, yenisi üretilmez.
- Başka kullanıcının kaydı sorgulanırsa 404 döner (sorgu her zaman `user_id` ile filtrelenir).
- Geç eklenen abonelikte yalnızca kalan hatırlatma günleri için satır üretilir (ADR-002).
- Tüm zaman damgaları UTC; yenileme ve hatırlatma günleri `date` (ADR-003).
- Şema değişiklikleri yalnızca Alembic migration ile yapılır; elle `CREATE TABLE` yok. Migration'lar: `0001_initial_schema` (tablolar, temel kısıtlar ve indeksler), `0002_align_with_models` (ek CHECK kısıtları, kısıt adları, `gen_random_uuid()` varsayılanı; mevcut e-posta ve servis adlarını düzeltir, düzeltilemeyen kayıt varsa açıklayıcı hatayla durur).

## OpenAPI eşlemesi

| API alanı | DB alanı |
| --- | --- |
| `amountKurus` | `subscriptions.amount_kurus` |
| `serviceName` | `subscriptions.service_name` |
| `startDate` | `subscriptions.start_date` |
| `nextRenewalDate` | hesaplanır, saklanmaz |
| `reminders[].remindOn` | `reminders.remind_on` |
| `reminders[].daysBefore` | `reminders.days_before` |
| `reminders[].status` | `reminders.status` |
