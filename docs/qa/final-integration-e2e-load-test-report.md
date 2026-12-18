# Final Integration, E2E, and Load Test Report

## Local F-05 verification on 18 December 2026

The [backend suite](integration-test-report.md) passed 311 tests with 97% line coverage. The [Docker Compose E2E run](e2e-test-report.md) passed 15 scenarios. Earlier results below describe their original runs.

## Previous evidence

**Status:** The isolated k6 repeat run passed on 10 December 2026. The final acceptance record reports 306 backend tests and 95% line coverage. The [develop CI run](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/49018176005) passed all five jobs, including `backend-test` and `api-e2e`; the recorded E2E run passed all 14 scenarios. On 15 December, the [NFR-P3 daily job measurement](load-test-report.md#nfr-p3-daily-job) passed in 16.533 s for 10,000 subscriptions. The first load run exceeded the `registerUser` p95 target and emitted a high-cardinality warning; the refined harness passed all load thresholds without that warning.

## Scope and acceptance criteria

- Backend integration suite: `backend/tests/` against PostgreSQL 16 using the CI job `backend-test`.
- End-to-end suite: the mobile app's typed HTTP client against the real FastAPI service and PostgreSQL, not a Prism mock. CI job: `api-e2e`.
- Load test tool selected by QA: **k6**.
- NFR-P1 environment: Docker Compose on one developer laptop with 4 CPU cores and at least 8 GB memory; 1,000 synthetic users, 20,000 active subscriptions, 20 virtual clients, 5 minutes.
- NFR-P1 targets: p95 ≤ 300 ms for create/list/get/cancel subscription and list reminders; p95 ≤ 800 ms for registration/login; failed request rate < 0.5%.

## Current run results

| Run | Date / tested commit | Result | Evidence |
|---|---|---|---|
| Backend pytest suite (unit + API/DB integration) | 10 Dec 2026; PR #127 commit `a7d7395` | Passed; 94% statement coverage | [CI run #48568538589](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/48568538589); `backend-test-results` and `backend-coverage` artifacts |
| API-client E2E | 10 Dec 2026; PR #127 commit `a7d7395` | Passed; all 14 scenarios | [CI run #48568538589](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/48568538589); `api-e2e-results` artifact |
| k6 load, run 1 | 10 Dec 2026; harness before tag/auth-sampling refinement | 20 VUs, 5 min, 43,140 requests, 0% failed; `registerUser` p95 target failed; repeat pending | QA console output; initial `load-test-summary.json` |
| k6 load, run 2 | 10 Dec 2026; harness commit `48a00b4` | 20 VUs (18 API + 2 auth), 5 min, 35,145 requests, 8,007 iterations, 0% failed; all seven operation p95 targets passed; no high-cardinality warning | `loadtest/load-test-summary.json`; QA console output |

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

The first run used 20 VUs for 5 minutes with 1,000 seeded users and 20,000 seeded active subscriptions. It completed 8,620 iterations and 43,140 HTTP requests with a 0% failed-request rate. k6 warned about 100,012 unique time series caused by per-record URL tags. The refined harness in commit `48a00b4` removes the per-record URL tag and splits the 20 VUs into 18 API-flow VUs plus 2 authentication-flow VUs so registration and login are sampled throughout the run.

The repeat run completed on 10 December 2026 with 8,007 iterations and 35,145 HTTP requests; all 35,145 checks passed, the failed-request rate was 0%, and k6 emitted no high-cardinality warning. The measured p95 values were: `registerUser` **286.5 ms** (target ≤ 800 ms); `login` **243.6 ms** (≤ 800 ms); `createSubscription` **289.6 ms** (≤ 300 ms); `listSubscriptions` **262.6 ms** (≤ 300 ms); `getSubscription` **238.6 ms** (≤ 300 ms); `cancelSubscription` **277.3 ms** (≤ 300 ms); and `listReminders` **208.7 ms** (≤ 300 ms). All seven latency targets and the failed-request-rate target passed. The run used k6 0.55.0, Docker 29.10.1 / Compose 5.8.1, and the PostgreSQL 16 Alpine image. Laptop CPU/RAM were not captured, so conformance to the specified 4-core / 8-GB hardware profile cannot be confirmed. `docker-compose.loadtest.yml` built the API from the then-current `backend/Dockerfile`, which starts Uvicorn with `--reload`; therefore the measurement used the pre-F-01 reload-enabled development image, not the cleaned production image. The k6 container writes `loadtest/load-test-summary.json`; this output is ignored by Git and was retained as local run evidence, not committed to the repository. Afterward remove only this disposable stack and its generated data:

```powershell
docker compose -f docker-compose.loadtest.yml down --volumes
```

## Results to complete after the runs

| Operation / metric | Target | Measured |
|---|---:|---:|
| `registerUser` p95 | ≤ 800 ms | Run 1: 1,193.0 ms — **Fail**; run 2: 286.5 ms — **Pass** |
| `login` p95 | ≤ 800 ms | Run 1: 627.8 ms — Pass; run 2: 243.6 ms — Pass |
| `createSubscription` p95 | ≤ 300 ms | Run 1: 268.2 ms — Pass; run 2: 289.6 ms — Pass |
| `listSubscriptions` p95 | ≤ 300 ms | Run 1: 245.2 ms — Pass; run 2: 262.6 ms — Pass |
| `getSubscription` p95 | ≤ 300 ms | Run 1: 219.2 ms — Pass; run 2: 238.6 ms — Pass |
| `cancelSubscription` p95 | ≤ 300 ms | Run 1: 257.0 ms — Pass; run 2: 277.3 ms — Pass |
| `listReminders` p95 | ≤ 300 ms | Run 1: 193.2 ms — Pass; run 2: 208.7 ms — Pass |
| Failed request rate | < 0.5% | Run 1: 0% — Pass; run 2: 0% — Pass |

**Conclusion:** All load-test thresholds passed on run 2; the run 1 registration miss remains documented for traceability. The [develop CI run](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/49018176005) passed backend and API E2E jobs. Laptop CPU/RAM were not captured, so the NFR-P1 hardware profile remains unverified. The [NFR-P3 report](load-test-report.md#nfr-p3-daily-job) records the separate daily job measurement.
