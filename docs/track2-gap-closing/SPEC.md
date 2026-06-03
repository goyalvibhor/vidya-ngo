# SPEC.md — Track 2: Gap-Closing Numeracy (Functional Specification)

Functional contract for the gap-closing numeracy track. Implement against this. It inherits everything in the root `CLAUDE.md` (mission, constraints, guardrails, Definition of Done) and only specifies what is particular to this track. Where this doc is silent, the root `CLAUDE.md` and the foundational `SPEC.md` conventions apply. Read `ARCHITECTURE.md` and `DATA_MODEL.md` in this folder before implementing.

## 1. Mission for this track

Children in **classes 1–5**, enrolled in **government school**, performing **below their enrolled grade level** in maths because their teachers cannot give individual attention. Meet each child at their true demonstrated level and **close the gap** to where their grade expects them to be. Subject for v1: **numeracy only**.

## 2. Anchoring to a national standard

The competency ladder is anchored to the official Indian framework so a gap is meaningful to schools and parents:

- **NIPUN Bharat Lakshya targets** for the foundational years (Balvatika–Grade 3).
- **NCERT learning outcomes** for classes 4–5.

Each level on the ladder is a recognized numeracy learning outcome tagged with the grade it corresponds to. This is what lets the app say "enrolled in class 3, doing maths at a class 1 level" in language a government school recognizes. Do not invent a parallel taxonomy; map to these outcomes. See `DATA_MODEL.md`.

## 3. The "gap" as a first-class concept

- Each child has an **enrolled grade** (which class they attend) and a **demonstrated level** (where they actually perform, set by assessment).
- **Gap = enrolled_grade − demonstrated_level_grade.** A class 3 child performing at a class 1 outcome has a 2-grade gap.
- **Gap closure is the headline success metric** for this track — the analogue of the foundational track's level-movement. Track gap at entry (baseline) vs latest (current), and the change is the impact figure.
- Express the gap to humans gently and constructively, never as failure: framing is "here's where we'll get you to," not "your child is behind." Apply the same encouraging tone the foundational app uses.

## 4. Roles (inherits root model; track-specific notes)

Same roles and RLS scoping as the foundational track. Track-specific points:

- **Volunteer**: onboards the child, teaches them to use the app, runs the entry placement, and recruits the parent. Sees their site's children and gap progress.
- **Parent**: first-class actor here. Grants phone access, encourages daily use, and sees their own child's gap, current level, and what to do to help. Read-only on records.
- **Learner (child)**: uses the app mostly solo at home on a borrowed parent phone, after volunteer onboarding.
- **Admin / Donor**: as in the root model. Reporting expresses gap closure by site/region.

## 5. The learning model

### 5.1 Competency ladder
Numeracy levels ordered by `rank`, each tagged with its NIPUN/NCERT outcome and grade equivalent (e.g. number recognition → counting & place value → addition → subtraction → multiplication → division → fractions). A child is **placed by demonstrated mastery**, not by their enrolled grade (TaRL principle). See `DATA_MODEL.md` for the full seed ladder.

### 5.2 Entry placement
- The volunteer runs a short, auto-checked placement at onboarding that finds the child's current demonstrated level on the ladder.
- This sets the **baseline** level and therefore the baseline gap. Store it; it never changes (later assessments are separate rows) so gap closure can be computed against it.

### 5.3 The self-teaching loop (per concept)
Because the child is mostly solo, the app teaches; it does not merely quiz. For each concept:
1. **Worked example** — a fully shown solution, audio-supported, that models the method.
2. **Guided practice** — scaffolded problems where hints are available on request and a wrong answer triggers a hint or a step-back to the relevant worked step (never a bare "wrong, try again").
3. **Independent practice set** — unscaffolded problems; this is what the threshold is measured on.
4. **Threshold check** — the child must reach the mastery threshold on the practice set to mark the concept mastered.

### 5.4 Mastery progression rule
- A **concept** is mastered when the child meets the **practice-set threshold** (e.g. 80% correct on the independent set — exact value in `DATA_MODEL.md`).
- A **topic** (a group of concepts) is only completed — and the next topic unlocked — when the child passes an **end-of-topic check-test**. Threshold advances within a topic; the check-test gates between topics. This is the rule locked in planning.
- Passing check-tests that correspond to a higher grade outcome is what reduces the gap.

### 5.5 Problem types (auto-checkable only, v1)
Multiple choice, numeric entry, and step-by-step math (each step checked). **Free-text / essay-style answers are explicitly out of scope** — grading them badly is worse than not having them. All instructions and problems are **audio-supported** because class 1–2 children often cannot read the word problem.

## 6. The hybrid human loop

- **Onboarding (volunteer, in person):** create the child profile (with guardian consent), run the entry placement, show the child how the loop works, and brief the parent on the ~1 hr/day goal and how to encourage.
- **Daily use (child, mostly solo at home):** the app carries the teaching.
- **Parent enablement:** the parent is explicitly recruited as the access-granter and encourager; the parent view exists to support this (current level, gap, simple "how to help").
- **Volunteer check-ins:** periodically review gap progress for their site's children and re-engage families where use has dropped.

## 7. Data philosophy (see ARCHITECTURE.md)

**Online-first, graceful-on-blip.** Assume connectivity is normally available (decision: connectivity is not the blocker for this audience). Do **not** build the foundational track's offline-first sync engine. But the app must be **connectivity-tolerant**: cache the active lesson/problem set and queue the child's answers locally so a dropped connection mid-session does not lose work or block the child for the rest of their limited session. This is a thin caching layer, not a sync engine.

## 8. Non-functional requirements (track-specific deltas)

Inherits the root NFRs (low-end Android, accessibility, i18n, minimal data, RLS, no client secrets) with these changes:
- **Connectivity:** online-first; graceful-on-blip caching of the active session only. Not offline-first.
- **Audio-first:** mandatory — the audience includes weak readers. Every instruction, problem, and hint has audio.
- **Session design:** designed for ~1 hr/day on a borrowed phone; sessions must be **resumable** (resume exactly where the child left off) and built from short, complete concept-loops so a child who gets 20 minutes still finishes something.
- **Consent emphasis:** older-than-toddler children using a **parent's personal phone** — keep the child-data/parent-data boundary clean; guardian consent precedes any child record.

## 9. Success metrics (track-specific)

1. **Gap closure** (baseline gap vs current gap) per child — the headline.
2. Concepts and topics mastered; check-tests passed.
3. Active learners and daily/weekly use against the ~1 hr/day goal.
4. Parent enablement (share of onboarded children whose parent grants regular access).
5. Reach by site/region.

## 10. Out of scope for this track v1

Literacy and other subjects (numeracy first; note as future), free-text/essay grading, offline-first sync, and anything in the advanced track (Track 3). Note these as future phases; do not build them now.
