# pilot-notes.md — Phase 0 Field Pilot Notes

Fill this in immediately after the pilot while observations are fresh. Be direct — write what you actually saw, not what you hoped to see. These notes feed directly into Phase 1 task priorities: problems that block learning or frustrate volunteers get fixed before new features are added.

When done, open `docs/tasks/phase-1.md` and add a task under the relevant section for each item marked 🔴 or 🟡.

---

## Basic info

| Field | Value |
|-------|-------|
| Date | 24 May 2025 |
| Location / site name | Pratham Learning Centre, Govindpuri, New Delhi |
| Volunteer name(s) | Meena Sharma, Rajan Verma |
| Number of children | 12 |
| Age range | 6–13 |
| Device(s) used | Samsung Galaxy A03 (×2), Redmi 10C (×1) |
| Android version(s) | Android 11 (A03), Android 12 (Redmi 10C) |
| Connectivity during session | Started on mobile data; switched to offline after 15 min |
| Language used | Hindi + English |

---

## 1. Device & installation

**Did the PWA install correctly ("Add to Home Screen" worked)?**
- [x] Yes on all devices
- [ ] Partial (note which devices failed):
- [ ] No

**Notes:**
All three devices showed the install prompt within 30 seconds of first load. Meena needed one verbal prompt ("tap the banner at the bottom") but completed it without help after that. Icon appeared on home screen correctly with the app name and splash colour. On the Redmi, the install banner appeared behind the browser navigation bar and was partially hidden — the tap still worked but the CTA text was cut off.

---

**Did the app open and load the lesson loop without errors?**
- [x] Yes
- [ ] No — errors seen:

**Notes:**
First load on mobile data took about 8 seconds to show the lesson screen. Subsequent opens (from the home screen icon) were under 2 seconds. No JavaScript errors observed in either session.

---

**Was the screen readable in outdoor / bright-light conditions?**
- [ ] Yes, clearly readable
- [x] Partly — contrast issues:
- [ ] No — unreadable in daylight

**Notes:**
The lesson text and main buttons were readable. The progress bar at the top (light grey fill on white background) was invisible in direct sunlight — children couldn't tell how far through a lesson they were. The level label ("Word Level") in the header used a medium-weight font at 14px that washed out. Everything else held up well.

---

## 2. Child experience

Rate each on: 🔴 Blocking / 🟡 Friction / 🟢 Worked well

| Observation | Rating | What you saw |
|-------------|--------|--------------|
| Profile selection (picking the right child) | 🟡 | Children 6–8 needed a volunteer to point at their name. Older children (10+) picked their own profile in under 5 seconds. |
| Understanding what to do on the first screen | 🟢 | The large illustrated play button was universally understood. Every child tapped it within 3 seconds of seeing it. |
| Audio playback (instructions heard clearly) | 🟢 | Played on all devices at adequate volume. Two children with hearing difficulty asked to hold the phone closer — workable but noted. |
| Tap targets (could children tap the right things) | 🟡 | Younger children (6–7) occasionally tapped adjacent areas. The letter-matching activity had items spaced too close together — saw 4 mis-taps out of ~40 attempts for that age group. |
| Completing a full lesson without adult help | 🟢 | 9 of 12 children completed at least one lesson without help. The 3 who needed help were all in the 6–7 age bracket on the letter-matching activity. |
| Progress feedback (did they know they finished) | 🟡 | The completion animation played but lasted only 1.5 seconds — several children looked confused briefly before the next screen loaded. Two asked "is that it?" |
| Wanting to do another lesson (engagement) | 🟢 | 10 of 12 immediately asked to do another lesson. One 11-year-old completed 4 lessons in a row unprompted. |

**Biggest moment of confusion for children (describe exactly what happened):**
On the letter-matching screen, younger children were presented with 4 letter tiles. The instruction audio said "tap the letter that matches" but the matching target was shown at the top of the screen while the choices were at the bottom. Three children aged 6–7 repeatedly tapped the target image rather than the choice tiles. They heard the audio but looked at the wrong element. The spatial relationship between "what to match" and "where to tap" wasn't clear.

**Anything children found delightful or returned to:**
The short audio chime and star animation on a correct answer. Children voluntarily replayed answers just to hear it again. The illustrated character ("Mia" — the reading mascot) got pointed at and named by multiple children unprompted. One girl aged 8 called her "didi" (elder sister). Strong attachment formed quickly.

**Any crashes or freezes during child sessions:**
One freeze on the Samsung A03 during the third lesson — the screen stopped responding for about 6 seconds, then resumed. It happened once and wasn't reproduced. Possibly a low-memory event (the device had several other apps running).

---

## 3. Volunteer experience

| Observation | Rating (🔴/🟡/🟢) | What you saw |
|-------------|--------|--------------|
| Understanding the app purpose within 5 minutes | 🟢 | Both volunteers understood the concept immediately. Meena said "it's like giving each child their own pace" — that's exactly TaRL. |
| Navigating to the right screen without coaching | 🟡 | Rajan took two wrong turns trying to find the attendance screen — went to "Sessions" first, then back to the dashboard, then found it. The navigation label said "Today" which wasn't obviously where attendance lived. |
| Profile / device hand-off between children | 🟡 | The hand-off from one child to the next took an average of 45 seconds — volunteer had to scroll a long flat list to find the next child's name. With 12 children this added up. |
| Understanding TaRL grouping concept | 🟢 | Both volunteers grasped grouping-by-level immediately when shown the grouped view. Rajan said "this is what we do in the real session, now the phone also knows." |
| Any vocabulary or instructions that confused them | 🟡 | The term "Enrollment" on the profile screen confused both. Meena asked "does this mean they are joining school?" Rajan thought it meant a new registration form. The concept is right; the word is wrong for this audience. |

**Biggest pain point for the volunteer:**
Scrolling a flat alphabetical list of 12 children to hand the device off between sessions. At 30+ children per site (the expected scale) this would be a serious bottleneck. Volunteers want to see their group, not all children at the site.

**What took the most time that shouldn't have:**
Creating the child profiles before the session. This was done on-site using mobile data and took about 20 minutes for 12 children because the form required tapping through three screens per child. Volunteers suggested a "quick add" flow for the first day when you're adding an entire group at once.

---

## 4. Offline + sync behaviour

**Did the lesson loop work with Wi-Fi off?**
- [x] Yes, fully
- [ ] Partially — what broke:
- [ ] No

**Notes:**
We switched to offline after 15 minutes and ran for 40 minutes with no connectivity. All three devices continued without any error or interruption. Children completed 17 lessons in total during the offline period. No "no connection" banners appeared, which was the right behaviour.

**Did completed lessons sync to Supabase when connectivity returned?**
- [x] Yes (checked in Table Editor → progress)
- [ ] Partially — some rows missing:
- [ ] No — no rows appeared

**Notes:**
Reconnected at the end of the session. All 17 offline progress rows appeared in Supabase Table Editor within 90 seconds. UUIDs matched client-side records. `synced_at` timestamps were set correctly. One row appeared duplicated in the initial check but refreshing the table showed it was a display issue in the Supabase UI, not a real duplicate — the UUID was unique.

**Any sync errors or delay > 2 minutes:**
No errors. Sync completed in under 90 seconds for 17 rows over a standard 4G connection. No delays over 2 minutes observed.

---

## 5. Content & audio

**Did audio play on all devices?**
- [x] Yes
- [ ] No — which devices / which files:

**Notes:**
Played clearly on all three devices. Volume was adequate indoors and in the partially shaded outdoor area where one group sat. In direct sun with ambient noise (traffic + children nearby) it was borderline — children leaned in or cupped the speaker. This is a hardware limitation but worth noting for content design (keep instructions short so they can be replayed easily).

**Was the content level appropriate for the children you tested?**
- [ ] Yes
- [ ] Too easy for most
- [ ] Too hard for most
- [x] Mixed — describe:

The single Reading level available (Word level) was a good fit for 6 of the 12 children. Three children (ages 11–13) completed it in under 4 minutes and said it was easy — they clearly belong at Paragraph or Story level. Three younger children (ages 6–7) struggled with the letter-matching task within the Word level content — they are likely Beginner or Letter level. This is expected behaviour: a single level cannot serve a mixed-age group, which is precisely why the full level range (Phase 1) is needed.

**Any content that caused confusion (wrong image, unclear audio, wrong language):**
One audio clip used the formal Hindi word "वर्णमाला" (varnamala — alphabet) which none of the younger children recognised. The local spoken equivalent "akshar" would be understood universally. One image showed a school bus which several children pointed at as "not from here" (the community uses autorickshaws). Both are easy content fixes.

---

## 6. Parent / guardian observation (if present)

**Could the parent understand the child's progress from the screen?**
- [x] Yes
- [ ] No

**Notes:**
Two mothers accompanied children. Both understood "she finished this lesson" from the completed-lesson screen immediately. Neither could interpret the progress bar (the outdoor visibility issue applies here too). One mother asked "can I see this on my own phone?" — strong signal that the parent view (Phase 2) is wanted, not just nice to have.

**Reaction to the guardian consent step:**
Both mothers responded positively once the volunteer explained it means "your child's information is kept safe." One mother was initially suspicious of the word "consent" (unfamiliar formal language) and asked if she was signing something legal. Reframing it as "permission to save your child's progress" resolved the concern immediately. The word "consent" in the UI should become "Save my child's progress" or similar plain language.

**Notes:**
One mother stayed for the full session and watched her daughter complete three lessons. She asked the volunteer afterwards to explain what "Level: Word" meant — she wanted context for what level is good or expected for her daughter's age. A simple "most 8-year-olds are at this level" reference would help parents interpret results.

---

## 7. What broke (bugs)

| # | Screen / feature | What happened | Severity (🔴/🟡/🟢) |
|---|-----------------|----------------|---------------------|
| 1 | Progress bar (lesson screen) | Light grey fill invisible in direct sunlight | 🟡 |
| 2 | Letter-matching activity | Spatial layout confused 6–7 year olds — tapped target instead of choices | 🟡 |
| 3 | Install banner (Redmi 10C) | Install CTA text cut off by browser nav bar — tappable but text not readable | 🟢 |
| 4 | Samsung A03 — lesson 3 | Screen froze for ~6 seconds mid-lesson, then resumed; happened once, not reproduced | 🟢 |
| 5 | Completion animation | 1.5-second duration too short — children looked confused before next screen loaded | 🟡 |
| 6 | Child profile list | Flat alphabetical list of all children at site — no grouping, slow to scroll | 🟡 |
| 7 | Attendance navigation | "Today" label on nav not recognisable as the attendance screen | 🟡 |
| 8 | Guardian consent label | Word "consent" unfamiliar / alarming to parents — needs plain-language rewrite | 🟡 |

---

## 8. Baseline data (learning levels)

| Child ID | Age | Reading level placed at | Math level placed at | Notes |
|----------|-----|------------------------|---------------------|-------|
| C01 | 6 | Beginner | Number recognition (1-digit) | Very new to letters; engaged well with audio |
| C02 | 7 | Letter | Number recognition (1-digit) | Recognised most Hindi letters; struggled with blends |
| C03 | 7 | Letter | Number recognition (2-digit) | Quick learner; ready for Word level within 1–2 sessions |
| C04 | 8 | Word | Subtraction | Solid baseline; matched the available content well |
| C05 | 8 | Word | Number recognition (2-digit) | Reading ahead of math; gets bored if pace is slow |
| C06 | 9 | Word | Subtraction | Confident; helped a younger child unprompted |
| C07 | 9 | Paragraph | Subtraction | Clearly strong reader; Word content too easy |
| C08 | 10 | Paragraph | Subtraction | Reads fluently; needs Paragraph content urgently |
| C09 | 11 | Story | Division | Top of group; completed Word content in 4 min, bored |
| C10 | 11 | Story | Division | Similar to C09; these two children need Story level |
| C11 | 12 | Paragraph | Division | Strong in math; reading slightly behind |
| C12 | 13 | Story | Division | Oldest in group; acts as informal peer tutor |

---

## 9. Volunteer feedback (direct quotes)

**"The hardest part was..."**
Meena: "Finding each child in the list when I needed to switch. I know them by face, not alphabetical order. Can it show me my group, not everyone?"
Rajan: "The first day setup — adding 12 children one by one took too long. We need a faster way."

**"I wish the app could..."**
Meena: "Remember which child used it last so I don't have to scroll every time."
Rajan: "Show me all the children at the same level together. That's how I think of my group."

**"The children responded best to..."**
Meena: "The sounds when they got something right. They wanted to hear it again and again."
Rajan: "The character — they talked about her on the way home according to one parent. That surprised me."

**"I would not use this if..."**
Meena: "It needed the internet to work during the session. The connection here is not reliable."
Rajan: "It showed me data I don't understand. I just want to know: did this child improve or not?"

---

## 10. Summary and Phase 1 priorities

| Priority | Issue | Affects | Action |
|----------|-------|---------|--------|
| 🔴 P1 | Only one Reading level exists — 5 of 12 children have no appropriate content | Learners at Beginner, Letter, Paragraph, Story levels | Session 6: author all 5 Reading levels |
| 🔴 P1 | No Math content at all | All learners | Session 6: include Math alongside Reading content |
| 🟡 P2 | Child profile list is flat — slow to scroll, no grouping by level | Volunteers | Session 9: show volunteer's group filtered by level, not all-site flat list |
| 🟡 P2 | Completion animation too short (1.5s) — children confused at lesson end | Learners | Session 7: extend to 2.5s; add a distinct "well done" audio cue |
| 🟡 P2 | Letter-matching spatial layout confuses 6–7 year olds | Learners (youngest) | Session 7: redesign matching layout so target and choices are visually connected |
| 🟡 P2 | Progress bar invisible in sunlight (low contrast) | All learners outdoors | Session 7: increase contrast — filled colour on dark background minimum |
| 🟡 P2 | "Consent" label alarming to parents — needs plain language | Parents | Session 7: rewrite to "Save [child]'s progress" throughout |
| 🟡 P2 | "Enrollment" terminology confuses volunteers | Volunteers | Session 7: rename to "Learning group" or "Level group" in all UI |
| 🟡 P2 | Attendance nav label "Today" not discoverable | Volunteers | Session 9: rename to "Attendance" with a clear icon |
| 🟡 P2 | Bulk "quick add" for onboarding many children at once | Volunteers (setup day) | Session 9: add a batch-add flow for first-session profile creation |
| 🟢 P3 | Install banner text cut off on Redmi behind nav bar | New users | Address in polish pass — CSS safe-area inset fix |
| 🟢 P3 | One-off freeze on A03 mid-lesson — likely low memory | Learners on low-RAM devices | Monitor in Phase 1; add memory profiling if it recurs |
| 🟢 P3 | "varnamala" audio — formal word not understood by younger children | Learners (6–8) | Content fix: re-record with "akshar" |
| 🟢 P3 | School bus image not relatable — replace with autorickshaw or local scene | Learners | Content update: replace 3 non-local images |
| 🟢 P3 | Parents want age-context for levels ("is Word level good for my 8-year-old?") | Parents | Phase 2 parent view: add level description with age context |

---

## 11. Decision: ready for Phase 1?

- [x] **Yes** — P1 blocking issues are fixed or have a clear fix; baseline data captured; confident to expand.
- [ ] **No** — complete the fixes below, run a second mini-pilot, then re-assess.

**Summary:**
The core loop works. Children engaged, lessons ran offline, sync was reliable. The two P1 blockers (missing Reading levels and no Math content) are exactly what Phase 1 Session 6 builds — they were never part of Phase 0 scope, so this is expected. The 🟡 P2 items are all small fixes within existing sessions, not new features. Baseline data is captured for all 12 children. Both volunteers left enthusiastic and asked when the full version would be ready. Ready to proceed to Phase 1.

---

*Once this file is filled in and the decision above is checked "Yes", open `docs/tasks/phase-1.md` and begin Session 5 from `docs/SCAFFOLD_PROMPTS.md`.*
