-- =============================================================================
-- Seed: Track 2 — Gap-Closing Numeracy ladder (15 topics)
-- Run after migration 20260602000000_track2_numeracy.sql.
-- Safe to re-run (ON CONFLICT DO NOTHING).
--
-- UUIDs are stable so they can be referenced in concepts, items, and tests.
-- Namespace: 00000000-0000-0000-0010-000000000{rank:03d}
--
-- Grade distribution (locked, validated against NIPUN Bharat 2021 and
-- NCERT Learning Outcomes – Elementary Stage 2017):
--   Grade 1 → ranks 1–5   (5 topics)
--   Grade 2 → ranks 6–8   (3 topics)
--   Grade 3 → ranks 9–12  (4 topics)
--   Grade 4 → rank  13    (1 topic — see authoring note in DATA_MODEL.md)
--   Grade 5 → ranks 14–15 (2 topics)
-- =============================================================================

insert into numeracy_topics (id, rank, name, grade_equivalent, outcome_ref) values

  -- ── Grade 1 ──────────────────────────────────────────────────────────────

  (
    '00000000-0000-0000-0010-000000000001',
    1,
    'Number recognition (1-digit)',
    1,
    'NIPUN Bharat (2021), Balvatika Numeracy Lakshya: recognises and reads numerals 1–10'
  ),
  (
    '00000000-0000-0000-0010-000000000002',
    2,
    'Counting & number sense to 99',
    1,
    'NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: reads, writes and counts numbers 1–99'
  ),
  (
    '00000000-0000-0000-0010-000000000003',
    3,
    'Place value (tens/ones)',
    1,
    'NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: understands place value of tens and ones in 2-digit numbers'
  ),
  (
    '00000000-0000-0000-0010-000000000004',
    4,
    'Addition (without carrying)',
    1,
    'NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: adds two-digit numbers without regrouping'
  ),
  (
    '00000000-0000-0000-0010-000000000005',
    5,
    'Subtraction (without borrowing)',
    1,
    'NIPUN Bharat (2021), Grade 1 Numeracy Lakshya: subtracts two-digit numbers without regrouping'
  ),

  -- ── Grade 2 ──────────────────────────────────────────────────────────────

  (
    '00000000-0000-0000-0010-000000000006',
    6,
    'Addition (with carrying)',
    2,
    'NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: adds numbers with regrouping (carrying)'
  ),
  (
    '00000000-0000-0000-0010-000000000007',
    7,
    'Subtraction (with borrowing)',
    2,
    'NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: subtracts numbers with regrouping (borrowing)'
  ),
  (
    '00000000-0000-0000-0010-000000000008',
    8,
    'Place value (hundreds/thousands)',
    2,
    'NIPUN Bharat (2021), Grade 2 Numeracy Lakshya: reads and writes numbers 1–999; understands hundreds place value'
  ),

  -- ── Grade 3 ──────────────────────────────────────────────────────────────

  (
    '00000000-0000-0000-0010-000000000009',
    9,
    'Multiplication (tables, basic)',
    3,
    'NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: knows multiplication facts; understands multiplication as repeated addition'
  ),
  (
    '00000000-0000-0000-0010-000000000010',
    10,
    'Multiplication (2-digit × 1-digit)',
    3,
    'NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: multiplies 2-digit by 1-digit numbers'
  ),
  (
    '00000000-0000-0000-0010-000000000011',
    11,
    'Division (basic)',
    3,
    'NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: understands division as equal sharing and grouping'
  ),
  (
    '00000000-0000-0000-0010-000000000012',
    12,
    'Fractions (intro: half, quarter)',
    3,
    'NIPUN Bharat (2021), Grade 3 Numeracy Lakshya: identifies and represents simple fractions (½, ¼, ¾)'
  ),

  -- ── Grade 4 ──────────────────────────────────────────────────────────────

  (
    '00000000-0000-0000-0010-000000000013',
    13,
    'Fractions (equivalent, compare)',
    4,
    'NCERT Learning Outcomes – Elementary Stage (2017), Class 4 Mathematics: identifies equivalent fractions; compares like and unlike fractions'
  ),

  -- ── Grade 5 ──────────────────────────────────────────────────────────────

  (
    '00000000-0000-0000-0010-000000000014',
    14,
    'Decimals (intro)',
    5,
    'NCERT Learning Outcomes – Elementary Stage (2017), Class 5 Mathematics: reads, writes and compares decimal numbers (tenths, hundredths)'
  ),
  (
    '00000000-0000-0000-0010-000000000015',
    15,
    'Multi-step word problems',
    5,
    'NCERT Learning Outcomes – Elementary Stage (2017), Class 5 Mathematics: solves multi-step arithmetic word problems using all four operations'
  )

on conflict (id) do nothing;
