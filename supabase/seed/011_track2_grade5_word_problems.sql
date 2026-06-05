-- =============================================================================
-- Seed: Track 2 — Topic 15: Multi-step word problems
-- Covers:
--   Rank 15 — Multi-step word problems               [Grade 5]
--
-- NCERT ref: solves multi-step arithmetic word problems using all four operations.
--
-- Run after 010_track2_grade5_decimals.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 21 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 15 concepts : 00000000-0000-0000-0150-000000000{n:03d}
--   Topic 15 items    : 00000000-0000-0000-0151-000000000{seq:03d}  (001–020)
--
-- Note: word problems use step type (to show the solution process) or numeric.
-- MCQ used where a choice makes pedagogical sense.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 15 — Multi-step word problems
-- Topic ID: 00000000-0000-0000-0010-000000000015
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0150-000000000001',
   '00000000-0000-0000-0010-000000000015',
   '2-step problems using + and −', 1),
  ('00000000-0000-0000-0150-000000000002',
   '00000000-0000-0000-0010-000000000015',
   '2-step problems using × and ÷', 2),
  ('00000000-0000-0000-0150-000000000003',
   '00000000-0000-0000-0010-000000000015',
   'Check-test: Multi-step word problems', 3)
on conflict (id) do nothing;

-- ── Topic 15 / Concept 1: 2-step problems using + and −  (items 001–007) ─────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step
  --      "Priya had 45 mangoes. She gave 12 to her friends and bought 8 more.
  --       How many mangoes does she have now?"
  --      Step 1: 45 - 12 = 33; Step 2: 33 + 8 = 41
  (
    '00000000-0000-0000-0151-000000000001',
    '00000000-0000-0000-0150-000000000001',
    'step',
    'worked_example',
    'Priya had 45 mangoes. She gave 12 to friends and then bought 8 more. How many does she have now?',
    $json${
      "steps": [
        {
          "prompt": "Step 1: She gave away 12.  45 - 12 = ?",
          "value": 33,
          "explanation": "45 - 12 = 33.  After giving away, she has 33 mangoes.",
          "audio_url": "/audio/en/word-problems/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Step 2: She bought 8 more.  33 + 8 = ?",
          "value": 41,
          "explanation": "33 + 8 = 41.  Priya now has 41 mangoes.",
          "audio_url": "/audio/en/word-problems/c1/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/worked-example-1.mp3'
  ),

  -- 002  guided / step
  --      "A school had 320 books. They got 75 new books and gave away 40 old ones.
  --       How many books are there now?"
  --      Step 1: 320 + 75 = 395; Step 2: 395 - 40 = 355
  (
    '00000000-0000-0000-0151-000000000002',
    '00000000-0000-0000-0150-000000000001',
    'step',
    'guided',
    'A school had 320 books. They received 75 new ones and donated 40 old ones. How many are there now?',
    $json${
      "steps": [
        {
          "prompt": "Step 1: Add the new books.  320 + 75 = ?",
          "value": 395,
          "hint": "320 + 75: add tens (32 + 7 = 39), then ones (0 + 5 = 5).",
          "audio_url": "/audio/en/word-problems/c1/guided-1-step-1.mp3"
        },
        {
          "prompt": "Step 2: Remove the donated books.  395 - 40 = ?",
          "value": 355,
          "hint": "Subtract 4 from the tens digit: 39 - 4 = 35, ones = 5.",
          "audio_url": "/audio/en/word-problems/c1/guided-1-step-2.mp3"
        }
      ],
      "hint": "Identify the two operations: add new, then remove donated."
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/guided-1.mp3'
  ),

  -- 003  guided / numeric
  --      "Rajan saved ₹150 in January and ₹220 in February. He spent ₹85.
  --       How much does he have left?"
  --      150 + 220 = 370; 370 - 85 = 285
  (
    '00000000-0000-0000-0151-000000000003',
    '00000000-0000-0000-0150-000000000001',
    'numeric',
    'guided',
    'Rajan saved ₹150 in January and ₹220 in February. He spent ₹85. How much is left?',
    $json${
      "value": 285,
      "hint": "First add his savings (150 + 220), then subtract what he spent."
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/guided-2.mp3'
  ),

  -- 004  independent / numeric
  --      "There were 500 passengers on a train. At the first stop, 120 got off
  --       and 75 got on. How many passengers are on the train now?"
  --      500 - 120 = 380; 380 + 75 = 455
  (
    '00000000-0000-0000-0151-000000000004',
    '00000000-0000-0000-0150-000000000001',
    'numeric',
    'independent',
    '500 passengers are on a train. At a stop, 120 got off and 75 got on. How many are on the train now?',
    $json${ "value": 455 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/independent-1.mp3'
  ),

  -- 005  independent / numeric
  --      "A farmer picked 240 oranges on Monday and 185 on Tuesday. He sold 160.
  --       How many does he have left?"
  --      240 + 185 = 425; 425 - 160 = 265
  (
    '00000000-0000-0000-0151-000000000005',
    '00000000-0000-0000-0150-000000000001',
    'numeric',
    'independent',
    'A farmer picked 240 oranges Monday and 185 Tuesday. He sold 160. How many left?',
    $json${ "value": 265 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/independent-2.mp3'
  ),

  -- 006  independent / numeric
  --      "A tank had 850 litres of water. 320 litres were used in the morning
  --       and 175 litres in the evening. How much water is left?"
  --      850 - 320 = 530; 530 - 175 = 355
  (
    '00000000-0000-0000-0151-000000000006',
    '00000000-0000-0000-0150-000000000001',
    'numeric',
    'independent',
    'A tank had 850 litres. 320 litres used in the morning, 175 in the evening. How much is left?',
    $json${ "value": 355 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/independent-3.mp3'
  ),

  -- 007  independent / numeric
  --      "A shop had ₹1200. They earned ₹450 and then paid ₹380 in expenses.
  --       How much money does the shop have now?"
  --      1200 + 450 = 1650; 1650 - 380 = 1270
  (
    '00000000-0000-0000-0151-000000000007',
    '00000000-0000-0000-0150-000000000001',
    'numeric',
    'independent',
    'A shop had ₹1200. They earned ₹450, then paid ₹380 expenses. How much do they have now?',
    $json${ "value": 1270 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 15 / Concept 2: 2-step problems using × and ÷  (items 008–015) ─────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step
  --      "A box holds 12 apples. There are 5 boxes. 6 apples are eaten.
  --       How many apples are left?"
  --      Step 1: 12 × 5 = 60; Step 2: 60 - 6 = 54
  (
    '00000000-0000-0000-0151-000000000008',
    '00000000-0000-0000-0150-000000000002',
    'step',
    'worked_example',
    'A box holds 12 apples. There are 5 boxes. 6 apples are eaten. How many are left?',
    $json${
      "steps": [
        {
          "prompt": "Step 1: Find the total apples.  12 × 5 = ?",
          "value": 60,
          "explanation": "12 apples × 5 boxes = 60 apples total.",
          "audio_url": "/audio/en/word-problems/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "Step 2: Subtract the eaten apples.  60 - 6 = ?",
          "value": 54,
          "explanation": "60 - 6 = 54.  There are 54 apples left.",
          "audio_url": "/audio/en/word-problems/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/worked-example-1.mp3'
  ),

  -- 009  guided / step
  --      "48 children go on a trip in equal groups of 6.
  --       Each child needs ₹15 for entry. What is the total cost for one group?"
  --      Step 1: 48 ÷ 6 = 8 (children per group); Step 2: 8 × 15 = 120
  (
    '00000000-0000-0000-0151-000000000009',
    '00000000-0000-0000-0150-000000000002',
    'step',
    'guided',
    '48 children split into equal groups of 6. Entry costs ₹15 per child. What is the cost for one group?',
    $json${
      "steps": [
        {
          "prompt": "Step 1: How many children are in one group?  48 ÷ 6 = ?",
          "value": 8,
          "hint": "6 × ? = 48.",
          "audio_url": "/audio/en/word-problems/c2/guided-1-step-1.mp3"
        },
        {
          "prompt": "Step 2: Total cost for 8 children at ₹15 each.  8 × 15 = ?",
          "value": 120,
          "hint": "8 × 15: 8 × 10 = 80, 8 × 5 = 40, total = 120.",
          "audio_url": "/audio/en/word-problems/c2/guided-1-step-2.mp3"
        }
      ],
      "hint": "First find the group size (divide), then find the cost (multiply)."
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/guided-1.mp3'
  ),

  -- 010  guided / numeric
  --      "A factory makes 45 toys per hour and works for 8 hours.
  --       They pack toys in boxes of 9. How many boxes do they fill?"
  --      Step 1: 45 × 8 = 360 toys; Step 2: 360 ÷ 9 = 40 boxes
  (
    '00000000-0000-0000-0151-000000000010',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'guided',
    'A factory makes 45 toys per hour, works 8 hours, then packs them in boxes of 9. How many boxes?',
    $json${
      "value": 40,
      "hint": "First multiply to find total toys (45 × 8), then divide to find boxes."
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/guided-2.mp3'
  ),

  -- 011  guided / numeric
  --      "A class of 30 students each brings 4 books.
  --       The books are shared equally among 3 shelves.
  --       How many books per shelf?"
  --      Step 1: 30 × 4 = 120 books; Step 2: 120 ÷ 3 = 40 books per shelf
  (
    '00000000-0000-0000-0151-000000000011',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'guided',
    '30 students each bring 4 books. Books are placed equally on 3 shelves. How many books per shelf?',
    $json${
      "value": 40,
      "hint": "Total books = 30 × 4.  Then divide by 3."
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/guided-3.mp3'
  ),

  -- 012  independent / numeric
  --      "A garden has 7 rows of trees. Each row has 12 trees.
  --       15 trees are cut down. How many are left?"
  --      7 × 12 = 84; 84 - 15 = 69
  (
    '00000000-0000-0000-0151-000000000012',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'independent',
    'A garden has 7 rows of 12 trees each. 15 trees are cut down. How many trees are left?',
    $json${ "value": 69 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/independent-1.mp3'
  ),

  -- 013  independent / numeric
  --      "72 sweets are divided equally among 8 children.
  --       Each child then eats 3 sweets. How many does each child have left?"
  --      72 ÷ 8 = 9; 9 - 3 = 6
  (
    '00000000-0000-0000-0151-000000000013',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'independent',
    '72 sweets are shared equally among 8 children. Each child eats 3. How many does each have left?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/independent-2.mp3'
  ),

  -- 014  independent / numeric
  --      "A packet has 24 biscuits. There are 5 packets.
  --       6 friends share all the biscuits equally. How many does each friend get?"
  --      24 × 5 = 120; 120 ÷ 6 = 20
  (
    '00000000-0000-0000-0151-000000000014',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'independent',
    'A packet has 24 biscuits. There are 5 packets. 6 friends share all biscuits equally. How many each?',
    $json${ "value": 20 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/independent-3.mp3'
  ),

  -- 015  independent / numeric
  --      "A bus travels 60 km per hour for 3 hours.
  --       It then travels an additional 45 km. What is the total distance?"
  --      60 × 3 = 180; 180 + 45 = 225
  (
    '00000000-0000-0000-0151-000000000015',
    '00000000-0000-0000-0150-000000000002',
    'numeric',
    'independent',
    'A bus travels at 60 km/hr for 3 hours, then 45 km more. What is the total distance?',
    $json${ "value": 225 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 15 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / numeric
  --      "There are 3 baskets with 15 fruits each. 8 fruits are eaten.
  --       How many fruits are left?"
  --      3 × 15 = 45; 45 - 8 = 37
  (
    '00000000-0000-0000-0151-000000000016',
    '00000000-0000-0000-0150-000000000003',
    'numeric',
    'checktest',
    '3 baskets each have 15 fruits. 8 fruits are eaten. How many fruits are left?',
    $json${ "value": 37 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq
  --      "A shopkeeper had 200 pens. He bought 3 packs of 25 pens each.
  --       He sold 60 pens. How many pens does he have now?"
  --      3 × 25 = 75; 200 + 75 = 275; 275 - 60 = 215   answer: 215 (index 2)
  (
    '00000000-0000-0000-0151-000000000017',
    '00000000-0000-0000-0150-000000000003',
    'mcq',
    'checktest',
    'A shopkeeper had 200 pens, bought 3 packs of 25, then sold 60. How many pens now?',
    $json${
      "options": ["135", "260", "215", "275"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / numeric
  --      "90 students go on a trip. They travel in buses of 30.
  --       Each bus needs 2 teachers. How many teachers are needed in total?"
  --      90 ÷ 30 = 3 buses; 3 × 2 = 6 teachers
  (
    '00000000-0000-0000-0151-000000000018',
    '00000000-0000-0000-0150-000000000003',
    'numeric',
    'checktest',
    '90 students travel in buses of 30. Each bus needs 2 teachers. How many teachers in total?',
    $json${ "value": 6 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step
  --      "A library has 4 shelves. Each shelf holds 35 books.
  --       28 books are borrowed. How many remain?"
  --      Step 1: 4 × 35 = 140 books; Step 2: 140 - 28 = 112
  (
    '00000000-0000-0000-0151-000000000019',
    '00000000-0000-0000-0150-000000000003',
    'step',
    'checktest',
    'A library has 4 shelves, each holding 35 books. 28 books are borrowed. How many remain?',
    $json${
      "steps": [
        {
          "prompt": "Total books: 4 × 35 = ?",
          "value": 140,
          "audio_url": "/audio/en/word-problems/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Subtract borrowed books: 140 - 28 = ?",
          "value": 112,
          "audio_url": "/audio/en/word-problems/checktest/checktest-4-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/word-problems/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / numeric
  --      "A vendor sells 18 kg of rice per day for 5 days.
  --       She gives 15 kg as a donation. How many kg does she have left?"
  --      18 × 5 = 90; 90 - 15 = 75
  (
    '00000000-0000-0000-0151-000000000020',
    '00000000-0000-0000-0150-000000000003',
    'numeric',
    'checktest',
    'A vendor sells 18 kg rice per day for 5 days, then donates 15 kg. How many kg left?',
    $json${ "value": 75 }$json$::jsonb,
    'en',
    '/audio/en/word-problems/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
