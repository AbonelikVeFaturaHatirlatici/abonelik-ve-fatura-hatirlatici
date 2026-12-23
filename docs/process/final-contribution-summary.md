# Final: Contribution Summary and Presentation Plan (F-14)

| Field | Value |
|---|---|
| Project | Subscription Reminder (`abonelik-ve-fatura-hatirlatici`) |
| Course | SENG 321 Software Engineering · Team 11 |
| Task reference | F-14, [Issue #124](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/124) |
| Prepared by | Yeter Nesibe Sakar (`@ynessakar`), Scrum Master |
| State of the repository | `develop` at `8367041` (23 December 2026, after PR #156); PR #160 counted as merged before the release |
| Last updated | 23 December 2026 |

This document lists what each member contributed from Sprint 1 to the final, with the pull requests as evidence, and fixes the order of the final demonstration and defense. The course asks that every member presents and explains their own contribution; section 3 gives each member a two-minute outline for that part.

The pull request counts in section 1 are all merged pull requests of each member on GitHub up to 23 December 2026 (search `is:pr is:merged author:<user>`), releases to `main` included. Review work is not counted there, although every pull request was approved by a member other than its author.

---

## 1. Overview

| Member | GitHub | Role | Merged pull requests | Main areas |
|---|---|---|---|---|
| Zeynep Sude Develi | `@zsudedeveli` | Product Owner and Requirements Engineer | 18 | Proposal, SRS, non-functional requirements, backlog, decision log, acceptance tests, usability test, SUS, demo script |
| Yeter Nesibe Sakar | `@ynessakar` | Scrum Master | 7 | Sprint calendars, ceremonies, impediment log, submission files, task planning of every sprint and the final |
| Yusuf Buğra Yaman | `@ybyaman` | Lead Architect and Tech Lead | 37 | Repository setup, OpenAPI contract, ADRs, C4 and UML diagrams, database schema, reminder rules, test fixtures, SonarCloud, technical debt report, defense presentation |
| Nadir Efe Taşkıran | `@nadirtaskiran` | QA and Test Automation Engineer | 10 | Test plan and test cases, API tests, QA reports, end-to-end and load tests, final test report |
| Ahmet Talha Akyol | `@AhmeTalhAkyol` | DevOps and CI/CD Engineer | 14, including the releases `sprint2` and `sprint3` to `main` | Docker, CI pipeline with PostgreSQL and coverage, Expo scaffold, production Docker mode, clean install and APK, releases |
| Emre Alay | `@Faldozn` | Implementation and Integration Engineer | 12 | Backend API, Android application (screens, typed API client, session handling), mobile tests, SonarCloud fixes, renewal date on the card |

---

## 2. Contributions by member

### 2.1 Zeynep Sude Develi, Product Owner

- **Sprint 1.** Product documents: project proposal, system vision and boundary, requirements and decision log ([#35](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/35), [#44](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/44), [#45](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/45), [#46](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/46)); contributing guide in English ([#50](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/50)).
- **Sprint 2.** SRS 2.0, non-functional requirements, refined backlog and user flows ([#56](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/56)).
- **Sprint 3.** Acceptance test template and results AT-01 to AT-34 with device evidence ([#81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81), [#100](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/100), [#103](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/103), [#104](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/104)); backlog status and SRS evidence ([#99](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/99)); usability test ([#106](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/106)).
- **Final.** SUS questionnaire, mean score 91.0 ([#133](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/133)); final acceptance check, 34 of 34 scenarios pass, and demo script ([#137](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/137)); final SRS, backlog and NFR evidence ([#138](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/138)). Final NFR results ([#146](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/146)); final numbers of the demo script ([#147](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/147)); large-font check NFR-U3 ([#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156)). Tasks F-12 and F-13.

### 2.2 Yeter Nesibe Sakar, Scrum Master

- **Sprint 1.** Sprint calendar, meeting routine and impediment log (T-06, issue #24, [#42](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/42)); pull request template in English ([#51](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/51)).
- **Sprint 2.** Sprint 2 calendar and impediment log ([#66](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/66)); Sprint 2 submission file ([#71](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/71)).
- **Sprint 3.** Sprint 3 calendar and impediment log ([#90](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/90)); submission file, results and retrospective ([#107](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/107)).
- **Final.** Final plan with tasks F-01 to F-15, milestone `Final` and issues #111 to #125 ([#126](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/126)); daily follow-up of open pull requests and blockers (IMP-10 to IMP-12); this contribution summary and the presentation plan (F-14, [#142](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/142)); final submission file (F-15).
- **Throughout.** Impediment log IMP-01 to IMP-12, four sprint calendars, review reminders in the team group, submissions on Microsoft Teams.

### 2.3 Yusuf Buğra Yaman, Lead Architect

- **Sprint 1.** Repository skeleton, `.gitignore` and Spectral rules, CODEOWNERS and contributing guide ([#1](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/1), [#2](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/2), [#3](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/3), [#4](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/4), [#26](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/26), [#33](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/33)); AGENTS.md working guide ([#25](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/25)); OpenAPI contract ([#5](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/5), [#36](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/36), [#39](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/39), [#47](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/47)); ADRs ([#7](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/7)), C4 diagrams ([#8](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/8)), database schema ([#28](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/28)); reminder calculation US-08 and rule fixes ([#30](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/30), [#32](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/32)); Git-Flow document ([#31](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/31), [#48](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/48)); QA test plan synced from `main` to `develop` ([#37](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/37)); Sprint 1 documents and submission file ([#6](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/6), [#38](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/38), [#52](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/52)); README in English ([#49](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/49)). Task T-02: required CI status checks in the repository rules.
- **Sprint 2.** C4 level 3 ([#54](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/54)); UML class, sequence and state diagrams ([#55](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/55)); ADR-002, UML and C4 updated to the code ([#70](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/70)). Task T-10.
- **Sprint 3.** PostgreSQL test fixtures (T-14, [#89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89)); tests for US-07 to US-09 and a fix of the reminder order ([#96](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/96)). Task T-14 and stories US-07, US-08, US-09.
- **Final.** C4, UML, database schema, ADR-005 and ADR-006 updated to the final code ([#110](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/110)); SonarCloud in CI ([#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130)); technical debt report with 16 items and the SonarCloud results ([#109](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/109), [#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)); architectural defense presentation in Turkish and English ([#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)). Deployment diagram and C4 last update ([#143](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/143)); NFR-P3 note and TB-03, TB-08 status in the technical debt report ([#148](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/148), [#153](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/153)); final fixes before the release: amount limit on the phone equal to the server, reminder order by days before (FR-13), checked subscriptions in the daily job log (NFR-D3), outdated numbers in the documents ([#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160)). Tasks F-02, F-09, F-10, F-11.

### 2.4 Nadir Efe Taşkıran, QA Engineer

- **Sprint 1 and 2.** Sprint 1 QA test plan ([#27](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/27)); test plan and test scenarios updated ([#40](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/40)).
- **Sprint 3.** API tests for authentication and subscriptions with a coverage report ([#91](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/91)); Sprint 3 QA reports ([#101](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/101), [#102](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/102), [#105](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/105)).
- **Final.** End-to-end tests in CI (14 scenarios against the real API and PostgreSQL, job `api-e2e`) and k6 load test harness ([#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127)); integration, end-to-end and load test report, all seven p95 targets met with 0% failed requests ([#139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139)). NFR-P3 daily job measurement with 10,000 subscriptions, 16.5 s ([#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145)); scheduler and concurrency tests, end-to-end run on Docker Compose with 15 scenarios ([#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)). Tasks F-05 and F-06.

### 2.5 Ahmet Talha Akyol, DevOps Engineer

- **Sprint 1.** Docker and database setup ([#29](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/29)); Sprint 1 documents ([#53](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/53)).
- **Sprint 2.** Expo mobile scaffold and `mobile-lint` CI check ([#64](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/64)); release `sprint2` ([#72](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/72), [#73](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/73)).
- **Sprint 3.** PostgreSQL service and coverage gate in CI ([#97](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/97)); end-to-end run instructions in the README ([#98](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/98)); release `sprint3` ([#108](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/108)).
- **Final.** Production Docker mode: one `docker compose up` command, no `.env` needed, `JWT_SECRET` generated and kept in a volume, health checks ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129)); pinned dependencies, CI hardening, clean-machine install and APK guide ([#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)); release `final` (F-04). NFR-D1 second machine (clean Ubuntu) and NFR-R4 restart test, 3 of 3 passed ([#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150), [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151)); README link to the Sprint 3 submission ([#152](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/152)); Android app name and APK build record for the final release ([#157](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/157)). Tasks F-01, F-03, F-04.

### 2.6 Emre Alay, Implementation Engineer

- **Sprint 1.** Screen mockups and their API mapping ([#34](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/34)).
- **Sprint 2.** Backend services for authentication, subscriptions and reminders ([#65](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/65)); mobile screens and navigation ([#67](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/67)); typed API client generated from the contract and SecureStore token storage ([#68](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/68)).
- **Sprint 3.** Mobile app connected to the real backend, logout and 401 handling, US-11 ([#87](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/87)); WCAG AA colour contrast ([#88](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/88)); date format aligned with the contract ([#92](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/92)); Jest and Testing Library with unit and component tests ([#93](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/93)).
- **Final.** SonarCloud security and reliability fixes ([#132](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/132)); next renewal date emphasised on the card ([#135](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/135)); test packages moved to `devDependencies`, TB-11 ([#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136)). Renewal date kept on one line at large font size ([#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)). Tasks F-07 and F-08.

---

## 3. Two-minute contribution talks

Each member speaks for about two minutes in part D of the presentation (section 4). The outline below is a starting point; each member adapts it in their own words and shows one piece of evidence on screen.

| Order | Member | What to say | What to show |
|---|---|---|---|
| 1 | Zeynep Sude Develi | The problem and the scope decision (subscriptions only, D-22); how requirements became stories with acceptance criteria; 34 of 34 acceptance scenarios pass; usability: main task in about 30 s, SUS 91.0. | Acceptance results or the backlog |
| 2 | Emre Alay | Backend services first, then the Android app on the generated typed client; session and 401 handling; the SonarCloud fixes; the renewal date on the card from the usability finding. | The app on the phone, or PR #132 |
| 3 | Nadir Efe Taşkıran | Test strategy: unit, API against real PostgreSQL, end-to-end in CI, load test; 311 backend tests with 97% coverage; 15 end-to-end scenarios; all p95 targets met. | The final test report or a CI run |
| 4 | Ahmet Talha Akyol | One command start without `.env`; how CI checks every pull request (five jobs); clean-machine install and the APK; releases to `main`. | `docker compose ps` or the CI workflow |
| 5 | Yusuf Buğra Yaman | Contract first with OpenAPI; the six ADRs; test fixtures; SonarCloud integration and the quality gate; the technical debt report. | Covered in part C; here a one-minute summary |
| 6 | Yeter Nesibe Sakar | How the team worked: Git-Flow and reviews, four sprint plans, impediments and how they were removed (for example IMP-08 test database, IMP-12 workload), what the retrospectives changed. | The impediment log or the milestone view |

---

## 4. Order of the final presentation

The steps of the live demonstration follow the [demo script](../qa/demo-script-final.md) (F-13). This table fixes the presenters that the demo script proposes. Durations are targets.

| Part | Content | Presenter | Target time |
|---|---|---|---|
| A | Opening: team, roles, how we worked | Yeter Nesibe Sakar | 2 min |
| B | Live demonstration, demo script steps 1 to 12 | Step 1, 9, 12: Zeynep Sude Develi · Step 2: Ahmet Talha Akyol · Steps 3 to 6 and 10: Emre Alay · Step 7: Nadir Efe Taşkıran · Step 8: Ahmet Talha Akyol (terminal) and Emre Alay (phone) · Step 11: Nadir Efe Taşkıran (tests) and Ahmet Talha Akyol (CI) | 12 min |
| C | Architectural defense, [presentation](../architecture/F-11-savunma-sunumu-tr.pdf) ([English](../architecture/F-11-defense-presentation-en.pdf)), SonarCloud and technical debt | Yusuf Buğra Yaman | 12 to 15 min |
| D | Contribution talks (section 3) | All members, in the order of section 3 | 12 min |
| E | Questions | Each question is answered by the owner of the area (section 1) | as needed |

**Numbers to use in step 11** (the demo script asks for the final numbers): backend 311 tests and 97% line coverage, mobile 186 tests and 70% line coverage, 15 end-to-end scenarios, SonarCloud quality gate passed with rating A for security, reliability and maintainability, 0 open and 0 accepted issues, 80.6% coverage and 1.0% duplication on `develop` (analysis of 23 December 2026, `c2eb336`).

**Fallback.** If Docker, the network or the phone fails, the recorded demo video and the screenshots in issue #85 are used (demo script, section 1, item 6), and the presentation continues with part C.

---

## 5. Preparation checklist

Each member checks their own part with this list before the presentation.

1. The system starts from scratch with `docker compose up -d --build` (DevOps).
2. Step 8 of the demo script (reminder job) works: the subscription of step 4 renews exactly 3 days after the demonstration day (Implementation and DevOps).
3. Every member prepares their two-minute talk (section 3) and the evidence to show.
4. The fallback is ready: demo video and screenshots (Product Owner).
5. Every member can answer questions on their own area, for example: why a modular monolith; how the system stays secure without a `.env` file; which SonarCloud findings were fixed and how; under which conditions the load test ran; "what exactly did you do in this project?"

---

## 6. Related documents

- Schedule, final tasks and impediment log: [`sprint-schedule-and-impediment-log.md`](sprint-schedule-and-impediment-log.md)
- Team roles and RACI matrix: [`04-team-roles-and-raci.md`](04-team-roles-and-raci.md)
- Demo script: [`demo-script-final.md`](../qa/demo-script-final.md)
- Integration, end-to-end and load test report: [`final-integration-e2e-load-test-report.md`](../qa/final-integration-e2e-load-test-report.md)
- Technical debt report and SonarCloud results: [`teknik-borc-raporu.md`](../architecture/teknik-borc-raporu.md)
- SonarCloud dashboard (`develop`): <https://sonarcloud.io/dashboard?id=AbonelikVeFaturaHatirlatici_abonelik-ve-fatura-hatirlatici&branch=develop>
- Final milestone: [Final](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3AFinal)
