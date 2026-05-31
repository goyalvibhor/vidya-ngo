# Skill: verify-offline-auth

Test volunteer authentication offline tolerance end-to-end using a real Chrome browser.

## Prerequisites (human must do these first)

1. `.env.local` exists in the project root with real `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
2. A volunteer user exists in Supabase Auth + a matching row in `users` (role=volunteer, site_id set)
3. Dev server is running (`npm run dev` → http://localhost:5173)
4. Chrome is open and connected to Claude-in-Chrome extension

---

## Instructions for Claude

Run the following steps in order using the Claude-in-Chrome tools.
Report ✅/❌ after each step. Stop and report if any step fails.

---

### Phase 1 — Baseline: gate placement before sign-in

**1.1** Use `navigate` to open `http://localhost:5173`.

**1.2** Use `get_page_text` or `read_page` to read the page. Confirm:
- The page shows "Who's learning today?" (Learn tab, no login)
- Record ✅ PASS or ❌ FAIL: "Learn tab accessible without login"

**1.3** Use `find` or `javascript_tool` to click the **Assess** nav button.

**1.4** Read the page. Confirm:
- The page shows "Volunteer sign in" with an email input
- Record ✅ PASS or ❌ FAIL: "Assess tab shows login form before sign-in"

**1.5** Click the **Sessions** nav button. Read the page. Confirm:
- The page shows "Volunteer sign in" (same gate)
- Record ✅ PASS or ❌ FAIL: "Sessions tab shows login form before sign-in"

---

### Phase 2 — Sign in

**2.1** Click the **Assess** tab to ensure the login form is visible.

**2.2** Use `form_input` to fill:
- Email field: the volunteer email you provisioned
- Password field: the volunteer password

**2.3** Click **Sign in**.

**2.4** Wait up to 5 seconds. Use `get_page_text` to read the page.

**2.5** Confirm the page shows the assessment content ("Reading Assessment" or similar) and the "Signed in as … / Sign out" bar — NOT the login form.
- Record ✅ PASS or ❌ FAIL: "Sign-in succeeds and shows volunteer content"

**2.6** Use `javascript_tool` to run:
```js
({
  sessionKey: localStorage.getItem('vidya_auth') ? 'present' : 'MISSING',
  profileKey: localStorage.getItem('vidya_volunteer_profile') ? 'present' : 'MISSING',
  profileName: JSON.parse(localStorage.getItem('vidya_volunteer_profile') || '{}').name
})
```
Confirm both keys are `present`.
- Record ✅ PASS or ❌ FAIL: "Session and profile cached to localStorage"

---

### Phase 3 — Go offline

**3.1** Use `javascript_tool` to simulate offline:
```js
// Intercept all fetch and XHR so network requests fail
window._origFetch = window.fetch;
window.fetch = () => Promise.reject(new TypeError('Network offline (simulated)'));
window._origXHROpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function() {
  this._blocked = true;
  return window._origXHROpen.apply(this, arguments);
};
XMLHttpRequest.prototype.send = function() {
  if (this._blocked) {
    setTimeout(() => {
      Object.defineProperty(this, 'status', { value: 0 });
      this.dispatchEvent(new Event('error'));
    }, 50);
    return;
  }
};
window.dispatchEvent(new Event('offline'));
'offline simulated'
```
Confirm it returns `'offline simulated'`.

---

### Phase 4 — Verify offline access to volunteer features

**4.1** Refresh the page using `navigate` to `http://localhost:5173` (or `javascript_tool`: `location.reload()`).

**4.2** Wait 2 seconds, then read the page. Confirm:
- "Who's learning today?" is visible on the Learn tab (no login needed)
- Record ✅ PASS or ❌ FAIL: "Learn tab works offline after page refresh"

**4.3** Click **Assess** tab. Read the page. Confirm:
- Assessment content is shown ("Reading Assessment"), NOT the login form
- Record ✅ PASS or ❌ FAIL: "Assess tab accessible offline (cached profile)"

**4.4** Click **Sessions** tab. Read the page. Confirm:
- Session/group content shown, NOT the login form
- Record ✅ PASS or ❌ FAIL: "Sessions tab accessible offline (cached profile)"

**4.5** Check the sync badge using `javascript_tool`:
```js
document.querySelector('header').textContent.trim()
```
Confirm it shows "N pending" or "Offline", NOT "Sync failed" persisting red (a brief "Sync failed" then settling to "N pending" is acceptable).

**4.6** Click **Learn** tab. Add a learner and complete one lesson card (or advance through "Got it!" once). Confirm the lesson still runs with no crash.
- Record ✅ PASS or ❌ FAIL: "Lesson loop completes offline while volunteer logged in"

---

### Phase 5 — Restore network and verify sync

**5.1** Use `javascript_tool` to restore the network:
```js
window.fetch = window._origFetch;
XMLHttpRequest.prototype.open = window._origXHROpen;
window.dispatchEvent(new Event('online'));
'online restored'
```

**5.2** Wait 35 seconds (sync polls every 30s). Then check the sync badge.
- Record ✅ PASS or ❌ FAIL: "Badge returns to Synced after reconnect"

---

### Phase 6 — Sign out clears the cache

**6.1** Click **Assess** tab. Find and click the **Sign out** button/link.

**6.2** Read the page. Confirm:
- Assess tab shows login form again
- Record ✅ PASS or ❌ FAIL: "Sign out returns to login form"

**6.3** Use `javascript_tool` to verify localStorage:
```js
({
  sessionKey: localStorage.getItem('vidya_auth') ? 'STILL PRESENT (bug)' : 'cleared ✓',
  profileKey: localStorage.getItem('vidya_volunteer_profile') ? 'STILL PRESENT (bug)' : 'cleared ✓'
})
```
Confirm both are `cleared ✓`.
- Record ✅ PASS or ❌ FAIL: "Sign-out clears cached session and profile"

**6.4** Click **Learn** tab. Confirm the lesson screen is still available (sign-out should not affect learners).
- Record ✅ PASS or ❌ FAIL: "Learn tab still works after sign-out"

---

## Final report

Summarise all ✅/❌ results in a table:

| # | Test | Result |
|---|------|--------|
| 1.2 | Learn tab accessible without login | |
| 1.4 | Assess shows login form before sign-in | |
| 1.5 | Sessions shows login form before sign-in | |
| 2.5 | Sign-in succeeds, shows volunteer content | |
| 2.6 | Session + profile cached to localStorage | |
| 4.2 | Learn tab works after offline refresh | |
| 4.3 | Assess accessible offline (cached profile) | |
| 4.4 | Sessions accessible offline (cached profile) | |
| 4.6 | Lesson loop works offline while volunteer logged in | |
| 5.2 | Sync badge returns to Synced on reconnect | |
| 6.2 | Sign-out returns to login form | |
| 6.3 | Sign-out clears localStorage keys | |
| 6.4 | Learn tab still works after sign-out | |

**Overall verdict:** PASS if all 13 are ✅. FAIL if any are ❌ — report which step failed and the page text / console output at that point.
