# BM 321 / SENG 321 · Final Submission

Submission deadline: 27 December 2026, 23:59 · Final weight: 40% · Earlier submissions: [`SPRINT-1-SUBMISSION.md`](SPRINT-1-SUBMISSION.md), [`SPRINT-2-SUBMISSION.md`](SPRINT-2-SUBMISSION.md), [`SPRINT-3-SUBMISSION.md`](SPRINT-3-SUBMISSION.md)

## Team and project

| Field | Value |
|---|---|
| Team number | 11 |
| Project name | Subscription Reminder Mobile Application |
| GitHub repository | https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici |
| Final release tag | [`final`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/final) |
| Android application | [`app-release.apk`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/download/final/app-release.apk) on the release page; build notes in [clean install and APK](devops/clean-install-and-apk.md) |
| Earlier release tags | [`sprint1`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint1), [`sprint2`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint2), [`sprint3`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint3) |
| Live product | Backend and database start with one command, `docker compose up -d --build`, without a `.env` file; the Android app connects to them. Step-by-step guide in the [README](../README.md) |
| License | MIT (`LICENSE`) |

| Member | Role | GitHub |
|---|---|---|
| Zeynep Sude Develi | Product Owner and Requirements Engineer | `zsudedeveli` |
| Nesibe Sakar | Scrum Master | `ynessakar` |
| Yusuf Buğra Yaman | Lead Architect and Tech Lead | `ybyaman` |
| Nadir Efe Taşkıran | QA and Test Automation Engineer | `nadirtaskiran` |
| Ahmet Talha Akyol | DevOps and CI/CD Engineer | `AhmeTalhAkyol` |
| Emre Alay | Implementation and Integration Engineer | `Faldozn` |

## Deliverables

| # | Required deliverable | Result | Files and links | Owner |
|---|---|---|---|---|
| 1 | Live product started with one command | API and PostgreSQL healthy in 12.4 s on Windows and 39 s on a clean Ubuntu machine (target 120 s, NFR-D1); 3 of 3 restarts without data loss (NFR-R4); migrations applied and `JWT_SECRET` generated on first start | [README](../README.md), [`docker-compose.yml`](../docker-compose.yml), [clean install and APK](devops/clean-install-and-apk.md), [restart test](devops/nfr-r4-restart-recovery.md) | DevOps |
| 2 | Integration and end-to-end test report | Backend **311 tests passed**, 97% line coverage, against PostgreSQL 16, including scheduler and concurrency tests; **15 of 15** end-to-end scenarios passed against the system started with Docker Compose; mobile **186 tests passed**, 70% line coverage | [Integration report](qa/integration-test-report.md), [end-to-end report](qa/e2e-test-report.md), [combined report](qa/final-integration-e2e-load-test-report.md) | QA |
| 3 | SonarQube report | SonarCloud quality gate **passed** on `develop`: security, reliability and maintainability rated A, 0 open issues and 0 accepted issues, 80.6% coverage, 1.0% duplication (analysis of `develop` at `c2eb336`, 23 December 2026); technical debt: 16 items, 8 fixed, 1 partly fixed, 7 open | [Technical debt report](architecture/teknik-borc-raporu.md), [SonarCloud dashboard](https://sonarcloud.io/dashboard?id=AbonelikVeFaturaHatirlatici_abonelik-ve-fatura-hatirlatici&branch=develop) | Lead Architect |
| 4 | Live demonstration | Script with 12 steps, presenters and a fallback plan | [Demo script](qa/demo-script-final.md), [presentation order](process/final-contribution-summary.md) | All members |
| 5 | Architectural defense | Presentation in Turkish and English; C4, UML, database schema and ADR-001 to ADR-006 | [Presentation (TR)](architecture/F-11-savunma-sunumu-tr.pdf), [presentation (EN)](architecture/F-11-defense-presentation-en.pdf), [`docs/architecture/`](architecture/), [`docs/adr/`](adr/) | Lead Architect |
| – | Load test and daily job | k6, 20 virtual users for 5 minutes: 35,145 requests, 0% failed, all seven p95 targets met on the repeat run; daily job over 10,000 subscriptions in 16.5 s (target 60 s, NFR-P3) | [Load and daily job report](qa/load-test-report.md) | QA |
| – | Acceptance and usability | **34 of 34** acceptance scenarios pass; System Usability Scale mean **91.0** with 5 participants; large-font check with one fix (NFR-U3) | [Acceptance results](qa/acceptance-test-results-sprint-3.md), [SUS survey](qa/sus-survey-sprint-3.md), [usability test](qa/usability-test-sprint-3.md) | Product Owner |
| – | Final requirements and backlog | SRS, non-functional requirements with evidence for every item, backlog | [SRS](product/03-requirements.md), [NFR](product/07-nonfunctional-requirements.md), [backlog](product/06-product-backlog.md) | Product Owner |

## What changed since Sprint 3

- **Production start (F-01).** The Docker image runs as a non-root user without auto-reload, with health checks on both services ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129)).
- **Pinned dependencies and stricter CI (F-03).** Backend versions are pinned and test tools are no longer in the production image ([#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)).
- **Static analysis (F-02, F-07).** SonarCloud runs in CI; its security and reliability findings were fixed ([#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130), [#132](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/132)).
- **End-to-end, load and scheduler tests (F-05, F-06).** ([#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127), [#139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139), [#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145), [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)).
- **Renewal date on the card (F-08).** The usability finding of Sprint 3 was solved and the date stays readable at large font size ([#135](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/135), [#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)).
- **Evidence for every non-functional requirement.** Second machine, restart and large-font checks ([#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150), [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151), [#146](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/146), [#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156)).
- **Last fixes before the release.** The phone accepts the same highest amount as the server, reminders on the same day are ordered by days before (FR-13), the daily job logs how many subscriptions it checked (NFR-D3), and outdated numbers in the documents were corrected ([#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160)).

The API contract [`api/openapi.yaml`](../api/openapi.yaml) and the scope of the first release did not change. Reminders are sent by a mock notifier by decision, and snoozing (US-10) stays out of the first release.

## Known limits

| Item | State |
|---|---|
| Time zone of `created_at` in the daily job (TB-05) | Correct in the delivered setup, which runs in Europe/Istanbul; would need a fix on a database that runs in UTC |
| Tests of the mobile screens (TB-06) | List, add, detail and reminder screens have no automated screen tests; they were checked by hand on a phone |
| Load test environment (NFR-P1) | Measured before the production Docker image; the hardware of the laptop was not recorded |
| Left for after the submission | Login attempt limit and token renewal (TB-09) and four more low-priority items (TB-12, TB-13, TB-14, TB-16) |

The complete list, 16 items with priority and plan, is in the [technical debt report](architecture/teknik-borc-raporu.md).

## Evidence links

| Evidence | Link |
|---|---|
| Tasks of the final phase (F-01 to F-15) | [Milestone `Final`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3AFinal) |
| CI pipeline, five jobs | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), [CI runs](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions) |
| Schedule, impediment log and retrospectives | [`sprint-schedule-and-impediment-log.md`](process/sprint-schedule-and-impediment-log.md) (final phase: section 4) |
| Contribution of every member, Sprint 1 to final | [`final-contribution-summary.md`](process/final-contribution-summary.md) |
| Commit history and contributors | [Commits on `main`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/commits/main), [contributors](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/graphs/contributors) |

## Individual contributions (final phase)

Pull requests merged into `develop` from 8 to 23 December 2026, counted by author, including this file.

| Member | Work in the final phase | Merged pull requests |
|---|---|---|
| Zeynep Sude Develi | F-12 final requirements, backlog, SUS and NFR evidence; F-13 acceptance check and demo script | 6 ([#133](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/133), [#137](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/137), [#138](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/138), [#146](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/146), [#147](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/147), [#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156)) |
| Nesibe Sakar | F-14 schedule, contribution summary and presentation plan; F-15 this file and the submission | 3 ([#126](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/126), [#142](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/142) and the pull request of this file) |
| Yusuf Buğra Yaman | F-02 SonarCloud; F-09 architecture documents; F-10 technical debt report; F-11 defense presentation; final fixes | 9 ([#109](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/109), [#110](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/110), [#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130), [#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141), [#143](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/143), [#148](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/148), [#153](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/153), [#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160)) |
| Nadir Efe Taşkıran | F-05 end-to-end tests; F-06 integration, end-to-end and load test reports; scheduler and concurrency tests | 4 ([#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127), [#139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139), [#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145), [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)) |
| Ahmet Talha Akyol | F-01 production Docker start; F-03 clean install, second machine and restart test; APK build; F-04 release | 6 ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129), [#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131), [#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150), [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151), [#152](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/152), [#157](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/157)) |
| Emre Alay | F-07 SonarCloud fixes; F-08 renewal date on the card and the large-font fix | 4 ([#132](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/132), [#135](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/135), [#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136), [#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)) |
