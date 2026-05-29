# PHASE0_TO_PHASE1.md — Deploy Supabase, Run the Pilot, Fill Pilot Notes

You have completed Phase 0 (skeleton installs offline, one Reading level works, minimal sync in place). Before Phase 1 code starts, three things must happen in order:

1. Deploy the Supabase schema (apply migration + seed TaRL data)
2. Run a real field pilot with children and volunteers
3. Fill in `docs/pilot-notes.md` from what you observed

Do not start Phase 1 until all three are done.

---

## Section 1 — Deploy Supabase (apply migration + seed)

### What "apply the migration" means
The agent wrote SQL files in `/supabase/migrations/`. Those files exist on your laptop but have not yet run against your live Supabase database. Applying them creates all the tables, enums, RLS policies, and seed data in the cloud.

### Option A — Using the Supabase CLI (recommended, one-time setup)

**1. Install the Supabase CLI**
```
npm install -g supabase
```
Verify:
```
supabase --version
```

**2. Log in**
```
supabase login
```
This opens a browser. Authorise it with your Supabase account.

**3. Link your project**
Run this once from inside your `vidya-ngo` folder. Find your Project Reference ID in the Supabase dashboard under **Project Settings → General** (looks like `abcdefghijklmnop`):
```
supabase link --project-ref YOUR-PROJECT-REF-ID
```
It will ask for your database password (the one you set when creating the project in Step 5 of GETTING_STARTED.md).

**4. Push the migration**
```
supabase db push
```
This applies every file in `/supabase/migrations/` that hasn't been applied yet. You should see each migration listed as applied.

**5. Verify in the dashboard**
Open your Supabase project → **Table Editor**. You should see all tables from `DATA_MODEL.md`: `users`, `sites`, `regions`, `subjects`, `levels`, `lessons`, `content_assets`, `enrollments`, `assessments`, `progress`, `sessions`, `attendance`. If a table is missing, check the error output from `supabase db push` and paste it to Claude Code to fix.

**6. Check RLS is on**
In the Supabase dashboard → **Authentication → Policies**, every table should have at least one policy. A table with no policy is a security bug — go back to Session 2 and ask the agent to add it.

**7. Verify seed data**
Open **Table Editor → subjects** and **Table Editor → levels**. You should see:
- Two subjects: Reading, Math
- Reading: Beginner (rank 1), Letter (2), Word (3), Paragraph (4), Story (5)
- Math: Number recognition 1-digit (1), Number recognition 2-digit (2), Subtraction (3), Division (4)

If seed data is missing, paste the seed SQL from `DATA_MODEL.md` into the Supabase **SQL Editor** and run it manually.

---

### Option B — Paste SQL directly (no CLI, quickest for one-off)

1. Open your Supabase project → **SQL Editor → New query**.
2. Open `/supabase/migrations/` on your laptop, copy the contents of each `.sql` file in filename order.
3. Paste into the SQL Editor and click **Run**.
4. Repeat for each file.
5. Follow verification steps 5–7 above.

---

### Option C — Ask Claude Code to apply it for you
Open the project in Claude Code and paste:
```
Read docs/DATA_MODEL.md and the migration files in /supabase/migrations/.
Apply the migrations to the linked Supabase project using the Supabase CLI (supabase db push).
Then verify the tables exist and the seed data is present using the CLI or SQL queries.
Fix anything missing. Do not change the schema or add new features.
```
Review what it does before confirming any destructive command.

---

### After the migration — smoke test the live app

1. Start the dev server: `npm run dev`
2. Sign up as an admin test user through the app (or create one directly in **Supabase → Authentication → Users**).
3. Open the lesson loop, complete a lesson, then check **Table Editor → progress** in Supabase — the row should appear (once sync runs).
4. Turn off Wi-Fi, complete another lesson, turn Wi-Fi back on — verify the row eventually appears in Supabase. This confirms offline + sync is working end to end in the live environment.

---

## Section 2 — Run the field pilot

### Who to involve
- At least one trained volunteer (ideally 2)
- 5–15 children across a range of ages (3–16 if possible)
- One or two parents/guardians to observe the parent-consent and home-activity flow

### What to do in the pilot

**Before the session**
- Install the PWA on the device(s) you'll use (`Add to Home Screen` in the browser).
- Download the one Reading level's content bundle while on Wi-Fi.
- Create child profiles (guardian consent must be given before syncing — check this works).

**With the children**
- Let 2–3 children attempt the lesson loop with no coaching. Watch what confuses them.
- Note: profile switching speed, audio playback, tap target usability, screen readability outdoors.

**With the volunteer**
- The volunteer walks through marking attendance and (in later sessions) running a group.
- Note: how fast they understand the grouping concept, any navigation confusion.

**After the session**
- Check data synced to Supabase (Table Editor → progress, attendance).
- Note anything that didn't sync, any crashes, and any error messages.

---

## Section 3 — Fill in pilot-notes.md

Copy the template below, create the file at `docs/pilot-notes.md`, and fill it in immediately after the pilot while the observations are fresh.

---
