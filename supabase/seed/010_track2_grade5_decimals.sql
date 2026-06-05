-- =============================================================================
-- Seed: Track 2 — Topic 14: Decimals (intro)
-- Covers:
--   Rank 14 — Decimals (intro: tenths, hundredths)   [Grade 5]
--
-- NCERT ref: reads, writes and compares decimal numbers (tenths, hundredths).
--
-- Run after 009_track2_grade4_fractions.sql.  Safe to re-run.
-- Arithmetic pre-verified: all 21 answer values checked before authoring.
--
-- UUID namespaces (stable; hard-code in tests):
--   Topic 14 concepts : 00000000-0000-0000-0140-000000000{n:03d}
--   Topic 14 items    : 00000000-0000-0000-0141-000000000{seq:03d}  (001–020)
--
-- Note: decimal values stored as JSON numeric (e.g. {"value": 0.3}).
-- MCQ used for comparison ("which is bigger") items.
-- =============================================================================


-- ═══════════════════════════════════════════════════════════════════════════════
-- TOPIC 14 — Decimals (intro)
-- Topic ID: 00000000-0000-0000-0010-000000000014
-- ═══════════════════════════════════════════════════════════════════════════════

insert into numeracy_concepts (id, topic_id, name, rank) values
  ('00000000-0000-0000-0140-000000000001',
   '00000000-0000-0000-0010-000000000014',
   'Tenths: reading and writing decimal numbers', 1),
  ('00000000-0000-0000-0140-000000000002',
   '00000000-0000-0000-0010-000000000014',
   'Comparing and ordering decimals', 2),
  ('00000000-0000-0000-0140-000000000003',
   '00000000-0000-0000-0010-000000000014',
   'Check-test: Decimals intro', 3)
on conflict (id) do nothing;

-- ── Topic 14 / Concept 1: Tenths — reading and writing  (items 001–007) ──────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 001  worked_example / step  — "3/10 = 0.3"
  (
    '00000000-0000-0000-0141-000000000001',
    '00000000-0000-0000-0140-000000000001',
    'step',
    'worked_example',
    'Watch: How do we write 3/10 as a decimal?',
    $json${
      "steps": [
        {
          "prompt": "3/10 means 3 out of 10 equal parts.  How many whole ones?",
          "value": 0,
          "explanation": "There are no whole ones — only tenths.  We write 0 before the decimal point.",
          "audio_url": "/audio/en/decimals-intro/c1/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "How many tenths?",
          "value": 3,
          "explanation": "3 tenths.  We write 3 after the decimal point.",
          "audio_url": "/audio/en/decimals-intro/c1/worked-example-1-step-2.mp3"
        },
        {
          "prompt": "So 3/10 written as a decimal is 0.?  (enter the digit after the point)",
          "value": 3,
          "explanation": "3/10 = 0.3.  Read it as 'zero point three'.",
          "audio_url": "/audio/en/decimals-intro/c1/worked-example-1-step-3.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/worked-example-1.mp3'
  ),

  -- 002  guided / mcq  — "How do we write 7/10 as a decimal?"  answer: 0.7 (index 1)
  (
    '00000000-0000-0000-0141-000000000002',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'guided',
    'How do we write 7/10 as a decimal?',
    $json${
      "options": ["7.0", "0.7", "0.07", "7/10"],
      "correct_index": 1,
      "hint": "7 tenths = 0.7.  One digit after the decimal point."
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/guided-1.mp3'
  ),

  -- 003  guided / mcq  — "What fraction does 0.4 represent?"  answer: 4/10 (index 0)
  (
    '00000000-0000-0000-0141-000000000003',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'guided',
    'What fraction does 0.4 represent?',
    $json${
      "options": ["4/10", "4/100", "4/1", "40/10"],
      "correct_index": 0,
      "hint": "One digit after the decimal point means tenths."
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/guided-2.mp3'
  ),

  -- 004  independent / mcq  — "How do we write 9/10 as a decimal?"  answer: 0.9 (index 2)
  (
    '00000000-0000-0000-0141-000000000004',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'independent',
    'How do we write 9/10 as a decimal?',
    $json${
      "options": ["9.1", "9.0", "0.9", "0.09"],
      "correct_index": 2
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/independent-1.mp3'
  ),

  -- 005  independent / mcq  — "1.5 has how many tenths after the ones?"  answer: 5 (index 1)
  (
    '00000000-0000-0000-0141-000000000005',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'independent',
    'The number 1.5 — how many tenths does it have?',
    $json${
      "options": ["1", "5", "15", "0"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/independent-2.mp3'
  ),

  -- 006  independent / mcq  — "Which decimal equals 6/10?"  answer: 0.6 (index 0)
  (
    '00000000-0000-0000-0141-000000000006',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'independent',
    'Which decimal equals 6/10?',
    $json${
      "options": ["0.6", "0.06", "6.0", "0.60"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/independent-3.mp3'
  ),

  -- 007  independent / mcq  — "What is 2 ones and 5 tenths written as a decimal?"
  --      2 + 0.5 = 2.5  answer: 2.5 (index 1)
  (
    '00000000-0000-0000-0141-000000000007',
    '00000000-0000-0000-0140-000000000001',
    'mcq',
    'independent',
    'Write as a decimal: 2 ones and 5 tenths.',
    $json${
      "options": ["0.25", "2.5", "25.0", "0.52"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c1/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 14 / Concept 2: Comparing and ordering decimals  (items 008–015) ───

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 008  worked_example / step  — compare 0.7 and 0.3
  (
    '00000000-0000-0000-0141-000000000008',
    '00000000-0000-0000-0140-000000000002',
    'step',
    'worked_example',
    'Watch: Which is bigger — 0.7 or 0.3?',
    $json${
      "steps": [
        {
          "prompt": "Both numbers have 0 ones.  Compare the tenths digits: 7 and 3.  Which is bigger?",
          "value": 7,
          "explanation": "7 > 3, so 0.7 > 0.3.  Compare digit by digit from left to right.",
          "audio_url": "/audio/en/decimals-intro/c2/worked-example-1-step-1.mp3"
        },
        {
          "prompt": "So 0.7 is bigger.  How many tenths is 0.7?",
          "value": 7,
          "explanation": "0.7 has 7 tenths; 0.3 has 3 tenths.  7 tenths > 3 tenths.",
          "audio_url": "/audio/en/decimals-intro/c2/worked-example-1-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/worked-example-1.mp3'
  ),

  -- 009  guided / mcq  — "Which is bigger: 0.6 or 0.9?"  answer: 0.9 (index 1)
  (
    '00000000-0000-0000-0141-000000000009',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'guided',
    'Which is bigger: 0.6 or 0.9?',
    $json${
      "options": ["0.6", "0.9", "They are equal", "Cannot compare"],
      "correct_index": 1,
      "hint": "Both have 0 ones — compare the tenths: 6 vs 9."
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/guided-1.mp3'
  ),

  -- 010  guided / mcq  — "Which is bigger: 1.3 or 1.7?"  answer: 1.7 (index 1)
  (
    '00000000-0000-0000-0141-000000000010',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'guided',
    'Which is bigger: 1.3 or 1.7?',
    $json${
      "options": ["1.3", "1.7", "They are equal", "Cannot compare"],
      "correct_index": 1,
      "hint": "Both have 1 one — compare the tenths: 3 vs 7."
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/guided-2.mp3'
  ),

  -- 011  guided / mcq  — "Which is bigger: 2.5 or 1.9?"  answer: 2.5 (index 0)
  --      Compare ones first: 2 > 1, so 2.5 > 1.9 regardless of tenths
  (
    '00000000-0000-0000-0141-000000000011',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'guided',
    'Which is bigger: 2.5 or 1.9?',
    $json${
      "options": ["2.5", "1.9", "They are equal", "Cannot compare"],
      "correct_index": 0,
      "hint": "Compare the ones digit first: 2 vs 1."
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/guided-3.mp3'
  ),

  -- 012  independent / mcq  — "Which is smaller: 0.4 or 0.8?"  answer: 0.4 (index 0)
  (
    '00000000-0000-0000-0141-000000000012',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'independent',
    'Which is smaller: 0.4 or 0.8?',
    $json${
      "options": ["0.4", "0.8", "They are equal", "Cannot tell"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/independent-1.mp3'
  ),

  -- 013  independent / mcq  — "Put in order smallest to largest: 0.3, 0.9, 0.5"
  --      smallest = 0.3 (index 0)
  (
    '00000000-0000-0000-0141-000000000013',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'independent',
    'Which decimal is the smallest: 0.3, 0.9, or 0.5?',
    $json${
      "options": ["0.3", "0.9", "0.5", "They are all equal"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/independent-2.mp3'
  ),

  -- 014  independent / mcq  — "Which is bigger: 3.2 or 3.8?"  answer: 3.8 (index 1)
  (
    '00000000-0000-0000-0141-000000000014',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'independent',
    'Which is bigger: 3.2 or 3.8?',
    $json${
      "options": ["3.2", "3.8", "They are equal", "Cannot compare"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/independent-3.mp3'
  ),

  -- 015  independent / mcq  — "Which is biggest: 1.1, 2.2, or 1.8?"  answer: 2.2 (index 1)
  (
    '00000000-0000-0000-0141-000000000015',
    '00000000-0000-0000-0140-000000000002',
    'mcq',
    'independent',
    'Which decimal is the biggest: 1.1, 2.2, or 1.8?',
    $json${
      "options": ["1.1", "2.2", "1.8", "They are all equal"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/c2/independent-4.mp3'
  )

on conflict (id) do nothing;

-- ── Topic 14 / Concept 3: Check-test  (items 016–020) ────────────────────────

insert into numeracy_items
  (id, concept_id, type, role, prompt, answer, language, audio_url)
values

  -- 016  checktest / mcq  — "How do we write 5/10 as a decimal?"  answer: 0.5 (index 0)
  (
    '00000000-0000-0000-0141-000000000016',
    '00000000-0000-0000-0140-000000000003',
    'mcq',
    'checktest',
    'How do we write 5/10 as a decimal?',
    $json${
      "options": ["0.5", "5.0", "0.05", "0.50"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/checktest/checktest-1.mp3'
  ),

  -- 017  checktest / mcq  — "Which is bigger: 0.8 or 0.2?"  answer: 0.8 (index 0)
  (
    '00000000-0000-0000-0141-000000000017',
    '00000000-0000-0000-0140-000000000003',
    'mcq',
    'checktest',
    'Which is bigger: 0.8 or 0.2?',
    $json${
      "options": ["0.8", "0.2", "They are equal", "Cannot tell"],
      "correct_index": 0
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/checktest/checktest-2.mp3'
  ),

  -- 018  checktest / mcq  — "What fraction does 0.1 represent?"  answer: 1/10 (index 1)
  (
    '00000000-0000-0000-0141-000000000018',
    '00000000-0000-0000-0140-000000000003',
    'mcq',
    'checktest',
    'What fraction does 0.1 represent?',
    $json${
      "options": ["1/100", "1/10", "1/1", "10/1"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/checktest/checktest-3.mp3'
  ),

  -- 019  checktest / step  — "Write 4 ones and 7 tenths as a decimal, then compare with 5.0"
  --      4.7 < 5.0 → ones: 4 and 5, compare → 5 is bigger
  (
    '00000000-0000-0000-0141-000000000019',
    '00000000-0000-0000-0140-000000000003',
    'step',
    'checktest',
    'A number has 4 ones and 7 tenths.  Compare it with 5.0.',
    $json${
      "steps": [
        {
          "prompt": "4 ones and 7 tenths = 4.?.  What is the tenths digit?",
          "value": 7,
          "audio_url": "/audio/en/decimals-intro/checktest/checktest-4-step-1.mp3"
        },
        {
          "prompt": "Compare 4.7 and 5.0.  Which ones digit is bigger: 4 or 5?",
          "value": 5,
          "audio_url": "/audio/en/decimals-intro/checktest/checktest-4-step-2.mp3"
        }
      ]
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/checktest/checktest-4.mp3'
  ),

  -- 020  checktest / mcq  — "Which is the largest: 2.1, 2.9, 1.8?"  answer: 2.9 (index 1)
  (
    '00000000-0000-0000-0141-000000000020',
    '00000000-0000-0000-0140-000000000003',
    'mcq',
    'checktest',
    'Which decimal is the largest: 2.1, 2.9, or 1.8?',
    $json${
      "options": ["2.1", "2.9", "1.8", "They are all equal"],
      "correct_index": 1
    }$json$::jsonb,
    'en',
    '/audio/en/decimals-intro/checktest/checktest-5.mp3'
  )

on conflict (id) do nothing;
