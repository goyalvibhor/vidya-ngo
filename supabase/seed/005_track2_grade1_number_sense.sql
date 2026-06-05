-- =============================================================================
-- Seed: Track 2 — Topics 1–3: Grade 1 Number Sense
-- Covers:
--   Rank 1 — Number recognition (1-digit)
--   Rank 2 — Counting & number sense to 99
--   Rank 3 — Place value (tens/ones)
--
-- Run after 004_track2_addition_no_carry.sql.  Safe to re-run.
-- Arithmetic pre-verified: 69 checks passed before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 1 concepts : 00000000-0000-0000-0001-000000000{rank:03d}
--   Topic 1 items    : 00000000-0000-0000-0011-000000000{seq:03d}  (001–019)
--   Topic 2 concepts : 00000000-0000-0000-0002-000000000{rank:03d}
--   Topic 2 items    : 00000000-0000-0000-0012-000000000{seq:03d}  (001–019)
--   Topic 3 concepts : 00000000-0000-0000-0003-000000000{rank:03d}
--   Topic 3 items    : 00000000-0000-0000-0013-000000000{seq:03d}  (001–019)
--
-- Audio URLs are placeholders; replace with real Supabase Storage URLs.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 1 — Number recognition (1-digit)
-- Topic ID: 00000000-0000-0000-0010-000000000001
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0001-000000000001',
   '00000000-0000-0000-0010-000000000001',
   'Recognising numbers 1 to 5', 1),
  ('00000000-0000-0000-0001-000000000002',
   '00000000-0000-0000-0010-000000000001',
   'Recognising numbers 6 to 10', 2),
  ('00000000-0000-0000-0001-000000000003',
   '00000000-0000-0000-0010-000000000001',
   'Check-test: Number recognition', 3)
on conflict (id) do nothing;

-- ── Topic 1 / Concept 1: Recognising 1–5  (items 001–007) ────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 001  worked_example/step — "What is the number 3?"
  (
    '00000000-0000-0000-0011-000000000001',
    '00000000-0000-0000-0001-000000000001',
    'step', 'worked_example',
    'Watch: what is the number 3?',
    $json${
      "steps": [
        {
          "prompt": "The number 3 is written like this: 3",
          "value": 3,
          "explanation": "Three means a group of three things: one, two, three.",
          "audio_url": "/audio/en/number-recognition/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Count these objects: ● ● ●",
          "value": 3,
          "explanation": "One... two... three. There are 3 objects. The number is 3.",
          "audio_url": "/audio/en/number-recognition/c1/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/worked-example-1.mp3'
  ),

  -- 002  guided/mcq — "Which number is 4?"
  --      options: ["2","4","6","1"]  correct_index: 1 (= "4")
  (
    '00000000-0000-0000-0011-000000000002',
    '00000000-0000-0000-0001-000000000001',
    'mcq', 'guided',
    'Which number is FOUR?',
    $json${
      "options": ["2", "4", "6", "1"],
      "correct_index": 1,
      "hint": "Four looks like 4. Hold up four fingers to remember."
    }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/guided-1.mp3'
  ),

  -- 003  guided/numeric — count 2 objects, answer: 2
  (
    '00000000-0000-0000-0011-000000000003',
    '00000000-0000-0000-0001-000000000001',
    'numeric', 'guided',
    'How many objects are here? ● ●',
    $json${ "value": 2, "hint": "Count each one: one, two. The answer is 2." }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/guided-2.mp3'
  ),

  -- 004  independent/numeric — "What number is this? → 1"
  (
    '00000000-0000-0000-0011-000000000004',
    '00000000-0000-0000-0001-000000000001',
    'numeric', 'independent',
    'What number is this? → 1',
    $json${ "value": 1 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/independent-1.mp3'
  ),

  -- 005  independent/numeric — count 5 objects
  (
    '00000000-0000-0000-0011-000000000005',
    '00000000-0000-0000-0001-000000000001',
    'numeric', 'independent',
    'Count the objects: ● ● ● ● ●',
    $json${ "value": 5 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/independent-2.mp3'
  ),

  -- 006  independent/mcq — "Which number is TWO?"
  --      options: ["3","2","5","1"]  correct_index: 1 (= "2")
  (
    '00000000-0000-0000-0011-000000000006',
    '00000000-0000-0000-0001-000000000001',
    'mcq', 'independent',
    'Which number is TWO?',
    $json${ "options": ["3", "2", "5", "1"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/independent-3.mp3'
  ),

  -- 007  independent/numeric — what number comes after 3?  answer: 4
  (
    '00000000-0000-0000-0011-000000000007',
    '00000000-0000-0000-0001-000000000001',
    'numeric', 'independent',
    'What number comes after 3?',
    $json${ "value": 4 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 1 / Concept 2: Recognising 6–10  (items 008–014) ───────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 008  worked_example/step — "What is the number 8?"
  (
    '00000000-0000-0000-0011-000000000008',
    '00000000-0000-0000-0001-000000000002',
    'step', 'worked_example',
    'Watch: what is the number 8?',
    $json${
      "steps": [
        {
          "prompt": "The number 8 is written like this: 8",
          "value": 8,
          "explanation": "Eight means eight things.",
          "audio_url": "/audio/en/number-recognition/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Count: ● ● ● ● ● ● ● ●",
          "value": 8,
          "explanation": "Count: 1, 2, 3, 4, 5, 6, 7, 8. There are 8 objects.",
          "audio_url": "/audio/en/number-recognition/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/worked-example-1.mp3'
  ),

  -- 009  guided/mcq — "Which is the number 9?"
  --      options: ["6","9","7","3"]  correct_index: 1 (= "9")
  (
    '00000000-0000-0000-0011-000000000009',
    '00000000-0000-0000-0001-000000000002',
    'mcq', 'guided',
    'Which is the number 9?',
    $json${
      "options": ["6", "9", "7", "3"],
      "correct_index": 1,
      "hint": "Nine is one less than ten. It looks like 9."
    }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/guided-1.mp3'
  ),

  -- 010  guided/numeric — count 7 objects, answer: 7
  (
    '00000000-0000-0000-0011-000000000010',
    '00000000-0000-0000-0001-000000000002',
    'numeric', 'guided',
    'Count carefully: ● ● ● ● ● ● ●',
    $json${ "value": 7, "hint": "Count slowly: 1, 2, 3, 4, 5, 6, 7." }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/guided-2.mp3'
  ),

  -- 011  independent/numeric — "What number is this? → 6"
  (
    '00000000-0000-0000-0011-000000000011',
    '00000000-0000-0000-0001-000000000002',
    'numeric', 'independent',
    'What number is this? → 6',
    $json${ "value": 6 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/independent-1.mp3'
  ),

  -- 012  independent/numeric — count 10 objects
  (
    '00000000-0000-0000-0011-000000000012',
    '00000000-0000-0000-0001-000000000002',
    'numeric', 'independent',
    'Count: ● ● ● ● ● ● ● ● ● ●',
    $json${ "value": 10 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/independent-2.mp3'
  ),

  -- 013  independent/mcq — "Which is the number SEVEN?"
  --      options: ["9","7","6","8"]  correct_index: 1 (= "7")
  (
    '00000000-0000-0000-0011-000000000013',
    '00000000-0000-0000-0001-000000000002',
    'mcq', 'independent',
    'Which is the number SEVEN?',
    $json${ "options": ["9", "7", "6", "8"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/independent-3.mp3'
  ),

  -- 014  independent/numeric — what number comes after 8?  answer: 9
  (
    '00000000-0000-0000-0011-000000000014',
    '00000000-0000-0000-0001-000000000002',
    'numeric', 'independent',
    'What number comes after 8?',
    $json${ "value": 9 }$json$::jsonb,
    'en', '/audio/en/number-recognition/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 1 / Concept 3: Check-test  (items 015–019) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 015  checktest/numeric — "What number is this? → 5"
  (
    '00000000-0000-0000-0011-000000000015',
    '00000000-0000-0000-0001-000000000003',
    'numeric', 'checktest',
    'What number is this? → 5',
    $json${ "value": 5 }$json$::jsonb,
    'en', '/audio/en/number-recognition/checktest/checktest-1.mp3'
  ),

  -- 016  checktest/mcq — "Which is the number THREE?"
  --      options: ["6","8","3","1"]  correct_index: 2 (= "3")
  (
    '00000000-0000-0000-0011-000000000016',
    '00000000-0000-0000-0001-000000000003',
    'mcq', 'checktest',
    'Which is the number THREE?',
    $json${ "options": ["6", "8", "3", "1"], "correct_index": 2 }$json$::jsonb,
    'en', '/audio/en/number-recognition/checktest/checktest-2.mp3'
  ),

  -- 017  checktest/numeric — count 8 objects, answer: 8
  (
    '00000000-0000-0000-0011-000000000017',
    '00000000-0000-0000-0001-000000000003',
    'numeric', 'checktest',
    'Count the objects: ● ● ● ● ● ● ● ●',
    $json${ "value": 8 }$json$::jsonb,
    'en', '/audio/en/number-recognition/checktest/checktest-3.mp3'
  ),

  -- 018  checktest/numeric — what comes after 9?  answer: 10
  (
    '00000000-0000-0000-0011-000000000018',
    '00000000-0000-0000-0001-000000000003',
    'numeric', 'checktest',
    'What number comes after 9?',
    $json${ "value": 10 }$json$::jsonb,
    'en', '/audio/en/number-recognition/checktest/checktest-4.mp3'
  ),

  -- 019  checktest/numeric — count 4 objects, answer: 4
  (
    '00000000-0000-0000-0011-000000000019',
    '00000000-0000-0000-0001-000000000003',
    'numeric', 'checktest',
    'How many objects? ● ● ● ●',
    $json${ "value": 4 }$json$::jsonb,
    'en', '/audio/en/number-recognition/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 2 — Counting & number sense to 99
-- Topic ID: 00000000-0000-0000-0010-000000000002
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0002-000000000001',
   '00000000-0000-0000-0010-000000000002',
   'Counting to 20', 1),
  ('00000000-0000-0000-0002-000000000002',
   '00000000-0000-0000-0010-000000000002',
   'Numbers from 20 to 99', 2),
  ('00000000-0000-0000-0002-000000000003',
   '00000000-0000-0000-0010-000000000002',
   'Check-test: Counting to 99', 3)
on conflict (id) do nothing;

-- ── Topic 2 / Concept 1: Counting to 20  (items 001–007) ─────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 001  worked_example/step — counting on from 13 and 19
  (
    '00000000-0000-0000-0012-000000000001',
    '00000000-0000-0000-0002-000000000001',
    'step', 'worked_example',
    'Watch: counting on past 13 and 19.',
    $json${
      "steps": [
        {
          "prompt": "What comes after 13?",
          "value": 14,
          "explanation": "When counting up: ...12, 13, 14. After 13 comes 14.",
          "audio_url": "/audio/en/counting-to-99/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "What comes after 19?",
          "value": 20,
          "explanation": "...18, 19, 20. After 19 comes 20 — the next ten.",
          "audio_url": "/audio/en/counting-to-99/c1/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/worked-example-1.mp3'
  ),

  -- 002  guided/mcq — "What comes after 15?"
  --      options: ["14","16","17","13"]  correct_index: 1 (= "16")
  (
    '00000000-0000-0000-0012-000000000002',
    '00000000-0000-0000-0002-000000000001',
    'mcq', 'guided',
    'What number comes after 15?',
    $json${
      "options": ["14", "16", "17", "13"],
      "correct_index": 1,
      "hint": "Count up one more: 15... 16!"
    }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/guided-1.mp3'
  ),

  -- 003  guided/numeric — 10 + 3 = 13
  (
    '00000000-0000-0000-0012-000000000003',
    '00000000-0000-0000-0002-000000000001',
    'numeric', 'guided',
    'What is 10 + 3?',
    $json${ "value": 13, "hint": "Start at 10, count 3 more: 11, 12, 13." }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/guided-2.mp3'
  ),

  -- 004  independent/numeric — after 17 = 18
  (
    '00000000-0000-0000-0012-000000000004',
    '00000000-0000-0000-0002-000000000001',
    'numeric', 'independent',
    'What number comes after 17?',
    $json${ "value": 18 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/independent-1.mp3'
  ),

  -- 005  independent/numeric — 10 + 7 = 17
  (
    '00000000-0000-0000-0012-000000000005',
    '00000000-0000-0000-0002-000000000001',
    'numeric', 'independent',
    'What is 10 + 7?',
    $json${ "value": 17 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/independent-2.mp3'
  ),

  -- 006  independent/mcq — what comes after 19?
  --      options: ["18","20","21","17"]  correct_index: 1 (= "20")
  (
    '00000000-0000-0000-0012-000000000006',
    '00000000-0000-0000-0002-000000000001',
    'mcq', 'independent',
    'What number comes after 19?',
    $json${ "options": ["18", "20", "21", "17"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/independent-3.mp3'
  ),

  -- 007  independent/numeric — 12, 13, 14, ___ = 15
  (
    '00000000-0000-0000-0012-000000000007',
    '00000000-0000-0000-0002-000000000001',
    'numeric', 'independent',
    'Fill in the blank: 12, 13, 14, ___',
    $json${ "value": 15 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 2 / Concept 2: Numbers 20–99  (items 008–014) ──────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 008  worked_example/step — understanding tens in two-digit numbers
  --      step1: tens-in-30 = 3; step2: 3 tens + 5 ones = 35
  (
    '00000000-0000-0000-0012-000000000008',
    '00000000-0000-0000-0002-000000000002',
    'step', 'worked_example',
    'Watch: tens and ones in two-digit numbers.',
    $json${
      "steps": [
        {
          "prompt": "How many tens are in 30?",
          "value": 3,
          "explanation": "30 = 3 groups of ten. Three tens make 30.",
          "audio_url": "/audio/en/counting-to-99/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "What is 3 tens + 5 ones?",
          "value": 35,
          "explanation": "3 tens = 30. Add 5 ones: 30 + 5 = 35.",
          "audio_url": "/audio/en/counting-to-99/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/worked-example-1.mp3'
  ),

  -- 009  guided/mcq — 4 tens + 7 ones = ?
  --      options: ["74","47","40","37"]  correct_index: 1 (= "47")
  (
    '00000000-0000-0000-0012-000000000009',
    '00000000-0000-0000-0002-000000000002',
    'mcq', 'guided',
    'What is 4 tens + 7 ones?',
    $json${
      "options": ["74", "47", "40", "37"],
      "correct_index": 1,
      "hint": "4 tens = 40. Add 7 ones: 40 + 7 = 47."
    }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/guided-1.mp3'
  ),

  -- 010  guided/numeric — 50 + 6 = 56
  (
    '00000000-0000-0000-0012-000000000010',
    '00000000-0000-0000-0002-000000000002',
    'numeric', 'guided',
    'What is 50 + 6?',
    $json${ "value": 56, "hint": "50 is 5 tens. Add 6 ones: 50, 51, 52, 53, 54, 55, 56." }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/guided-2.mp3'
  ),

  -- 011  independent/numeric — 20 + 8 = 28
  (
    '00000000-0000-0000-0012-000000000011',
    '00000000-0000-0000-0002-000000000002',
    'numeric', 'independent',
    'What is 20 + 8?',
    $json${ "value": 28 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/independent-1.mp3'
  ),

  -- 012  independent/numeric — 60 + 3 = 63
  (
    '00000000-0000-0000-0012-000000000012',
    '00000000-0000-0000-0002-000000000002',
    'numeric', 'independent',
    'What is 60 + 3?',
    $json${ "value": 63 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/independent-2.mp3'
  ),

  -- 013  independent/mcq — 7 tens + 2 ones = ?
  --      options: ["27","72","70","7"]  correct_index: 1 (= "72")
  (
    '00000000-0000-0000-0012-000000000013',
    '00000000-0000-0000-0002-000000000002',
    'mcq', 'independent',
    'What is 7 tens + 2 ones?',
    $json${ "options": ["27", "72", "70", "7"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/independent-3.mp3'
  ),

  -- 014  independent/numeric — after 89 = 90
  (
    '00000000-0000-0000-0012-000000000014',
    '00000000-0000-0000-0002-000000000002',
    'numeric', 'independent',
    'What number comes after 89?',
    $json${ "value": 90 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 2 / Concept 3: Check-test  (items 015–019) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 015  checktest/numeric — after 16 = 17
  (
    '00000000-0000-0000-0012-000000000015',
    '00000000-0000-0000-0002-000000000003',
    'numeric', 'checktest',
    'What number comes after 16?',
    $json${ "value": 17 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/checktest/checktest-1.mp3'
  ),

  -- 016  checktest/mcq — 5 tens + 4 ones = ?
  --      options: ["45","54","50","59"]  correct_index: 1 (= "54")
  (
    '00000000-0000-0000-0012-000000000016',
    '00000000-0000-0000-0002-000000000003',
    'mcq', 'checktest',
    'What is 5 tens + 4 ones?',
    $json${ "options": ["45", "54", "50", "59"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/checktest/checktest-2.mp3'
  ),

  -- 017  checktest/numeric — 30 + 9 = 39
  (
    '00000000-0000-0000-0012-000000000017',
    '00000000-0000-0000-0002-000000000003',
    'numeric', 'checktest',
    'What is 30 + 9?',
    $json${ "value": 39 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/checktest/checktest-3.mp3'
  ),

  -- 018  checktest/numeric — after 29 = 30
  (
    '00000000-0000-0000-0012-000000000018',
    '00000000-0000-0000-0002-000000000003',
    'numeric', 'checktest',
    'What number comes after 29?',
    $json${ "value": 30 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/checktest/checktest-4.mp3'
  ),

  -- 019  checktest/numeric — 70 + 8 = 78
  (
    '00000000-0000-0000-0012-000000000019',
    '00000000-0000-0000-0002-000000000003',
    'numeric', 'checktest',
    'What is 70 + 8?',
    $json${ "value": 78 }$json$::jsonb,
    'en', '/audio/en/counting-to-99/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 3 — Place value (tens/ones)
-- Topic ID: 00000000-0000-0000-0010-000000000003
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0003-000000000001',
   '00000000-0000-0000-0010-000000000003',
   'Identifying tens and ones', 1),
  ('00000000-0000-0000-0003-000000000002',
   '00000000-0000-0000-0010-000000000003',
   'Comparing two-digit numbers', 2),
  ('00000000-0000-0000-0003-000000000003',
   '00000000-0000-0000-0010-000000000003',
   'Check-test: Place value', 3)
on conflict (id) do nothing;

-- ── Topic 3 / Concept 1: Identifying tens and ones  (items 001–007) ──────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 001  worked_example/step — break 25 into tens and ones
  --      step1: tens=2; step2: ones=5; step3: 25
  (
    '00000000-0000-0000-0013-000000000001',
    '00000000-0000-0000-0003-000000000001',
    'step', 'worked_example',
    'Watch: breaking 25 into tens and ones.',
    $json${
      "steps": [
        {
          "prompt": "How many TENS are in 25?",
          "value": 2,
          "explanation": "25 = 20 + 5. The LEFT digit is 2: two tens = 20.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "How many ONES are in 25?",
          "value": 5,
          "explanation": "The RIGHT digit is 5: five ones = 5.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "So 2 tens + 5 ones = ?",
          "value": 25,
          "explanation": "20 + 5 = 25. Two tens and five ones make 25.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/worked-example-1.mp3'
  ),

  -- 002  guided/step — break 34 into tens and ones
  --      step1: tens=3; step2: ones=4; step3: 34
  (
    '00000000-0000-0000-0013-000000000002',
    '00000000-0000-0000-0003-000000000001',
    'step', 'guided',
    'Break 34 into tens and ones.',
    $json${
      "steps": [
        {
          "prompt": "How many tens in 34?",
          "value": 3,
          "hint": "Look at the LEFT digit of 34.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/guided-1-step-1.mp3"
        },
        {
          "prompt": "How many ones in 34?",
          "value": 4,
          "hint": "Look at the RIGHT digit of 34.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/guided-1-step-2.mp3"
        },
        {
          "prompt": "What is 3 tens + 4 ones?",
          "value": 34,
          "hint": "3 tens = 30. Add 4 ones: 30 + 4 = 34.",
          "audio_url": "/audio/en/place-value-tens-ones/c1/guided-1-step-3.mp3"
        }
      ],
      "hint": "LEFT digit = tens. RIGHT digit = ones."
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/guided-1.mp3'
  ),

  -- 003  guided/mcq — "How many tens in 47?"
  --      options: ["7","4","3","5"]  correct_index: 1 (= "4")
  (
    '00000000-0000-0000-0013-000000000003',
    '00000000-0000-0000-0003-000000000001',
    'mcq', 'guided',
    'How many tens are in 47?',
    $json${
      "options": ["7", "4", "3", "5"],
      "correct_index": 1,
      "hint": "47: the LEFT digit is 4. Four tens."
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/guided-2.mp3'
  ),

  -- 004  independent/numeric — tens in 62 = 6
  (
    '00000000-0000-0000-0013-000000000004',
    '00000000-0000-0000-0003-000000000001',
    'numeric', 'independent',
    'How many tens are in 62?',
    $json${ "value": 6 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/independent-1.mp3'
  ),

  -- 005  independent/numeric — ones in 38 = 8
  (
    '00000000-0000-0000-0013-000000000005',
    '00000000-0000-0000-0003-000000000001',
    'numeric', 'independent',
    'How many ones are in 38?',
    $json${ "value": 8 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/independent-2.mp3'
  ),

  -- 006  independent/numeric — 5 tens + 3 ones = 53
  (
    '00000000-0000-0000-0013-000000000006',
    '00000000-0000-0000-0003-000000000001',
    'numeric', 'independent',
    'What is 5 tens + 3 ones?',
    $json${ "value": 53 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/independent-3.mp3'
  ),

  -- 007  independent/numeric — tens in 90 = 9
  (
    '00000000-0000-0000-0013-000000000007',
    '00000000-0000-0000-0003-000000000001',
    'numeric', 'independent',
    'How many tens are in 90?',
    $json${ "value": 9 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 3 / Concept 2: Comparing two-digit numbers  (items 008–014) ────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 008  worked_example/step — which is bigger: 43 or 34?
  --      step1: tens-in-43=4; step2: tens-in-34=3; step3: bigger=43
  (
    '00000000-0000-0000-0013-000000000008',
    '00000000-0000-0000-0003-000000000002',
    'step', 'worked_example',
    'Watch: which is bigger — 43 or 34?',
    $json${
      "steps": [
        {
          "prompt": "How many tens in 43?",
          "value": 4,
          "explanation": "43 has 4 tens (40).",
          "audio_url": "/audio/en/place-value-tens-ones/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "How many tens in 34?",
          "value": 3,
          "explanation": "34 has 3 tens (30).",
          "audio_url": "/audio/en/place-value-tens-ones/c2/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "Which is bigger: 43 or 34?",
          "value": 43,
          "explanation": "4 tens > 3 tens, so 43 > 34. 43 is bigger!",
          "audio_url": "/audio/en/place-value-tens-ones/c2/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/worked-example-1.mp3'
  ),

  -- 009  guided/mcq — which is bigger: 56 or 65?
  --      options: ["56","65","They are equal","Cannot tell"]  correct_index: 1 (= "65")
  (
    '00000000-0000-0000-0013-000000000009',
    '00000000-0000-0000-0003-000000000002',
    'mcq', 'guided',
    'Which number is bigger: 56 or 65?',
    $json${
      "options": ["56", "65", "They are equal", "Cannot tell"],
      "correct_index": 1,
      "hint": "Look at the tens digit first: 5 tens vs 6 tens. Which is more?"
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/guided-1.mp3'
  ),

  -- 010  guided/numeric — bigger of 28 and 82 = 82
  (
    '00000000-0000-0000-0013-000000000010',
    '00000000-0000-0000-0003-000000000002',
    'numeric', 'guided',
    'Which is bigger: 28 or 82? Write the bigger number.',
    $json${ "value": 82, "hint": "Compare tens: 2 tens vs 8 tens. 8 tens is more." }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/guided-2.mp3'
  ),

  -- 011  independent/numeric — bigger of 71 and 17 = 71
  (
    '00000000-0000-0000-0013-000000000011',
    '00000000-0000-0000-0003-000000000002',
    'numeric', 'independent',
    'Which is bigger: 71 or 17? Write the bigger number.',
    $json${ "value": 71 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/independent-1.mp3'
  ),

  -- 012  independent/mcq — smaller of 49 and 94 = 49
  --      options: ["94","49","They are equal","Both big"]  correct_index: 1 (= "49")
  (
    '00000000-0000-0000-0013-000000000012',
    '00000000-0000-0000-0003-000000000002',
    'mcq', 'independent',
    'Which number is smaller: 49 or 94?',
    $json${ "options": ["94", "49", "They are equal", "Both big"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/independent-2.mp3'
  ),

  -- 013  independent/numeric — bigger of 63 and 36 = 63
  (
    '00000000-0000-0000-0013-000000000013',
    '00000000-0000-0000-0003-000000000002',
    'numeric', 'independent',
    'Which is bigger: 63 or 36? Write the bigger number.',
    $json${ "value": 63 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/independent-3.mp3'
  ),

  -- 014  independent/numeric — tens in 80 = 8
  (
    '00000000-0000-0000-0013-000000000014',
    '00000000-0000-0000-0003-000000000002',
    'numeric', 'independent',
    'The number 80 has how many tens?',
    $json${ "value": 8 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 3 / Concept 3: Check-test  (items 015–019) ─────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url) values

  -- 015  checktest/numeric — tens in 75 = 7
  (
    '00000000-0000-0000-0013-000000000015',
    '00000000-0000-0000-0003-000000000003',
    'numeric', 'checktest',
    'How many tens are in 75?',
    $json${ "value": 7 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/checktest/checktest-1.mp3'
  ),

  -- 016  checktest/mcq — ones in 83 = 3
  --      options: ["8","3","83","11"]  correct_index: 1 (= "3")
  (
    '00000000-0000-0000-0013-000000000016',
    '00000000-0000-0000-0003-000000000003',
    'mcq', 'checktest',
    'How many ones are in 83?',
    $json${ "options": ["8", "3", "83", "11"], "correct_index": 1 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/checktest/checktest-2.mp3'
  ),

  -- 017  checktest/numeric — 6 tens + 4 ones = 64
  (
    '00000000-0000-0000-0013-000000000017',
    '00000000-0000-0000-0003-000000000003',
    'numeric', 'checktest',
    'What is 6 tens + 4 ones?',
    $json${ "value": 64 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/checktest/checktest-3.mp3'
  ),

  -- 018  checktest/step — break 52 into tens and ones
  --      step1: tens=5; step2: ones=2; step3: 52
  (
    '00000000-0000-0000-0013-000000000018',
    '00000000-0000-0000-0003-000000000003',
    'step', 'checktest',
    'Break 52 into tens and ones.',
    $json${
      "steps": [
        {
          "prompt": "How many tens in 52?",
          "value": 5,
          "audio_url": "/audio/en/place-value-tens-ones/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "How many ones in 52?",
          "value": 2,
          "audio_url": "/audio/en/place-value-tens-ones/checktest/checktest-4-step-2.mp3"
        },
        {
          "prompt": "What is 5 tens + 2 ones?",
          "value": 52,
          "audio_url": "/audio/en/place-value-tens-ones/checktest/checktest-4-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/checktest/checktest-4.mp3'
  ),

  -- 019  checktest/numeric — bigger of 38 and 83 = 83
  (
    '00000000-0000-0000-0013-000000000019',
    '00000000-0000-0000-0003-000000000003',
    'numeric', 'checktest',
    'Which is bigger: 38 or 83? Write the bigger number.',
    $json${ "value": 83 }$json$::jsonb,
    'en', '/audio/en/place-value-tens-ones/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
