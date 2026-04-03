# Codebase Concerns

**Analysis Date:** 2026-04-03

## Tech Debt

**Vendored theme customization without isolation:**
- Issue: Most application behavior lives directly inside the vendored theme under `themes/stellar/`, so site-specific customizations and upstream theme code are mixed in the same tree.
- Files: `themes/stellar/source/js/main.js`, `themes/stellar/source/js/plugins/pjax.js`, `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, `themes/stellar/_config.yml`
- Impact: Theme upgrades become high-risk because local edits are hard to distinguish from upstream code, and future bug fixes require manual diffing across a large third-party codebase.
- Fix approach: Move site-specific behavior into clearly named overrides or custom extension files under the root project, keep a minimal patch surface inside `themes/stellar/`, and document every intentional divergence from upstream.

**Generated state committed in repository root:**
- Issue: Hexo runtime state file `db.json` is tracked even though `.gitignore` excludes it.
- Files: `db.json`, `.gitignore`
- Impact: Generated data can create noisy diffs, stale build artifacts, and accidental merge conflicts because the file reflects local generation state rather than authored source.
- Fix approach: Stop tracking `db.json`, regenerate it locally as needed, and keep only authored inputs such as `source/`, `scaffolds/`, `_config.yml`, and theme code under version control.

**Build and package management drift:**
- Issue: The root project uses `pnpm` in `.github/workflows/pages.yml` and has `pnpm-lock.yaml`, while the vendored theme also carries an independent `package-lock.json`.
- Files: `.github/workflows/pages.yml`, `pnpm-lock.yaml`, `themes/stellar/package-lock.json`, `themes/stellar/package.json`
- Impact: Dependency provenance is harder to reason about, reproducibility is weaker, and contributors can install or update packages through different lockfile ecosystems.
- Fix approach: Standardize on a single package manager policy for the repository and treat the vendored theme lockfile as either intentionally preserved upstream metadata or remove it from active maintenance.

**Network work in build lifecycle:**
- Issue: The theme performs online version checks during the Hexo `ready` lifecycle and optional image-ratio preprocessing during dev generation.
- Files: `themes/stellar/scripts/events/index.js`, `themes/stellar/scripts/events/lib/version-check.js`
- Impact: Builds become less deterministic and more sensitive to network availability, especially in CI or restricted environments.
- Fix approach: Make external checks opt-in, disable them in CI by default, and keep generation-time hooks strictly local and deterministic.

## Known Bugs

**GitHub Pages base URL configuration appears inconsistent:**
- Symptoms: Generated links and asset URLs can point to the wrong origin or wrong base path depending on whether the site is deployed as a user site or a project site.
- Files: `_config.yml`, `.github/workflows/pages.yml`
- Trigger: Running `pnpm build` / `pnpm exec hexo generate` with `_config.yml` set to `url: https://gratefault.github.io` while `root: /Ace_1.github.io/` introduces a mismatch between hostname and path base.
- Workaround: Keep deployment limited to the one exact Pages host/path combination that matches both values, or manually correct both settings before publishing.

**Vote rollback leaves one-way client state for rating submissions:**
- Symptoms: When the rating API request fails, the widget stays marked as rated in the current browser and in `localStorage`, preventing another submission attempt.
- Files: `themes/stellar/source/js/services/rating.js`
- Trigger: `submitRating()` stores client state with `storeRating(id, value)` and adds the `rated` class before awaiting the `fetch(...)` call, but the `catch` block only logs the failure and does not revert state.
- Workaround: Clear the corresponding `localStorage` key manually or reload after client-side cleanup during debugging.

**Potential duplicate event handlers after partial page replacement:**
- Symptoms: Widgets can become inconsistent or attach duplicate listeners after repeated PJAX navigations because initialization relies on side effects and DOM mutation instead of strict mount/unmount contracts.
- Files: `themes/stellar/source/js/plugins/pjax.js`, `themes/stellar/source/js/main.js`, `themes/stellar/layout/_partial/scripts.ejs`
- Trigger: Navigating multiple times with PJAX while pages re-render shared widgets and service blocks.
- Workaround: Fall back to full-page reload for affected pages or disable PJAX for fragile links with `data-pjax="false"`.

## Security Considerations

**Untrusted HTML injection through client-side rendering:**
- Risk: Multiple browser-side services write remote or dynamically generated content directly with `innerHTML`, which can expose the site to XSS if upstream content is not strictly sanitized.
- Files: `themes/stellar/source/js/main.js`, `themes/stellar/source/js/services/siteinfo.js`, `themes/stellar/source/js/services/mdrender.js`, `themes/stellar/source/js/search/local-search.js`
- Current mitigation: Very limited mitigation. Some data comes from trusted theme-controlled sources, but the code paths themselves do not sanitize before assigning HTML.
- Recommendations: Prefer `textContent` for plain text, sanitize rendered Markdown/remote JSON before insertion, and document trust boundaries for every `data-api`, Markdown source, and search index field.

**Custom script injection is enabled from configuration and page context:**
- Risk: Arbitrary script markup can be injected into rendered pages via config/page `inject.script` values.
- Files: `themes/stellar/layout/_partial/scripts.ejs`
- Current mitigation: None in template rendering; content is concatenated and emitted with raw EJS output.
- Recommendations: Restrict this feature to trusted maintainers only, validate injected content before commit, and avoid sourcing these values from untrusted content or automation.

**Client-side voting and rating integrity is weak:**
- Risk: Vote/rating prevention relies on browser `localStorage`, so users can clear storage, switch browsers, or script requests to submit again.
- Files: `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`
- Current mitigation: Minimal client-side UX protection only.
- Recommendations: Enforce idempotency and abuse controls on the server endpoints behind `data-api`, and treat the current browser logic as cosmetic rather than authoritative.

## Performance Bottlenecks

**Search loads full index eagerly into browser storage:**
- Problem: The local search implementation fetches the entire `search.json`, caches it in `localStorage`, and scans all records on each input event.
- Files: `themes/stellar/source/js/search/local-search.js`, `themes/stellar/scripts/generators/search.js`, `themes/stellar/_config.yml`
- Cause: Search is implemented as a client-side full-index scan with repeated keyword combination generation and DOM reconstruction.
- Improvement path: Debounce input, precompute lighter search fields, cap cached payload size, and switch to paged/hosted search when content volume grows.

**PJAX replacement logic is DOM-heavy:**
- Problem: Partial navigation performs broad DOM parsing, node comparisons, sidebar merging, script re-execution, and scroll state management on every navigation.
- Files: `themes/stellar/source/js/plugins/pjax.js`
- Cause: The implementation reparses full HTML responses with `DOMParser`, walks multiple containers, and reconciles widgets with custom logic instead of a narrow diff surface.
- Improvement path: Limit PJAX to the main content region, reduce selector scope, avoid reprocessing unchanged sidebars where possible, and disable PJAX on pages with many dynamic widgets.

**Memos and file widgets perform extra client-side network fan-out:**
- Problem: Memos rendering can trigger additional per-user fetches and file downloads are prefetched on viewport intersection.
- Files: `themes/stellar/source/js/services/memos.js`, `themes/stellar/source/js/plugins/download-file.js`
- Cause: User metadata is fetched lazily per creator ID and file blobs are cached client-side before explicit download.
- Improvement path: Batch or cache user lookups more aggressively, defer file blob fetches until click, and avoid preloading large assets just because they enter the viewport.

## Fragile Areas

**Global browser runtime with implicit dependencies:**
- Files: `themes/stellar/source/js/main.js`, `themes/stellar/layout/_partial/scripts/defines.ejs`, `themes/stellar/layout/_partial/scripts/utils.ejs`, `themes/stellar/layout/_partial/scripts/services.ejs`
- Why fragile: Runtime code depends on globals such as `ctx`, `def`, `utils`, jQuery-style helpers, and pre-rendered DOM structure. Small template changes can break unrelated scripts at runtime.
- Safe modification: Change one script/partial pair at a time, verify generated HTML structure, and test both initial page load and PJAX navigation.
- Test coverage: No automated browser tests are present under the repository, so regressions are detected manually.

**Theme event pipeline mutates shared Hexo config:**
- Files: `themes/stellar/scripts/events/index.js`, `themes/stellar/scripts/events/lib/config.js`, `themes/stellar/scripts/events/lib/doc_tree.js`, `themes/stellar/scripts/events/lib/notebooks.js`
- Why fragile: Build-time behavior depends on mutation of shared `hexo.theme.config` and execution order across multiple lifecycle hooks.
- Safe modification: Preserve hook order, keep changes localized to one event module, and validate full site generation after any config-shaping change.
- Test coverage: No generator/unit tests were found for lifecycle modules.

**Client services tied to markup conventions:**
- Files: `themes/stellar/source/js/services/siteinfo.js`, `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, `themes/stellar/source/js/services/memos.js`
- Why fragile: Each service assumes exact class names, `data-*` attributes, and nested child elements exist in the rendered markup.
- Safe modification: Update EJS markup and service selectors together, and keep backward-compatible DOM contracts when editing widget templates.
- Test coverage: No integration tests were found for widget markup/service coordination.

## Scaling Limits

**Client-side search and enhancement model scales with content volume:**
- Current capacity: Suitable for a small static blog where `search.json` and per-page enhancement scripts remain modest.
- Limit: As post count and generated content increase, browser memory, `localStorage` size, and search latency degrade first.
- Scaling path: Move large search indexes off-device, split indexes by section, and keep high-cost widgets optional instead of global.

**Manual theme vendoring scales poorly with customization count:**
- Current capacity: Manageable while the number of local theme edits remains small and maintainers know the theme internals.
- Limit: Once many local changes accumulate, upstream upgrades and debugging cost increase nonlinearly.
- Scaling path: Maintain a documented patch set, fork the theme explicitly, or extract custom behavior into separate site-owned extension modules.

## Dependencies at Risk

**Stellar theme dependency surface is effectively application code:**
- Risk: The repository depends on a copied theme release `1.33.1`, and the vendored copy contains both framework behavior and interactive client logic.
- Impact: Security fixes and upstream bug fixes do not arrive automatically; maintainers must manually rebase or port changes.
- Migration plan: Treat `themes/stellar/` as a tracked fork with explicit upgrade procedure, or reduce reliance on direct edits by pushing custom logic into root-level extensions.

**Runtime reliance on remote third-party endpoints:**
- Risk: Theme configuration references optional remote services for comments, search/CDN assets, and widget APIs.
- Impact: Any service outage, contract change, or CORS restriction can break page features without a code change in this repository.
- Migration plan: Keep fallbacks for each enabled service in `themes/stellar/_config.yml`, document ownership of each endpoint, and prefer self-hosted or version-pinned assets when possible.

## Missing Critical Features

**No automated test suite or verification harness:**
- Problem: No `*.test.*` or `*.spec.*` files were found, and there is no test command in root `package.json`.
- Blocks: Safe refactoring of `themes/stellar/source/js/`, `themes/stellar/scripts/`, and layout partials requires manual clicking and full-site generation checks.

**No build-time validation for configuration consistency:**
- Problem: Core deployment settings such as `url`, `root`, theme service endpoints, and injection blocks are configuration-driven but not schema-validated.
- Blocks: Misconfiguration can survive until deploy time or browser runtime, especially in `_config.yml` and `themes/stellar/_config.yml`.

## Test Coverage Gaps

**Browser interaction layer is untested:**
- What's not tested: TOC sync, sidebar behavior, tabs, canonical warning flow, PJAX navigation, local search, vote/rating widgets, memos rendering, and file download widgets.
- Files: `themes/stellar/source/js/main.js`, `themes/stellar/source/js/plugins/pjax.js`, `themes/stellar/source/js/search/local-search.js`, `themes/stellar/source/js/services/*.js`
- Risk: DOM regressions, event leaks, XSS regressions, and navigation bugs can ship unnoticed.
- Priority: High

**Build-time generators and lifecycle hooks are untested:**
- What's not tested: Config merging, notebook/wiki/topic route generation, search JSON generation, version check behavior, and build-time mutation hooks.
- Files: `themes/stellar/scripts/events/index.js`, `themes/stellar/scripts/events/lib/*.js`, `themes/stellar/scripts/generators/*.js`
- Risk: Route breakage or malformed generated pages can appear only after a full site build.
- Priority: High

**Deployment configuration is unverified in-repo:**
- What's not tested: GitHub Pages build assumptions, package manager consistency, and base-path correctness for published assets.
- Files: `.github/workflows/pages.yml`, `_config.yml`, `package.json`
- Risk: CI can succeed while the published site still serves broken links or incorrect asset paths.
- Priority: Medium

---

*Concerns audit: 2026-04-03*
