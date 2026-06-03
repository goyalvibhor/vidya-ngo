-- =============================================================================
-- Seed: Track 2 — Topic 4: Addition (without carrying)
-- This is the TEMPLATE topic — it demonstrates all item types, all roles,
-- and the full worked-example → guided → independent → check-test loop.
-- Run after 003_track2_numeracy_ladder.sql.  Safe to re-run.
--
-- UUID namespaces (stable, hard-code in tests):
--   Concepts : 00000000-0000-0000-0040-000000000{rank:03d}
--   Items    : 00000000-0000-0000-0041-000000000{seq:03d}   (seq 001–020)
--
-- Topic     : 00000000-0000-0000-0010-000000000004  (rank 4, grade 1)
-- Concepts  : c1=adding ones · c2=adding 2-digit · c3=check-test
-- Items     : 001–007 (c1)  ·  008–015 (c2)  ·  016–020 (c3)
--
-- Audio URLs are placeholders.  Replace with real Supabase Storage URLs
-- (/audio/<lang>/<topic-slug>/<file>.mp3) when content is recorded.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Concepts
-- ---------------------------------------------------------------------------

insert into numeracy_concepts (id, topic_id, name, rank) values

  (
    '00000000-0000-0000-0040-000000000001',
    '00000000-0000-0000-0010-000000000004',
    'Adding single-digit numbers',
    1
  ),
  (
    '00000000-0000-0000-0040-000000000002',
    '00000000-0000-0000-0010-000000000004',
    'Adding two-digit numbers without carrying',
    2
  ),
  (
    '00000000-0000-0000-0040-000000000003',
    '00000000-0000-0000-0010-000000000004',
    'Check-test: Addition without carrying',
    3
  )

on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Items — Concept 1: Adding single-digit numbers  (items 001–007)
-- ---------------------------------------------------------------------------

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "Watch: 3 + 5"
  (
    '00000000-0000-0000-0041-000000000001',
    '00000000-0000-0000-0040-000000000001',
    'step',
    'worked_example',
    'Watch how we solve: 3 + 5 = ?',
    $json${
      "steps": [
        {
          "prompt": "Start with 3.",
          "value": 3,
          "explanation": "We have 3 apples in our hand.",
          "audio_url": "/audio/en/addition-no-carry/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Count on 5 more.",
          "value": 5,
          "explanation": "We get 5 more apples.",
          "audio_url": "/audio/en/addition-no-carry/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "How many apples in all?",
          "value": 8,
          "explanation": "3 + 5 = 8.  Count them all together: 1, 2, 3, 4, 5, 6, 7, 8.",
          "audio_url": "/audio/en/addition-no-carry/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "4 + 3 = ?"   answer: 7 (index 1)
  (
    '00000000-0000-0000-0041-000000000002',
    '00000000-0000-0000-0040-000000000001',
    'mcq',
    'guided',
    'What is 4 + 3?',
    $json${
      "options": ["6", "7", "8", "12"],
      "correct_index": 1,
      "hint": "Hold up 4 fingers, then count 3 more."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric  — "6 + 2 = ?"  answer: 8
  (
    '00000000-0000-0000-0041-000000000003',
    '00000000-0000-0000-0040-000000000001',
    'numeric',
    'guided',
    'What is 6 + 2?',
    $json${
      "value": 8,
      "hint": "Start with 6 and count 2 more."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric  — "5 + 4 = ?"  answer: 9
  (
    '00000000-0000-0000-0041-000000000004',
    '00000000-0000-0000-0040-000000000001',
    'numeric',
    'independent',
    'What is 5 + 4?',
    $json${ "value": 9 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric  — "7 + 1 = ?"  answer: 8
  (
    '00000000-0000-0000-0041-000000000005',
    '00000000-0000-0000-0040-000000000001',
    'numeric',
    'independent',
    'What is 7 + 1?',
    $json${ "value": 8 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric  — "2 + 8 = ?"  answer: 10
  (
    '00000000-0000-0000-0041-000000000006',
    '00000000-0000-0000-0040-000000000001',
    'numeric',
    'independent',
    'What is 2 + 8?',
    $json${ "value": 10 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric  — "3 + 6 = ?"  answer: 9
  (
    '00000000-0000-0000-0041-000000000007',
    '00000000-0000-0000-0040-000000000001',
    'numeric',
    'independent',
    'What is 3 + 6?',
    $json${ "value": 9 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Items — Concept 2: Adding two-digit numbers without carrying  (items 008–015)
-- ---------------------------------------------------------------------------

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — "23 + 14 = 37"
  --      ones: 3+4=7 · tens: 2+1=3 · answer: 37
  (
    '00000000-0000-0000-0041-000000000008',
    '00000000-0000-0000-0040-000000000002',
    'step',
    'worked_example',
    'Watch how we solve: 23 + 14 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones (right column): 3 + 4 = ?",
          "value": 7,
          "explanation": "Always start with the ones column on the right.  3 + 4 = 7.",
          "audio_url": "/audio/en/addition-no-carry/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Add the tens (left column): 2 + 1 = ?",
          "value": 3,
          "explanation": "Now add the tens column on the left.  2 + 1 = 3.",
          "audio_url": "/audio/en/addition-no-carry/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Put them together.  The answer is?",
          "value": 37,
          "explanation": "3 tens and 7 ones = 37.  So 23 + 14 = 37.",
          "audio_url": "/audio/en/addition-no-carry/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step  — "21 + 13 = 34"
  --      ones: 1+3=4 · tens: 2+1=3 · answer: 34
  (
    '00000000-0000-0000-0041-000000000009',
    '00000000-0000-0000-0040-000000000002',
    'step',
    'guided',
    'Solve step by step: 21 + 13 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones: 1 + 3 = ?",
          "value": 4,
          "hint": "Look at the right column: 1 and 3.",
          "audio_url": "/audio/en/addition-no-carry/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Add the tens: 2 + 1 = ?",
          "value": 3,
          "hint": "Look at the left column: 2 and 1.",
          "audio_url": "/audio/en/addition-no-carry/c2/guided-1-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 34,
          "hint": "Put tens and ones together: __ tens and __ ones.",
          "audio_url": "/audio/en/addition-no-carry/c2/guided-1-step-3.mp3"
        }
      ],
      "hint": "Start with the ones column on the right."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "32 + 25 = ?"  answer: 57 (index 2)
  --      ones: 2+5=7 · tens: 3+2=5 · answer: 57
  (
    '00000000-0000-0000-0041-000000000010',
    '00000000-0000-0000-0040-000000000002',
    'mcq',
    'guided',
    'What is 32 + 25?',
    $json${
      "options": ["53", "67", "57", "52"],
      "correct_index": 2,
      "hint": "Add ones first: 2 + 5.  Then add tens: 3 + 2."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric  — "43 + 16 = ?"  answer: 59
  --      ones: 3+6=9 · tens: 4+1=5 · answer: 59
  (
    '00000000-0000-0000-0041-000000000011',
    '00000000-0000-0000-0040-000000000002',
    'numeric',
    'guided',
    'What is 43 + 16?',
    $json${
      "value": 59,
      "hint": "Ones: 3 + 6.  Tens: 4 + 1."
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric  — "22 + 31 = ?"  answer: 53
  --      ones: 2+1=3 · tens: 2+3=5 · answer: 53
  (
    '00000000-0000-0000-0041-000000000012',
    '00000000-0000-0000-0040-000000000002',
    'numeric',
    'independent',
    'What is 22 + 31?',
    $json${ "value": 53 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric  — "41 + 26 = ?"  answer: 67
  --      ones: 1+6=7 · tens: 4+2=6 · answer: 67
  (
    '00000000-0000-0000-0041-000000000013',
    '00000000-0000-0000-0040-000000000002',
    'numeric',
    'independent',
    'What is 41 + 26?',
    $json${ "value": 67 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric  — "33 + 14 = ?"  answer: 47
  --      ones: 3+4=7 · tens: 3+1=4 · answer: 47
  (
    '00000000-0000-0000-0041-000000000014',
    '00000000-0000-0000-0040-000000000002',
    'numeric',
    'independent',
    'What is 33 + 14?',
    $json${ "value": 47 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric  — "25 + 32 = ?"  answer: 57
  --      ones: 5+2=7 · tens: 2+3=5 · answer: 57
  (
    '00000000-0000-0000-0041-000000000015',
    '00000000-0000-0000-0040-000000000002',
    'numeric',
    'independent',
    'What is 25 + 32?',
    $json${ "value": 57 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Items — Concept 3: Check-test  (items 016–020)
-- Covers both concepts; gates progression to the next topic.
-- ---------------------------------------------------------------------------

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric  — "5 + 3 = ?"  answer: 8
  (
    '00000000-0000-0000-0041-000000000016',
    '00000000-0000-0000-0040-000000000003',
    'numeric',
    'checktest',
    'What is 5 + 3?',
    $json${ "value": 8 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "4 + 4 = ?"  answer: 8 (index 2)
  (
    '00000000-0000-0000-0041-000000000017',
    '00000000-0000-0000-0040-000000000003',
    'mcq',
    'checktest',
    'What is 4 + 4?',
    $json${
      "options": ["6", "7", "8", "9"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric  — "31 + 24 = ?"  answer: 55
  --      ones: 1+4=5 · tens: 3+2=5 · answer: 55
  (
    '00000000-0000-0000-0041-000000000018',
    '00000000-0000-0000-0040-000000000003',
    'numeric',
    'checktest',
    'What is 31 + 24?',
    $json${ "value": 55 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "42 + 35 = 77"
  --      ones: 2+5=7 · tens: 4+3=7 · answer: 77
  (
    '00000000-0000-0000-0041-000000000019',
    '00000000-0000-0000-0040-000000000003',
    'step',
    'checktest',
    'Solve step by step: 42 + 35 = ?',
    $json${
      "steps": [
        {
          "prompt": "Add the ones: 2 + 5 = ?",
          "value": 7,
          "audio_url": "/audio/en/addition-no-carry/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Add the tens: 4 + 3 = ?",
          "value": 7,
          "audio_url": "/audio/en/addition-no-carry/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "Write the full answer.",
          "value": 77,
          "audio_url": "/audio/en/addition-no-carry/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric  — "61 + 23 = ?"  answer: 84
  --      ones: 1+3=4 · tens: 6+2=8 · answer: 84
  (
    '00000000-0000-0000-0041-000000000020',
    '00000000-0000-0000-0040-000000000003',
    'numeric',
    'checktest',
    'What is 61 + 23?',
    $json${ "value": 84 }$json$::jsonb,
    'en',
    '/audio/en/addition-no-carry/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
