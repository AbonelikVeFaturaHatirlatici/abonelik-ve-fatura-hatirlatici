# Acceptance Test Results: Sprint 3 (MVP)

**Owner:** Zeynep Sude Develi (`zsudedeveli`), Product Owner · **Support:** Nadir Efe Taşkıran (`nadirtaskiran`), QA
**Scenarios:** AT-01 to AT-34, defined in [06-product-backlog.md](../product/06-product-backlog.md) and traced in [03-requirements.md](../product/03-requirements.md)
**Tested version:** `develop` at commit `52b918d` (after PR #96) · **Test date:** 1 December 2026 · **Environment:** backend: pytest against PostgreSQL 16 (same setup as the CI job `backend-test`); mobile: Jest. Device checks: Android phone with the mobile app connected to the real backend (Docker Compose), screenshots of Emre Alay, 2 December 2026. The reminder job was run with simulated dates (for example 4 December 2026) to show reminders.

## 1. How to fill in this table

- **Method:** `API` = call the operation (for example in the Swagger page `/docs`); `App` = use the mobile app; `Job` = run the reminder job; `Unit test` = covered by an automated test (write the test file name in Evidence).
- **Result:** write `Pass`, `Partial`, `Fail` or `Not run`. `Partial` means the automated part passes and the manual step on a device or emulator is still open.
- **Evidence:** a short note, a screenshot name, or the issue number of the bug opened for a `Fail`.

## 2. Results

| AT | User story | Scenario (expected result) | Method | Result | Tester | Evidence / bug issue |
|---|---|---|---|---|---|---|
| AT-01 | US-01 | Valid email and password (8+ chars) → 201, account created, password hashed | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-02 | US-01 | Invalid email, short password or missing field → 400 with {code, message} | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-03 | US-01 | Email already registered (case-insensitive) → 409, no second account | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-04 | US-02 | Valid credentials → 200 with a JWT | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-05 | US-02 | Wrong password and unknown email → 401 with the same message | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-06 | US-02 | Malformed login body → 400 | API | Pass | Automated (pytest) | `test_auth_api.py` (invalid and malformed login body → 400) |
| AT-07 | US-02 | GET /subscriptions, POST /subscriptions, GET /reminders without token → 401 | API | Pass | Automated (pytest) | `test_auth_api.py` |
| AT-08 | US-03 | Netflix, 22999 kuruş, monthly, valid start date → 201 with nextRenewalDate | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-09 | US-03 | Amount 0/negative, empty name, 101-char name, weekly, missing or out-of-range start date → 400 | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-10 | US-04 | GET /subscriptions/{id} of another user or unknown id → 404 (not 403) | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-11 | US-04 | List shows only the caller's subscriptions with name, amount, period, next renewal date, reminders | API + App | Pass | Automated (pytest) + device | API: `test_subscriptions_api.py`. Device: list shows name, amount, period, next renewal, last reminder; a second test account sees an empty list (screenshots of Emre Alay, 2 Dec 2026). |
| AT-12 | US-06 | Active 'Netflix / monthly' exists; adding 'netflix / monthly' → 409, nothing created | API + App | Pass | Automated (pytest) + device | API: `test_subscriptions_api.py`. Device: S4 shows "Bu servis ve periyot için aktif bir abonelik zaten var." (screenshot, 2 Dec 2026). |
| AT-13 | US-06 | Same service with period yearly → 201 | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-14 | US-06 | Another user adds the same service and period → 201 | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-15 | US-06 | After removal, the same service and period can be added again → 201 | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-16 | US-05 | Cancel an active owned subscription → 200, status cancelled; app shows the 'provider not cancelled' warning | API + App | Pass | Automated (pytest) + device | API: `test_subscriptions_api.py`. Device: confirm dialog "Servisteki gerçek aboneliğiniz iptal edilmez.", then the card shows "Takipten çıkarıldı" (screenshots, 2 Dec 2026). |
| AT-17 | US-05 | Cancel twice → 409; unknown or foreign id → 404 | API | Pass | Automated (pytest) | `test_subscriptions_api.py` |
| AT-18 | US-07 | Monthly, start 31 Jan 2027 → 28 Feb 2027, then 31 Mar 2027 | API / Unit test | Pass | Automated (pytest) | `test_renewal_api.py` |
| AT-19 | US-07 | Monthly, start 31 Jan 2028 (leap year) → 29 Feb 2028, then 31 Mar 2028 | API / Unit test | Pass | Automated (pytest) | `test_renewal_api.py` |
| AT-20 | US-07 | Yearly, start 29 Feb 2028 → 28 Feb 2029, 2030, 2031, then 29 Feb 2032 | API / Unit test | Pass | Automated (pytest) | `test_renewal_api.py` |
| AT-21 | US-07 | Monthly, start 31 Jan, consecutive months → 31 Mar, 30 Apr, 31 May (no drift) | API / Unit test | Pass | Automated (pytest) | `test_renewal_api.py` |
| AT-22 | US-08 | Job on renewalDate − 3 → one 3-day reminder with status sent_mock | Job / Unit test | Pass | Automated (pytest) | `test_reminder_job.py`, `test_reminders.py` |
| AT-23 | US-08 | Job on renewalDate − 1 → one 1-day reminder | Job / Unit test | Pass | Automated (pytest) | `test_reminders.py` |
| AT-24 | US-08 | Job run twice for the same date → no duplicate rows | Job / Unit test | Pass | Automated (pytest) | `test_reminders.py` |
| AT-25 | US-08 | Subscription added 2 days before renewal → only the 1-day reminder | Job / Unit test | Pass | Automated (pytest) | `test_reminders.py` |
| AT-26 | US-05 / US-08 | Cancel, then run the job in the reminder window → no new reminder; earlier reminders stay visible | Job + App | Pass | Automated (pytest) + device | Job and API: `test_reminder_job.py`, `test_reminders_api.py`. Device: after Netflix was removed from tracking, S5 still lists its reminder, and the card shows "Son hatırlatma"; the job run for 4 Dec 2026 generated 0 new reminders (simulated date, screenshots and terminal output of Emre Alay, 2 Dec 2026). |
| AT-27 | US-08 | After the renewal date passes, the next cycle gets its own two reminders | Job / Unit test | Pass | Automated (pytest) | `test_reminder_job.py`, `test_reminders.py` |
| AT-28 | US-09 | Only the caller's reminders, newest remindOn first; no token → 401 | API + App | Pass | Automated (pytest) + device | API: `test_reminders_api.py`. Device: S5 shows the newest reminder first (Spotify 03.12 above Netflix 02.12). A second test account (no subscriptions) sees an empty subscription list (screenshot, 2 Dec 2026); Emre Alay confirmed that its Reminders tab is empty too (no separate screenshot). |
| AT-29 | US-09 | POST, PUT, PATCH, DELETE on /reminders → 405 | API | Pass | Automated (pytest) | `test_reminders_api.py` |
| AT-30 | US-08 | Added after 09:00 on its 3-day date → made up at next run; after 09:00 on its 1-day date → no catch-up; thresholds before the add date are never created | Job / Unit test | Pass | Automated (pytest) | `test_reminder_job.py`, `test_reminders.py` |
| AT-31 | US-11 | 'Çıkış Yap': token deleted, S1 shown, back button does not return to list, no server call | App | Pass | Automated (Jest) + device | `AuthContext.test.tsx`. Device: after "Çıkış Yap" the sign-in screen S1 is shown (screenshot, 2 Dec 2026). Back-button behaviour not captured. |
| AT-32 | US-11 | Any call returns 401 → token deleted, S1 shown, message 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.' | App | Pass | Automated (Jest) + device | `AuthContext.test.tsx`, `AuthScreen.test.tsx`. Device: S1 shows "Oturumunuz sona erdi. Lütfen tekrar giriş yapın." (screenshot, 2 Dec 2026). |
| AT-33 | US-03 | Amount typed in lira (229,99 or 229.99) is sent as 22999 | App | Pass | Automated (Jest) + device | `validation.test.ts`. Device: "89,99" typed on S4 is shown as "89,99 ₺ / ay" in the list (screenshots, 2 Dec 2026). |
| AT-34 | US-03 | Amount with more than 2 decimals, zero, negative or not a number is rejected on the device; nothing is sent | App | Pass | Automated (Jest) + device | `validation.test.ts`. Device: "1,150" is rejected with "Tutarda en fazla iki ondalık basamak olabilir." (screenshot, 2 Dec 2026). |

## 3. Summary

| Item | Value |
|---|---|
| Scenarios passed | 34 of 34 (25 by automated tests alone; 9 by automated tests plus device checks; backend run: 288 passed, 6 skipped, coverage 94%; mobile run: 153 passed) |
| Scenarios failed | 0 |
| Scenarios partial | 0 |
| User stories accepted by the Product Owner | US-01 to US-09 and US-11 (all their scenarios pass). The decision is written in section 4. |

## 4. Product Owner decision

The Product Owner accepts US-01 to US-09 and US-11 for the MVP: all 34 acceptance scenarios pass, 25 by automated tests alone and 9 by automated tests plus checks on an Android device with the real backend. The reminder job was shown with simulated dates because real reminder dates are in the future. US-10 (snooze) is deferred by decision and is not part of the first release. One gap is recorded: the Reminders tab of the second test account was confirmed by the team but not captured in a separate screenshot.

## 5. Final check (task F-13, 11 December 2026)

The 34 scenarios were checked again on the final build, after the last code changes of the final stage (SonarCloud fixes F-07, renewal date emphasis on the card F-08, test dependency clean-up TB-11).

| Item | Value |
|---|---|
| Build | `develop` at commit `fc5dc72` (11 December 2026, 16:06) |
| Backend tests (pytest, PostgreSQL 16) | 306 passed, 0 failed; line coverage 95% |
| Mobile tests (Jest) | 185 passed in 18 suites, 0 failed; line coverage 70.2% |
| Device check | The Product Owner reported on 11 December 2026 that the application works as expected on the final build: register, log in, add, list, detail, remove from tracking, reminders, log out. No defect was found. |
| Changed since the Sprint 3 results | The renewal date on the subscription card is now large and bold with a separate "days left" label (F-08, PR #135). The scenarios AT-10 and AT-11 (list and detail) still pass. |
| Result | **34 of 34 scenarios still pass.** No new defect; the Product Owner's decision in section 4 stands. |

Limits: the device check of this final build is the report of the Product Owner and has no new screenshots; the screenshots of the first device check (2 December 2026) are in issue #85. The test runs above were done by the Product Owner's session on a clean checkout of the commit named above; the CI run on `develop` is the authoritative record.
