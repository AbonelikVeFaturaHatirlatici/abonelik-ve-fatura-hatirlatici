# Final end-to-end test report

## Local F-05 verification on 18 December 2026

All 15 scenarios passed against the Docker Compose stack. The added final step clears the client token and verifies that listing subscriptions returns 401. Local port 18115 and separate volumes kept this run isolated.

## Previous evidence

Task [F-06 / #116](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/116). The typed API client runs against FastAPI and PostgreSQL 16. The recorded run passed **14 of 14** scenarios covering health, registration, validation, login, authentication, subscription lifecycle, ownership, duplicates and reminders.

The [`api-e2e` job and `api-e2e-results` artifact](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/49018176005) are available on the successful develop run. The [combined report](final-integration-e2e-load-test-report.md) describes the scenarios and environment.
