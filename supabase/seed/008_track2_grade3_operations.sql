-- =============================================================================
-- Seed: Track 2 — Topics 9–12 (Grade 3)
-- Covers:
--   Rank  9 — Multiplication (tables, basic)          [Grade 3]
--   Rank 10 — Multiplication (2-digit × 1-digit)      [Grade 3]
--   Rank 11 — Division (basic)                        [Grade 3]
--   Rank 12 — Fractions (intro: half, quarter)        [Grade 3]
--
-- Run after 007_track2_grade2_place_value.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 84 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic  9 concepts : 00000000-0000-0000-0090-000000000{n:03d}
--   Topic  9 items    : 00000000-0000-0000-0091-000000000{seq:03d}  (001–020)
--   Topic 10 concepts : 00000000-0000-0000-0100-000000000{n:03d}
--   Topic 10 items    : 00000000-0000-0000-0101-000000000{seq:03d}  (001–020)
--   Topic 11 concepts : 00000000-0000-0000-0110-000000000{n:03d}
--   Topic 11 items    : 00000000-0000-0000-0111-000000000{seq:03d}  (001–020)
--   Topic 12 concepts : 00000000-0000-0000-0120-000000000{n:03d}
--   Topic 12 items    : 00000000-0000-0000-0121-000000000{seq:03d}  (001–020)
--
-- Audio URLs are placeholders; replace with real Supabase Storage URLs.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 9 — Multiplication (tables, basic)
-- Topic ID: 00000000-0000-0000-0010-000000000009
-- NIPUN: knows multiplication facts; understands multiplication as repeated addition
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0090-000000000001',
   '00000000-0000-0000-0010-000000000009',
   'Multiplication as repeated addition', 1),
  ('00000000-0000-0000-0090-000000000002',
   '00000000-0000-0000-0010-000000000009',
   'Times tables: 2, 3 and 5', 2),
  ('00000000-0000-0000-0090-000000000003',
   '00000000-0000-0000-0010-000000000009',
   'Check-test: Multiplication tables', 3)
on conflict (id) do nothing;

-- ── Topic 9 / Concept 1: Multiplication as repeated addition  (items 001–007) ─

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "3 × 4 = ?"
  (
    '00000000-0000-0000-0091-000000000001',
    '00000000-0000-0000-0090-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 3 × 4 = ?',
    $json${
      "steps": [
        {
          "prompt": "3 × 4 means: add 4 three times.  First group of 4?",
          "value": 4,
          "explanation": "4 + 4 + 4.  First 4 = 4.",
          "audio_url": "/audio/en/multiplication-tables/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Add the second group: 4 + 4 = ?",
          "value": 8,
          "explanation": "Two groups of 4 = 8.",
          "audio_url": "/audio/en/multiplication-tables/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Add the third group: 8 + 4 = ?",
          "value": 12,
          "explanation": "Three groups of 4 = 12.  So 3 × 4 = 12.",
          "audio_url": "/audio/en/multiplication-tables/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "2 × 5 = ?"  answer: 10 (index 2)
  (
    '00000000-0000-0000-0091-000000000002',
    '00000000-0000-0000-0090-000000000001',
    'mcq',
    'guided',
    'What is 2 × 5?',
    $json${
      "options": ["7", "5", "10", "15"],
      "correct_index": 2,
      "hint": "2 × 5 means 5 + 5."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "4 × 3 = ?"  answer: 12
  (
    '00000000-0000-0000-0091-000000000003',
    '00000000-0000-0000-0090-000000000001',
    'numeric',
    'guided',
    'What is 4 × 3?',
    $json${
      "value": 12,
      "hint": "4 × 3 means 3 + 3 + 3 + 3."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "5 × 2 = ?"  answer: 10
  (
    '00000000-0000-0000-0091-000000000004',
    '00000000-0000-0000-0090-000000000001',
    'numeric',
    'independent',
    'What is 5 × 2?',
    $json${ "value": 10 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "3 × 3 = ?"  answer: 9
  (
    '00000000-0000-0000-0091-000000000005',
    '00000000-0000-0000-0090-000000000001',
    'numeric',
    'independent',
    'What is 3 × 3?',
    $json${ "value": 9 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "2 × 7 = ?"  answer: 14
  (
    '00000000-0000-0000-0091-000000000006',
    '00000000-0000-0000-0090-000000000001',
    'numeric',
    'independent',
    'What is 2 × 7?',
    $json${ "value": 14 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "5 × 3 = ?"  answer: 15
  (
    '00000000-0000-0000-0091-000000000007',
    '00000000-0000-0000-0090-000000000001',
    'numeric',
    'independent',
    'What is 5 × 3?',
    $json${ "value": 15 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 9 / Concept 2: Times tables 2, 3, 5  (items 008–015) ───────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "5 × 6 = 30"
  (
    '00000000-0000-0000-0091-000000000008',
    '00000000-0000-0000-0090-000000000002',
    'step',
    'worked_example',
    'Watch: 5 × 6 = ?  Use the 5-times table.',
    $json${
      "steps": [
        {
          "prompt": "Count by 5s, six times: 5, 10, 15 — what comes next?",
          "value": 20,
          "explanation": "5, 10, 15, 20 — that's four 5s.",
          "audio_url": "/audio/en/multiplication-tables/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Continue: 20, 25 — what comes next (six 5s)?",
          "value": 30,
          "explanation": "20, 25, 30.  6 × 5 = 30.",
          "audio_url": "/audio/en/multiplication-tables/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/worked-example-1.mp3'
  ),

  -- 009  guided / mcq  — "3 × 7 = ?"  answer: 21 (index 0)
  (
    '00000000-0000-0000-0091-000000000009',
    '00000000-0000-0000-0090-000000000002',
    'mcq',
    'guided',
    'What is 3 × 7?',
    $json${
      "options": ["21", "24", "27", "18"],
      "correct_index": 0,
      "hint": "Count by 3s seven times: 3, 6, 9, 12, 15, 18, 21."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/guided-1.mp3'
  ),

  -- 010  guided / numeric  — "5 × 4 = ?"  answer: 20
  (
    '00000000-0000-0000-0091-000000000010',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'guided',
    'What is 5 × 4?',
    $json${
      "value": 20,
      "hint": "5 × 4 = 5, 10, 15, 20."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "2 × 8 = ?"  answer: 16
  (
    '00000000-0000-0000-0091-000000000011',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'guided',
    'What is 2 × 8?',
    $json${
      "value": 16,
      "hint": "Count by 2s eight times."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "2 × 9 = ?"  answer: 18
  (
    '00000000-0000-0000-0091-000000000012',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'independent',
    'What is 2 × 9?',
    $json${ "value": 18 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "3 × 5 = ?"  answer: 15
  (
    '00000000-0000-0000-0091-000000000013',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'independent',
    'What is 3 × 5?',
    $json${ "value": 15 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "5 × 7 = ?"  answer: 35
  (
    '00000000-0000-0000-0091-000000000014',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'independent',
    'What is 5 × 7?',
    $json${ "value": 35 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "3 × 8 = ?"  answer: 24
  (
    '00000000-0000-0000-0091-000000000015',
    '00000000-0000-0000-0090-000000000002',
    'numeric',
    'independent',
    'What is 3 × 8?',
    $json${ "value": 24 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 9 / Concept 3: Check-test  (items 016–020) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "4 × 4 = ?"  answer: 16
  (
    '00000000-0000-0000-0091-000000000016',
    '00000000-0000-0000-0090-000000000003',
    'numeric',
    'checktest',
    'What is 4 × 4?',
    $json${ "value": 16 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "2 × 6 = ?"  answer: 12 (index 2)
  (
    '00000000-0000-0000-0091-000000000017',
    '00000000-0000-0000-0090-000000000003',
    'mcq',
    'checktest',
    'What is 2 × 6?',
    $json${
      "options": ["8", "10", "12", "14"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "5 × 9 = ?"  answer: 45
  (
    '00000000-0000-0000-0091-000000000018',
    '00000000-0000-0000-0090-000000000003',
    'numeric',
    'checktest',
    'What is 5 × 9?',
    $json${ "value": 45 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "3 × 6 = 18" via repeated addition
  (
    '00000000-0000-0000-0091-000000000019',
    '00000000-0000-0000-0090-000000000003',
    'step',
    'checktest',
    'Use repeated addition to solve: 3 × 6 = ?',
    $json${
      "steps": [
        {
          "prompt": "First group of 6?",
          "value": 6,
          "audio_url": "/audio/en/multiplication-tables/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Two groups: 6 + 6 = ?",
          "value": 12,
          "audio_url": "/audio/en/multiplication-tables/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Three groups: 12 + 6 = ?",
          "value": 18,
          "audio_url": "/audio/en/multiplication-tables/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "5 × 8 = ?"  answer: 40
  (
    '00000000-0000-0000-0091-000000000020',
    '00000000-0000-0000-0090-000000000003',
    'numeric',
    'checktest',
    'What is 5 × 8?',
    $json${ "value": 40 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-tables/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 10 — Multiplication (2-digit × 1-digit)
-- Topic ID: 00000000-0000-0000-0010-000000000010
-- NIPUN: multiplies 2-digit by 1-digit numbers
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0100-000000000001',
   '00000000-0000-0000-0010-000000000010',
   '2-digit × 1-digit without carrying in ones', 1),
  ('00000000-0000-0000-0100-000000000002',
   '00000000-0000-0000-0010-000000000010',
   '2-digit × 1-digit with carrying', 2),
  ('00000000-0000-0000-0100-000000000003',
   '00000000-0000-0000-0010-000000000010',
   'Check-test: 2-digit × 1-digit multiplication', 3)
on conflict (id) do nothing;

-- ── Topic 10 / Concept 1: 2-digit × 1-digit (no carrying)  (items 001–007) ───

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "21 × 3 = 63"
  --      ones: 1×3=3 · tens: 2×3=6 · answer: 63
  (
    '00000000-0000-0000-0101-000000000001',
    '00000000-0000-0000-0100-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 21 × 3 = ?',
    $json${
      "steps": [
        {
          "prompt": "Multiply the ones: 1 × 3 = ?",
          "value": 3,
          "explanation": "Always start with the ones digit.  1 × 3 = 3.",
          "audio_url": "/audio/en/multiplication-2digit/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Multiply the tens: 2 × 3 = ?",
          "value": 6,
          "explanation": "Now multiply the tens digit.  2 × 3 = 6.",
          "audio_url": "/audio/en/multiplication-2digit/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 63,
          "explanation": "6 tens and 3 ones = 63.  So 21 × 3 = 63.",
          "audio_url": "/audio/en/multiplication-2digit/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "32 × 2 = ?"  answer: 64 (index 1)
  --      ones: 2×2=4 · tens: 3×2=6 · answer: 64
  (
    '00000000-0000-0000-0101-000000000002',
    '00000000-0000-0000-0100-000000000001',
    'mcq',
    'guided',
    'What is 32 × 2?',
    $json${
      "options": ["34", "64", "62", "66"],
      "correct_index": 1,
      "hint": "Ones: 2 × 2.  Tens: 3 × 2."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "43 × 2 = ?"  answer: 86
  --      ones: 3×2=6 · tens: 4×2=8 · answer: 86
  (
    '00000000-0000-0000-0101-000000000003',
    '00000000-0000-0000-0100-000000000001',
    'numeric',
    'guided',
    'What is 43 × 2?',
    $json${
      "value": 86,
      "hint": "Ones: 3 × 2.  Tens: 4 × 2."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "11 × 4 = ?"  answer: 44
  (
    '00000000-0000-0000-0101-000000000004',
    '00000000-0000-0000-0100-000000000001',
    'numeric',
    'independent',
    'What is 11 × 4?',
    $json${ "value": 44 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "22 × 3 = ?"  answer: 66
  (
    '00000000-0000-0000-0101-000000000005',
    '00000000-0000-0000-0100-000000000001',
    'numeric',
    'independent',
    'What is 22 × 3?',
    $json${ "value": 66 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "31 × 3 = ?"  answer: 93
  (
    '00000000-0000-0000-0101-000000000006',
    '00000000-0000-0000-0100-000000000001',
    'numeric',
    'independent',
    'What is 31 × 3?',
    $json${ "value": 93 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "13 × 3 = ?"  answer: 39
  --      ones: 3×3=9 · tens: 1×3=3 · answer: 39
  (
    '00000000-0000-0000-0101-000000000007',
    '00000000-0000-0000-0100-000000000001',
    'numeric',
    'independent',
    'What is 13 × 3?',
    $json${ "value": 39 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 10 / Concept 2: 2-digit × 1-digit (with carrying)  (items 008–015) ─

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "24 × 3 = 72"
  --      ones: 4×3=12 → write 2, carry 1 · tens: 2×3=6, 6+1=7 · answer: 72
  (
    '00000000-0000-0000-0101-000000000008',
    '00000000-0000-0000-0100-000000000002',
    'step',
    'worked_example',
    'Watch how we solve: 24 × 3 = ?',
    $json${
      "steps": [
        {
          "prompt": "Multiply the ones: 4 × 3 = ?",
          "value": 12,
          "explanation": "4 × 3 = 12.  Write the 2 in the ones place, carry the 1 to the tens.",
          "audio_url": "/audio/en/multiplication-2digit/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Multiply the tens then add the carry: 2 × 3 + 1 = ?",
          "value": 7,
          "explanation": "2 × 3 = 6, plus the carried 1 = 7.  Write 7 in the tens place.",
          "audio_url": "/audio/en/multiplication-2digit/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 72,
          "explanation": "7 tens and 2 ones = 72.  So 24 × 3 = 72.",
          "audio_url": "/audio/en/multiplication-2digit/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "26 × 3 = 78"
  --      ones: 6×3=18 → write 8, carry 1 · tens: 2×3=6, 6+1=7 · answer: 78
  (
    '00000000-0000-0000-0101-000000000009',
    '00000000-0000-0000-0100-000000000002',
    'step',
    'guided',
    'Solve step by step: 26 × 3 = ?',
    $json${
      "steps": [
        {
          "prompt": "Ones: 6 × 3 = ?",
          "value": 18,
          "hint": "6 × 3 = 18.  Write 8, carry 1.",
          "audio_url": "/audio/en/multiplication-2digit/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Tens: 2 × 3 + 1 (carry) = ?",
          "value": 7,
          "hint": "2 × 3 = 6, then 6 + 1 = 7.",
          "audio_url": "/audio/en/multiplication-2digit/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 78,
          "hint": "7 tens and 8 ones.",
          "audio_url": "/audio/en/multiplication-2digit/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Multiply ones first; if the result is 10 or more, carry the tens digit."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "17 × 4 = ?"  answer: 68 (index 0)
  --      ones: 7×4=28 → write 8, carry 2 · tens: 1×4=4, 4+2=6 · answer: 68
  (
    '00000000-0000-0000-0101-000000000010',
    '00000000-0000-0000-0100-000000000002',
    'mcq',
    'guided',
    'What is 17 × 4?',
    $json${
      "options": ["68", "48", "64", "78"],
      "correct_index": 0,
      "hint": "Ones: 7 × 4 = 28.  Write 8, carry 2.  Tens: 1 × 4 + 2."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "14 × 5 = ?"  answer: 70
  --      ones: 4×5=20 → write 0, carry 2 · tens: 1×5=5, 5+2=7 · answer: 70
  (
    '00000000-0000-0000-0101-000000000011',
    '00000000-0000-0000-0100-000000000002',
    'numeric',
    'guided',
    'What is 14 × 5?',
    $json${
      "value": 70,
      "hint": "Ones: 4 × 5 = 20.  Write 0, carry 2.  Tens: 1 × 5 + 2."
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "23 × 4 = ?"  answer: 92
  --      ones: 3×4=12 → write 2, carry 1 · tens: 2×4=8, 8+1=9 · answer: 92
  (
    '00000000-0000-0000-0101-000000000012',
    '00000000-0000-0000-0100-000000000002',
    'numeric',
    'independent',
    'What is 23 × 4?',
    $json${ "value": 92 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "19 × 3 = ?"  answer: 57
  --      ones: 9×3=27 → write 7, carry 2 · tens: 1×3=3, 3+2=5 · answer: 57
  (
    '00000000-0000-0000-0101-000000000013',
    '00000000-0000-0000-0100-000000000002',
    'numeric',
    'independent',
    'What is 19 × 3?',
    $json${ "value": 57 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "28 × 3 = ?"  answer: 84
  --      ones: 8×3=24 → write 4, carry 2 · tens: 2×3=6, 6+2=8 · answer: 84
  (
    '00000000-0000-0000-0101-000000000014',
    '00000000-0000-0000-0100-000000000002',
    'numeric',
    'independent',
    'What is 28 × 3?',
    $json${ "value": 84 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "36 × 2 = ?"  answer: 72
  --      ones: 6×2=12 → write 2, carry 1 · tens: 3×2=6, 6+1=7 · answer: 72
  (
    '00000000-0000-0000-0101-000000000015',
    '00000000-0000-0000-0100-000000000002',
    'numeric',
    'independent',
    'What is 36 × 2?',
    $json${ "value": 72 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 10 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "21 × 4 = ?"  answer: 84
  --      ones: 1×4=4 · tens: 2×4=8 · answer: 84
  (
    '00000000-0000-0000-0101-000000000016',
    '00000000-0000-0000-0100-000000000003',
    'numeric',
    'checktest',
    'What is 21 × 4?',
    $json${ "value": 84 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "15 × 5 = ?"  answer: 75 (index 2)
  --      ones: 5×5=25 → write 5, carry 2 · tens: 1×5=5, 5+2=7 · answer: 75
  (
    '00000000-0000-0000-0101-000000000017',
    '00000000-0000-0000-0100-000000000003',
    'mcq',
    'checktest',
    'What is 15 × 5?',
    $json${
      "options": ["55", "65", "75", "85"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "27 × 3 = ?"  answer: 81
  --      ones: 7×3=21 → write 1, carry 2 · tens: 2×3=6, 6+2=8 · answer: 81
  (
    '00000000-0000-0000-0101-000000000018',
    '00000000-0000-0000-0100-000000000003',
    'numeric',
    'checktest',
    'What is 27 × 3?',
    $json${ "value": 81 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "18 × 4 = 72"
  --      ones: 8×4=32 → write 2, carry 3 · tens: 1×4=4, 4+3=7 · answer: 72
  (
    '00000000-0000-0000-0101-000000000019',
    '00000000-0000-0000-0100-000000000003',
    'step',
    'checktest',
    'Solve step by step: 18 × 4 = ?',
    $json${
      "steps": [
        {
          "prompt": "Ones: 8 × 4 = ?",
          "value": 32,
          "audio_url": "/audio/en/multiplication-2digit/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Write 2, carry 3.  Tens: 1 × 4 + 3 = ?",
          "value": 7,
          "audio_url": "/audio/en/multiplication-2digit/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 72,
          "audio_url": "/audio/en/multiplication-2digit/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "34 × 2 = ?"  answer: 68
  --      ones: 4×2=8 · tens: 3×2=6 · answer: 68
  (
    '00000000-0000-0000-0101-000000000020',
    '00000000-0000-0000-0100-000000000003',
    'numeric',
    'checktest',
    'What is 34 × 2?',
    $json${ "value": 68 }$json$::jsonb,
    'en',
    '/audio/en/multiplication-2digit/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 11 — Division (basic)
-- Topic ID: 00000000-0000-0000-0010-000000000011
-- NIPUN: understands division as equal sharing and grouping
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0110-000000000001',
   '00000000-0000-0000-0010-000000000011',
   'Division as equal sharing', 1),
  ('00000000-0000-0000-0110-000000000002',
   '00000000-0000-0000-0010-000000000011',
   'Division as grouping (how many groups?)', 2),
  ('00000000-0000-0000-0110-000000000003',
   '00000000-0000-0000-0010-000000000011',
   'Check-test: Division', 3)
on conflict (id) do nothing;

-- ── Topic 11 / Concept 1: Division as equal sharing  (items 001–007) ─────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "12 ÷ 4 = 3"
  (
    '00000000-0000-0000-0111-000000000001',
    '00000000-0000-0000-0110-000000000001',
    'step',
    'worked_example',
    'Watch: 12 biscuits shared equally among 4 children. How many each?',
    $json${
      "steps": [
        {
          "prompt": "Give each child 1 biscuit at a time.  Round 1: 1 each.  Total given so far?",
          "value": 4,
          "explanation": "4 children × 1 = 4 biscuits given.",
          "audio_url": "/audio/en/division/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Round 2: each child gets 1 more.  Total given so far?",
          "value": 8,
          "explanation": "4 children × 2 = 8 biscuits given.",
          "audio_url": "/audio/en/division/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Round 3: each child gets 1 more.  All 12 given.  Each child has?",
          "value": 3,
          "explanation": "12 ÷ 4 = 3.  Each child gets 3 biscuits.",
          "audio_url": "/audio/en/division/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/division/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "10 ÷ 2 = ?"  answer: 5 (index 1)
  (
    '00000000-0000-0000-0111-000000000002',
    '00000000-0000-0000-0110-000000000001',
    'mcq',
    'guided',
    '10 apples shared equally between 2 children. How many each?',
    $json${
      "options": ["2", "5", "8", "10"],
      "correct_index": 1,
      "hint": "10 ÷ 2 = ?  Half of 10 is?"
    }$json$::jsonb,
    'en',
    '/audio/en/division/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "15 ÷ 3 = ?"  answer: 5
  (
    '00000000-0000-0000-0111-000000000003',
    '00000000-0000-0000-0110-000000000001',
    'numeric',
    'guided',
    '15 mangoes shared among 3 friends. How many each?',
    $json${
      "value": 5,
      "hint": "15 ÷ 3 = ?  Think: 3 × ? = 15."
    }$json$::jsonb,
    'en',
    '/audio/en/division/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "8 ÷ 4 = ?"  answer: 2
  (
    '00000000-0000-0000-0111-000000000004',
    '00000000-0000-0000-0110-000000000001',
    'numeric',
    'independent',
    'What is 8 ÷ 4?',
    $json${ "value": 2 }$json$::jsonb,
    'en',
    '/audio/en/division/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "20 ÷ 5 = ?"  answer: 4
  (
    '00000000-0000-0000-0111-000000000005',
    '00000000-0000-0000-0110-000000000001',
    'numeric',
    'independent',
    'What is 20 ÷ 5?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/division/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "12 ÷ 3 = ?"  answer: 4
  (
    '00000000-0000-0000-0111-000000000006',
    '00000000-0000-0000-0110-000000000001',
    'numeric',
    'independent',
    'What is 12 ÷ 3?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/division/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "18 ÷ 6 = ?"  answer: 3
  (
    '00000000-0000-0000-0111-000000000007',
    '00000000-0000-0000-0110-000000000001',
    'numeric',
    'independent',
    'What is 18 ÷ 6?',
    $json${ "value": 3 }$json$::jsonb,
    'en',
    '/audio/en/division/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 11 / Concept 2: Division as grouping  (items 008–015) ──────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "24 ÷ 4 = 6"
  (
    '00000000-0000-0000-0111-000000000008',
    '00000000-0000-0000-0110-000000000002',
    'step',
    'worked_example',
    'Watch: 24 books packed into boxes of 4. How many boxes?',
    $json${
      "steps": [
        {
          "prompt": "First box: take 4 books.  Books remaining?",
          "value": 20,
          "explanation": "24 - 4 = 20.  One box filled.",
          "audio_url": "/audio/en/division/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Keep making groups of 4.  How many groups of 4 fit into 24?",
          "value": 6,
          "explanation": "24 ÷ 4 = 6.  We fill 6 boxes.  (4 × 6 = 24)",
          "audio_url": "/audio/en/division/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/division/c2/worked-example-1.mp3'
  ),

  -- 009  guided / mcq  — "21 ÷ 3 = ?"  answer: 7 (index 2)
  (
    '00000000-0000-0000-0111-000000000009',
    '00000000-0000-0000-0110-000000000002',
    'mcq',
    'guided',
    '21 children sit in rows of 3. How many rows?',
    $json${
      "options": ["6", "63", "7", "9"],
      "correct_index": 2,
      "hint": "3 × ? = 21."
    }$json$::jsonb,
    'en',
    '/audio/en/division/c2/guided-1.mp3'
  ),

  -- 010  guided / numeric  — "35 ÷ 5 = ?"  answer: 7
  (
    '00000000-0000-0000-0111-000000000010',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'guided',
    '35 flowers arranged in bunches of 5. How many bunches?',
    $json${
      "value": 7,
      "hint": "5 × ? = 35."
    }$json$::jsonb,
    'en',
    '/audio/en/division/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "16 ÷ 4 = ?"  answer: 4
  (
    '00000000-0000-0000-0111-000000000011',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'guided',
    'What is 16 ÷ 4?',
    $json${
      "value": 4,
      "hint": "4 × ? = 16."
    }$json$::jsonb,
    'en',
    '/audio/en/division/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "30 ÷ 5 = ?"  answer: 6
  (
    '00000000-0000-0000-0111-000000000012',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'independent',
    'What is 30 ÷ 5?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/division/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "28 ÷ 7 = ?"  answer: 4
  (
    '00000000-0000-0000-0111-000000000013',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'independent',
    'What is 28 ÷ 7?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/division/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "36 ÷ 6 = ?"  answer: 6
  (
    '00000000-0000-0000-0111-000000000014',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'independent',
    'What is 36 ÷ 6?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/division/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "40 ÷ 8 = ?"  answer: 5
  (
    '00000000-0000-0000-0111-000000000015',
    '00000000-0000-0000-0110-000000000002',
    'numeric',
    'independent',
    'What is 40 ÷ 8?',
    $json${ "value": 5 }$json$::jsonb,
    'en',
    '/audio/en/division/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 11 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "14 ÷ 2 = ?"  answer: 7
  (
    '00000000-0000-0000-0111-000000000016',
    '00000000-0000-0000-0110-000000000003',
    'numeric',
    'checktest',
    'What is 14 ÷ 2?',
    $json${ "value": 7 }$json$::jsonb,
    'en',
    '/audio/en/division/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "27 ÷ 3 = ?"  answer: 9 (index 3)
  (
    '00000000-0000-0000-0111-000000000017',
    '00000000-0000-0000-0110-000000000003',
    'mcq',
    'checktest',
    'What is 27 ÷ 3?',
    $json${
      "options": ["6", "7", "8", "9"],
      "correct_index": 3
    }$json$::jsonb,
    'en',
    '/audio/en/division/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "32 ÷ 4 = ?"  answer: 8
  (
    '00000000-0000-0000-0111-000000000018',
    '00000000-0000-0000-0110-000000000003',
    'numeric',
    'checktest',
    'What is 32 ÷ 4?',
    $json${ "value": 8 }$json$::jsonb,
    'en',
    '/audio/en/division/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "25 ÷ 5 = 5"
  (
    '00000000-0000-0000-0111-000000000019',
    '00000000-0000-0000-0110-000000000003',
    'step',
    'checktest',
    '25 sweets packed in bags of 5. How many bags? Solve step by step.',
    $json${
      "steps": [
        {
          "prompt": "5 × ? = 25.  Think: how many 5s make 25?",
          "value": 5,
          "audio_url": "/audio/en/division/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "So 25 ÷ 5 = ?",
          "value": 5,
          "audio_url": "/audio/en/division/checktest/checktest-4-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/division/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "42 ÷ 6 = ?"  answer: 7
  (
    '00000000-0000-0000-0111-000000000020',
    '00000000-0000-0000-0110-000000000003',
    'numeric',
    'checktest',
    'What is 42 ÷ 6?',
    $json${ "value": 7 }$json$::jsonb,
    'en',
    '/audio/en/division/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 12 — Fractions (intro: half, quarter)
-- Topic ID: 00000000-0000-0000-0010-000000000012
-- NIPUN: identifies and represents simple fractions (½, ¼, ¾)
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0120-000000000001',
   '00000000-0000-0000-0010-000000000012',
   'Half (1/2): equal sharing into 2 parts', 1),
  ('00000000-0000-0000-0120-000000000002',
   '00000000-0000-0000-0010-000000000012',
   'Quarter (1/4) and three-quarters (3/4)', 2),
  ('00000000-0000-0000-0120-000000000003',
   '00000000-0000-0000-0010-000000000012',
   'Check-test: Fractions half and quarter', 3)
on conflict (id) do nothing;

-- ── Topic 12 / Concept 1: Half  (items 001–007) ───────────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "Half of 10 = 5"
  (
    '00000000-0000-0000-0121-000000000001',
    '00000000-0000-0000-0120-000000000001',
    'step',
    'worked_example',
    'Watch: A pizza is cut into 2 equal pieces. What fraction is 1 piece?',
    $json${
      "steps": [
        {
          "prompt": "How many equal pieces total?",
          "value": 2,
          "explanation": "The pizza is cut into 2 equal pieces.",
          "audio_url": "/audio/en/fractions-intro/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "We take 1 piece out of 2.  The fraction is 1/2.  What is half of 10 rotis?",
          "value": 5,
          "explanation": "1/2 of 10 = 10 ÷ 2 = 5.  Half means divide by 2.",
          "audio_url": "/audio/en/fractions-intro/c1/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "What fraction is 1 piece when cut into 2?"  answer: 1/2 (index 0)
  (
    '00000000-0000-0000-0121-000000000002',
    '00000000-0000-0000-0120-000000000001',
    'mcq',
    'guided',
    'A ribbon is cut into 2 equal pieces. What fraction is each piece?',
    $json${
      "options": ["1/2", "1/4", "2/1", "1/3"],
      "correct_index": 0,
      "hint": "1 piece out of 2 equal pieces = 1/2."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "Half of 8 = ?"  answer: 4
  (
    '00000000-0000-0000-0121-000000000003',
    '00000000-0000-0000-0120-000000000001',
    'numeric',
    'guided',
    'What is half of 8?',
    $json${
      "value": 4,
      "hint": "Half means divide by 2.  8 ÷ 2 = ?"
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "Half of 12 = ?"  answer: 6
  (
    '00000000-0000-0000-0121-000000000004',
    '00000000-0000-0000-0120-000000000001',
    'numeric',
    'independent',
    'What is half of 12?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "Half of 20 = ?"  answer: 10
  (
    '00000000-0000-0000-0121-000000000005',
    '00000000-0000-0000-0120-000000000001',
    'numeric',
    'independent',
    'What is half of 20?',
    $json${ "value": 10 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "Half of 6 = ?"  answer: 3
  (
    '00000000-0000-0000-0121-000000000006',
    '00000000-0000-0000-0120-000000000001',
    'numeric',
    'independent',
    'What is half of 6?',
    $json${ "value": 3 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/independent-3.mp3'
  ),

  -- 007  independent / mcq  — "4 out of 8 equal parts shaded — what fraction?" answer: 1/2 (index 0)
  (
    '00000000-0000-0000-0121-000000000007',
    '00000000-0000-0000-0120-000000000001',
    'mcq',
    'independent',
    '4 out of 8 equal parts of a shape are shaded. What fraction is shaded?',
    $json${
      "options": ["1/2", "4/8", "1/4", "3/4"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 12 / Concept 2: Quarter and three-quarters  (items 008–015) ─────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "Quarter of 8 = 2"
  (
    '00000000-0000-0000-0121-000000000008',
    '00000000-0000-0000-0120-000000000002',
    'step',
    'worked_example',
    'Watch: A chocolate has 4 equal pieces. What fraction is 1 piece?',
    $json${
      "steps": [
        {
          "prompt": "How many equal pieces total?",
          "value": 4,
          "explanation": "The chocolate is cut into 4 equal pieces.  1 piece = 1/4 (one quarter).",
          "audio_url": "/audio/en/fractions-intro/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "One quarter of 8 = ?  (Share 8 into 4 equal groups.)",
          "value": 2,
          "explanation": "8 ÷ 4 = 2.  One quarter of 8 is 2.",
          "audio_url": "/audio/en/fractions-intro/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Three quarters of 8 = ?  (Three groups of 2.)",
          "value": 6,
          "explanation": "3 × 2 = 6.  Three quarters of 8 is 6.",
          "audio_url": "/audio/en/fractions-intro/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/worked-example-1.mp3'
  ),

  -- 009  guided / mcq  — "3 out of 4 equal parts shaded — fraction?" answer: 3/4 (index 2)
  (
    '00000000-0000-0000-0121-000000000009',
    '00000000-0000-0000-0120-000000000002',
    'mcq',
    'guided',
    '3 out of 4 equal parts of a square are colored. What fraction is colored?',
    $json${
      "options": ["1/4", "1/2", "3/4", "4/3"],
      "correct_index": 2,
      "hint": "3 parts colored out of 4 equal parts = 3/4."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/guided-1.mp3'
  ),

  -- 010  guided / numeric  — "One quarter of 8 = ?"  answer: 2
  (
    '00000000-0000-0000-0121-000000000010',
    '00000000-0000-0000-0120-000000000002',
    'numeric',
    'guided',
    'What is one quarter of 8?',
    $json${
      "value": 2,
      "hint": "Quarter means divide by 4.  8 ÷ 4 = ?"
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "One quarter of 12 = ?"  answer: 3
  (
    '00000000-0000-0000-0121-000000000011',
    '00000000-0000-0000-0120-000000000002',
    'numeric',
    'guided',
    'What is one quarter of 12?',
    $json${
      "value": 3,
      "hint": "12 ÷ 4 = ?"
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "One quarter of 16 = ?"  answer: 4
  (
    '00000000-0000-0000-0121-000000000012',
    '00000000-0000-0000-0120-000000000002',
    'numeric',
    'independent',
    'What is one quarter of 16?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/independent-1.mp3'
  ),

  -- 013  independent / mcq  — "Which is bigger: 1/2 or 1/4?" answer: 1/2 (index 0)
  (
    '00000000-0000-0000-0121-000000000013',
    '00000000-0000-0000-0120-000000000002',
    'mcq',
    'independent',
    'Which fraction is bigger: 1/2 or 1/4?',
    $json${
      "options": ["1/2", "1/4", "They are equal", "Cannot tell"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "Three quarters of 8 = ?"  answer: 6
  (
    '00000000-0000-0000-0121-000000000014',
    '00000000-0000-0000-0120-000000000002',
    'numeric',
    'independent',
    'What is three quarters of 8?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "One quarter of 20 = ?"  answer: 5
  (
    '00000000-0000-0000-0121-000000000015',
    '00000000-0000-0000-0120-000000000002',
    'numeric',
    'independent',
    'What is one quarter of 20?',
    $json${ "value": 5 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 12 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "Half of 14 = ?"  answer: 7
  (
    '00000000-0000-0000-0121-000000000016',
    '00000000-0000-0000-0120-000000000003',
    'numeric',
    'checktest',
    'What is half of 14?',
    $json${ "value": 7 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "A cake cut into 4 equal pieces — fraction for 1 piece?" answer: 1/4 (index 1)
  (
    '00000000-0000-0000-0121-000000000017',
    '00000000-0000-0000-0120-000000000003',
    'mcq',
    'checktest',
    'A cake is cut into 4 equal pieces. What fraction is 1 piece?',
    $json${
      "options": ["1/2", "1/4", "3/4", "4/1"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "One quarter of 24 = ?"  answer: 6
  (
    '00000000-0000-0000-0121-000000000018',
    '00000000-0000-0000-0120-000000000003',
    'numeric',
    'checktest',
    'What is one quarter of 24?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "Three quarters of 12 = 9"
  --      Quarter of 12 = 3; three quarters = 3 × 3 = 9
  (
    '00000000-0000-0000-0121-000000000019',
    '00000000-0000-0000-0120-000000000003',
    'step',
    'checktest',
    'Find three quarters of 12.',
    $json${
      "steps": [
        {
          "prompt": "First find one quarter of 12.  12 ÷ 4 = ?",
          "value": 3,
          "audio_url": "/audio/en/fractions-intro/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Three quarters = 3 × one quarter.  3 × 3 = ?",
          "value": 9,
          "audio_url": "/audio/en/fractions-intro/checktest/checktest-4-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "Three quarters of 12 = ?"  answer: 9
  (
    '00000000-0000-0000-0121-000000000020',
    '00000000-0000-0000-0120-000000000003',
    'numeric',
    'checktest',
    'What is three quarters of 12?',
    $json${ "value": 9 }$json$::jsonb,
    'en',
    '/audio/en/fractions-intro/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
