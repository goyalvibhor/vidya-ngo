# SPEC.md — Functional Specification

This is the functional contract for the platform. Implement against this. If a requirement is ambiguous, flag it rather than guessing. Cross-reference `DATA_MODEL.md` for entities and `ARCHITECTURE.md` for how offline/sync works.

## 1. Pedagogy: Teaching at the Right Level (TaRL)

This concept governs the learning and assessment features.

- A **Subject** (e.g. Reading, Math) is divided into ordered **Levels**.
- Reading levels (example, ascending `rank`): Beginner → Letter → Word → Paragraph → Story.
- Math levels (example): Number recognition (1-digit) → Number recognition (2-digit) → Subtraction → Division.
- A child is placed at a level by an **Assessment**, not by their age or school grade.
- Children are **grouped** with others at the same level for activities.
- Re-assessment moves a child up (or occasionally down) a level. Movement between groups is the core measure of progress.

Every learning feature must read the child's *current level per subject* and serve content for that level only.

## 2. Roles & permissions (enforced by RLS)

| Role | Can do |
|------|--------|
| Learner | View/complete lessons for their level; take assigned assessments. No admin views. |
| Volunteer | Everything a learner can see for their site's children; run sessions; mark attendance; record assessments; view progress for their site only. |
| Parent | Read-only progress for their own child(ren); view suggested home activities. |
| Admin | Manage content, levels, users, sites, regions; view all reporting. |
| Donor/public | Public site + donation + aggregate impact dashboard only. No personal data. |

A user has exactly one role. A volunteer is scoped to one or more sites. A parent is linked to children via the guardian relationship. Access is always scoped — a volunteer never sees another site's children.

## 3. Feature areas

### 3.1 Learning module (Learner)
- Pick/switch child profile quickly (shared-device friendly; profile switch < 3 taps, no password for the child switch — security is at the device/volunteer level).
- Show the child's current level per subject.
- Serve a sequence of **bite-sized lessons** for that level: each lesson is a short interactive activity (story, game, audio prompt, matching, tracing, simple arithmetic).
- Audio-first: every instruction has an audio version for non-readers. Tapping any text plays its audio.
- Record lesson completion and score locally; queue for sync.
- Works fully offline once the level's content bundle is downloaded.
- Adaptive: within a level, surface easier/harder items based on recent scores (simple rule-based, not ML, in Phase 1–2).

### 3.2 Assessment module (Volunteer)
- A guided, ASER-style oral assessment tool the volunteer runs *with* a child.
- Reading task: child reads progressively harder items; volunteer taps the highest level the child can do.
- Math task: number recognition → operations; volunteer records the highest competency.
- Output: a placement **Level** per subject, written to the child's record and used to (re)assign their group.
- Supports baseline (first) and endline (later) assessments; the gap between them is the headline impact metric.
- Fully offline; results queue and sync.

### 3.3 Volunteer / teacher tools
- Session planning: see today's group(s) by level, suggested activities per level.
- Attendance: mark present/absent per session, offline.
- Grouping: auto-group the site's children by current level per subject; allow manual override.
- Lightweight training: a few onboarding lessons that teach the volunteer how to run TaRL sessions and the assessment.

### 3.4 Parent view
- Read-only: child's current level(s), recent activity, simple progress trend ("moved from Word to Paragraph").
- Suggested home activities matched to the child's level, audio-supported.
- No editing of any record.

### 3.5 Admin (web)
- CRUD for subjects, levels (with rank), lessons, and content assets.
- Upload/replace media (compressed); set per-level content bundles for offline download.
- Manage users, assign roles, assign volunteers to sites, link parents to children.
- Manage regions and sites.
- Reporting: enrollment, attendance, learning gains (baseline vs endline), reach by region/site.

### 3.6 Public site + engagement (Phase 3)
- Marketing pages (about, programs, stories of change), partner logos.
- Donation flow (Razorpay/Stripe). Donations and consent require explicit user action — never auto-accept.
- Impact dashboard from aggregate, anonymized data only: children reached, sites, states, measured learning gains.

## 4. Non-functional requirements

- **Offline:** learner + volunteer + assessment flows work with zero connectivity after initial content download.
- **Performance budget:** first meaningful interaction on a low-end Android in < 5s on the second visit (cached). Lesson media lazy-loaded per level.
- **Accessibility:** WCAG AA contrast minimum; large tap targets (min 48×48dp); audio alternative for all text; no reliance on color alone.
- **i18n:** zero hardcoded user-facing strings; right-to-left readiness considered in layout.
- **Privacy:** children store name + level data only; no contact info, no photos by default; guardian consent flag required before a child record syncs.
- **Security:** RLS on every table; no secrets in client; auth via Supabase; never create accounts on a user's behalf in automated flows.

## 5. Explicitly out of scope for v1

Vocational/youth skilling, secondary-school curriculum, government-partnership reporting pipelines, and a full donor CRM. Note these as future phases; do not build them now.

## 6. Success metrics (what the product is optimizing for)

1. Measured learning gain (baseline → endline level movement) per child.
2. Active learners and active volunteers.
3. Lesson/session completion and retention.
4. Offline usage share (sessions completed while offline).
5. Geographic reach (sites, regions).
