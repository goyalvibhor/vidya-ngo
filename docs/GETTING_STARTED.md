# GETTING_STARTED.md — Step-by-Step Execution Guide

This walks you from the downloaded files to a deployed MVP, in order. Follow it top to bottom. You do not need to be an experienced developer — most of the building is done by Claude Code — but you will run a few setup commands yourself. Anything you must do by hand (create accounts, paste keys) is called out, because an AI agent should never do those for you.

Estimated setup time before the first code session: about 1–2 hours, most of it account creation.

---

## Part A — One-time setup (you do this by hand)

### Step 1 — Put the files in a project folder
Unzip the download if you haven't. You should have a folder `vidya-ngo/` containing `CLAUDE.md` and a `docs/` folder. Move it somewhere stable (e.g. your home directory or a `Projects` folder). This folder is your repository.

### Step 2 — Install the prerequisites
Install these on your computer (skip any you already have):

- **Node.js** (LTS version, 20 or newer) — https://nodejs.org. This also installs `npm`.
- **Git** — https://git-scm.com.
- **A code editor** — VS Code (https://code.visualstudio.com) is the common choice.
- **Claude Code** — follow Anthropic's current install instructions. After installing, sign in once from the terminal so it's ready.

Verify the basics in a terminal:
```
node --version
git --version
```
Both should print a version number.

### Step 3 — Turn the folder into a git repository
Open a terminal, move into the folder, and initialize git:
```
cd path/to/vidya-ngo
git init
git add .
git commit -m "Initial docs and project plan"
```
This gives you a clean starting point you can always return to.

### Step 4 — (Recommended) Put it on GitHub
Create an empty private repository on https://github.com (don't add a README — you already have files). Then connect and push:
```
git remote add origin https://github.com/YOUR-USERNAME/vidya-ngo.git
git branch -M main
git push -u origin main
```
GitHub gives you a backup and is what the hosting step later connects to. If you'd rather skip this for now, you can — but do it before the deployment step.

### Step 5 — Create a Supabase project (your backend)
Supabase is the database + login + file storage. You create the project; the agent fills it in later.

1. Sign up at https://supabase.com.
2. Create a new project. Choose a region close to your users (e.g. an India region if that's your pilot). Set a strong database password and save it somewhere safe.
3. Once the project is ready, open **Project Settings → API**. Copy two values:
   - the **Project URL**
   - the **anon public key** (the public one — NOT the `service_role` secret key)
4. Keep these two values handy for Step 6.

Important: only ever put the **anon public** key in the app. Never paste the `service_role` secret key into the project or share it with the agent — it bypasses all security.

### Step 6 — Store your keys as local environment variables
In your `vidya-ngo` folder, create a file named exactly `.env.local` with these two lines, pasting your values:
```
VITE_SUPABASE_URL=your-project-url-here
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```
Then make sure this file is never committed. Open (or create) `.gitignore` in the same folder and confirm it contains a line `.env.local`. The scaffold step will also handle this, but checking now prevents leaking keys.

### Step 7 — Decide two placeholders
Before the first build session, settle:
- **Project name** — the docs use "Vidya" as a placeholder. Pick your real name (or keep Vidya for now).
- **Pilot language** — the regional language you'll start with. The locale file and all lesson audio depend on it.

You can tell Claude Code these in Session 1; it's easier to decide now than to rename later.

---

## Part B — Building with Claude Code (the agent does the work)

You'll run the prompt sequence in `docs/SCAFFOLD_PROMPTS.md`. The golden rule: **one prompt = one session = one slice.** Run a prompt, let the agent finish, review what it did, commit, then run the next. Don't paste several prompts at once.

### Step 8 — Open the project in Claude Code
In your terminal, from inside the `vidya-ngo` folder, start Claude Code. It automatically reads `CLAUDE.md`, which orients it to the whole project. Your very first message can be:
```
Read CLAUDE.md and docs/README.md before doing anything.
```

### Step 9 — Run Session 1 (scaffold)
Open `docs/SCAFFOLD_PROMPTS.md`, copy the **Session 1 — Scaffold the project** prompt, and paste it. If you chose a real project name and pilot language in Step 7, add a line like: "Use the project name X and pilot language Y (locale code yy)."

A well-behaved agent will first restate what it's about to build and flag anything unclear. Read that restatement — if it misunderstood something, correct it before letting it code. Then it builds, runs the build, and stops.

### Step 10 — Review and run the result after each session
After the agent stops, do a quick check:

1. **Look at what changed.** In the editor or with `git status` / `git diff`, skim the new files. You don't need to understand every line — you're checking it did roughly what you asked.
2. **Run it locally.** Install dependencies once, then start the dev server:
   ```
   npm install
   npm run dev
   ```
   Open the local URL it prints (usually http://localhost:5173) in your browser to see the app.
3. **If the build failed or something's broken**, paste the error back to Claude Code and ask it to fix it, staying within the current task. Use the "Fix/refactor without scope creep" reusable prompt at the bottom of `SCAFFOLD_PROMPTS.md`.
4. **Commit the good state:**
   ```
   git add .
   git commit -m "Session 1: project scaffold"
   ```
   (Then `git push` if you set up GitHub.)

Commit after every session. Small, frequent commits mean you can always undo one bad session without losing the rest.

### Step 11 — Run Sessions 2, 3, 4 (rest of Phase 0)
Continue down `SCAFFOLD_PROMPTS.md` one session at a time, repeating Step 10's review-run-commit cycle after each:

- **Session 2** creates the database tables and security rules in Supabase. After it runs, check your Supabase dashboard (Table Editor) — you should see the tables appear.
- **Session 3** adds the first lessons and the offline learner loop plus basic sync.
- **Session 4** verifies the offline behaviour. To test offline: load the app in the browser, then open the browser dev tools Network tab and switch to "Offline" (or turn off Wi-Fi), and confirm the lesson loop still works.

At the end of Session 4 you have a working Phase 0 skeleton.

### Step 12 — Pilot Phase 0 in the field (you, not the agent)
Before building more, test the skeleton with 5–10 real children and a volunteer at one site. Watch where they get confused. Write what you learn into `docs/pilot-notes.md` (Session 4 created a template). This feedback shapes Phase 1 and is the most valuable thing you can do at this stage — don't skip it.

### Step 13 — Build the MVP (Sessions 5–10)
When you're ready, work through Sessions 5–10 in `SCAFFOLD_PROMPTS.md` the same way — one session, review, run, commit. These add the full sync engine, all Reading levels, the complete learner loop, the assessment tool, volunteer tools, and a final localization/accessibility/CI pass. `docs/tasks/phase-1.md` is the matching checklist; tick boxes as you go.

### Step 14 — Deploy so others can use it
Session 10 sets up deployment. To finish it:

1. Sign up at https://vercel.com (or https://netlify.com) and connect your GitHub repository.
2. In the hosting dashboard, add the same two environment variables from your `.env.local` (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) in the project's Environment Variables settings. The host needs them because it builds the app on its own servers.
3. Trigger a deploy. The host gives you a public URL. Open it on a phone to confirm it installs as an app (look for "Add to Home Screen" / install prompt) and works offline.

### Step 15 — Pilot the MVP and capture baselines
Deploy to 1–3 real sites, onboard volunteers, and run **baseline assessments** for the children. The whole point of the MVP is to measure learning gains, so capturing baselines now lets you show progress at the endline later. Record everything in `docs/pilot-notes.md`.

---

## Part C — How to keep going

- **Next phases:** when Phase 1 is solidly working in the field, ask Claude Code to generate `docs/tasks/phase-2.md` from the Phase 2 section of `docs/ROADMAP.md`, then write a new set of session prompts the same style as `SCAFFOLD_PROMPTS.md`.
- **Keep docs current:** whenever you change a decision (name, language, a model field), tell the agent to update the relevant file in `/docs` and reflect project-wide changes in `CLAUDE.md`. The docs are the agent's memory — stale docs cause wrong code.
- **When in doubt, point the agent back to the docs:** "Re-read docs/SPEC.md section X and the Definition of Done in CLAUDE.md, then review this against them."

---

## Safety reminders (do not let these slide)

- Never commit `.env.local` or any secret key. Only the **anon public** key goes in the app.
- Never let the agent (or anyone) put the Supabase `service_role` secret key in the client app.
- Guardian consent is required before a child's record is created/synced — it's built into the model; don't work around it.
- Keep child data minimal: names and learning levels only, no contact details or photos by default.
- Before any destructive action (dropping tables, deleting data), stop and back up. Tell the agent to ask first on anything touching auth, security rules, consent, payments, or child data.

---

## Quick troubleshooting

- **`npm run dev` fails immediately** → run `npm install` first; check Node is version 20+.
- **App loads but data won't save/sync** → your `.env.local` values are likely wrong or missing; re-copy the Project URL and anon key from Supabase, restart `npm run dev`.
- **Tables didn't appear in Supabase** → the migration didn't apply; paste the error to the agent and ask it to re-run the Session 2 migration.
- **Deployed site is blank** → you probably didn't set the environment variables in the hosting dashboard (Step 14.2); add them and redeploy.
- **Agent is doing too much at once** → stop it, say "stay within the current task only," and point it at the single session prompt.
- **A session went wrong** → `git checkout .` discards uncommitted changes back to your last good commit; this is why you commit after every session.
