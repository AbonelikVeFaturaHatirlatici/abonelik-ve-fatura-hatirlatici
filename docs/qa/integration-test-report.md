# Final integration test report

## Local F-05 verification on 18 December 2026

All 311 backend tests passed on PostgreSQL 16 with 97% line coverage. Scheduler coverage reached 100%. Two concurrent requests for the same registration or subscription each produced one 201, one 409 and one persisted row.

## Previous evidence

Task [F-06 / #116](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/116). The backend suite exercises the API against PostgreSQL 16 in CI. The final acceptance record reports **306 passed, 0 failed, 95% backend line coverage**. These counts come from the recorded final run, not a new local full-suite run.

The [develop CI run](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/49018176005) passed `backend-test` and `api-e2e` among its five jobs. Its `backend-test-results` and `backend-coverage` artifacts contain the machine output. See the [backend report](backend-test-report-sprint-3.md) for historical runs and [acceptance results](acceptance-test-results-sprint-3.md) for the final summary.
