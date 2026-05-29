# Pilot Notes — Phase 0 Field Testing

Fill this in during and after the pilot. One file per pilot round.
Keep observations raw — exact quotes and counts beat summaries.

---

## Logistics

| Field | Value |
|---|---|
| Date(s) | |
| Location / site name | |
| Community partner | |
| Pilot language used | |
| Device(s) used (model, Android version) | |
| Was Supabase configured? (sync enabled) | Yes / No |
| Observer(s) | |

---

## Participants

| # | Role | Age (approx) | First time with smartphone? | Notes |
|---|---|---|---|---|
| 1 | Learner | | | |
| 2 | Learner | | | |
| 3 | Volunteer | | | |

Add rows as needed. Do not record names — use numbers or initials only.

---

## PWA install

- [ ] Install prompt appeared on its own
- [ ] Install prompt did not appear — had to use browser menu
- [ ] App failed to install — reason:
- Seconds from first open to app being usable: ___
- Did the app open from the home screen icon? Yes / No

---

## Lesson loop observations

For each session, note what happened naturally without prompting.

### Session 1 — Learner ___

- Level assigned: Letter / (other)
- Could the child navigate to the first letter without help? Yes / No / With help
- Did tapping the card play audio? Yes / No / Not noticed
- "Got it" vs "Skip" usage — how many skips in lesson 1?
- Did the child complete all 3 lessons? Yes / No / Partial (stopped at lesson ___)
- Completion screen reaction (quote or describe):
- Time to complete all 3 lessons (approx): ___ minutes
- Any confusion or dead ends? (describe):

### Session 2 — Learner ___

_(Copy template above)_

---

## Volunteer observations

- Could the volunteer explain the app to a child without prompting? Yes / Partially / No
- Did the volunteer find the language switch? Yes / No
- Any features the volunteer asked for that don't exist yet?
- Did the volunteer notice the sync status indicator? Yes / No / Not asked

---

## Offline behaviour

- Was the network available during the session? Always / Sometimes / Never
- Did the app work correctly when offline? Yes / Partial / No
- If partial or no — what broke?
- After going back online, did progress sync? (check Supabase) Yes / No / N/A

---

## Accessibility and usability

- Tap targets: too small / right size / too large
- Text size: too small / right / too large
- Contrast outdoors: sufficient / struggled to read
- Audio loud enough outdoors? Yes / No
- Any strings that were confusing or wrong in the regional language?

---

## Device / performance

- Did the app feel fast? Yes / Sluggish / Unusable
- Any crashes or blank screens? (describe):
- Storage warning appeared? Yes / No

---

## Top 3 things to fix before Phase 1

1.
2.
3.

## Top 3 things that worked well

1.
2.
3.

## Quotes worth keeping

> (Direct quote from a child or volunteer that captures something important)

---

## Known Phase 0 limitations (do not re-report these)

- PWA install may not work on older Android browsers — use Chrome 92+
- Icons are SVG; some browsers show a generic icon on the home screen (Phase 1: replace with PNG)
- Sync requires Supabase credentials in `.env.local` — not yet deployed
- Only the Letter level (A–I) is available; no assessment or grouping yet
- Web Speech API voice quality depends on the device's installed voices
