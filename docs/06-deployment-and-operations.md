# 06 — Deployment and Operations

## GitHub Pages

Workflow: `.github/workflows/deploy-pages.yml`

| Setting | Value |
|---------|-------|
| Trigger | Push to `main`, manual `workflow_dispatch` |
| Artifact | Runtime-only `_site` directory staged by `serve_planner.py` |
| URL | https://melvincsit.github.io/ac-csm_planner/ |

Requirements: GitHub Pages enabled for the repo; `github-pages` environment configured.

---

## Release checklist

1. Edit the catalogue, planner logic, or UI files as needed.
2. If `data.json` changed → regenerate `data-embed.js` (see [03-data-schema.md](./03-data-schema.md))
3. Bump cache-bust query on script tags in `index.html`:
   ```html
   <script src="boot.js?v=N"></script>
   <script src="data-embed.js?v=N"></script>
   <script src="planner.js?v=N"></script>
   <script src="app.js?v=N"></script>
   ```
4. Run `node --test tests/planner-security.test.js`. Run `verify.py` if AC data changed (requires Excel + venv).
5. Commit, push to `main`
6. Confirm Actions workflow succeeds
7. Hard-refresh live site (CDN/browser cache)

---

## Cache busting history

Stale GitHub Pages builds were served in Jul 2026 until:

- `.github/workflows/deploy-pages.yml` added
- `.nojekyll` present (if applicable)
- `?v=N` on scripts incremented on each logic/data deploy

Always increment the relevant `?v=` when changing a runtime script.

---

## Rollback references

Created at deploy of deferral/RPL/cohort-2023 release:

| Ref | Commit | Description |
|-----|--------|-------------|
| Tag `pre-cohort-rpl-deferral` | `289d791` | Before Sep 2023 / deferral / RPL |
| Branch `backup/pre-cohort-rpl-deferral` | `289d791` | Same — branch for checkout |

### Safe revert (recommended)

```sh
git checkout main && git pull
git revert <commit-sha> --no-edit
git push origin main
```

Pages redeploys automatically.

### Tag rollback (recommended)

| Tag | Purpose |
|-----|---------|
| `pre-cohort-rpl-deferral` | Before Sep 2023 cohort, deferral, RPL |
| `pre-path-viz-clean-ui` | Before path journey + clean UI (Jul 2026) |

```sh
git checkout pre-path-viz-clean-ui -- index.html planner.js
# commit + push
```

### File-level restore (older)

```sh
git checkout pre-cohort-rpl-deferral -- data.json planner.js index.html data-embed.js
# commit + push
```

### Hard reset (destructive)

Only if coordinating with team:

```sh
git reset --hard pre-cohort-rpl-deferral
git push --force origin main
```

---

## Local development

**macOS/Linux:**

```sh
./start-planner.sh        # port 8080
./start-planner.sh 3000   # custom port
```

**Windows:** `start-planner.bat`

Open `http://127.0.0.1:PORT/`. The launcher binds to loopback and serves a
temporary copy of only the runtime files. Restart after editing files.

With HTTP server, `fetch('data.json')` wins over embed — good for editing JSON without regenerating embed during dev. Regenerate embed before commit/deploy.

---

## What gets deployed

Only the HTML, JavaScript, catalogue and approved banners listed in
`serve_planner.py` are uploaded. Documentation and tooling stay in the public
GitHub repository but are not served from Pages. Local workbooks and untracked
files are not included. GitHub Actions are pinned to commit SHAs.

Add new banner files to the allowlist as well as `data.json`.

The page enforces a meta CSP without inline scripts and suppresses outgoing
referrers. Exported HTML disallows scripts. Local previews also send framing and
MIME-type headers. GitHub Pages does not provide repository-controlled response
headers: public clickjacking protection requires a header-capable host or proxy,
because `frame-ancestors` is ignored in a meta CSP.

---

## Monitoring deploy

```sh
# GitHub CLI (if installed)
gh run list --workflow=deploy-pages.yml --limit 1

# Or GitHub API
curl -s "https://api.github.com/repos/melvincSIT/ac-csm_planner/actions/workflows/deploy-pages.yml/runs?per_page=1"
```

---

## Environment assumptions

- Static hosting only — no secrets in repo
- No server-side API keys
- Users may open exported HTML offline; export is self-contained clone of visible plan
