-- =============================================================================
-- Seed: Track 2 — Topic 13: Fractions (equivalent, compare)
-- Covers:
--   Rank 13 — Fractions (equivalent, compare)        [Grade 4]
--
-- NCERT ref: identifies equivalent fractions; compares like and unlike fractions.
--
-- Run after 008_track2_grade3_operations.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 24 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 13 concepts : 00000000-0000-0000-0130-000000000{n:03d}
--   Topic 13 items    : 00000000-0000-0000-0131-000000000{seq:03d}  (001–020)
--
-- Note: fraction comparisons use MCQ (options like "3/4", "2/3") because the
-- checker cannot evaluate inequality of two fractions via a single numeric value.
-- "Find the missing number" items (e.g. 1/3 = ?/6) use numeric type.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 13 — Fractions (equivalent, compare)
-- Topic ID: 00000000-0000-0000-0010-000000000013
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0130-000000000001',
   '00000000-0000-0000-0010-000000000013',
   'Equivalent fractions', 1),
  ('00000000-0000-0000-0130-000000000002',
   '00000000-0000-0000-0010-000000000013',
   'Comparing fractions', 2),
  ('00000000-0000-0000-0130-000000000003',
   '00000000-0000-0000-0010-000000000013',
   'Check-test: Equivalent and comparing fractions', 3)
on conflict (id) do nothing;

-- ── Topic 13 / Concept 1: Equivalent fractions  (items 001–007) ──────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "1/3 = ?/6" (multiply top and bottom by 2)
  (
    '00000000-0000-0000-0131-000000000001',
    '00000000-0000-0000-0130-000000000001',
    'step',
    'worked_example',
    'Watch: Find the missing number.  1/3 = ?/6',
    $json${
      "steps": [
        {
          "prompt": "What do we multiply 3 by to get 6?",
          "value": 2,
          "explanation": "3 × 2 = 6.  To make equivalent fractions, multiply top AND bottom by the same number.",
          "audio_url": "/audio/en/fractions-equiv/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Multiply the top number by the same: 1 × 2 = ?",
          "value": 2,
          "explanation": "1 × 2 = 2.  So the missing number is 2.",
          "audio_url": "/audio/en/fractions-equiv/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "So 1/3 = ?/6.  The missing number is?",
          "value": 2,
          "explanation": "1/3 = 2/6.  Both fractions are equal — they represent the same amount.",
          "audio_url": "/audio/en/fractions-equiv/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "Which fraction equals 1/2?"
  --      2/4 = 1/2 (×2); 1/3 ≠ 1/2; 3/5 ≠ 1/2; 4/6 = 2/3 ≠ 1/2
  (
    '00000000-0000-0000-0131-000000000002',
    '00000000-0000-0000-0130-000000000001',
    'mcq',
    'guided',
    'Which of these fractions is equal to 1/2?',
    $json${
      "options": ["1/3", "2/4", "3/5", "4/6"],
      "correct_index": 1,
      "hint": "Multiply the top and bottom of 1/2 by the same number."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "1/2 = ?/6"  answer: 3 (1×3=3, 2×3=6)
  (
    '00000000-0000-0000-0131-000000000003',
    '00000000-0000-0000-0130-000000000001',
    'numeric',
    'guided',
    'Find the missing number: 1/2 = ?/6',
    $json${
      "value": 3,
      "hint": "2 × ? = 6.  Multiply the top by the same number."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "2/3 = ?/9"  answer: 6 (2×3=6, 3×3=9)
  (
    '00000000-0000-0000-0131-000000000004',
    '00000000-0000-0000-0130-000000000001',
    'numeric',
    'independent',
    'Find the missing number: 2/3 = ?/9',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/independent-1.mp3'
  ),

  -- 005  independent / mcq  — "Which fraction equals 3/4?"
  --      6/8 = 3/4 (×2); 3/8 ≠; 9/16 ≠; 4/3 is improper
  (
    '00000000-0000-0000-0131-000000000005',
    '00000000-0000-0000-0130-000000000001',
    'mcq',
    'independent',
    'Which fraction is equal to 3/4?',
    $json${
      "options": ["3/8", "6/8", "9/16", "4/3"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "3/5 = ?/10"  answer: 6 (3×2=6, 5×2=10)
  (
    '00000000-0000-0000-0131-000000000006',
    '00000000-0000-0000-0130-000000000001',
    'numeric',
    'independent',
    'Find the missing number: 3/5 = ?/10',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "4/6 = ?/3" (simplify: 4÷2=2, 6÷2=3)  answer: 2
  (
    '00000000-0000-0000-0131-000000000007',
    '00000000-0000-0000-0130-000000000001',
    'numeric',
    'independent',
    'Simplify: 4/6 = ?/3  (divide top and bottom by the same number)',
    $json${ "value": 2 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 13 / Concept 2: Comparing fractions  (items 008–015) ───────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — compare 1/2 vs 1/3 using common denominator 6
  --      1/2 = 3/6;  1/3 = 2/6;  3 > 2 so 1/2 > 1/3
  (
    '00000000-0000-0000-0131-000000000008',
    '00000000-0000-0000-0130-000000000002',
    'step',
    'worked_example',
    'Watch: Which is bigger — 1/2 or 1/3?  Use a common denominator.',
    $json${
      "steps": [
        {
          "prompt": "Find a common denominator for 2 and 3.",
          "value": 6,
          "explanation": "2 × 3 = 6.  Use 6 as the common denominator.",
          "audio_url": "/audio/en/fractions-equiv/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Convert 1/2 to sixths: 1/2 = ?/6",
          "value": 3,
          "explanation": "1 × 3 = 3, so 1/2 = 3/6.",
          "audio_url": "/audio/en/fractions-equiv/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Convert 1/3 to sixths: 1/3 = ?/6",
          "value": 2,
          "explanation": "1 × 2 = 2, so 1/3 = 2/6.",
          "audio_url": "/audio/en/fractions-equiv/c2/worked-example-1-step-3.mp3"
        },
        {
          "prompt": "Compare 3/6 and 2/6.  Which numerator is bigger?",
          "value": 3,
          "explanation": "3 > 2, so 3/6 > 2/6, meaning 1/2 > 1/3.",
          "audio_url": "/audio/en/fractions-equiv/c2/worked-example-1-step-4.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/worked-example-1.mp3'
  ),

  -- 009  guided / mcq  — "Which is bigger: 3/7 or 2/7?"
  --      Same denominator — compare numerators: 3 > 2
  (
    '00000000-0000-0000-0131-000000000009',
    '00000000-0000-0000-0130-000000000002',
    'mcq',
    'guided',
    'Which is bigger: 3/7 or 2/7?',
    $json${
      "options": ["3/7", "2/7", "They are equal", "Cannot tell"],
      "correct_index": 0,
      "hint": "Same denominator — just compare the top numbers."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "Which is bigger: 1/3 or 1/4?"
  --      Same numerator — smaller denominator means bigger piece: 1/3 > 1/4
  (
    '00000000-0000-0000-0131-000000000010',
    '00000000-0000-0000-0130-000000000002',
    'mcq',
    'guided',
    'Which fraction is bigger: 1/3 or 1/4?',
    $json${
      "options": ["1/3", "1/4", "They are equal", "Depends on the shape"],
      "correct_index": 0,
      "hint": "Same top number (1) — smaller bottom means each piece is bigger."
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "To compare 1/2 and 2/3, use common denominator 6.
  --       1/2 = 3/6, 2/3 = 4/6.  What is the common denominator?"  answer: 6
  (
    '00000000-0000-0000-0131-000000000011',
    '00000000-0000-0000-0130-000000000002',
    'numeric',
    'guided',
    'To compare 1/2 and 2/3, find a common denominator for 2 and 3.',
    $json${
      "value": 6,
      "hint": "Multiply the two denominators: 2 × 3 = ?"
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/guided-3.mp3'
  ),

  -- 012  independent / mcq  — "Which is bigger: 5/8 or 3/8?"  answer: 5/8 (index 0)
  (
    '00000000-0000-0000-0131-000000000012',
    '00000000-0000-0000-0130-000000000002',
    'mcq',
    'independent',
    'Which is bigger: 5/8 or 3/8?',
    $json${
      "options": ["5/8", "3/8", "They are equal", "Cannot compare"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/independent-1.mp3'
  ),

  -- 013  independent / mcq  — "Which is bigger: 2/3 or 3/4?"  answer: 3/4 (index 1)
  --      2/3 = 8/12;  3/4 = 9/12;  9 > 8 so 3/4 > 2/3
  (
    '00000000-0000-0000-0131-000000000013',
    '00000000-0000-0000-0130-000000000002',
    'mcq',
    'independent',
    'Which is bigger: 2/3 or 3/4?  (Hint: find a common denominator.)',
    $json${
      "options": ["2/3", "3/4", "They are equal", "Cannot tell"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/independent-2.mp3'
  ),

  -- 014  independent / mcq  — "Which is smallest: 1/2, 1/3, or 1/4?"  answer: 1/4 (index 2)
  --      Same numerator: larger denominator = smaller fraction
  (
    '00000000-0000-0000-0131-000000000014',
    '00000000-0000-0000-0130-000000000002',
    'mcq',
    'independent',
    'Which fraction is the smallest: 1/2, 1/3, or 1/4?',
    $json${
      "options": ["1/2", "1/3", "1/4", "They are all equal"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "1/2 = ?/6"  answer: 3 (1×3=3, 2×3=6)
  (
    '00000000-0000-0000-0131-000000000015',
    '00000000-0000-0000-0130-000000000002',
    'numeric',
    'independent',
    'Convert to compare: 1/2 = ?/6',
    $json${ "value": 3 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 13 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "1/4 = ?/8"  answer: 2 (1×2=2, 4×2=8)
  (
    '00000000-0000-0000-0131-000000000016',
    '00000000-0000-0000-0130-000000000003',
    'numeric',
    'checktest',
    'Find the missing number: 1/4 = ?/8',
    $json${ "value": 2 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "Which fraction is NOT equal to 1/2?"  answer: 4/9 (index 2)
  --      2/4 = 1/2 ✓; 3/6 = 1/2 ✓; 4/9 ≠ 1/2 ✓; 5/10 = 1/2 ✓
  (
    '00000000-0000-0000-0131-000000000017',
    '00000000-0000-0000-0130-000000000003',
    'mcq',
    'checktest',
    'Which fraction is NOT equal to 1/2?',
    $json${
      "options": ["2/4", "3/6", "4/9", "5/10"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "3/4 = ?/12"  answer: 9 (3×3=9, 4×3=12)
  (
    '00000000-0000-0000-0131-000000000018',
    '00000000-0000-0000-0130-000000000003',
    'numeric',
    'checktest',
    'Find the missing number: 3/4 = ?/12',
    $json${ "value": 9 }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — compare 3/4 vs 2/3 using common denominator 12
  --      3/4 = 9/12;  2/3 = 8/12;  9 > 8 so 3/4 > 2/3
  (
    '00000000-0000-0000-0131-000000000019',
    '00000000-0000-0000-0130-000000000003',
    'step',
    'checktest',
    'Compare 3/4 and 2/3.  Use 12 as the common denominator.',
    $json${
      "steps": [
        {
          "prompt": "Convert 3/4 to twelfths: 3/4 = ?/12",
          "value": 9,
          "audio_url": "/audio/en/fractions-equiv/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Convert 2/3 to twelfths: 2/3 = ?/12",
          "value": 8,
          "audio_url": "/audio/en/fractions-equiv/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Compare 9/12 and 8/12.  Which numerator is bigger?",
          "value": 9,
          "audio_url": "/audio/en/fractions-equiv/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / mcq  — "Which is bigger: 3/5 or 2/3?"  answer: 2/3 (index 1)
  --      3/5 = 9/15;  2/3 = 10/15;  10 > 9 so 2/3 > 3/5
  (
    '00000000-0000-0000-0131-000000000020',
    '00000000-0000-0000-0130-000000000003',
    'mcq',
    'checktest',
    'Which is bigger: 3/5 or 2/3?',
    $json${
      "options": ["3/5", "2/3", "They are equal", "Cannot compare"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/fractions-equiv/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
