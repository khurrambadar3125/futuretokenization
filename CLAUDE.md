## ⏸ RESUME POINT (2026-12-08, Dubai — Pakistan codex withdrawn locally on branch withdraw-2026-12-08 in worktree ~/projects/_withdraw/futuretokenization; NOT pushed)

**Ruling (his, 8 Dec 2026):** no public page presents him as advising on, writing about or selling services around Pakistan's sovereign or government digital-asset strategy. No reason is stated on any public page.
**Done (one local commit, base origin/main 3d95408):**
- `/pakistan` page moved to `_withdrawn/2026-12-08/pakistan.jsx` (kept, not built, not served; `.vercelignore` has `_withdrawn/`). No redirect: `/pakistan` = 404.
- Home page: Pakistan nav dropdown, mobile nav group, footer link, case-study card, CBDC card, country banner + five info blocks, the six-card Pakistan news block, and four sentences removed; section anchor `#pakistan` renamed `#emerging-markets`.
- Sitemap entry and generator line removed. Czar corpus: "Pakistan — the emerging frontier" removed, Part 14 now says the subject is not covered; `lib/czarCorpus.js` regenerated with `scripts/gen-czar-corpus.py`; one rule line added to the `/api/chat` prompt.
- Deny list `lib/content-deny.mjs`: used by the news robot (before any AI spend + before the file is written) and by the home page when it reads `data/rwa-news.json`. Tripwires: `test/content-deny.test.mjs`.
**Checks (this session, last lines):**
- `npm run lint` → RED BEFORE: no ESLint config in the repo, the command stops at the question "How would you like to configure ESLint?" (same on origin/main). With a temporary config: 5 errors + 1 warning, all in lines this job did not write.
- `npm run build` → `ƒ  (Dynamic)  server-rendered on demand` (exit 0; no `/pakistan` route in the table) — PASS
- `npm test` → `ℹ tests 21 · pass 21 · fail 0` — PASS
- `node scripts/ai-fallback-proof.mjs` → exit 0, `OFFLINE ds-fail: PASS`, `OFFLINE both-fail: PASS` — PASS
- `HARNESS_PROJECTS=$HOME/projects/_withdraw node ~/projects/security-harness/run.mjs futuretokenization --quiet` → `PASS 27 · FAIL 1 · WARN 1 · SKIPPED 4` — the 1 FAIL is RED BEFORE (security.txt placeholder contact; same on clean origin/main)
- `news-jev-calibrate` / `czar-jev-calibrate` (live Jev, paid) → SKIPPED
- `next start`: `/` 200, `/pakistan` 404; built-output scan: 0 real hits.
**Waits for his "push":** merge/push of branch `withdraw-2026-12-08` (the live site still shows the old pages until then). His to rule: the two general examples left on the home page ("a Pakistani wheat harvest", "a farmer in rural Pakistan").
**Rules:** no push or deploy without his word · `_withdrawn/` is never built or served · the deny list is never loosened without his word · internal history notes (HANDOVER.md, .claude/SESSION.md) were left as they are.
**Verify:** `cd ~/projects/_withdraw/futuretokenization && npm test 2>&1 | grep -E '^ℹ (pass|fail)' && git log --oneline -1 && ls pages | grep -c pakistan`

---

# futuretokenization.com

<!-- sdlc:done-means -->
## Done means green (AI-native SDLC — rolled out 2026-09-23)
Do not say "done", "fixed" or "live" until every line below has run green in this session, and quote the last line of each:
- `npm run lint`
- `npm run build`
- `npm test` → AI chain + Jev gate tripwires (offline, no keys, no spend)
- AI/Jev change: `node scripts/ai-fallback-proof.mjs` (offline, after build) · `node --env-file=.env.local scripts/news-jev-calibrate.mjs` · `node --env-file=.env.local scripts/czar-jev-calibrate.mjs` (live Jev, ≈ $0.01) — quote the CALIBRATION line
- `node ~/projects/security-harness/run.mjs futuretokenization --quiet` → 0 FAIL (static tier, no network; after a deploy also `--tier live`)
- UI change: open the changed page (local or preview) and look at it — a screenshot beats a claim.
- Production AI limits are durable only when the Upstash store is attached (KV_REST_API_URL). Check: `vercel env ls production | grep -E 'KV_REST_API_URL|UPSTASH_REDIS_REST_URL'` (names only) and `node ~/projects/security-harness/run.mjs futuretokenization --only durable-limits` → PASS; `npm test` covers `lib/security/ai-guard.mjs` (keys prefixed `ftk:`, memory fallback without the store).

A line that was already red before your change: say so with its output, never report it green. A line you skipped is reported as SKIPPED, not PASS.
Anything bigger than a one-file fix starts as a change folder `intent/<yyyy-mm-dd>-<slug>/` (intent.md → spec.md → plan.md; templates in `intent/README.md`; Khurram signs off the intent before the build). Reviews follow `REVIEW.md`.
<!-- /sdlc:done-means -->

## AI chain + Jev (2026-09-27, his /goal "DeepSeek, fallback Moonshot, then Haiku; Jev in all")
- `/api/chat` (Digital Czar) → `lib/ai-chain/` (vendored from ~/projects/mac-scripts/ai-chain; re-run its `vendor.sh`, never hand-edit `ai-chain.mjs`/`jev.mjs`): DeepSeek `deepseek-v4-pro` via the khurrambadar gateway (`DEEPSEEK_BASE_URL`; `DEEPSEEK_API_KEY` is a gateway bearer) → Moonshot `kimi-k2.6` → Haiku. Register counts in the prompt come from `getMeta()` — never hard-coded; the site never validates licences.
- Jev: Czar replies are gated in SHADOW after the response (`[jev]` log lines, calibrated 9/9); the RWA news brief uses Jev for relevance (22/22) and an ENFORCE gate on every brief (14/14). Unjudged = not published: the news job exits 2 and leaves `data/rwa-news.json` untouched.
- Spend ledger = `[ai-spend]` / `[ai-failover]` log lines. Enforcement (2026-10-03): `lib/security/ai-guard.mjs` — /api/chat per-IP 10/min + 60/day and a daily USD ceiling (`AI_DAILY_BUDGET_USD`, default 3; reserve worst case, settle to the chain's usd), in Upstash/KV when attached, per-instance memory otherwise.
