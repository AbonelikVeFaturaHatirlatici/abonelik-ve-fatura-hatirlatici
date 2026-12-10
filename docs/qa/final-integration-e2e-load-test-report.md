# Final Integration, E2E, and Load Test Report

**Status:** Test harness prepared; final run evidence is pending CI and the isolated load-test run. Do not mark thresholds as met until the results below are filled from the generated artifacts.

## Scope and acceptance criteria

- Backend integration suite: `backend/tests/` against PostgreSQL 16 using the CI job `backend-test`.
- End-to-end suite: the mobile app's typed HTTP client against the real FastAPI service and PostgreSQL, not a Prism mock. CI job: `api-e2e`.
- Load test tool selected by QA: **k6**.
- NFR-P1 environment: Docker Compose on one developer laptop with 4 CPU cores and at least 8 GB memory; 1,000 synthetic users, 20,000 active subscriptions, 20 virtual clients, 5 minutes.
- NFR-P1 targets: p95 ≤ 300 ms for create/list/get/cancel subscription and list reminders; p95 ≤ 800 ms for registration/login; failed request rate < 0.5%.

## Current run results

| Run | Date / tested commit | Result | Evidence |
|---|---|---|---|
| Backend pytest suite (unit + API/DB integration) | Pending CI run on this branch | Pending: passed/failed/skipped counts | `backend-test-results` artifact (`pytest-results.xml`) |
| API-client E2E | Pending CI run on this branch | Pending: 14 scenarios in `mobile/scripts/backend-e2e.ts` | `api-e2e-results` artifact (`e2e-results.log`) |
| k6 load | Pending isolated local run | Pending: per-operation p95 and failed-request rate | `load-test-summary.json` |

## E2E scenarios

The suite checks API health, user registration, invalid registration, login, missing-token rejection, subscription create/list/get, cross-user ownership (`404`), duplicate active subscription (`409`), reminders list, cancellation, repeated cancellation (`409`), and re-adding a cancelled service. It creates only synthetic test accounts and subscriptions in the disposable CI database.

## Load run instructions

The dedicated `docker-compose.loadtest.yml` stack uses a separate `abonelik_load_test` database and host ports `5433`/`8001`; it does not use the normal app database. Keep the password synthetic. In PowerShell from the repository root:

```powershell
$env:LOADTEST_PASSWORD = "local-load-test-only-password"
$env:START_DATE = (Get-Date -Format "yyyy-MM-dd")
docker compose -f docker-compose.loadtest.yml up --build -d
docker compose -f docker-compose.loadtest.yml exec -e LOADTEST_PASSWORD=$env:LOADTEST_PASSWORD api python -m scripts.seed_load_test_data
docker compose -f docker-compose.loadtest.yml run --rm -e LOADTEST_PASSWORD=$env:LOADTEST_PASSWORD -e START_DATE=$env:START_DATE k6
```

The pinned k6 container writes `loadtest/load-test-summary.json`. Record the tested commit, date, laptop CPU/RAM, Docker/PostgreSQL/k6 versions, operation-level p95 values, and failed-request rate. Afterward remove only this disposable stack and its generated data:

```powershell
docker compose -f docker-compose.loadtest.yml down --volumes
```

## Results to complete after the runs

| Operation / metric | Target | Measured |
|---|---:|---:|
| `registerUser` p95 | ≤ 800 ms | Pending |
| `login` p95 | ≤ 800 ms | Pending |
| `createSubscription` p95 | ≤ 300 ms | Pending |
| `listSubscriptions` p95 | ≤ 300 ms | Pending |
| `getSubscription` p95 | ≤ 300 ms | Pending |
| `cancelSubscription` p95 | ≤ 300 ms | Pending |
| `listReminders` p95 | ≤ 300 ms | Pending |
| Failed request rate | < 0.5% | Pending |

**Conclusion:** Pending actual CI and load-test evidence. Report whether each target passed, and document any miss without changing the NFR threshold silently.
