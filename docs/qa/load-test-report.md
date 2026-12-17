# Final load and daily job report

Task [F-06 / #116](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/116). The [combined report](final-integration-e2e-load-test-report.md) records the NFR-P1 k6 run: 20 virtual users, 5 minutes, 35,145 requests, 0% failures and all seven p95 targets met on the repeat run. Its hardware profile was not recorded.

## NFR-P3 daily job

On 15 December 2026, the real daily job ran against an isolated PostgreSQL 16 container with 10,000 synthetic active subscriptions. The full job took **16.533 s** against a **60 s** target. It generated and mock-sent 10,000 reminders with 0 failures. Ten runs over 1,000 subscriptions produced the same reminder keys and statuses. The measurement uses a fixed date of 15 December and monthly renewals on 18 December, so each subscription has one due reminder. Seeding and comparison time are outside the full-job timer.

The [measurement output](evidence/final/nfr-p3-results.json) records the result. The application code was based on `f6c053e`. This is one local run on Docker Desktop, so performance on other machines may differ. The benchmark requires an empty, disposable database named `abonelik_p3_test` with migrations applied. From `backend`, set `DATABASE_URL` and `JWT_SECRET` for that environment, then run `python -m scripts.benchmark_reminder_job`. The script refuses a different database name or nonempty tables.
