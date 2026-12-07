# BM 321 / SENG 321 · Sprint 3 Submission

Submission deadline: 14 December 2026 (team target 7 December 2026) · Sprint 3 weight: 25% · Earlier submissions: [`SPRINT-1-SUBMISSION.md`](SPRINT-1-SUBMISSION.md), [`SPRINT-2-SUBMISSION.md`](SPRINT-2-SUBMISSION.md)

## Team and project

| Field | Value |
|---|---|
| Team number | 11 |
| Project name | Subscription Reminder Mobile Application |
| GitHub repository | https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici |
| Sprint 3 release tag | `sprint3` → [release page](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint3) *(created by DevOps after `develop` is merged into `main`)* |
| Earlier release tags | [`sprint1`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint1), [`sprint2`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint2) |
| Working system | Runs locally with one command (`docker compose up`) plus the Android app; step-by-step guide in the [README](../README.md). Demo video of the working MVP: [Sprint 3 MVP demo (Google Drive)](https://drive.google.com/file/d/1iJB5c-_P-p3z6-XiS-eMMITZie2PSHYu/view) |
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

| # | Required deliverable | Result | Files and links | Owner (A) | Consulted |
|---|---|---|---|---|---|
| 1 | First working MVP | Stories US-01 to US-09 and US-11 implemented and accepted; acceptance tests **34 of 34 passed**, 9 of them also checked on an Android phone against the real backend (screenshots in issue [#85](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/85)) | Backend [`backend/`](../backend/), Android app [`mobile/`](../mobile/); [acceptance test results](qa/acceptance-test-results-sprint-3.md); backlog status in [`06-product-backlog.md`](product/06-product-backlog.md); demo video (above) | Implementation (code), Product Owner (acceptance) | Architect, QA |
| 2 | GitHub Actions CI/CD pipeline | Three jobs on every pull request and on every push to `develop` and `main`: `openapi-lint` (Spectral), `backend-test` (ruff and pytest against PostgreSQL 16, coverage gate 50%), `mobile-lint` (lint, type check and Jest); coverage reports published as job summary and artifacts | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml); [CI run on `develop` with coverage](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/46856442814) | DevOps | Architect, QA |
| 3 | Automated unit tests with at least 50% code coverage | **Backend 94%** line coverage (288 tests passed); **mobile 69%** line coverage (153 Jest tests passed) | [QA test report](qa/backend-test-report-sprint-3.md); [coverage evidence](qa/evidence/sprint-3/); tests in [`backend/tests/`](../backend/tests/) and [`mobile/`](../mobile/) | QA | Architect, Implementation |
| – | Usability test on the working app | 5 participants; NFR-U1 (add a subscription in ≤ 60 s) 5 of 5, NFR-U4 (real subscription not cancelled) 5 of 5 | [`usability-test-sprint-3.md`](qa/usability-test-sprint-3.md) | Product Owner | Implementation |
| – | Run instructions (Docker and Android) | `docker compose up` for the backend and database; Expo for the Android app | [README](../README.md) | DevOps | Implementation |

## Quality loop shown in the history

The first API tests found two real defects in the backend: the start-date range was not enforced (#94) and a timestamp was accepted where only a date is allowed (#95). Both were fixed in [PR #92](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/92) on the same day, and the same tests passed afterwards. A third defect, the order of the reminder list, was found and fixed together with its tests in [PR #96](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/96). The CI history of pull request #91 shows the failing run and the passing run after the fix.

## Consistency statement

The MVP implements the first release defined in Sprint 1 and refined in Sprint 2: two reminders (3 and 1 day before renewal), monthly and yearly periods, TRY only, the seven API operations of [`api/openapi.yaml`](../api/openapi.yaml), a mock notifier and no snoozing (US-10 stays out of the first release). No change was made to the API contract in Sprint 3; the fixes in PR #92 and PR #96 align the code with the contract. Every functional requirement is traced to its tests and acceptance evidence in the **Evidence** column of section 4.1 of the [SRS](product/03-requirements.md).

## Evidence links

| Evidence | Link |
|---|---|
| Issues and tasks of the sprint (milestone `Sprint-3`; all story and task issues closed on 7 December 2026) | [Sprint-3 issues](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-3) |
| Pull requests: backend connection, log-out (US-11), contrast fixes, bug fixes, mobile tests (Implementation) | [#87](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/87), [#88](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/88), [#92](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/92), [#93](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/93) |
| Pull requests: test database fixture, tests of US-07 to US-09 (Architect) | [#89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89), [#96](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/96) |
| Pull requests: API tests of US-01 to US-06, QA report (QA) | [#91](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/91), [#101](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/101), [#102](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/102), [#105](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/105) |
| Pull requests: CI with PostgreSQL and coverage reports, README run guide (DevOps) | [#97](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/97), [#98](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/98) |
| Pull requests: acceptance template and results, backlog and SRS evidence, usability test (Product Owner) | [#81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81), [#99](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/99), [#100](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/100), [#103](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/103), [#104](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/104), [#106](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/106) |
| Pull requests: sprint calendar, impediment log, retrospectives, this file (Scrum Master) | [#90](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/90); this file is linked from issue [#77](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/77) |
| Pull request: `develop` into `main` and release (DevOps, Architect) | Linked from issue [#80](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/80) and from the [`sprint3` release page](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint3) |
| Device check on an Android phone with the real backend (screenshots) | Issue [#85](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/85) |
| Demo video of the working MVP | [Google Drive](https://drive.google.com/file/d/1iJB5c-_P-p3z6-XiS-eMMITZie2PSHYu/view) |
| Bug reports found by tests | [#94](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/94), [#95](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/95) |
| CI runs | [CI run on `develop` (backend coverage 94%)](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions/runs/46856442814); [all CI runs](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/actions) |
| Test reports | [QA test report](qa/backend-test-report-sprint-3.md), [acceptance test results](qa/acceptance-test-results-sprint-3.md), [usability test](qa/usability-test-sprint-3.md) |
| Sprint calendar, impediment log and retrospectives | [`sprint-schedule-and-impediment-log.md`](process/sprint-schedule-and-impediment-log.md) (Sprint 3: section 3; retrospective: section 3.5) |
| Commit history / contributors | [Commits on `main`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/commits/main), [Contributors](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/graphs/contributors) |
| Release `sprint3` | [`sprint3`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint3) |

## Individual contributions (Sprint 3)

The repository history is intact: no history was rewritten and no force push was used. Counts are taken from `develop` on 7 December 2026 for the period 25 November to 6 December; commits include merge commits. A pull request is counted for its author, not for the member who merged it (#88 was written by Emre Alay and merged by Zeynep Sude Develi).

| Member | Sprint 3 work (issues) | Pull requests merged in Sprint 3 | Commits |
|---|---|---|---|
| Zeynep Sude Develi | #74 acceptance tests, #75 usability test; backlog and SRS evidence | 6 (#81, #99, #100, #103, #104, #106) | 8 |
| Nesibe Sakar | #86 sprint calendar, impediment log, review and retrospective; #77 submission file; issue and milestone setup (#82 to #86) | 1 (#90), plus the pull request of this file | 1 |
| Yusuf Buğra Yaman | #82 test database fixture; tests of US-07, US-08, US-09 (#15, #16, #17); reviews | 2 (#89, #96) | 2 |
| Nadir Efe Taşkıran | #79 coverage and QA report; API tests of US-01 to US-06 (#9 to #14); bug reports #94, #95 | 4 (#91, #101, #102, #105) | 10 |
| Ahmet Talha Akyol | #83 CI with PostgreSQL and coverage reports; #78 run guide; #80 release | 2 (#97, #98) | 3 |
| Emre Alay | #85 app on the real backend and device check; #84 mobile unit tests; #76 contrast fixes; US-11 (#69); fixes for #94, #95 | 4 (#87, #88, #92, #93) | 5 |

Note on commit counts: most pull requests were merged with squash, so each appears as one commit on `develop`; the original commits are listed on the pull request pages. Pull requests #81, #87, #88, #91, #97 and #105 were merged with a merge commit. The retrospective (section 3.5 of the calendar) records the action to use merge commits in the final phase.

Note: `git shortlog` lists some authors under their local Git names (Nadir Efe Taşkıran also as "nadirtaskiran", Emre Alay as "Ea007", Yusuf Buğra Yaman as "buğra"). GitHub links these commits to the correct accounts through the commit e-mail addresses.
