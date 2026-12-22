# Demo Script for the Final Demonstration (F-13)

**Owner:** Zeynep Sude Develi (`zsudedeveli`), Product Owner · **Status:** final text of 15 December 2026, test numbers updated on 22 December 2026 (backend and end-to-end: `develop` at `f9ebd70`; mobile: after PR #155); the presenter order is set in the contribution summary (F-14)
**Related:** [acceptance test results](acceptance-test-results-sprint-3.md) · [README](../../README.md) · [clean install and APK](../devops/clean-install-and-apk.md)

Length: about 12 minutes of demonstration. Suggested presenters are proposals; the Scrum Master fixes the final order in the contribution summary (F-14).

## 1. Before the demonstration (checklist)

| # | Check | Who |
|---|---|---|
| 1 | Backend and database started with `docker compose up -d --build`; `docker compose ps` shows the services healthy | DevOps |
| 2 | Android phone or emulator with the app installed (APK or Expo Go) and connected to the backend (`EXPO_PUBLIC_API_BASE_URL`) | Implementation |
| 3 | Two e-mail addresses ready for two accounts (A and B), never used before | PO |
| 4 | A terminal in the project root, ready to run the reminder job (step 8) | DevOps |
| 5 | Screen of the phone is mirrored or filmed; notifications and battery saver are off | Implementation |
| 6 | Fallback: the recorded demo video of the MVP and the screenshots in issue #85 are open in a tab | PO |

## 2. Script

| Step | What is shown | What to do on the screen | What to say (short) | Presenter (suggested) |
|---|---|---|---|---|
| 1 | The problem and the product | Slide or first screen of the app | "People forget subscription renewals. The app tracks them and reminds 3 days and 1 day before." | PO |
| 2 | One command start | Terminal: `docker compose up -d --build`, then `docker compose ps` | "The whole backend and the database start with one command." | DevOps |
| 3 | Register and log in (US-01, US-02) | Register account A, log out, log in again | "Passwords need at least 8 characters; errors are in Turkish and say what to fix." Show one wrong-password error. | Implementation |
| 4 | Add a subscription (US-03) | Add "Netflix, 229,99 TL, monthly, start date chosen in step 8's rule" | "The amount is typed in lira; the server stores kuruş." | Implementation |
| 5 | List, detail and next renewal date (US-04, US-07) | Open the list, then the detail of Netflix | "The card shows the next renewal date and the days left." | Implementation |
| 6 | Add a second subscription (yearly) | Add a yearly one, show both in the list | "Monthly and yearly cycles are supported." | Implementation |
| 7 | Data separation (US-09, AT-28) | Log in as account B: the list and reminders of A are not visible | "Every user sees only their own data." | QA |
| 8 | Reminders (US-08, US-09) | In the terminal run the reminder job (see section 3), then open the **Hatırlatmalar** tab | "Reminders are created by a daily job at 09:00. For the demo we start it by hand." | DevOps and Implementation |
| 9 | Remove from tracking (US-05) | Remove Netflix, read the dialog "Servisteki gerçek aboneliğiniz iptal edilmez", confirm | "Removing does not cancel the real subscription. Old reminders stay, no new ones are created." | PO |
| 10 | End the session (US-11) | Log out | "The token is deleted from the phone." | Implementation |
| 11 | Quality evidence | Open the CI run, the coverage summary, the SonarCloud result, the test reports | "Backend coverage 97% with 311 tests, mobile 70% with 186 tests. The SonarCloud quality gate passes. The 15 end-to-end scenarios run in CI, and the k6 load test meets all response-time targets." | QA and DevOps |
| 12 | Requirements and acceptance | Open the acceptance results | "34 of 34 acceptance tests pass; usability: add a subscription in about 30 s, SUS 91.0." | PO |

## 3. Reminder step (step 8)

The job creates a reminder only when a subscription renews in exactly 3 or 1 days. So the subscription of step 4 must have its next renewal 3 days after the demonstration day.

- Rule: the next renewal of a monthly subscription is the start date plus one month (the start date must be in the future or the same cycle day, see FR-06). Choose the start date so that start date plus one month falls 3 days after the demo day.
- Example: demonstration on 26.12.2026, wanted renewal 29.12.2026, start date 29.11.2026 (check on the card that the next renewal shows 29.12.2026 with "3 gün kaldı").
- Command (from the project root):
  `docker compose exec api python -c "from app.services.reminder_job import run_daily_reminder_job; from app.infra.notifier import MockNotifier; print(run_daily_reminder_job(MockNotifier()))"`
- Expected output: `generated=1, sent=1, failed=0`. Then open the **Hatırlatmalar** tab and pull to refresh.

## 4. If something fails

| Problem | Action |
|---|---|
| App cannot reach the backend | Check the IP address in `EXPO_PUBLIC_API_BASE_URL` and the Wi-Fi; restart Expo with `npx expo start -c`; otherwise switch to the video |
| No reminder appears | Check the card shows 3 days left; run the job again; otherwise show the screenshots of issue #85 |
| Registration fails | Use the second prepared e-mail address |

## 5. Before the live demonstration (26 December)

- Run all steps once on the final build and tick them off.
- If the numbers in step 11 changed after a later merge, update them from the last green CI run and the SonarCloud panel.
