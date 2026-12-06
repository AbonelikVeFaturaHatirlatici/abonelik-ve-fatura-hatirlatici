# Usability Test Record: Working Application (Sprint 3)

**Owner:** Zeynep Sude Develi (`zsudedeveli`), Product Owner · **Support:** Nadir Efe Taşkıran (`nadirtaskiran`), QA
**Date of the sessions:** 6 December 2026
**Guide:** [usability-test-sprint-3-guide.md](usability-test-sprint-3-guide.md) · **Previous test:** [usability-test-sprint-2.md](usability-test-sprint-2.md)
**Requirements tested:** NFR-U1, NFR-U4, NFR-U3

## 1. Setup

| Item | Value |
|---|---|
| Participants | 5 people from the target group (P1 to P5); none is a team member. No names are recorded. |
| Device | One phone with the working application, the same phone for all participants. |
| Method | Moderated test. The moderator read the tasks; the time of T2 was measured with a stopwatch by the moderator or the observer (not self-reported, unlike Sprint 2). One observation form was filled in per participant. |
| Moderator / observer | Zeynep Sude Develi (moderator) and Nadir Efe Taşkıran (stopwatch and observation). |
| Duration per session | About 10 minutes |

Tasks: **T1** register and log in · **T2** add "Netflix, 229,99 TL, monthly, start date 31.01.2027" · **T3** find the next renewal date of Netflix (correct answer: 28.02.2027) · **T4** remove Netflix from tracking and say what happens to the real subscription (correct answer: nothing, it is not cancelled) · **T5** find the reminders.

## 2. Results

| Participant | Age range | Subscriptions | T1 | T2 help needed | T3 correct | T4 correct | T5 found | Errors |
|---|---|---|---|---|---|---|---|---|
| P1 to P5 (all five) | 18–24 (5 of 5) | 3, 3, 4, 5, 5 | done easily (5 of 5) | no (5 of 5) | yes (5 of 5) | yes (5 of 5) | yes (5 of 5) | 0 (5 of 5) |

T2 times measured with the stopwatch, in the order of the form responses: 28.81 s, 31.27 s, 30.28 s, 42.13 s, 30.23 s. Mean 32.5 s, median 30.3 s, slowest 42.13 s.

Comment recorded (1 response): "it is working properly".

Summary: T1 5 of 5 easily · T2 5 of 5 within 60 s without help · T3 5 of 5 correct · T4 5 of 5 correct · T5 5 of 5 found the reminders.

## 3. Evaluation against the targets

| Requirement | Target | Result | Met? |
|---|---|---|---|
| NFR-U1 Add a subscription in ≤ 60 s without help | ≥ 4 of 5 | 5 of 5 (all between 28.81 s and 42.13 s, no help) | Yes. The times are measured with a stopwatch, so the doubt from Sprint 2 is resolved. |
| NFR-U4 Understands that the real subscription is not cancelled | ≥ 4 of 5 | 5 of 5 | Yes |
| NFR-U3 Touch targets ≥ 48 dp, contrast ≥ 4.5 : 1 (design review) | All checks in section 4 | Three of four checks yes (section 4). The renewal date is readable (T3 5 of 5) but has no extra emphasis. | Yes for touch targets and contrast; the date emphasis is a low-severity improvement (section 4). |

Sprint 2 problems 1 (renewal date not clear) and 3 (unreliable times) are closed: all five participants named the correct renewal date (T3) and the times were measured by the moderator.

Limits of this test: five participants, all aged 18 to 24 (the Sprint 2 test had the same age group); only one free comment was recorded; no errors were counted for any participant, which should be read with the small sample in mind. It shows that the main flow works for this group, not a precise measurement of speed for all users.

## 4. Design review checks (NFR-U3)

| Check | Result |
|---|---|
| All touch targets are at least 48 dp (including the link "Giriş Yap" on the email-taken error) | Yes. Buttons, segmented control, menu, bottom navigation, dialog and the link use `TOUCH_TARGET = 48` (`mobile/src/theme.ts`; the link `linkButton` has `minHeight: TOUCH_TARGET`). |
| Status texts "Aktif" and "Hatırlatıldı" use the corrected colors | Yes. `success` `#237032` on `successSoft` 5.70 : 1 (`theme.ts`). |
| Selected tab text and removed-card text use the corrected colors | Yes. `primary` `#3651D4` on `primarySoft` 5.04 : 1; `muted` `#596169` on surface 6.29 : 1. |
| The next renewal date is prominent on the card | Partly. The date line uses the caption style in the secondary text color, with no extra emphasis. All 5 participants still read it correctly (T3). Low-severity improvement: make the date bolder or larger. |

## 5. Conclusion

All five participants completed every task: they signed in, added a subscription in about 30 to 42 seconds without help, read the next renewal date correctly, understood that removing a subscription from tracking does not cancel the real one, and found the reminders. NFR-U1 and NFR-U4 are met (5 of 5, target 4 of 5). NFR-U3: touch targets and contrast are met; making the renewal date more prominent on the card is a low-severity improvement for a later sprint.
