-- =============================================================================
-- Seed: Track 2 — Topic 8: Place value (hundreds / thousands)
-- Covers:
--   Rank 8 — Place value (hundreds/thousands)        [Grade 2]
--
-- NIPUN ref: reads and writes numbers 1–999; understands hundreds place value.
--
-- Run after 006_track2_subtraction_and_carrying.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 21 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 8 concepts : 00000000-0000-0000-0080-000000000{n:03d}
--   Topic 8 items    : 00000000-0000-0000-0081-000000000{seq:03d}  (001–020)
--
-- Audio URLs are placeholders; replace with real Supabase Storage URLs.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 8 — Place value (hundreds/thousands)
-- Topic ID: 00000000-0000-0000-0010-000000000008
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0080-000000000001',
   '00000000-0000-0000-0010-000000000008',
   'Building and reading 3-digit numbers', 1),
  ('00000000-0000-0000-0080-000000000002',
   '00000000-0000-0000-0010-000000000008',
   'Value of a digit in a 3-digit number', 2),
  ('00000000-0000-0000-0080-000000000003',
   '00000000-0000-0000-0010-000000000008',
   'Check-test: Place value hundreds/thousands', 3)
on conflict (id) do nothing;

-- ── Topic 8 / Concept 1: Building and reading 3-digit numbers  (items 001–007) ─

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "3 hundreds + 4 tens + 7 ones = 347"
  (
    '00000000-0000-0000-0081-000000000001',
    '00000000-0000-0000-0080-000000000001',
    'step',
    'worked_example',
    'Watch: What number is 3 hundreds, 4 tens, and 7 ones?',
    $json${
      "steps": [
        {
          "prompt": "How much is 3 hundreds?",
          "value": 300,
          "explanation": "3 hundreds = 300.  Think of 3 packets, each with 100.",
          "audio_url": "/audio/en/place-value-hundreds/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "How much is 4 tens?",
          "value": 40,
          "explanation": "4 tens = 40.  Think of 4 groups of 10.",
          "audio_url": "/audio/en/place-value-hundreds/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Put them together: 300 + 40 + 7 = ?",
          "value": 347,
          "explanation": "3 hundreds, 4 tens, 7 ones = 347.",
          "audio_url": "/audio/en/place-value-hundreds/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "How many hundreds are in 256?"  answer: 2 (index 0)
  (
    '00000000-0000-0000-0081-000000000002',
    '00000000-0000-0000-0080-000000000001',
    'mcq',
    'guided',
    'How many hundreds are in 256?',
    $json${
      "options": ["2", "5", "6", "25"],
      "correct_index": 0,
      "hint": "The first digit on the left is the hundreds digit."
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "4 hundreds + 2 tens + 8 ones = ?"  answer: 428
  (
    '00000000-0000-0000-0081-000000000003',
    '00000000-0000-0000-0080-000000000001',
    'numeric',
    'guided',
    'What number is 4 hundreds + 2 tens + 8 ones?',
    $json${
      "value": 428,
      "hint": "Hundreds first: 400.  Then add 20, then add 8."
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "6 hundreds + 1 ten + 5 ones = ?"  answer: 615
  (
    '00000000-0000-0000-0081-000000000004',
    '00000000-0000-0000-0080-000000000001',
    'numeric',
    'independent',
    'What number is 6 hundreds + 1 ten + 5 ones?',
    $json${ "value": 615 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/independent-1.mp3'
  ),

  -- 005  independent / mcq  — "3 hundreds, 0 tens, 9 ones = ?"  answer: 309 (index 1)
  (
    '00000000-0000-0000-0081-000000000005',
    '00000000-0000-0000-0080-000000000001',
    'mcq',
    'independent',
    'What number has 3 hundreds, 0 tens, and 9 ones?',
    $json${
      "options": ["39", "309", "390", "3009"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "How many hundreds in 742?"  answer: 7
  (
    '00000000-0000-0000-0081-000000000006',
    '00000000-0000-0000-0080-000000000001',
    'numeric',
    'independent',
    'How many hundreds are in 742?',
    $json${ "value": 7 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "5 hundreds + 8 tens + 0 ones = ?"  answer: 580
  (
    '00000000-0000-0000-0081-000000000007',
    '00000000-0000-0000-0080-000000000001',
    'numeric',
    'independent',
    'What number is 5 hundreds + 8 tens + 0 ones?',
    $json${ "value": 580 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 8 / Concept 2: Value of a digit in a 3-digit number  (items 008–015) ─

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "In 583, what is the value of the digit 5?"
  --      5 is in the hundreds place → value = 500
  (
    '00000000-0000-0000-0081-000000000008',
    '00000000-0000-0000-0080-000000000002',
    'step',
    'worked_example',
    'Watch: In 583, what is the value of the digit 5?',
    $json${
      "steps": [
        {
          "prompt": "Find the place of the digit 5 in 583.",
          "value": 5,
          "explanation": "In 583: hundreds = 5, tens = 8, ones = 3.  The 5 is in the hundreds place.",
          "audio_url": "/audio/en/place-value-hundreds/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "What does a digit in the hundreds place equal?",
          "value": 100,
          "explanation": "Every digit in the hundreds place represents digit × 100.",
          "audio_url": "/audio/en/place-value-hundreds/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "So the value of the 5 in 583 is?",
          "value": 500,
          "explanation": "5 × 100 = 500.  The digit 5 in 583 stands for 500.",
          "audio_url": "/audio/en/place-value-hundreds/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "Break 739 into hundreds, tens, ones"
  (
    '00000000-0000-0000-0081-000000000009',
    '00000000-0000-0000-0080-000000000002',
    'step',
    'guided',
    'Break 739 apart: hundreds, tens, ones.',
    $json${
      "steps": [
        {
          "prompt": "How many hundreds in 739?",
          "value": 7,
          "hint": "The digit on the far left is the hundreds digit.",
          "audio_url": "/audio/en/place-value-hundreds/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "How many tens in 739?",
          "value": 3,
          "hint": "The middle digit is the tens digit.",
          "audio_url": "/audio/en/place-value-hundreds/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "How many ones in 739?",
          "value": 9,
          "hint": "The digit on the far right is the ones digit.",
          "audio_url": "/audio/en/place-value-hundreds/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Read the digits left to right: hundreds, tens, ones."
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "Value of the digit 4 in 472?"  answer: 400 (index 2)
  (
    '00000000-0000-0000-0081-000000000010',
    '00000000-0000-0000-0080-000000000002',
    'mcq',
    'guided',
    'What is the value of the digit 4 in 472?',
    $json${
      "options": ["4", "40", "400", "4000"],
      "correct_index": 2,
      "hint": "4 is the first (hundreds) digit — multiply by 100."
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "Value of the digit 6 in 613?"  answer: 600
  (
    '00000000-0000-0000-0081-000000000011',
    '00000000-0000-0000-0080-000000000002',
    'numeric',
    'guided',
    'What is the value of the digit 6 in 613?',
    $json${
      "value": 600,
      "hint": "6 is in the hundreds place: 6 × 100 = 600."
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "Value of digit 8 in 829?"  answer: 800
  (
    '00000000-0000-0000-0081-000000000012',
    '00000000-0000-0000-0080-000000000002',
    'numeric',
    'independent',
    'What is the value of the digit 8 in 829?',
    $json${ "value": 800 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/independent-1.mp3'
  ),

  -- 013  independent / mcq  — "Value of digit 7 in 175?"  answer: 70 (index 1)
  --      175: hundreds=1, tens=7, ones=5 → value of 7 = 70
  (
    '00000000-0000-0000-0081-000000000013',
    '00000000-0000-0000-0080-000000000002',
    'mcq',
    'independent',
    'What is the value of the digit 7 in 175?',
    $json${
      "options": ["7", "70", "700", "17"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "Value of digit 3 in 357?"  answer: 300
  (
    '00000000-0000-0000-0081-000000000014',
    '00000000-0000-0000-0080-000000000002',
    'numeric',
    'independent',
    'What is the value of the digit 3 in 357?',
    $json${ "value": 300 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "Value of digit 9 in 492?"  answer: 90
  --      492: hundreds=4, tens=9, ones=2 → value of 9 = 90
  (
    '00000000-0000-0000-0081-000000000015',
    '00000000-0000-0000-0080-000000000002',
    'numeric',
    'independent',
    'What is the value of the digit 9 in 492?',
    $json${ "value": 90 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 8 / Concept 3: Check-test  (items 016–020) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "2 hundreds + 7 tens + 3 ones = ?"  answer: 273
  (
    '00000000-0000-0000-0081-000000000016',
    '00000000-0000-0000-0080-000000000003',
    'numeric',
    'checktest',
    'What number is 2 hundreds + 7 tens + 3 ones?',
    $json${ "value": 273 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "Value of digit 5 in 542?"  answer: 500 (index 0)
  (
    '00000000-0000-0000-0081-000000000017',
    '00000000-0000-0000-0080-000000000003',
    'mcq',
    'checktest',
    'What is the value of the digit 5 in 542?',
    $json${
      "options": ["500", "50", "5", "5000"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "Value of digit 4 in 849?"  answer: 40
  --      849: hundreds=8, tens=4, ones=9 → value of 4 = 40
  (
    '00000000-0000-0000-0081-000000000018',
    '00000000-0000-0000-0080-000000000003',
    'numeric',
    'checktest',
    'What is the value of the digit 4 in 849?',
    $json${ "value": 40 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "916: find value of the 9"
  --      916: hundreds=9, tens=1, ones=6 → value of 9 = 900
  (
    '00000000-0000-0000-0081-000000000019',
    '00000000-0000-0000-0080-000000000003',
    'step',
    'checktest',
    'In the number 916, find the value of the digit 9.',
    $json${
      "steps": [
        {
          "prompt": "How many hundreds are in 916?",
          "value": 9,
          "audio_url": "/audio/en/place-value-hundreds/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "The value of 9 hundreds is?",
          "value": 900,
          "audio_url": "/audio/en/place-value-hundreds/checktest/checktest-4-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "1 hundred + 0 tens + 8 ones = ?"  answer: 108
  (
    '00000000-0000-0000-0081-000000000020',
    '00000000-0000-0000-0080-000000000003',
    'numeric',
    'checktest',
    'What number is 1 hundred + 0 tens + 8 ones?',
    $json${ "value": 108 }$json$::jsonb,
    'en',
    '/audio/en/place-value-hundreds/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
