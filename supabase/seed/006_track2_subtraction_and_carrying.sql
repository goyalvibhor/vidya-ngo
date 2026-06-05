-- =============================================================================
-- Seed: Track 2 — Topics 5–7
-- Covers:
--   Rank 5 — Subtraction (without borrowing)         [Grade 1]
--   Rank 6 — Addition (with carrying)                [Grade 2]
--   Rank 7 — Subtraction (with borrowing)            [Grade 2]
--
-- Run after 005_track2_grade1_number_sense.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 63 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 5 concepts : 00000000-0000-0000-0050-000000000{n:03d}
--   Topic 5 items    : 00000000-0000-0000-0051-000000000{seq:03d}  (001–020)
--   Topic 6 concepts : 00000000-0000-0000-0060-000000000{n:03d}
--   Topic 6 items    : 00000000-0000-0000-0061-000000000{seq:03d}  (001–020)
--   Topic 7 concepts : 00000000-0000-0000-0070-000000000{n:03d}
--   Topic 7 items    : 00000000-0000-0000-0071-000000000{seq:03d}  (001–020)
--
-- Audio URLs are placeholders; replace with real Supabase Storage URLs.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 5 — Subtraction (without borrowing)
-- Topic ID: 00000000-0000-0000-0010-000000000005
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0050-000000000001',
   '00000000-0000-0000-0010-000000000005',
   'Subtracting single-digit numbers', 1),
  ('00000000-0000-0000-0050-000000000002',
   '00000000-0000-0000-0010-000000000005',
   'Subtracting two-digit numbers without borrowing', 2),
  ('00000000-0000-0000-0050-000000000003',
   '00000000-0000-0000-0010-000000000005',
   'Check-test: Subtraction without borrowing', 3)
on conflict (id) do nothing;

-- ── Topic 5 / Concept 1: Subtracting single-digit numbers  (items 001–007) ───

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "8 - 3 = 5"
  (
    '00000000-0000-0000-0051-000000000001',
    '00000000-0000-0000-0050-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 8 - 3 = ?',
    $json${
      "steps": [
        {
          "prompt": "Start with 8.",
          "value": 8,
          "explanation": "Imagine 8 mangoes in a basket.",
          "audio_url": "/audio/en/subtraction-no-borrow/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Take away 3.",
          "value": 3,
          "explanation": "We eat 3 mangoes.  Cross them out: 8, 7, 6, 5.",
          "audio_url": "/audio/en/subtraction-no-borrow/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "How many are left?",
          "value": 5,
          "explanation": "8 - 3 = 5.  Five mangoes remain.",
          "audio_url": "/audio/en/subtraction-no-borrow/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "7 - 2 = ?"  answer: 5 (index 1)
  (
    '00000000-0000-0000-0051-000000000002',
    '00000000-0000-0000-0050-000000000001',
    'mcq',
    'guided',
    'What is 7 - 2?',
    $json${
      "options": ["4", "5", "6", "9"],
      "correct_index": 1,
      "hint": "Start at 7 and count back 2: 6, 5."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "9 - 4 = ?"  answer: 5
  (
    '00000000-0000-0000-0051-000000000003',
    '00000000-0000-0000-0050-000000000001',
    'numeric',
    'guided',
    'What is 9 - 4?',
    $json${
      "value": 5,
      "hint": "Count back from 9 four steps: 8, 7, 6, 5."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "8 - 1 = ?"  answer: 7
  (
    '00000000-0000-0000-0051-000000000004',
    '00000000-0000-0000-0050-000000000001',
    'numeric',
    'independent',
    'What is 8 - 1?',
    $json${ "value": 7 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "6 - 4 = ?"  answer: 2
  (
    '00000000-0000-0000-0051-000000000005',
    '00000000-0000-0000-0050-000000000001',
    'numeric',
    'independent',
    'What is 6 - 4?',
    $json${ "value": 2 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "9 - 5 = ?"  answer: 4
  (
    '00000000-0000-0000-0051-000000000006',
    '00000000-0000-0000-0050-000000000001',
    'numeric',
    'independent',
    'What is 9 - 5?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "7 - 3 = ?"  answer: 4
  (
    '00000000-0000-0000-0051-000000000007',
    '00000000-0000-0000-0050-000000000001',
    'numeric',
    'independent',
    'What is 7 - 3?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 5 / Concept 2: Subtracting 2-digit (no borrowing)  (items 008–015) ─

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "45 - 12 = 33"
  --      ones: 5-2=3 · tens: 4-1=3 · answer: 33
  (
    '00000000-0000-0000-0051-000000000008',
    '00000000-0000-0000-0050-000000000002',
    'step',
    'worked_example',
    'Watch how we solve: 45 - 12 = ?',
    $json${
      "steps": [
        {
          "prompt": "Subtract the ones (right column): 5 - 2 = ?",
          "value": 3,
          "explanation": "Always start on the right.  5 - 2 = 3.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Subtract the tens (left column): 4 - 1 = ?",
          "value": 3,
          "explanation": "Now subtract the tens.  4 - 1 = 3.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Put the answer together.",
          "value": 33,
          "explanation": "3 tens and 3 ones = 33.  So 45 - 12 = 33.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "37 - 15 = 22"
  --      ones: 7-5=2 · tens: 3-1=2 · answer: 22
  (
    '00000000-0000-0000-0051-000000000009',
    '00000000-0000-0000-0050-000000000002',
    'step',
    'guided',
    'Solve step by step: 37 - 15 = ?',
    $json${
      "steps": [
        {
          "prompt": "Subtract the ones: 7 - 5 = ?",
          "value": 2,
          "hint": "Look at the right column: 7 and 5.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Subtract the tens: 3 - 1 = ?",
          "value": 2,
          "hint": "Look at the left column: 3 and 1.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 22,
          "hint": "Put the tens and ones together.",
          "audio_url": "/audio/en/subtraction-no-borrow/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Start with the ones column on the right."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "58 - 23 = ?"  answer: 35 (index 2)
  --      ones: 8-3=5 · tens: 5-2=3 · answer: 35
  (
    '00000000-0000-0000-0051-000000000010',
    '00000000-0000-0000-0050-000000000002',
    'mcq',
    'guided',
    'What is 58 - 23?',
    $json${
      "options": ["25", "31", "35", "45"],
      "correct_index": 2,
      "hint": "Ones first: 8 - 3.  Then tens: 5 - 2."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "69 - 34 = ?"  answer: 35
  --      ones: 9-4=5 · tens: 6-3=3 · answer: 35
  (
    '00000000-0000-0000-0051-000000000011',
    '00000000-0000-0000-0050-000000000002',
    'numeric',
    'guided',
    'What is 69 - 34?',
    $json${
      "value": 35,
      "hint": "Ones: 9 - 4.  Tens: 6 - 3."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "47 - 25 = ?"  answer: 22
  --      ones: 7-5=2 · tens: 4-2=2 · answer: 22
  (
    '00000000-0000-0000-0051-000000000012',
    '00000000-0000-0000-0050-000000000002',
    'numeric',
    'independent',
    'What is 47 - 25?',
    $json${ "value": 22 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "76 - 43 = ?"  answer: 33
  --      ones: 6-3=3 · tens: 7-4=3 · answer: 33
  (
    '00000000-0000-0000-0051-000000000013',
    '00000000-0000-0000-0050-000000000002',
    'numeric',
    'independent',
    'What is 76 - 43?',
    $json${ "value": 33 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "85 - 32 = ?"  answer: 53
  --      ones: 5-2=3 · tens: 8-3=5 · answer: 53
  (
    '00000000-0000-0000-0051-000000000014',
    '00000000-0000-0000-0050-000000000002',
    'numeric',
    'independent',
    'What is 85 - 32?',
    $json${ "value": 53 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "94 - 61 = ?"  answer: 33
  --      ones: 4-1=3 · tens: 9-6=3 · answer: 33
  (
    '00000000-0000-0000-0051-000000000015',
    '00000000-0000-0000-0050-000000000002',
    'numeric',
    'independent',
    'What is 94 - 61?',
    $json${ "value": 33 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 5 / Concept 3: Check-test  (items 016–020) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "9 - 5 = ?"  answer: 4
  (
    '00000000-0000-0000-0051-000000000016',
    '00000000-0000-0000-0050-000000000003',
    'numeric',
    'checktest',
    'What is 9 - 5?',
    $json${ "value": 4 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "8 - 4 = ?"  answer: 4 (index 1)
  (
    '00000000-0000-0000-0051-000000000017',
    '00000000-0000-0000-0050-000000000003',
    'mcq',
    'checktest',
    'What is 8 - 4?',
    $json${
      "options": ["3", "4", "5", "12"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "56 - 24 = ?"  answer: 32
  --      ones: 6-4=2 · tens: 5-2=3 · answer: 32
  (
    '00000000-0000-0000-0051-000000000018',
    '00000000-0000-0000-0050-000000000003',
    'numeric',
    'checktest',
    'What is 56 - 24?',
    $json${ "value": 32 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "78 - 45 = 33"
  --      ones: 8-5=3 · tens: 7-4=3 · answer: 33
  (
    '00000000-0000-0000-0051-000000000019',
    '00000000-0000-0000-0050-000000000003',
    'step',
    'checktest',
    'Solve step by step: 78 - 45 = ?',
    $json${
      "steps": [
        {
          "prompt": "Subtract the ones: 8 - 5 = ?",
          "value": 3,
          "audio_url": "/audio/en/subtraction-no-borrow/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Subtract the tens: 7 - 4 = ?",
          "value": 3,
          "audio_url": "/audio/en/subtraction-no-borrow/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 33,
          "audio_url": "/audio/en/subtraction-no-borrow/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "99 - 55 = ?"  answer: 44
  --      ones: 9-5=4 · tens: 9-5=4 · answer: 44
  (
    '00000000-0000-0000-0051-000000000020',
    '00000000-0000-0000-0050-000000000003',
    'numeric',
    'checktest',
    'What is 99 - 55?',
    $json${ "value": 44 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-no-borrow/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 6 — Addition (with carrying)
-- Topic ID: 00000000-0000-0000-0010-000000000006
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0060-000000000001',
   '00000000-0000-0000-0010-000000000006',
   'Adding single-digit numbers that make 10 or more', 1),
  ('00000000-0000-0000-0060-000000000002',
   '00000000-0000-0000-0010-000000000006',
   'Adding two-digit numbers with carrying', 2),
  ('00000000-0000-0000-0060-000000000003',
   '00000000-0000-0000-0010-000000000006',
   'Check-test: Addition with carrying', 3)
on conflict (id) do nothing;

-- ── Topic 6 / Concept 1: Single-digit sums ≥ 10  (items 001–007) ─────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "7 + 6 = 13"
  (
    '00000000-0000-0000-0061-000000000001',
    '00000000-0000-0000-0060-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 7 + 6 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add 7 + 6.",
          "value": 13,
          "explanation": "7 + 6 = 13.  The answer is bigger than 9, so it has a tens digit and a ones digit.",
          "audio_url": "/audio/en/addition-carrying/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "The ones digit is?",
          "value": 3,
          "explanation": "13 has 3 in the ones place.",
          "audio_url": "/audio/en/addition-carrying/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "The tens digit is?",
          "value": 1,
          "explanation": "13 has 1 in the tens place.  We 'carry' this 1 to the tens column.",
          "audio_url": "/audio/en/addition-carrying/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "8 + 5 = ?"  answer: 13 (index 1)
  (
    '00000000-0000-0000-0061-000000000002',
    '00000000-0000-0000-0060-000000000001',
    'mcq',
    'guided',
    'What is 8 + 5?',
    $json${
      "options": ["12", "13", "14", "3"],
      "correct_index": 1,
      "hint": "Count on from 8: 9, 10, 11, 12, 13."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "9 + 7 = ?"  answer: 16
  (
    '00000000-0000-0000-0061-000000000003',
    '00000000-0000-0000-0060-000000000001',
    'numeric',
    'guided',
    'What is 9 + 7?',
    $json${
      "value": 16,
      "hint": "9 + 1 = 10, then add 6 more."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "6 + 8 = ?"  answer: 14
  (
    '00000000-0000-0000-0061-000000000004',
    '00000000-0000-0000-0060-000000000001',
    'numeric',
    'independent',
    'What is 6 + 8?',
    $json${ "value": 14 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "7 + 9 = ?"  answer: 16
  (
    '00000000-0000-0000-0061-000000000005',
    '00000000-0000-0000-0060-000000000001',
    'numeric',
    'independent',
    'What is 7 + 9?',
    $json${ "value": 16 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "5 + 8 = ?"  answer: 13
  (
    '00000000-0000-0000-0061-000000000006',
    '00000000-0000-0000-0060-000000000001',
    'numeric',
    'independent',
    'What is 5 + 8?',
    $json${ "value": 13 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "9 + 6 = ?"  answer: 15
  (
    '00000000-0000-0000-0061-000000000007',
    '00000000-0000-0000-0060-000000000001',
    'numeric',
    'independent',
    'What is 9 + 6?',
    $json${ "value": 15 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 6 / Concept 2: 2-digit addition with carrying  (items 008–015) ─────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "28 + 15 = 43"
  --      ones: 8+5=13 → write 3, carry 1 · tens: 2+1+1(carry)=4 · answer: 43
  (
    '00000000-0000-0000-0061-000000000008',
    '00000000-0000-0000-0060-000000000002',
    'step',
    'worked_example',
    'Watch how we solve: 28 + 15 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones: 8 + 5 = ?",
          "value": 13,
          "explanation": "8 + 5 = 13.  Write the 3 in the ones place and carry the 1 to the tens column.",
          "audio_url": "/audio/en/addition-carrying/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Add the tens plus the carried 1: 2 + 1 + 1 = ?",
          "value": 4,
          "explanation": "2 tens + 1 ten + the carried 1 = 4 tens.",
          "audio_url": "/audio/en/addition-carrying/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 43,
          "explanation": "4 tens and 3 ones = 43.  So 28 + 15 = 43.",
          "audio_url": "/audio/en/addition-carrying/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "37 + 24 = 61"
  --      ones: 7+4=11 → write 1, carry 1 · tens: 3+2+1=6 · answer: 61
  (
    '00000000-0000-0000-0061-000000000009',
    '00000000-0000-0000-0060-000000000002',
    'step',
    'guided',
    'Solve step by step: 37 + 24 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones: 7 + 4 = ?",
          "value": 11,
          "hint": "7 + 4 is more than 9 — carry the 1!",
          "audio_url": "/audio/en/addition-carrying/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Add the tens plus the carry: 3 + 2 + 1 = ?",
          "value": 6,
          "hint": "Don't forget the 1 you carried.",
          "audio_url": "/audio/en/addition-carrying/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 61,
          "hint": "6 tens and 1 one.",
          "audio_url": "/audio/en/addition-carrying/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Add ones first; if the sum is 10 or more, carry the 1."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "46 + 28 = ?"  answer: 74 (index 2)
  --      ones: 6+8=14 → write 4, carry 1 · tens: 4+2+1=7 · answer: 74
  (
    '00000000-0000-0000-0061-000000000010',
    '00000000-0000-0000-0060-000000000002',
    'mcq',
    'guided',
    'What is 46 + 28?',
    $json${
      "options": ["64", "68", "74", "76"],
      "correct_index": 2,
      "hint": "Ones: 6 + 8 = 14.  Write 4, carry 1.  Tens: 4 + 2 + 1."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "55 + 37 = ?"  answer: 92
  --      ones: 5+7=12 → write 2, carry 1 · tens: 5+3+1=9 · answer: 92
  (
    '00000000-0000-0000-0061-000000000011',
    '00000000-0000-0000-0060-000000000002',
    'numeric',
    'guided',
    'What is 55 + 37?',
    $json${
      "value": 92,
      "hint": "Ones: 5 + 7.  Tens: 5 + 3 + carry."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "19 + 23 = ?"  answer: 42
  --      ones: 9+3=12 → write 2, carry 1 · tens: 1+2+1=4 · answer: 42
  (
    '00000000-0000-0000-0061-000000000012',
    '00000000-0000-0000-0060-000000000002',
    'numeric',
    'independent',
    'What is 19 + 23?',
    $json${ "value": 42 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "34 + 49 = ?"  answer: 83
  --      ones: 4+9=13 → write 3, carry 1 · tens: 3+4+1=8 · answer: 83
  (
    '00000000-0000-0000-0061-000000000013',
    '00000000-0000-0000-0060-000000000002',
    'numeric',
    'independent',
    'What is 34 + 49?',
    $json${ "value": 83 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "17 + 65 = ?"  answer: 82
  --      ones: 7+5=12 → write 2, carry 1 · tens: 1+6+1=8 · answer: 82
  (
    '00000000-0000-0000-0061-000000000014',
    '00000000-0000-0000-0060-000000000002',
    'numeric',
    'independent',
    'What is 17 + 65?',
    $json${ "value": 82 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "26 + 57 = ?"  answer: 83
  --      ones: 6+7=13 → write 3, carry 1 · tens: 2+5+1=8 · answer: 83
  (
    '00000000-0000-0000-0061-000000000015',
    '00000000-0000-0000-0060-000000000002',
    'numeric',
    'independent',
    'What is 26 + 57?',
    $json${ "value": 83 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 6 / Concept 3: Check-test  (items 016–020) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "9 + 8 = ?"  answer: 17
  (
    '00000000-0000-0000-0061-000000000016',
    '00000000-0000-0000-0060-000000000003',
    'numeric',
    'checktest',
    'What is 9 + 8?',
    $json${ "value": 17 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "7 + 7 = ?"  answer: 14 (index 1)
  (
    '00000000-0000-0000-0061-000000000017',
    '00000000-0000-0000-0060-000000000003',
    'mcq',
    'checktest',
    'What is 7 + 7?',
    $json${
      "options": ["13", "14", "15", "4"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "29 + 33 = ?"  answer: 62
  --      ones: 9+3=12 → write 2, carry 1 · tens: 2+3+1=6 · answer: 62
  (
    '00000000-0000-0000-0061-000000000018',
    '00000000-0000-0000-0060-000000000003',
    'numeric',
    'checktest',
    'What is 29 + 33?',
    $json${ "value": 62 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "48 + 26 = 74"
  --      ones: 8+6=14 → write 4, carry 1 · tens: 4+2+1=7 · answer: 74
  (
    '00000000-0000-0000-0061-000000000019',
    '00000000-0000-0000-0060-000000000003',
    'step',
    'checktest',
    'Solve step by step: 48 + 26 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones: 8 + 6 = ?",
          "value": 14,
          "audio_url": "/audio/en/addition-carrying/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Write the ones digit and carry the tens digit.  Ones digit of 14 is?",
          "value": 4,
          "audio_url": "/audio/en/addition-carrying/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Add the tens plus the carry: 4 + 2 + 1 = ?",
          "value": 7,
          "audio_url": "/audio/en/addition-carrying/checktest/checktest-4-step-3.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 74,
          "audio_url": "/audio/en/addition-carrying/checktest/checktest-4-step-4.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "37 + 58 = ?"  answer: 95
  --      ones: 7+8=15 → write 5, carry 1 · tens: 3+5+1=9 · answer: 95
  (
    '00000000-0000-0000-0061-000000000020',
    '00000000-0000-0000-0060-000000000003',
    'numeric',
    'checktest',
    'What is 37 + 58?',
    $json${ "value": 95 }$json$::jsonb,
    'en',
    '/audio/en/addition-carrying/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 7 — Subtraction (with borrowing)
-- Topic ID: 00000000-0000-0000-0010-000000000007
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0070-000000000001',
   '00000000-0000-0000-0010-000000000007',
   'Subtracting when the ones digit is smaller (borrowing from tens)', 1),
  ('00000000-0000-0000-0070-000000000002',
   '00000000-0000-0000-0010-000000000007',
   'Subtracting two-digit numbers with borrowing', 2),
  ('00000000-0000-0000-0070-000000000003',
   '00000000-0000-0000-0010-000000000007',
   'Check-test: Subtraction with borrowing', 3)
on conflict (id) do nothing;

-- ── Topic 7 / Concept 1: When you must borrow  (items 001–007) ───────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "32 - 17 = 15"
  --      ones: 2 < 7, borrow → 12 - 7 = 5; tens: 3-1-1(borrow) = 1 · answer: 15
  (
    '00000000-0000-0000-0071-000000000001',
    '00000000-0000-0000-0070-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 32 - 17 = ?',
    $json${
      "steps": [
        {
          "prompt": "Can we subtract the ones? 2 - 7 = ?",
          "value": 2,
          "explanation": "2 is smaller than 7, so we cannot subtract yet.  We need to borrow.",
          "audio_url": "/audio/en/subtraction-borrowing/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Borrow 1 ten from the tens column.  Now the ones become 12.  Ones: 12 - 7 = ?",
          "value": 5,
          "explanation": "We borrowed 1 from the 3 in the tens place.  The ones become 12.  12 - 7 = 5.",
          "audio_url": "/audio/en/subtraction-borrowing/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Tens after borrowing: (3-1) - 1 = ?",
          "value": 1,
          "explanation": "The tens digit is now 2 (we used one ten).  2 - 1 = 1.",
          "audio_url": "/audio/en/subtraction-borrowing/c1/worked-example-1-step-3.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 15,
          "explanation": "1 ten and 5 ones = 15.  So 32 - 17 = 15.",
          "audio_url": "/audio/en/subtraction-borrowing/c1/worked-example-1-step-4.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "41 - 25 = ?"  answer: 16 (index 0)
  --      ones: 1 < 5, borrow → 11-5=6; tens: 3-2=1 · answer: 16
  (
    '00000000-0000-0000-0071-000000000002',
    '00000000-0000-0000-0070-000000000001',
    'mcq',
    'guided',
    'What is 41 - 25?',
    $json${
      "options": ["16", "24", "26", "34"],
      "correct_index": 0,
      "hint": "The ones digit 1 is smaller than 5 — borrow 1 from the tens."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "53 - 28 = ?"  answer: 25
  --      ones: 3 < 8, borrow → 13-8=5; tens: 4-2=2 · answer: 25
  (
    '00000000-0000-0000-0071-000000000003',
    '00000000-0000-0000-0070-000000000001',
    'numeric',
    'guided',
    'What is 53 - 28?',
    $json${
      "value": 25,
      "hint": "3 is smaller than 8 — borrow from the tens.  Ones become 13."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "42 - 16 = ?"  answer: 26
  --      ones: 2 < 6, borrow → 12-6=6; tens: 3-1=2 · answer: 26
  (
    '00000000-0000-0000-0071-000000000004',
    '00000000-0000-0000-0070-000000000001',
    'numeric',
    'independent',
    'What is 42 - 16?',
    $json${ "value": 26 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "61 - 34 = ?"  answer: 27
  --      ones: 1 < 4, borrow → 11-4=7; tens: 5-3=2 · answer: 27
  (
    '00000000-0000-0000-0071-000000000005',
    '00000000-0000-0000-0070-000000000001',
    'numeric',
    'independent',
    'What is 61 - 34?',
    $json${ "value": 27 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "73 - 47 = ?"  answer: 26
  --      ones: 3 < 7, borrow → 13-7=6; tens: 6-4=2 · answer: 26
  (
    '00000000-0000-0000-0071-000000000006',
    '00000000-0000-0000-0070-000000000001',
    'numeric',
    'independent',
    'What is 73 - 47?',
    $json${ "value": 26 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "54 - 29 = ?"  answer: 25
  --      ones: 4 < 9, borrow → 14-9=5; tens: 4-2=2 · answer: 25
  (
    '00000000-0000-0000-0071-000000000007',
    '00000000-0000-0000-0070-000000000001',
    'numeric',
    'independent',
    'What is 54 - 29?',
    $json${ "value": 25 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 7 / Concept 2: 2-digit borrowing — more practice  (items 008–015) ──

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "65 - 38 = 27"
  --      ones: 5 < 8, borrow → 15-8=7; tens: 5-3=2 · answer: 27
  (
    '00000000-0000-0000-0071-000000000008',
    '00000000-0000-0000-0070-000000000002',
    'step',
    'worked_example',
    'Watch how we solve: 65 - 38 = ?',
    $json${
      "steps": [
        {
          "prompt": "Can we subtract ones? 5 - 8 = ?",
          "value": 5,
          "explanation": "5 is less than 8.  We must borrow 1 ten from the tens column.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "After borrowing, ones become 15.  15 - 8 = ?",
          "value": 7,
          "explanation": "We borrowed 1 ten, so the ones become 15.  15 - 8 = 7.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Tens after borrowing: (6-1) - 3 = ?",
          "value": 2,
          "explanation": "The tens digit is now 5 (6 minus the borrowed 1).  5 - 3 = 2.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/worked-example-1-step-3.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 27,
          "explanation": "2 tens and 7 ones = 27.  So 65 - 38 = 27.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/worked-example-1-step-4.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "82 - 45 = 37"
  --      ones: 2 < 5, borrow → 12-5=7; tens: 7-4=3 · answer: 37
  (
    '00000000-0000-0000-0071-000000000009',
    '00000000-0000-0000-0070-000000000002',
    'step',
    'guided',
    'Solve step by step: 82 - 45 = ?',
    $json${
      "steps": [
        {
          "prompt": "Ones: 2 is smaller than 5.  After borrowing, ones become 12.  12 - 5 = ?",
          "value": 7,
          "hint": "Borrow 1 from the tens column to make ones = 12.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Tens after borrowing: (8-1) - 4 = ?",
          "value": 3,
          "hint": "8 minus the 1 we borrowed = 7.  Then 7 - 4.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 37,
          "hint": "3 tens and 7 ones.",
          "audio_url": "/audio/en/subtraction-borrowing/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Check if the ones digit needs borrowing before you subtract."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "74 - 37 = ?"  answer: 37 (index 3)
  --      ones: 4 < 7, borrow → 14-7=7; tens: 6-3=3 · answer: 37
  (
    '00000000-0000-0000-0071-000000000010',
    '00000000-0000-0000-0070-000000000002',
    'mcq',
    'guided',
    'What is 74 - 37?',
    $json${
      "options": ["27", "33", "41", "37"],
      "correct_index": 3,
      "hint": "4 is smaller than 7 — borrow.  Ones become 14."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "91 - 56 = ?"  answer: 35
  --      ones: 1 < 6, borrow → 11-6=5; tens: 8-5=3 · answer: 35
  (
    '00000000-0000-0000-0071-000000000011',
    '00000000-0000-0000-0070-000000000002',
    'numeric',
    'guided',
    'What is 91 - 56?',
    $json${
      "value": 35,
      "hint": "1 is smaller than 6 — borrow from the tens.  Ones become 11."
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "83 - 46 = ?"  answer: 37
  --      ones: 3 < 6, borrow → 13-6=7; tens: 7-4=3 · answer: 37
  (
    '00000000-0000-0000-0071-000000000012',
    '00000000-0000-0000-0070-000000000002',
    'numeric',
    'independent',
    'What is 83 - 46?',
    $json${ "value": 37 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "62 - 28 = ?"  answer: 34
  --      ones: 2 < 8, borrow → 12-8=4; tens: 5-2=3 · answer: 34
  (
    '00000000-0000-0000-0071-000000000013',
    '00000000-0000-0000-0070-000000000002',
    'numeric',
    'independent',
    'What is 62 - 28?',
    $json${ "value": 34 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "71 - 45 = ?"  answer: 26
  --      ones: 1 < 5, borrow → 11-5=6; tens: 6-4=2 · answer: 26
  (
    '00000000-0000-0000-0071-000000000014',
    '00000000-0000-0000-0070-000000000002',
    'numeric',
    'independent',
    'What is 71 - 45?',
    $json${ "value": 26 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "93 - 58 = ?"  answer: 35
  --      ones: 3 < 8, borrow → 13-8=5; tens: 8-5=3 · answer: 35
  (
    '00000000-0000-0000-0071-000000000015',
    '00000000-0000-0000-0070-000000000002',
    'numeric',
    'independent',
    'What is 93 - 58?',
    $json${ "value": 35 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 7 / Concept 3: Check-test  (items 016–020) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "31 - 18 = ?"  answer: 13
  --      ones: 1 < 8, borrow → 11-8=3; tens: 2-1=1 · answer: 13
  (
    '00000000-0000-0000-0071-000000000016',
    '00000000-0000-0000-0070-000000000003',
    'numeric',
    'checktest',
    'What is 31 - 18?',
    $json${ "value": 13 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "43 - 27 = ?"  answer: 16 (index 0)
  --      ones: 3 < 7, borrow → 13-7=6; tens: 3-2=1 · answer: 16
  (
    '00000000-0000-0000-0071-000000000017',
    '00000000-0000-0000-0070-000000000003',
    'mcq',
    'checktest',
    'What is 43 - 27?',
    $json${
      "options": ["16", "20", "24", "70"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "75 - 49 = ?"  answer: 26
  --      ones: 5 < 9, borrow → 15-9=6; tens: 6-4=2 · answer: 26
  (
    '00000000-0000-0000-0071-000000000018',
    '00000000-0000-0000-0070-000000000003',
    'numeric',
    'checktest',
    'What is 75 - 49?',
    $json${ "value": 26 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "62 - 35 = 27"
  --      ones: 2 < 5, borrow → 12-5=7; tens: 5-3=2 · answer: 27
  (
    '00000000-0000-0000-0071-000000000019',
    '00000000-0000-0000-0070-000000000003',
    'step',
    'checktest',
    'Solve step by step: 62 - 35 = ?',
    $json${
      "steps": [
        {
          "prompt": "2 is smaller than 5.  After borrowing, ones become 12.  12 - 5 = ?",
          "value": 7,
          "audio_url": "/audio/en/subtraction-borrowing/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Tens after borrowing: (6-1) - 3 = ?",
          "value": 2,
          "audio_url": "/audio/en/subtraction-borrowing/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 27,
          "audio_url": "/audio/en/subtraction-borrowing/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "84 - 56 = ?"  answer: 28
  --      ones: 4 < 6, borrow → 14-6=8; tens: 7-5=2 · answer: 28
  (
    '00000000-0000-0000-0071-000000000020',
    '00000000-0000-0000-0070-000000000003',
    'numeric',
    'checktest',
    'What is 84 - 56?',
    $json${ "value": 28 }$json$::jsonb,
    'en',
    '/audio/en/subtraction-borrowing/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
