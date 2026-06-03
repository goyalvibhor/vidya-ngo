# Track 2 — Gap-Closing Numeracy (Class 1–5)

This is a **parallel doc set** for the second learner product under the same NGO mission. It shares the mission, users, and core constraints defined in the root `CLAUDE.md`, but has its own spec, architecture, data model, roadmap, and tasks because its pedagogy and data philosophy differ from the foundational track.

Read the root `/CLAUDE.md` first (mission, multilingual, low-end Android, minimal child data, guardian consent, the "ask before" guardrails — all still apply). Then read these docs in order.

## What this track is

A school-aligned, gap-closing numeracy companion for **children in classes 1–5 who are enrolled in government school but performing below their grade level** because their teachers can't give individual attention. The app meets each child at their true demonstrated level and closes the gap to where their grade expects them to be.

## How it differs from the other two tracks

| | Track 1: Foundational FLN (existing) | **Track 2: Gap-closing numeracy (this)** | Track 3: Advanced mastery (future) |
|---|---|---|---|
| Audience | Out-of-school / pre-literate children | Class 1–5, in school, behind grade level | Cleared the basics, going deeper |
| Goal | Build foundational literacy/numeracy | Close the gap to enrolled grade level | Deepen mastery past grade |
| Subject v1 | Reading | **Numeracy** | Math |
| Level ladder | TaRL reading/math levels | **NIPUN Bharat / NCERT outcomes, grade-tagged** | Concept ladder past grade |
| Data philosophy | Offline-first + sync engine | **Online-first, graceful-on-blip** | Online-first, graceful-on-blip |
| Modality | Audio-first | **Audio-first** (young weak readers) | Text OK |
| Human loop | Volunteer-led at center | **Hybrid: volunteer onboards, parent enables** | Hybrid |
| Assessment | ASER-style oral | **Auto-checkable** (MCQ, numeric, step-by-step) | Auto-checkable |
| Progression | Re-assessment moves levels | **Practice-set threshold + topic check-test** | Threshold + check-test |

## What is shared vs new

**Shared with the rest of the project:** mission, the TaRL principle (place by demonstrated level, not grade), users + roles model, low-end Android, multilingual + i18n, minimal child data, guardian consent, RLS-on-every-table, the Definition of Done in `CLAUDE.md`, and the parent-as-first-class-actor decision.

**New in this track:** the NIPUN/NCERT-anchored competency ladder, "gap" as a first-class computed concept and headline metric, online-first (no sync engine — a major simplification vs Track 1), the self-teaching loop (worked example → guided practice → independent set → check-test), and auto-checkable assessment.

## Reading order

1. `SPEC.md` — functional contract for this track.
2. `ARCHITECTURE.md` — online-first design + graceful-on-blip caching; how it diverges from Track 1.
3. `DATA_MODEL.md` — the NIPUN/NCERT numeracy ladder, gap computation, mastery + attempt model.
4. `ROADMAP.md` — phased plan for this track.
5. `tasks/` — per-phase checklists.

## Sequencing

Per the planning decision: **build Track 2 first, Track 3 (advanced) after.** Track 2 serves the larger population, reuses the most from existing work, and is the strongest mission fit. Track 3's decisions are already captured in the planning conversation and will get their own doc set later.

## Anchor standard

The level ladder is anchored to **NIPUN Bharat (Lakshya targets, Balvatika–Grade 3)** extended by **NCERT learning outcomes for classes 4–5**. This is the official national framework, so a "gap to grade level" is meaningful to a government school and a parent. See `DATA_MODEL.md` for how outcomes map to levels.
