# Track 2 Pilot Notes — Phase 0

Fill this in immediately after the pilot while observations are fresh.  Be direct — write what you actually saw, not what you hoped to see.  Items marked 🔴 or 🟡 feed directly into the Phase 1 task list.

**This track's specific concerns beyond the foundational pilot template:**
- Does the gap framing land with children and volunteers without feeling discouraging?
- Does the auto-checking work correctly in real use (children understand what to enter)?
- Does the loop run on real home internet (not lab wifi) without losing work?
- Does the entry placement land at the right level, or over/under-place children?

---

## Basic info

| Field | Value |
|-------|-------|
| Date | |
| Location / site name | |
| Volunteer name(s) | |
| Number of children | |
| Age range | |
| Classes enrolled in (e.g. "2 × Class 1, 3 × Class 3, 1 × Class 5") | |
| Device(s) used | |
| Android version(s) | |
| Connectivity: volunteer's phone during onboarding | |
| Connectivity: children's home phones during home sessions | |
| Language used | |

---

## 1. Device & installation

**Did the PWA install correctly?**
- [ ] Yes on all devices
- [ ] Partial (note which):
- [ ] No

**Notes:**

---

**Did the app open and load without errors?**
- [ ] Yes
- [ ] No — errors seen:

**Notes:**

---

**Was the screen readable in the lighting conditions you tested?**
- [ ] Yes, clearly readable
- [ ] Partly — contrast issues:
- [ ] No

**Notes:**

---

## 2. Entry placement (volunteer-run onboarding)

Rate each: 🔴 Blocking / 🟡 Friction / 🟢 Worked well

| Step | Rating | What you saw |
|------|--------|--------------|
| Volunteer selects the child's enrolled class | | |
| Consent reminder step — did the parent understand? | | |
| Placement questions — did children understand what to do? | | |
| Placement result — was the demonstrated level correct? | | |
| Gap display — did it land well? Encouraging or discouraging? | | |
| Saving the profile — did it succeed? How long did it take? | | |

**For each child: were they placed at the right level?**
(Compare placement result to your own volunteer judgement)

| Child ID | Enrolled class | Placed at (app) | Your estimate | Over/under/correct? |
|----------|---------------|-----------------|---------------|---------------------|
| C01 | | | | |
| C02 | | | | |
| C03 | | | | |
| C04 | | | | |
| C05 | | | | |

**Notes on placement accuracy:**

**Did any child react negatively to the gap display?**
- [ ] No — reactions were neutral or positive
- [ ] Yes — describe:

---

## 3. Self-teaching loop (child's home session)

Rate each: 🔴 Blocking / 🟡 Friction / 🟢 Worked well

| Observation | Rating | What you saw |
|-------------|--------|--------------|
| Worked example — did the child understand the method demonstrated? | | |
| Guided items — did hints help when the child got it wrong? | | |
| Independent items — did children attempt them without help? | | |
| Mastery result screen — did the child understand they had passed/not passed? | | |
| Check-test — did it feel different from practice? | | |
| Check-test passed screen — reaction? | | |
| Audio — was it heard clearly, was it helpful? | | |
| Numeric input — could children enter numbers on the on-screen keyboard? | | |

**Biggest moment of confusion for children (describe exactly what happened):**

**Anything children found engaging and returned to:**

**How many children completed at least one full concept loop?**
- Out of: ____
- At least one concept: ____
- Mastered a concept (passed threshold): ____
- Passed a topic check-test: ____

**Any crashes or freezes:**

---

## 4. Online + graceful-on-blip behaviour

**Did the loop survive dropped connections mid-session?**
- [ ] Yes — tested, no work was lost
- [ ] Partially — what was lost:
- [ ] Not tested

**Notes on connection quality during home sessions:**

**Did attempts flush to Supabase when connection returned?**
(Check Supabase Table Editor → numeracy_attempts)
- [ ] Yes — all rows present, no duplicates
- [ ] Partially — some rows missing:
- [ ] No

**Cold-start behaviour (open app with no connection and no cached content):**
- [ ] Showed the calm "need a connection to start" message ✓
- [ ] Crashed or showed an error screen
- [ ] Not tested

**Notes:**

---

## 5. Volunteer experience

| Observation | Rating | What you saw |
|-------------|--------|--------------|
| Understanding the gap framing concept | | |
| Running the entry placement with a child | | |
| Explaining the loop to a child at onboarding | | |
| Briefing the parent after onboarding | | |
| Finding their site's children in the app | | |

**Biggest pain point for the volunteer:**

**What took the most time that shouldn't have:**

**Volunteer quotes:**

"The hardest part was…"

"I wish the app could…"

"Children responded best to…"

"I would not use this if…"

---

## 6. Parent observation (if present)

**Did the parent understand the gap concept?**
- [ ] Yes — they understood their child's level vs enrolled class
- [ ] Partially — what was unclear:
- [ ] No — gap framing was confusing

**Did they understand how to support daily practice?**
- [ ] Yes
- [ ] No

**Reaction to child's data being saved:**

**Notes:**

---

## 7. Content & audio

**Was the content level appropriate for the children placed there?**
- [ ] Yes — felt right for their demonstrated level
- [ ] Too easy — describe:
- [ ] Too hard — describe:

**Audio quality:**
- [ ] Clear and helpful on all devices
- [ ] Issues (describe):

**Any questions or problems where the auto-checker gave a wrong result?**
(e.g. child entered a correct answer that was marked wrong)

**Any content that caused confusion — unclear prompt, wrong image, wrong audio:**

---

## 8. Bugs found

| # | Screen / feature | What happened | Severity (🔴/🟡/🟢) |
|---|-----------------|----------------|---------------------|
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

## 9. Baseline data

| Child ID | Class | Baseline grade (placement) | Gap at entry | Notes |
|----------|-------|---------------------------|-------------|-------|
| C01 | | | | |
| C02 | | | | |
| C03 | | | | |
| C04 | | | | |
| C05 | | | | |

---

## 10. Summary and Phase 1 priorities

Use the same rating key: 🔴 Blocking / 🟡 Friction / 🟢 Works well

| Priority | Issue | Affects | Action |
|----------|-------|---------|--------|
| | | | |
| | | | |
| | | | |

---

## 11. Decision: ready for Phase 1?

- [ ] **Yes** — P1 blocking issues are fixed or have a clear fix; baseline data captured.
- [ ] **No** — complete the fixes below, run a second mini-pilot, then re-assess.

**Summary:**

---

*Once this file is filled in and the decision above is checked "Yes", begin `phase-1.md`.*
