# Final Integration, E2E, and Load Test Report

**Status:** Integration/E2E CI evidence is pending. A first isolated k6 run completed on 10 December 2026; its measurements are recorded below. That run exceeded the `registerUser` p95 target and emitted a high-cardinality warning, so the k6 tags and authentication sampling were improved and a repeat run is required before sign-off.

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
| k6 load, run 1 | 10 Dec 2026; harness before tag/auth-sampling refinement | 20 VUs, 5 min, 43,140 requests, 0% failed; `registerUser` p95 target failed; repeat pending | QA console output; initial `load-test-summary.json` |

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

The first run used 20 VUs for 5 minutes with 1,000 seeded users and 20,000 seeded active subscriptions. It completed 8,620 iterations and 43,140 HTTP requests with a 0% failed-request rate. k6 warned about 100,012 unique time series caused by per-record URL tags; the updated script removes that URL tag and splits the 20 VUs into 18 API-flow VUs plus 2 authentication-flow VUs so registration and login are sampled throughout the run. The 10 December measurements were: `registerUser` p95 **1,193.0 ms** (target ≤ 800 ms, failed); `login` **627.8 ms**; `createSubscription` **268.2 ms**; `listSubscriptions` **245.2 ms**; `getSubscription` **219.2 ms**; `cancelSubscription` **257.0 ms**; `listReminders` **193.2 ms**; failed-request rate **0%**. The other six latency thresholds passed. CPU/RAM details were not captured in the first run. Repeat the load test with the updated script before sign-off; record the tested commit, date, laptop CPU/RAM, Docker/PostgreSQL/k6 versions, new operation-level p95 values, and failed-request rate. The k6 container writes `loadtest/load-test-summary.json`. Afterward remove only this disposable stack and its generated data:

```powershell
docker compose -f docker-compose.loadtest.yml down --volumes
```

## Results to complete after the runs

| Operation / metric | Target | Measured |
|---|---:|---:|
| `registerUser` p95 | ≤ 800 ms | Run 1: 1,193.0 ms — **Fail**; repeat pending |
| `login` p95 | ≤ 800 ms | Run 1: 627.8 ms — Pass; repeat pending |
| `createSubscription` p95 | ≤ 300 ms | Run 1: 268.2 ms — Pass; repeat pending |
| `listSubscriptions` p95 | ≤ 300 ms | Run 1: 245.2 ms — Pass; repeat pending |
| `getSubscription` p95 | ≤ 300 ms | Run 1: 219.2 ms — Pass; repeat pending |
| `cancelSubscription` p95 | ≤ 300 ms | Run 1: 257.0 ms — Pass; repeat pending |
| `listReminders` p95 | ≤ 300 ms | Run 1: 193.2 ms — Pass; repeat pending |
| Failed request rate | < 0.5% | Run 1: 0% — Pass; repeat pending |

**Conclusion:** Pending actual CI and load-test evidence. Report whether each target passed, and document any miss without changing the NFR threshold silently.
