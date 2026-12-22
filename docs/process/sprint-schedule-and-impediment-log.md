# Sprint 1 to Final: Agile Process, Schedule and Impediment Log

| Field | Value |
|---|---|
| Project | Subscription Reminder (`abonelik-ve-fatura-hatirlatici`) |
| Course | SENG 321 Software Engineering · Team 11 |
| Milestone | [Sprint-1](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-1) (15% of the course grade) · [Sprint-2](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-2) (20%) · [Sprint-3](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-3) (25%) · [Final](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3AFinal) (40%) |
| Task reference | T-06, [Issue #24](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/24) (issue title: "Scrum Master: sprint takvimi ve toplantı düzeni", in English: sprint calendar and meeting routine) · Sprint 2: T-12, [Issue #62](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/62) · Sprint 3: T-18, [Issue #86](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/86) · Final: F-14, [Issue #124](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/124) |
| Scrum Master | Yeter Nesibe Sakar (`@ynessakar`) |
| Last updated | 23 December 2026 |

---

## 1. Sprint 1 goal, scope and dates

**Sprint goal.** Lay the project foundation: define the problem and the system boundary, agree the API contract before implementation, set up the protected Git-Flow repository, assign roles, and prepare a prioritized backlog with acceptance criteria.

Decision `D-22` records that invoices and bills are out of scope for the first release, so the product focuses on subscription reminders only.

| Sprint | Start | Due | Status |
|---|---|---|---|
| Sprint 1 | Thu, 22 Oct 2026 | Thu, 5 Nov 2026 | Done: submitted on 2 Nov 2026 ([release `sprint1`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint1)) |

### 1.1 Deliverables

| # | Deliverable | Location | Accountable |
|---|---|---|---|
| 1 | Project Proposal and open-source license (MIT) | `docs/product/01-project-proposal.md`, `LICENSE` | Product Owner |
| 2 | System Vision and Boundary | `docs/product/02-system-vision-and-boundary.md` | Product Owner |
| 3 | OpenAPI draft | `api/openapi.yaml` | Lead Architect |
| 4 | Team Roles and RACI Matrix | `docs/process/04-team-roles-and-raci.md` | Scrum Master |
| 5 | GitHub repository and Git-Flow workflow (protected `main` and `develop`, required checks `backend-test` and `openapi-lint`) | `docs/process/05-git-flow-and-repository-workflow.md` | Lead Architect |
| 6 | Initial Product Backlog (US-01 to US-10, issues #9 to #18) | `docs/product/06-product-backlog.md` | Product Owner |
| – | Sprint 1 setup tasks T-01 to T-06 (issues #19 to #24); T-05 stays open until Sprint 2 (section 1.2) | GitHub milestone `Sprint-1` | see backlog section 5 |

### 1.2 Note on T-05

[Issue #23](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/23) (T-05, Android application skeleton) belongs to the `Sprint-1` milestone together with T-01 to T-06, matching `docs/SPRINT-1-SUBMISSION.md`. No application code is part of Sprint 1. What Sprint 1 delivers for T-05 is the sketch of the three screens and their mapping to the API operations ([PR #34](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/34)). The React Native with Expo skeleton (`mobile/`) is planned for Sprint 2, and the issue stays open until then.

---

## 2. Sprint 2 goal, scope and dates

**Sprint goal.** Specify and design the first release before the MVP is built: a detailed SRS and refined backlog, measurable quality requirements, a Figma prototype with user flows tested on five users, C4 and UML architecture documentation, and the Android application skeleton.

| Sprint | Start | Due | Status |
|---|---|---|---|
| Sprint 2 | Fri, 6 Nov 2026 | Tue, 24 Nov 2026 (set by the instructor) | Done: submitted on 24 Nov 2026 ([release `sprint2`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint2)); milestone `Sprint-2` 11/11 issues closed |

Sprint 2 planning was held on Saturday, 14 November 2026, later than the routine in section 6.2 (Thursday before the sprint starts). The tasks and their owners follow version 2.0 of the [product backlog](../product/06-product-backlog.md) (section 7.2).

### 2.1 Deliverables and tasks

| Task | Issue | Deliverable | Location | Accountable | Points |
|---|---|---|---|---|---:|
| T-07 | [#57](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/57) | Software Requirements Specification and refined backlog | `docs/product/03-requirements.md`, `docs/product/06-product-backlog.md` | Product Owner | 5 |
| T-08 | [#58](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/58) | Non-functional requirements and quality measures | `docs/product/07-nonfunctional-requirements.md` | Product Owner | 3 |
| T-09 | [#59](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/59) | Figma UI/UX prototype and user-flow diagrams | Figma file, `docs/product/08-user-flows-and-prototype-spec.md` | Product Owner (Implementation reviews feasibility) | 5 |
| T-10 | [#60](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/60) | C4 model (levels 1 to 3) and UML diagrams, including the deployment diagram | `docs/architecture/` | Lead Architect (deployment diagram: DevOps) | 8 |
| T-11 | [#61](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/61) | Usability test of the prototype with 5 users | `docs/qa/usability-test-sprint-2.md` | Product Owner with QA | 2 |
| T-12 | [#62](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/62) | Sprint 2 submission file, evidence and release `sprint2` | `docs/SPRINT-2-SUBMISSION.md` | Scrum Master, DevOps | 1 |
| T-13 | [#63](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/63) | Repository hygiene: `develop` merged into `main` without rewriting history; Sprint 1 tag link corrected | `main`, tags `sprint1` and `sprint2` | DevOps, Architect | 2 |
| T-05 | [#23](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/23) | Android application skeleton (React Native with Expo), five screens (D-23) | `mobile/` | Implementation (Expo project setup: DevOps) | 5 |

### 2.2 Sprint 2 calendar

The Sprint 2 review is moved from Wednesday to Monday because the deadline is Tuesday.

| Date (TRT, UTC+3) | Event | Expected result |
|---|---|---|
| Sat, 14 Nov 2026 | Sprint 2 Planning | Scope, owners and points agreed |
| Wed, 18 Nov 2026 | Issues #57 to #63 created; pull requests #54, #55, #56 opened | Work visible in GitHub |
| Thu, 19 Nov 2026 | Repository updates | Expo project setup merged into `develop` ([PR #64](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/64), IMP-06 resolved). Issues #57 to #63 linked to milestone `Sprint-2`; US-01 to US-09 moved to `Sprint-3`; US-10 left without a milestone (out of scope, D-10); `Sprint-1` milestone complete. Issue #23 retitled to five screens (D-23). Backend API pull request [#65](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/65) opened (Sprint 3 scope). |
| Thu, 19 Nov 2026, 21:00 | Stand-up | T-05 Android skeleton started on top of PR #64; reviews of #54, #55, #56 given |
| Fri, 20 Nov 2026 | Review deadline | #54, #55, #56 merged after one non-author approval each |
| Sat, 21 Nov 2026, 21:00 | Stand-up | Deployment diagram added; usability sessions under way |
| Sun, 22 Nov 2026 | Content freeze | All Sprint 2 documents in `develop`; only fixes after this date |
| Mon, 23 Nov 2026, 21:00 | Sprint 2 Review (45 min) | Deliverables checked against the course rubric; usability results recorded; T-05 skeleton shown on the emulator |
| Mon, 23 Nov 2026, 21:45 | Sprint 2 Retrospective (30 min) | Actions for Sprint 3 |
| Mon, 23 Nov 2026, after the review | Release | `main` merged into a release branch with the three conflicts resolved ([PR #72](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/72)), then `develop` merged into `main` with a merge commit ([PR #73](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/73), closes #63); release `sprint2` created (T-13) |
| Tue, 24 Nov 2026 | Submission | `docs/SPRINT-2-SUBMISSION.md` ([PR #71](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/71)) and the `sprint2` source archive submitted on Microsoft Teams; #62 closed |

### 2.3 Sprint 2 retrospective

The retrospective planned for Mon, 23 Nov 2026, 21:45, was not held as a meeting. It was run in writing in the team group on Fri, 27 Nov 2026, with the three standard questions, before Sprint 3 work started.

| Question | Points |
|---|---|
| What went well | All Sprint 2 deliverables were submitted on time; milestone `Sprint-2` closed at 11/11 issues. CI (`backend-test`, `openapi-lint`, `mobile-lint`) ran on every pull request. The Expo setup blocker (IMP-06) was resolved within one day. |
| What did not go well | Sprint 2 planning was held on 14 Nov, eight days after the sprint started. The `develop` into `main` merge and the `sprint2` release were done on the night before the deadline, and the first attempt targeted `develop` instead of `main` (PR #72, then PR #73). Three pull requests (#56, #65, #68) were squash-merged, although the Git-Flow rule is a merge commit. |
| Actions for Sprint 3 | 1. Critical-path tasks are finished first (#82, #83 by 30 Nov). 2. The release is done well before the deadline: the team targets 7 Dec for the 14 Dec deadline. 3. Pull requests are merged with "Create a merge commit". 4. A pull request gets its review within two days. Owner of the follow-up: Scrum Master, checked at the mid-sprint check on 2 Dec. |

---

## 3. Sprint 3 goal, scope and dates

**Sprint goal.** Deliver the first working MVP: every story of the first release (US-01 to US-09 and US-11) works end to end on the Android app against the real backend, is proven by automated tests in a GitHub Actions pipeline with at least 50% unit-test coverage, and is accepted by the Product Owner.

| Sprint | Start | Due | Status |
|---|---|---|---|
| Sprint 3 | Fri, 27 Nov 2026 | Mon, 14 Dec 2026 (set by the instructor); team target: Mon, 7 Dec 2026 | Done: submitted on 7 Dec 2026 ([release `sprint3`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/releases/tag/sprint3)); acceptance tests 34/34 passed; backend coverage 94%, mobile coverage 69% |

**Starting point.** Most of the code is already in `develop`: the seven API operations and the daily reminder job ([PR #65](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/65)), and the five screens ([PR #67](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/67)) with the typed API client, secure token storage, log-out and session-expiry handling ([PR #68](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/68)). What is missing is evidence: the API operations are not yet tested against a database, the app has not been run against the real backend, the mobile code has no unit tests, and the stories are still open. Sprint 3 therefore focuses on testing, integration and acceptance. Sprint 3 planning was held on Friday, 27 November 2026; the task assignment was shared with the team the same day.

### 3.1 User stories

A story issue is closed only when its automated tests pass in CI and the Product Owner marks its acceptance tests `Pass` in `docs/qa/acceptance-test-results-sprint-3.md` (Definition of Done, [backlog section 6](../product/06-product-backlog.md)).

| Story | Issue | Points | Code owner | Tests (owner) | Acceptance tests |
|---|---|---:|---|---|---|
| US-01 Register | [#9](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/9) | 3 | Implementation | API tests (QA) | AT-01 to AT-03 |
| US-02 Log in | [#10](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/10) | 5 | Implementation | API tests (QA) | AT-04 to AT-07 |
| US-03 Add a subscription | [#11](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/11) | 3 | Implementation | API tests (QA), mobile unit tests (Implementation) | AT-08, AT-09, AT-33, AT-34 |
| US-04 List and detail | [#12](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/12) | 5 | Implementation | API tests (QA) | AT-10, AT-11 |
| US-05 Remove from tracking | [#13](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/13) | 3 | Implementation | API tests (QA) | AT-16, AT-17, AT-26 |
| US-06 Prevent duplicates | [#14](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/14) | 2 | Implementation | API tests (QA) | AT-12 to AT-15 |
| US-07 Renewal date | [#15](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/15) | 5 | Lead Architect | API tests (Architect) | AT-18 to AT-21 |
| US-08 Two reminders | [#16](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/16) | 8 | Lead Architect | Job tests (Architect) | AT-22 to AT-27, AT-30 |
| US-09 Reminder list | [#17](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/17) | 3 | Lead Architect | API tests (Architect) | AT-28, AT-29 |
| US-11 Log out | [#69](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/69) | 2 | Implementation | End-to-end run (Implementation) | AT-31, AT-32 |

US-10 ([#18](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/18), snooze) stays out of the first release (D-10).

### 3.2 Tasks

| Task | Issue | Work | Owner | Due |
|---|---|---|---|---|
| T-14 | [#82](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/82) | Backend test database fixture (`backend/tests/conftest.py`); all API tests depend on it | Lead Architect | Mon, 30 Nov |
| T-15 | [#83](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/83) | CI: PostgreSQL service for `backend-test`, CI on push to `develop`, coverage report, mobile test step | DevOps | Mon, 30 Nov (database), Wed, 2 Dec (reports) |
| T-16 | [#84](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/84) | Mobile unit tests with Jest | Implementation | Fri, 4 Dec |
| T-17 | [#85](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/85) | Run the mobile app end to end against the real backend; fix found bugs | Implementation | Wed, 2 Dec (first run), Fri, 4 Dec (fixes) |
| – | [#76](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/76) | Contrast and touch-target fixes from the Sprint 2 usability test | Implementation | Fri, 4 Dec |
| – | [#79](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/79) | Unit tests with at least 50% coverage, coverage report and Sprint 3 test report | QA | Sat, 5 Dec |
| – | [#74](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/74) | Run acceptance tests AT-01 to AT-34 on the MVP; update backlog status and SRS evidence | Product Owner | Wed, 2 Dec (backlog and SRS), Sat, 5 Dec (acceptance tests) |
| – | [#75](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/75) | Re-run the usability test on the working app (moderated) | Product Owner | Sat, 5 Dec |
| – | [#78](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/78) | Link to the working system | DevOps | Fri, 4 Dec |
| T-18 | [#86](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/86) | Sprint 3 schedule, impediment log, mid-sprint check, demo video, review and retrospective | Scrum Master | Mon, 30 Nov (schedule), Sun, 6 Dec (review) |
| – | [#77](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/77) | `docs/SPRINT-3-SUBMISSION.md` | Scrum Master | Mon, 7 Dec |
| – | [#80](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/80) | `develop` merged into `main` with a merge commit, tag `sprint3` and GitHub release | DevOps (approval: Lead Architect) | Mon, 7 Dec |

**Critical path.** T-14 (#82) and the database part of T-15 (#83) must be merged by Monday, 30 November: the API tests of US-01 to US-09 and the coverage target (#79) depend on them (IMP-08).

### 3.3 Sprint 3 calendar

| Date (TRT, UTC+3) | Event | Expected result |
|---|---|---|
| Wed, 25 Nov 2026 | Product Owner opens Sprint 3 issues #74 to #80 and the acceptance-test template ([PR #81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81)) | Acceptance tests and submission tasks visible |
| Fri, 27 Nov 2026 | Sprint 3 Planning; issues #82 to #86 created | Scope, owners and due dates agreed |
| Sat, 28 Nov 2026, 21:00 | Stand-up | No Sprint 3 branch or pull request yet; the team was reminded of the critical path (#82, #83) |
| Sun, 29 Nov 2026 | Plan shortened | The team decided to finish the sprint by Mon, 7 Dec, one week before the instructor's deadline, to keep a buffer week (section 3.4) |
| Sun, 29 Nov 2026 | First Sprint 3 merges | [PR #81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81) (acceptance template), [PR #87](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/87) (app on the real backend, US-11) and [PR #88](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/88) (contrast fixes, #76) merged; [PR #89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89) (test database fixture, #82) opened |
| Mon, 30 Nov 2026 | Critical path | Done: test database fixture ([PR #89](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/89), #82), PostgreSQL in CI with coverage reports ([PR #97](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/97), #83), this schedule ([PR #90](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/90)); bugs found by the first API tests fixed the same day ([PR #92](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/92), #94, #95); mobile unit tests ([PR #93](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/93), #84) |
| Wed, 2 Dec 2026, 21:00 | Mid-sprint check (30 min) | Done: all API tests merged ([PR #91](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/91), [PR #96](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/96)); README run guide ([PR #98](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/98), #78); acceptance results 25 passed, 9 open on the device ([PR #100](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/100)); backlog and SRS evidence updated ([PR #99](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/99)); device check on an Android phone by the Implementation engineer |
| Fri, 4 Dec 2026 | Code and test freeze | Done: no code change after 1 Dec; only documentation pull requests after this date |
| Sat, 5 Dec 2026 | Evidence | Done: acceptance tests 34/34 passed after the device checks ([PR #103](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/103), [PR #104](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/104)); QA report with backend coverage 94% and mobile coverage 69% ([PR #105](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/105), merged 6 Dec); demo video recorded |
| Sun, 6 Dec 2026, 21:00 | Sprint 3 Review (45 min) | Done: MVP demonstrated; all ten stories accepted; each member presented their own work |
| Sun, 6 Dec 2026, 21:45 | Sprint 3 Retrospective (30 min) | Done (section 3.5); usability test results added the same evening ([PR #106](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/106), #75) |
| Mon, 7 Dec 2026 | Release and submission | Device-check screenshots attached to #85; all story and task issues closed (milestone `Sprint-3`: 34 closed, open only #77, #80, #86); `docs/SPRINT-3-SUBMISSION.md` and this calendar merged; `develop` merged into `main`, release `sprint3` (#80); submitted on Microsoft Teams |
| Tue, 8 Dec to Mon, 14 Dec 2026 | Buffer week | Only work moved by the mid-sprint check or the review; resubmission on Teams if needed (multiple submissions are allowed); final deadline Mon, 14 Dec |

The review and retrospective move from the routine Wednesday to Sunday, because the team target is Monday, 7 December.

### 3.4 One-week target

The team decided on Sun, 29 Nov 2026 to finish Sprint 3 by Mon, 7 Dec 2026 instead of the instructor's deadline of Mon, 14 Dec 2026. The week from 8 to 14 December is a buffer: at the mid-sprint check on 2 Dec the Scrum Master decides which late tasks, if any, move into it. Because no Sprint 3 branch had been opened by 29 Nov, the critical path (#82, #83) is the main schedule risk (IMP-08).

Result: the target was met. The critical path was merged on 30 Nov, the code was complete on 1 Dec, the stories were accepted on 5 Dec and the review was held on 6 Dec. The buffer week was not needed.

### 3.5 Sprint 3 retrospective

Held on Sun, 6 Dec 2026, after the review, with the three standard questions.

| Question | Points |
|---|---|
| What went well | The team agreed that the sprint went well. The one-week target was met: the critical path (test fixture, PostgreSQL in CI) was merged on 30 Nov, all stories were accepted on 5 Dec. The first API tests found two real bugs (#94, #95); they were fixed the same day (PR #92) and the tests passed afterwards, so CI history shows the full find-fix-verify loop. Coverage is well above the target (backend 94%, mobile 69%). Sprint 2 actions 1 and 2 (critical path first, release before the deadline) were followed. |
| What did not go well | Every member named the same problem: pull requests waited too long for review. Approved pull requests waited about a day to be merged (#91, #96), and documentation pull requests waited up to two days for approval (#103, #104). Most pull requests were still squash-merged, although Sprint 2 action 3 asked for merge commits. The screenshots of the device check (2 Dec) were attached to issue #85 only on 7 Dec. |
| Actions for the final submission | 1. A pull request is reviewed within 24 hours of opening; the author names the reviewer in the team group when opening it. 2. The author merges an approved pull request the same day, with "Create a merge commit". 3. Evidence (screenshots, videos, CI links) is attached to the issue or pull request it belongs to, not only shared in the group. 4. The Scrum Master checks open pull requests every evening and reminds the reviewer. |

---

## 4. Final phase goal, scope and dates

**Goal.** Deliver the final product: launched with one `docker compose up` command, covered by automated integration and end-to-end tests with reports, analysed with SonarQube with a technical debt report, and presented in a live demonstration and architectural defense in which every member shows and explains their own contribution.

| Phase | Start | Due | Status |
|---|---|---|---|
| Final | Tue, 8 Dec 2026 | Sun, 27 Dec 2026, 23:59 (set by the instructor); team target: Wed, 23 Dec 2026 (moved from Sun, 13 Dec, Sat, 19 Dec and Tue, 22 Dec) | Main results of F-01 to F-13 (without F-04) merged by 13 Dec; evidence completed from 15 to 20 Dec; release `final` (F-04) and submission (F-15) planned for Wed, 23 Dec |

**Starting point.** The MVP of Sprint 3 is released (`sprint3`): all first-release stories are accepted, CI runs on every pull request, backend coverage is 94% and mobile coverage 69%. The existing `docker-compose.yml` is a development setup (auto-reload, source mounts) and needs a `.env` file; there are no end-to-end tests and no static analysis yet. US-10 (#18) stays out of the first release.

### 4.1 Tasks

Issues F-01 to F-15 (#111 to #125) are in the milestone [`Final`](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3AFinal).

| Task | Work | Owner | Depends on | Due | Result |
|---|---|---|---|---|---|
| F-01 ([#111](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/111)) | One-command Docker launch: production compose, safe defaults without `.env`, migrations on start; technical debt items TB-01, TB-02 | DevOps | – | Thu, 10 Dec | Done 9 Dec ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129)) |
| F-02 ([#112](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/112)) | SonarCloud analysis in CI for backend and mobile, coverage imported, quality gate | Lead Architect (moved from DevOps on 9 Dec, IMP-12) | – | Thu, 10 Dec | Done 10 Dec ([#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130)); quality gate passed |
| F-03 ([#113](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/113)) | Clean-machine install following the README (NFR-D1); Android build for the demo; TB-04, TB-10, TB-15 | DevOps | F-01 | Fri, 11 Dec | Done 11 Dec ([#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)); NFR-D1 second machine (clean Ubuntu, GitHub Actions) and NFR-R4 restart test 19 Dec ([#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150), [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151)); the APK goes with the release (F-04) |
| F-04 ([#114](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/114)) | `develop` merged into `main` with a merge commit; tag `final` and release | DevOps (approval: Lead Architect) | all | Wed, 23 Dec (moved from 13, 19 and 22 Dec) | Open |
| F-05 ([#115](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/115)) | End-to-end tests in CI against the system started with Docker; TB-03, TB-08 | QA | F-01 | Fri, 11 Dec | End-to-end tests 11 Dec ([#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127)); TB-03 and TB-08 tests and end-to-end run on Docker Compose 18 Dec ([#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)) |
| F-06 ([#116](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/116)) | Integration, end-to-end and load test reports (NFR-P3) | QA | F-05 | Sat, 12 Dec | Reports 12 Dec ([#127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127), [#139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139)); NFR-P3 measured on 15 Dec, merged 17 Dec ([#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145)) |
| F-07 ([#117](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/117)) | Fix SonarCloud findings in backend and mobile; TB-11 | Implementation | F-02 | Fri, 11 Dec | Done 11 Dec ([#132](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/132), [#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136)) |
| F-08 ([#118](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/118)) | Emphasise the next renewal date on the card (Sprint 3 usability finding) | Implementation | – | Fri, 11 Dec | Done 11 Dec ([#135](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/135)); date wrap at large font size fixed 20 Dec ([#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)) |
| F-09 ([#119](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/119)) | C4, UML and ADRs updated to the final code ([PR #110](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/110), ADR-005, ADR-006) | Lead Architect | – | Wed, 9 Dec | Done 9 Dec ([#110](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/110)); deployment diagram and C4 updated to the final code ([#143](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/143)) |
| F-10 ([#120](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/120)) | Technical debt report ([PR #109](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/109), items TB-01 to TB-15, TB-16 added on 12 Dec); SonarCloud results added after F-02 | Lead Architect | F-02, F-07 | Sat, 12 Dec | Done 13 Dec, one day late ([#109](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/109), [#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)); NFR-P3 note 17 Dec ([#148](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/148)); TB-03 and TB-08 marked fixed 20 Dec ([#153](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/153)) |
| F-11 ([#121](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/121)) | Architectural defense presentation | Lead Architect | F-09 | Sat, 12 Dec | Done 13 Dec, one day late ([#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)) |
| F-12 ([#122](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/122)) | Final SRS and backlog with evidence links; SUS questionnaire (NFR-U2) | Product Owner | – | Fri, 11 Dec | Done 12 Dec, one day late ([#133](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/133), [#138](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/138)); final NFR results 20 Dec ([#146](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/146)); NFR-U3 large-font check 20 Dec, merged 23 Dec ([#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156)) |
| F-13 ([#123](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/123)) | Final acceptance check (AT-01 to AT-34) and demo script | Product Owner | F-07 | Sat, 12 Dec | Done 11 Dec, one day early ([#137](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/137)); final numbers of the demo script 17 Dec ([#147](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/147)) |
| F-14 ([#124](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/124)) | Final schedule, contribution summary per member | Scrum Master | – | Wed, 9 Dec (schedule), Sun, 13 Dec | Schedule 9 Dec ([#126](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/126)); contribution summary and presentation plan opened 13 Dec, updated 23 Dec ([#142](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/142)) |
| F-15 ([#125](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/125)) | `docs/FINAL-SUBMISSION.md` and submission on Microsoft Teams | Scrum Master | all | Wed, 23 Dec (moved from 13, 19 and 22 Dec) | Open: submission file in [#159](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/159) |

Technical debt items with priority Low that are not listed above (TB-09, TB-12, TB-13, TB-14) are kept as known debt in the report (F-10).

**Critical paths.** F-01 → F-05 → F-06 (tests and reports) and F-02 → F-07 → F-10 (static analysis and technical debt). F-01 and F-02 must be merged by Thursday, 10 December (IMP-12).

### 4.2 Final calendar

| Date (TRT, UTC+3) | Event | Expected result | What happened |
|---|---|---|---|
| Mon, 7 Dec 2026 | Final planning | Task list shared with the team; Sprint 3 submitted the same evening | Done |
| Tue, 8 Dec 2026 | First results | F-09 ([PR #110](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/110)) and F-10 ([PR #109](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/109)) opened by the Lead Architect | Done |
| Wed, 9 Dec 2026 | Plan shortened and setup | Team target moved to Sun, 13 Dec (buffer until 27 Dec); F-02 moved to the Lead Architect; milestone `Final`, issues F-01 to F-15 (#111 to #125) and this section | Done; F-01 ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129)), F-02 ([#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128)), F-09 and F-10 merged the same evening |
| Thu, 10 Dec 2026, 21:00 | Check (20 min) | F-01 and F-02 merged; #109 and #110 merged; F-05 and F-07 started | Status at the check: F-02 completed ([#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130)); load test passed on the repeat run; F-07 and F-08 not started yet |
| Fri, 11 Dec 2026 | Tests, fixes, code freeze | End-to-end tests (F-05), SonarCloud fixes (F-07), F-08, clean-machine install (F-03), SRS, backlog and SUS (F-12); only bug fixes after the evening | F-03, F-05, F-07, F-08 and F-13 merged; SUS results ([#133](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/133)); last code change [#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136) at 16:06 |
| Sat, 12 Dec 2026 | Reports and preparation | Test reports (F-06), technical debt report with SonarCloud results (F-10), defense slides (F-11), acceptance check and demo script (F-13) | F-06 ([#139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139)) and F-12 ([#138](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/138)) merged; F-10 and F-11 opened late in the evening ([#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)) |
| Sat, 12 Dec 2026 | Final retrospective | What went well, what to improve; actions for the defense | Held; results in section 4.4 |
| Sun, 13 Dec 2026 | Release and submission | `develop` merged into `main`, release `final` (F-04); `FINAL-SUBMISSION.md` (F-15); submitted on Microsoft Teams | F-10 and F-11 merged ([#141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141)); contribution summary (F-14); release and submission moved to Sat, 19 Dec |
| Tue, 15 Dec 2026 | Buffer | NFR-P3 measurement; last update of the architecture documents | Daily job with 10,000 subscriptions: 16.5 s (target 60 s); [#143](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/143) and [#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145) opened |
| Thu, 17 Dec 2026 | Buffer | Review and merge of open documents | [#145](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/145), [#147](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/147) and [#148](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/148) merged |
| Sat, 19 Dec 2026 | Release and submission (second date) | `develop` merged into `main`, release `final`; `FINAL-SUBMISSION.md`; submitted on Microsoft Teams | Missed: reviews were still open. Evidence merged instead: [#143](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/143), [#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149), [#150](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/150), [#151](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/151), [#152](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/152) |
| Sun, 20 Dec 2026 | Last evidence | NFR results, technical debt report, large-font check | [#146](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/146), [#153](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/153) and [#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155) merged; [#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156) opened |
| Tue, 22 Dec 2026 | Release and submission (third date) | Open reviews merged; `develop` merged into `main`, release `final` with the APK (F-04); `FINAL-SUBMISSION.md` (F-15); submitted on Microsoft Teams | Missed: reviews were still open. [#156](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/156) merged after midnight; final fixes [#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160) opened |
| Wed, 23 Dec 2026 | Release and submission (new date) | [#142](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/142), [#159](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/159) and [#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160) merged; `develop` merged into `main`, release `final` with the APK (F-04); submitted on Microsoft Teams (F-15) | Planned |
| Until Sun, 27 Dec 2026, 23:59 | Buffer and deadline | Live demonstration and defense; resubmission on Teams if needed (multiple submissions are allowed) | Defense preparation |

The Sprint 3 retrospective actions (section 3.5) apply in the final phase: a pull request is reviewed within 24 hours, an approved pull request is merged the same day with a merge commit, and evidence is attached to its issue or pull request.

### 4.3 Final phase results (23 December 2026)

| Area | Result | Evidence |
|---|---|---|
| One-command launch | Backend and database start with `docker compose up -d --build`; no `.env` file needed, `JWT_SECRET` generated on first start | [README](../../README.md), [clean install and APK](../devops/clean-install-and-apk.md) |
| CI | Five jobs on every pull request and on `develop`: `openapi-lint`, `backend-test`, `api-e2e`, `mobile-lint`, `sonarcloud` | `.github/workflows/ci.yml` |
| Tests | Backend 311 tests, 0 failed, 97% line coverage, including the scheduler and concurrency tests ([#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)); mobile 186 tests, 70% line coverage (185 tests and 70.2% on 11 Dec, one test added on 20 Dec, [#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)); 15 end-to-end scenarios against the system started with Docker Compose | [Final acceptance check](../qa/acceptance-test-results-sprint-3.md), [test report](../qa/final-integration-e2e-load-test-report.md) |
| Load test and daily job | k6, 20 virtual users for 5 minutes, 35,145 requests, 0% failed; all seven p95 targets met on the repeat run. Daily job over 10,000 active subscriptions in 16.5 s (target 60 s), 0 failures | [Test report](../qa/final-integration-e2e-load-test-report.md) |
| Static analysis | SonarCloud quality gate passed on `develop`; security, reliability and maintainability rated A with 0 open and 0 accepted issues; 80.6% coverage, 1.0% duplication (`develop` at `c2eb336`, 23 Dec) | [SonarCloud](https://sonarcloud.io/dashboard?id=AbonelikVeFaturaHatirlatici_abonelik-ve-fatura-hatirlatici&branch=develop), [technical debt report](../architecture/teknik-borc-raporu.md) |
| Technical debt | 16 items: 8 fixed, 1 partly fixed, 7 open; 5 of the open items left on purpose for after the submission | [Technical debt report](../architecture/teknik-borc-raporu.md) |
| Acceptance and usability | 34 of 34 acceptance scenarios pass; SUS mean 91.0 (5 participants) | [Acceptance results](../qa/acceptance-test-results-sprint-3.md), [SUS](../qa/sus-survey-sprint-3.md) |
| Non-functional evidence | Clean install on two machines (Windows 12.4 s, Ubuntu 39 s; NFR-D1); 3 of 3 restarts without data loss (NFR-R4); large-font check with one fix (NFR-U3) | [NFR](../product/07-nonfunctional-requirements.md) |
| Architecture | C4, UML, database schema and ADR-001 to ADR-006 match the final code; defense presentation in Turkish and English | [`docs/architecture`](../architecture/), [`docs/adr`](../adr/) |
| Contributions | Contribution of every member and the presentation order | [Contribution summary](final-contribution-summary.md) |

**Schedule.** Of the twelve work items before the release (F-01 to F-13 without F-04), nine were merged on or before their due date, F-13 one day early; F-10, F-11 and F-12 were merged one day late. The release (F-04) and the submission (F-15) missed the team targets of 13, 19 and 22 December, because reviews of documentation pull requests stayed open (the same problem as IMP-10); they moved to Wednesday, 23 December, within the deadline of 27 December. The code freeze of Friday, 11 December held: after the last code change ([#136](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/136), 16:06) application changes were limited to tests ([#149](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/149)), one layout fix from the large-font check ([#155](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/155)) and three small fixes found in the last review ([#160](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/160): amount limit on the phone, reminder order, daily job log). Each member prepares their part of the presentation with the checklist in the [contribution summary](final-contribution-summary.md), section 5.

### 4.4 Final retrospective

The team reviewed the final phase on Saturday, 12 December 2026. The members agreed that the phase went well overall. Where the workload became difficult, tasks were redistributed within the team (for example, F-02 was moved from the DevOps engineer to the Lead Architect, IMP-12), and every member completed their own tasks promptly. The schedule results are given in section 4.3.

---

## 5. Course milestones

| Milestone | Start | Due | Course week | Weight | Focus |
|---|---|---|---|---|---|
| Sprint 1 | Thu, 22 Oct 2026 | Thu, 5 Nov 2026 | Week 2 | 15% | Project foundation and contract first (section 1.1). |
| Sprint 2 | Fri, 6 Nov 2026 | **Tue, 24 Nov 2026** | Week 5 | 20% | Detailed requirements (SRS), non-functional requirements, Figma prototypes and user flows, C4 model and UML architecture, and the Android application skeleton (T-05, issue #23). |
| Sprint 3 | Fri, 27 Nov 2026 | **Mon, 14 Dec 2026** | Week 8 | 25% | First working MVP (stories US-01 to US-09 and US-11), a GitHub Actions pipeline and automated unit tests with at least 50% code coverage (section 3). |
| Final submission | Tue, 8 Dec 2026 | **Sun, 27 Dec 2026** | Week 10 | 40% | (section 4) Live product started with one `docker-compose` command, integration and end-to-end test report, SonarQube report, live demonstration and architectural defense. |

Week numbers and weights are taken from the course project specification. The calendar dates are computed from the Sprint 1 due date (5 Nov 2026, end of Week 2), so that each sprint ends on a Thursday of the week named in the specification. Exception: the instructor set the Sprint 2 submission deadline to Tuesday, 24 November 2026; the earlier computed date (26 November) is no longer valid (IMP-07). The instructor set the Sprint 3 deadline to Monday, 14 December 2026, instead of the computed Thursday, 17 December (IMP-09). The instructor set the final deadline to Sunday, 27 December 2026, 23:59, instead of the computed Thursday, 31 December (IMP-11).

---

## 6. Ceremonies and meeting routine

All six team members attend every ceremony. Synchronous meetings run on Google Meet. Asynchronous updates go to the team WhatsApp group and to comments on the GitHub issues.

### 6.1 Sprint 1 calendar

The dates below are the planned schedule.

| Ceremony | Date and time (TRT, UTC+3) | Duration | Purpose and output |
|---|---|---|---|
| Sprint 1 Planning | Thu, 22 Oct 2026, 20:00 | 60 min | Define the sprint scope, break down tasks T-01 to T-06 (#19 to #24) and stories US-01 to US-10 (#9 to #18), assign owners, check the Definition of Ready. |
| Backlog and Contract Sync | Wed, 28 Oct 2026, 21:00 | 30 min | Align the acceptance criteria of US-01 to US-10 with the operations in `api/openapi.yaml`, the reminder rules in ADR-002 and the task dependencies. |
| Sprint 1 Review | Wed, 4 Nov 2026, 21:00 | 45 min | Check all six deliverables against the course rubric, confirm the CI checks `backend-test` and `openapi-lint`, and complete `docs/SPRINT-1-SUBMISSION.md`. |
| Sprint 1 Retrospective | Wed, 4 Nov 2026, 21:45 | 30 min | What went well, what to improve, concrete actions for Sprint 2 (for example workload balance between mobile and backend, risk R1 in the proposal). |

### 6.2 Recurring routine

| Ceremony | When | Duration | Channel |
|---|---|---|---|
| Sprint Planning (Sprint 2 and later) | Thursday evening of the previous sprint's due date, 20:00; the sprint starts on Friday | 60 min | Google Meet |
| Daily stand-up, synchronous | Tue, Thu, Sat, 21:00 | 15 min | Google Meet |
| Daily stand-up, asynchronous | Mon, Wed, Fri, written update by 21:00 | 5 min | WhatsApp or GitHub issue comment |
| Sprint Review | Wednesday before the due date, 21:00 | 45 min | Google Meet |
| Sprint Retrospective | Same Wednesday, right after the review | 30 min | Google Meet |

Sunday has no scheduled stand-up.

### 6.3 Rules

1. **Stand-up questions.** What did I complete since the last check-in (issue or pull request)? What will I do next? Is anything blocking me?
2. **Blockers.** A blocker raised in a stand-up is labelled `blocked` on its GitHub issue and recorded in the impediment log (section 7) by the Scrum Master.
3. **Planning.** The Product Owner presents the prioritized backlog. The team checks dependencies (Lead Architect's notes on the issues, ADR-002, `api/openapi.yaml`), confirms the story points by planning poker, and assigns each story to an owner (GitHub assignee). The backlog owner column is updated afterwards to match the GitHub assignees.
4. **Definition of Ready and Definition of Done.** See [backlog section 6](../product/06-product-backlog.md).
5. **Review.** Every pull request needs at least one approval from a teammate who is not the author and passing required checks before it is merged into `develop`.

---

## 7. Impediment log

Blockers are tracked with the `blocked` label on GitHub issues and recorded here.

| ID | Date reported | Reported by | Area | Impediment | Resolution or action plan | Owner | Status |
|---|---|---|---|---|---|---|---|
| IMP-01 | 2026-10-28 | Whole team | Repository and CI (T-02) | Branch protection and required status checks (`backend-test`, `openapi-lint`) had to be enforced on `main` and `develop`. | Rulesets and peer-review merge requirements configured and verified. | `@ybyaman`, `@AhmeTalhAkyol` | Resolved |
| IMP-02 | 2026-10-31 | `@ynessakar` | Process (T-06) | Milestone tracking of the setup tasks (T-01 to T-06) and the backlog stories (US-01 to US-10) had to be aligned. | Tasks and stories linked to the `Sprint-1` milestone, so that both appear in one milestone view. | `@ynessakar`, `@ybyaman` | Resolved |
| IMP-03 | 2026-10-31 | `@ybyaman` | Repository | The repository had to move to the `AbonelikVeFaturaHatirlatici` organization; documents still pointed to the old address. | Repository moved; links in the Git-Flow document, the proposal and the submission file updated. | `@ybyaman` | Resolved |
| IMP-04 | 2026-10-31 | `@ybyaman` | Requirements (US-08) | The reminder late-addition rule in the product documents differed from ADR-002 (catch-up behaviour). | Decision `D-02` rewritten to follow ADR-002 and merged with PR #35. | `@zsudedeveli`, `@ybyaman` | Resolved |
| IMP-05 | 2026-10-31 | `@ybyaman` | Workload (T-05) | Backend and mobile implementation rest on a single member (`@Faldozn`); bottleneck risk. | Proposed, to be confirmed at Sprint 2 planning: the Architect and the DevOps engineer support the core backend endpoints in Sprint 2 and Sprint 3. Sprint 2 update: the Figma prototype moved to the Product Owner and the Expo project setup to DevOps, so that the Implementation engineer works only on T-05. Sprint 3 update: the backend API was delivered in PR #65; the API tests are shared between QA and the Architect, and the CI work goes to DevOps, so that the Implementation engineer works on the mobile app only. Final update: the Implementation engineer delivered F-07 and F-08 on 11 Dec ([#132](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/132), [#135](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/135)); the risk did not delay the final. | `@ybyaman`, `@AhmeTalhAkyol` | Resolved |
| IMP-06 | 2026-11-18 | `@ynessakar` | Mobile setup (T-05) | The Expo project setup in `mobile/`, planned to be merged by 17 Nov 2026, has not started. The Android skeleton (T-05, #23) cannot start without it. | DevOps sets up the Expo TypeScript project with lint and type checks by 19 Nov 2026. Done: [PR #64](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/64) (Expo scaffold and `mobile-lint` CI check) merged on 19 Nov 2026. | `@AhmeTalhAkyol`, `@Faldozn` | Resolved |
| IMP-07 | 2026-11-18 | `@ynessakar` | Schedule | The Sprint 2 due date in this document (26 Nov) differed from the instructor's deadline (24 Nov). | Calendar, review and retrospective dates moved to the 24 Nov deadline (section 2.2); milestone `Sprint-2` set to 24 Nov. | `@ynessakar` | Resolved |
| IMP-08 | 2026-11-27 | `@ynessakar` | Testing and CI (Sprint 3) | The API operations are not tested against a database: the existing 75 backend tests cover pure functions, schemas and error messages only, and the `backend-test` CI job has no database. The API tests of US-01 to US-09 and the coverage target cannot start. | Test database fixture by the Architect ([#82](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/82)) and PostgreSQL service in CI by DevOps ([#83](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues/83)), both due Mon, 30 Nov 2026. The fixture skips database tests when PostgreSQL is not reachable, so #83 must also set `REQUIRE_TEST_DB=1` in CI; otherwise the tests are skipped and do not count towards coverage. 29 Nov: fixture ready in PR #89; #83 not started. 30 Nov: resolved, fixture merged (PR #89) and PostgreSQL service with `REQUIRE_TEST_DB=1` added to CI (PR #97); database tests run in CI from this date. | `@ybyaman`, `@AhmeTalhAkyol` | Resolved |
| IMP-09 | 2026-11-27 | `@ynessakar` | Schedule | The Sprint 3 due date in this document (17 Dec) differed from the instructor's deadline (14 Dec). | Sprint 3 calendar built around 14 Dec, with a team target of 7 Dec (sections 3.3 and 3.4); milestone `Sprint-3` set to 14 Dec. | `@ynessakar` | Resolved |
| IMP-10 | 2026-12-03 | `@ynessakar` | Review flow (Sprint 3) | Approved pull requests waited about a day to be merged, and documentation pull requests waited up to two days for approval (#91, #96, #103, #104). | Daily reminders in the team group; reviewers named per pull request (CODEOWNERS). Retrospective actions for the final (section 3.5). | `@ynessakar` | Resolved (all merged by 6 Dec) |
| IMP-11 | 2026-12-07 | `@ynessakar` | Schedule | The final due date in this document (31 Dec) differed from the instructor's deadline (27 Dec). | Final calendar built around 27 Dec (section 4.2); milestone `Final` set to 27 Dec. | `@ynessakar` | Resolved |
| IMP-12 | 2026-12-07 | `@ynessakar` | Workload and dependencies (final) | DevOps owns both items on the critical paths (F-01 Docker, F-02 SonarCloud) plus F-03 and F-04; a delay would block the end-to-end tests, the SonarCloud fixes and the technical debt report. | F-01 and F-02 due first (10 Dec). On 9 Dec F-02 was moved to the Lead Architect, who had finished F-09 and F-10; if F-03 is late, the Implementation engineer takes the Android build. Result: F-01 merged on 9 Dec ([#129](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/129)), F-02 on 10 Dec ([#128](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/128), [#130](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/130)), F-03 on 11 Dec ([#131](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/131)); the end-to-end tests and the SonarCloud fixes were not blocked. | `@AhmeTalhAkyol`, `@ybyaman`, `@ynessakar` | Resolved |

---

## 8. Evidence and related documents

- Sprint 1 submission document: [`docs/SPRINT-1-SUBMISSION.md`](../SPRINT-1-SUBMISSION.md)
- Sprint 2 submission document: [`docs/SPRINT-2-SUBMISSION.md`](../SPRINT-2-SUBMISSION.md)
- Team roles and RACI matrix: [`04-team-roles-and-raci.md`](./04-team-roles-and-raci.md)
- Git-Flow and repository workflow: [`05-git-flow-and-repository-workflow.md`](./05-git-flow-and-repository-workflow.md)
- Product backlog: [`06-product-backlog.md`](../product/06-product-backlog.md)
- Decision log: [`decision-log.md`](../product/decision-log.md)
- Product Owner documents: [PR #35](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/35)
- Repository: <https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici>
- Sprint 1 milestone (issues #9 to #24): [Sprint-1](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-1)
- Sprint 2 milestone (issues #23, #57 to #63): [Sprint-2](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-2)
- Sprint 2 pull requests: [#64](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/64) (Expo scaffold and mobile CI), [#54](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/54) (C4), [#55](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/55) (UML), [#56](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/56) (SRS, NFR, backlog, user flows)
- Sprint 3 milestone (issues #9 to #17, #69, #74 to #80, #82 to #86): [Sprint-3](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3ASprint-3)
- Sprint 3 acceptance test results: [`acceptance-test-results-sprint-3.md`](../qa/acceptance-test-results-sprint-3.md) ([PR #81](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/81))
- Final milestone (issues F-01 to F-15): [Final](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/issues?q=is%3Aissue+milestone%3AFinal)
- Final contribution summary and presentation plan: [`final-contribution-summary.md`](final-contribution-summary.md)
- Final demo script: [`demo-script-final.md`](../qa/demo-script-final.md) ([PR #137](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/137))
- Final integration, end-to-end and load test report: [`final-integration-e2e-load-test-report.md`](../qa/final-integration-e2e-load-test-report.md) ([PR #127](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/127), [PR #139](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/139))
- Technical debt report and SonarCloud results: [`teknik-borc-raporu.md`](../architecture/teknik-borc-raporu.md) ([PR #141](https://github.com/AbonelikVeFaturaHatirlatici/abonelik-ve-fatura-hatirlatici/pull/141))
- Architectural defense presentation: [Turkish](../architecture/F-11-savunma-sunumu-tr.pdf), [English](../architecture/F-11-defense-presentation-en.pdf)
