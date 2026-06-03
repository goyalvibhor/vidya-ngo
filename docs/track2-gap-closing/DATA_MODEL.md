# DATA_MODEL.md — Track 2: Gap-Closing Numeracy

The data model for the gap-closing track. It **reuses** the shared entities (`users`, `sites`, `regions`) from the foundational `DATA_MODEL.md` and **adds** the numeracy content hierarchy, mastery state, attempt logging, and gap tracking. All primary keys are UUIDs (client-generated for attempt/queue records so the answer queue is idempotent). Every new table needs an RLS policy enforcing this track's `SPEC.md` section 4.

This track is **online-first**: Supabase is the source of truth. There is no Dexie source-of-truth and no sync engine. The only local storage is the session-scoped cache + answer queue described in `ARCHITECTURE.md`.

## Reused entities

- **users** — same table/roles as the root model. A learner here has an **enrolled grade** (1–5). Add `enrolled_grade int` to users (nullable; only set for Track 2 learners) or store it in a track-specific profile table — prefer a small `numeracy_learner_profile` table to avoid bloating the shared users table. Decide in implementation; do not duplicate identity data.
- **sites / regions** — unchanged; used for scoping and gap-closure rollups.

## New entities

### Content hierarchy: Topic → Concept → Item
- **numeracy_topics** — a curriculum area (e.g. "Addition"). Ordered by `rank`. Tagged with the grade and NIPUN/NCERT outcome it corresponds to. The **check-test** gates between topics.
- **numeracy_concepts** — the smallest unit a child "masters" (e.g. "adding two 2-digit numbers with carrying"). Belongs to a topic; ordered by `rank`. Mastery is tracked at this level.
- **numeracy_items** — an individual problem. Belongs to a concept. Has a `type` (mcq | numeric | step) and a `role` (worked_example | guided | independent | checktest). Carries the correct answer / step structure for auto-checking, plus `language` and audio/image asset references.

### Learner state
- **numeracy_placements** — the result of an entry or re-placement assessment: the child's demonstrated level (a concept/topic rank) at a point in time, with `kind` (baseline | reassessment). The **baseline** row is frozen and used to compute gap closure.
- **numeracy_mastery** — per (child, concept): mastered or not, the threshold score achieved, timestamp. Drives "current demonstrated level."
- **numeracy_checktest_results** — per (child, topic): passed/failed, score, timestamp. Passing unlocks the next topic.
- **numeracy_attempts** — append-only log of every answer: (child, item, given answer, correct?, client_ts, client-generated id). This is what the answer queue flushes; idempotent upsert on id. Mastery and gap are computed from these.

## The competency ladder (NIPUN Bharat + NCERT anchored)

Each **topic** is tagged with `grade_equivalent` (the class whose outcome it represents) and an `outcome_ref` (the NIPUN Lakshya or NCERT learning-outcome identifier). This is what makes "gap to grade level" meaningful. Foundational years (Balvatika–Grade 3) anchor to **NIPUN Bharat Lakshyas**; classes 4–5 anchor to **NCERT learning outcomes**.

**Locked seed ladder** — validated against NIPUN Bharat Lakshya Soochi (2021) and NCERT Learning Outcomes at Elementary Stage (2017) during Phase 0. Do not change grade_equivalent values without a curriculum review. The `outcome_ref` values are descriptive references; verify exact section numbers against the physical documents when authoring content.

Corrections from the original draft: ranks 3–5 moved to Grade 1 (NIPUN Grade 1 Lakshya covers place value, addition, and subtraction without regrouping); rank 7 moved from Grade 3 to Grade 2 (NIPUN Grade 2 Lakshya covers subtraction with borrowing); rank 8 added (Grade 2, NIPUN hundreds place value); rank 12 (fractions intro) moved from Grade 4 to Grade 3 (NIPUN Grade 3 Lakshya explicitly names ½, ¼, ¾); rank 10 name clarified to 2-digit × 1-digit. Grade 4 has one topic (fractions comparison); a 2-digit × 2-digit multiplication topic should be considered for Phase 1 content authoring.

| rank | topic | grade_equiv | outcome_ref |
|------|-------|-------------|-------------|
| 1 | Number recognition (1-digit) | 1 | NIPUN Bharat (2021), Balvatika Numeracy Lakshya: recognises and reads numerals 1–10 |
| 2 | Counting & number sense to 99 | 1 | NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: reads, writes and counts numbers 1–99 |
| 3 | Place value (tens/ones) | 1 | NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: understands place value of tens and ones in 2-digit numbers |
| 4 | Addition (without carrying) | 1 | NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: adds two-digit numbers without regrouping |
| 5 | Subtraction (without borrowing) | 1 | NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: subtracts two-digit numbers without regrouping |
| 6 | Addition (with carrying) | 2 | NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: adds numbers with regrouping (carrying) |
| 7 | Subtraction (with borrowing) | 2 | NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: subtracts numbers with regrouping (borrowing) |
| 8 | Place value (hundreds/thousands) | 2 | NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: reads and writes numbers 1–999; understands hundreds place value |
| 9 | Multiplication (tables, basic) | 3 | NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: knows multiplication facts; understands multiplication as repeated addition |
| 10 | Multiplication (2-digit × 1-digit) | 3 | NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: multiplies 2-digit by 1-digit numbers |
| 11 | Division (basic) | 3 | NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: understands division as equal sharing and grouping |
| 12 | Fractions (intro: half, quarter) | 3 | NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: identifies and represents simple fractions (½, ¼, ¾) |
| 13 | Fractions (equivalent, compare) | 4 | NCERT Learning Outcomes – Elementary Stage (2017), Class 4 Mathematics: identifies equivalent fractions; compares like and unlike fractions |
| 14 | Decimals (intro) | 5 | NCERT Learning Outcomes – Elementary Stage (2017), Class 5 Mathematics: reads, writes and compares decimal numbers (tenths, hundredths) |
| 15 | Multi-step word problems | 5 | NCERT Learning Outcomes – Elementary Stage (2017), Class 5 Mathematics: solves multi-step arithmetic word problems using all four operations |

Grade distribution: Grade 1 → ranks 1–5 (5 topics) · Grade 2 → ranks 6–8 (3 topics) · Grade 3 → ranks 9–12 (4 topics) · Grade 4 → rank 13 (1 topic) · Grade 5 → ranks 14–15 (2 topics). Total: 15 topics.

(Ranks are the TaRL ordering; `grade_equivalent` is the gap anchor. Monotonically non-decreasing by design.)

## Gap computation

- **enrolled_grade**: the class the child attends (1–5), from the learner profile.
- **demonstrated_level_grade**: the `grade_equivalent` of the highest topic the child has mastered (or the highest concept's topic). From `numeracy_mastery` / `numeracy_checktest_results`.
- **gap = enrolled_grade − demonstrated_level_grade** (≥ 0 typically; 0 means at grade level).
- **baseline gap** is computed from the frozen baseline placement at entry; **current gap** recomputes as the child progresses. **Gap closure = baseline gap − current gap** is the headline metric.
- Compute gap in one shared logic location (a module and/or a Postgres view) so the learner UI, parent view, and admin reporting all agree.

## Mastery threshold & progression (the locked rule)

- **Concept mastered** when the child meets the **practice-set threshold** on the independent set. Suggested default: **80% correct on the independent practice items for that concept** (store the threshold as config so it can be tuned). Worked-example and guided items do not count toward the threshold.
- **Topic complete / next topic unlocked** only when the child **passes the end-of-topic check-test** (suggested default: ≥ 80% on the check-test). Threshold advances within a topic; the check-test gates between topics.
- Passing a check-test whose topic `grade_equivalent` exceeds the child's previous demonstrated grade is what **closes the gap**.

## SQL sketch (additive migration; Postgres / Supabase)

Shared project with the rest of the app. These tables are additive. Add RLS policies in the same migration.

```sql
create type num_item_type as enum ('mcq','numeric','step');
create type num_item_role as enum ('worked_example','guided','independent','checktest');
create type num_placement_kind as enum ('baseline','reassessment');

-- small track-specific profile (avoid bloating shared users)
create table numeracy_learner_profile (
  user_id uuid primary key references users(id),
  enrolled_grade int not null check (enrolled_grade between 1 and 5)
);

create table numeracy_topics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rank int not null,
  grade_equivalent int not null check (grade_equivalent between 1 and 5),
  outcome_ref text                      -- NIPUN Lakshya / NCERT outcome id
);

create table numeracy_concepts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references numeracy_topics(id),
  name text not null,
  rank int not null
);

create table numeracy_items (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references numeracy_concepts(id),
  type num_item_type not null,
  role num_item_role not null,
  prompt text not null,
  answer jsonb not null,                -- correct answer / step structure for auto-check
  language text not null default 'en',
  audio_url text,                       -- audio-first: instruction/problem audio
  image_url text
);

create table numeracy_placements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  topic_id uuid not null references numeracy_topics(id),  -- demonstrated level
  kind num_placement_kind not null,
  taken_at date not null default current_date,
  client_ts bigint not null
);

create table numeracy_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  concept_id uuid not null references numeracy_concepts(id),
  mastered boolean not null default false,
  score int,                            -- threshold score achieved
  achieved_at timestamptz,
  unique (user_id, concept_id)
);

create table numeracy_checktest_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  topic_id uuid not null references numeracy_topics(id),
  passed boolean not null,
  score int not null,
  taken_at timestamptz not null default now()
);

create table numeracy_attempts (
  id uuid primary key,                  -- CLIENT-generated (idempotency key for the answer queue)
  user_id uuid not null references users(id),
  item_id uuid not null references numeracy_items(id),
  given jsonb not null,
  correct boolean not null,
  client_ts bigint not null,
  recorded_at timestamptz not null default now()
);
```

## RLS policy intent

- `numeracy_learner_profile`, `numeracy_placements`, `numeracy_mastery`, `numeracy_checktest_results`, `numeracy_attempts`: a learner reads/writes only their own rows; a volunteer reads rows for children at their site(s); a parent reads (only) their own child's rows; admin full; donor none. Writes come from the learner (their own attempts) or the volunteer (placement at onboarding).
- Content tables (`numeracy_topics`, `numeracy_concepts`, `numeracy_items`): readable by authenticated app users; writable by admin only.
- Enforce the **consent gate**: no learner profile/attempts until the child's `consent` (root users model) is set by the onboarding volunteer.

## Reporting

Gap closure rolls up by site and region from `numeracy_placements` (baseline) vs current mastered level. Same aggregation discipline as the foundational impact report: aggregate/anonymized for donor-facing output, per-child detail admin-only, suppress small groups to prevent re-identification.

## Notes for content authoring (Phase 0)

- The ladder's `grade_equivalent` and `outcome_ref` values are **locked** (validated against NIPUN Bharat Lakshya Soochi 2021 and NCERT Learning Outcomes at Elementary Stage 2017). Verify exact section numbers in those documents when writing item prompts that reference specific outcomes.
- Grade 4 has only one topic (rank 13, fractions comparison). Consider adding a 2-digit × 2-digit multiplication topic (NCERT Class 4) when starting Phase 1 content authoring.
- For every concept, author the four item roles: at least one worked_example, several guided (with hints/step-backs), an independent set sized for the threshold, and a topic check-test at the topic level.
- Every item needs audio in the pilot language (audio-first is mandatory here).
