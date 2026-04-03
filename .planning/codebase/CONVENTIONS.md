# Coding Conventions

**Analysis Date:** 2026-04-03

## Naming Patterns

**Files:**
- Browser-side runtime scripts use lowercase kebab-case filenames in `themes/stellar/source/js/`, such as `themes/stellar/source/js/plugins/download-file.js`, `themes/stellar/source/js/plugins/copycode.js`, and `themes/stellar/source/js/services/waline_latest_comment.js`.
- Hexo extension modules under `themes/stellar/scripts/` also use lowercase kebab-case filenames, with nested folders for domain grouping, such as `themes/stellar/scripts/events/lib/version-check.js`, `themes/stellar/scripts/helpers/pretty_url.js`, and `themes/stellar/scripts/tags/lib/read/paper.js`.
- Config and content files follow Hexo defaults: root-level YAML files use leading-underscore config names like `_config.yml` and `_config.landscape.yml`, and scaffold/content files use lowercase names like `scaffolds/post.md` and `source/_posts/hello-world.md`.

**Functions:**
- Runtime functions use camelCase for named declarations, such as `getVoteKey`, `hasRated`, `calculateAverage`, `setCardLink`, and `shouldHandleLink` in `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, `themes/stellar/source/js/services/siteinfo.js`, and `themes/stellar/source/js/plugins/pjax.js`.
- Hexo tag/filter/helper modules commonly export higher-order factory functions via `module.exports = ctx => function(args, content) { ... }`, as in `themes/stellar/scripts/tags/lib/tabs.js`, `themes/stellar/scripts/tags/lib/about.js`, and `themes/stellar/scripts/tags/lib/video.js`.
- Small callbacks are usually inline arrow functions for iteration and event handlers, e.g. `document.querySelectorAll(...).forEach(el => { ... })` in `themes/stellar/source/js/services/vote.js` and `themes/stellar/source/js/services/rating.js`.

**Variables:**
- Local variables mix `const` and `let`, with `const` preferred for stable bindings and `let` for accumulators or reassigned values, as shown in `themes/stellar/source/js/plugins/pjax.js` and `themes/stellar/source/js/services/memos.js`.
- Snake_case still appears for legacy or DOM/data-derived values, especially in service scripts, such as `default_avatar` in `themes/stellar/source/js/services/memos.js`, `themes/stellar/source/js/services/weibo.js`, and `themes/stellar/source/js/services/waline_latest_comment.js`.
- Temporary accumulator names are short and imperative, including `el`, `arr`, `res`, `cfg`, `tabNav`, and `tabContent` in `themes/stellar/scripts/tags/lib/tabs.js` and `themes/stellar/scripts/generators/search.js`.

**Types:**
- Not applicable. No TypeScript type aliases, interfaces, or JSDoc typedefs are detected in the project files that drive the site. JavaScript is the active implementation language in `themes/stellar/source/js/` and `themes/stellar/scripts/`.

## Code Style

**Formatting:**
- No formatter configuration file is detected at the repository root or theme root: `.prettierrc*`, `.editorconfig`, and `biome.json` are not present.
- Formatting is therefore source-controlled by existing file style rather than an enforced formatter.
- Style is not fully uniform:
  - Many `themes/stellar/scripts/**/*.js` files omit semicolons and use compact function signatures, e.g. `themes/stellar/scripts/tags/lib/tabs.js` and `themes/stellar/scripts/helpers/utils.js`.
  - Many `themes/stellar/source/js/**/*.js` files use semicolons and slightly more explicit spacing, e.g. `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, and `themes/stellar/source/js/plugins/pjax.js`.
- Use the surrounding file’s existing style instead of normalizing unrelated code.

**Linting:**
- No ESLint or Biome configuration is detected: `.eslintrc*` and `eslint.config.*` are not present in `C:\Users\Greatfault\Documents\日常学习记录\博客\blog`.
- Lint rules are therefore implicit and established by existing code patterns.
- `'use strict'` is explicitly enabled in many Node/Hexo modules, including `themes/stellar/scripts/events/index.js`, `themes/stellar/scripts/tags/index.js`, `themes/stellar/scripts/helpers/utils.js`, and `themes/stellar/scripts/tags/lib/tabs.js`.

## Import Organization

**Order:**
1. Node built-ins via `require(...)` at the top for CLI or server-side scripts, e.g. `const path = require('path'); const fs = require('fs');` in `themes/stellar/scripts/commands/new-note.js`
2. Package imports via `require(...)`, e.g. `const { stripHTML } = require('hexo-util')` in `themes/stellar/scripts/generators/search.js`
3. Local requires inline at registration/use sites instead of grouped import blocks, e.g. repeated `require('./lib/...')` calls in `themes/stellar/scripts/events/index.js` and `themes/stellar/scripts/tags/index.js`

**Path Aliases:**
- Not detected. All imports/requires use relative paths or package names, such as `require('./lib/config')` in `themes/stellar/scripts/events/index.js` and `require('../../package.json')` in `themes/stellar/scripts/events/index.js`.

## Error Handling

**Patterns:**
- Browser-side async code uses `try/catch` around `fetch` and JSON parsing, then logs warnings instead of throwing, as in `themes/stellar/source/js/services/vote.js` and `themes/stellar/source/js/services/rating.js`.
- Promise chains commonly end with `.catch(...)` that either log and continue or call a shared failure helper, such as `themes/stellar/source/js/services/twikoo_latest_comment.js` and `themes/stellar/source/js/services/siteinfo.js`.
- PJAX code uses defensive guards and multiple `try/catch` blocks to preserve page usability on partial failures in `themes/stellar/source/js/plugins/pjax.js`.
- Hexo-side code tends to return early on invalid inputs instead of throwing, e.g. `themes/stellar/scripts/commands/new-note.js` and `themes/stellar/scripts/generators/search.js`.
- Use soft-failure behavior for user-facing theme features: log, skip, or revert optimistic UI rather than crashing initialization.

## Logging

**Framework:** console / `hexo.log`

**Patterns:**
- Browser-side code uses `console.warn` and `console.error` for recoverable service/plugin failures, e.g. `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, `themes/stellar/source/js/services/rss.js`, and `themes/stellar/source/js/plugins/pjax.js`.
- Node-side Hexo lifecycle code uses `hexo.log.info(...)` for structured startup output in `themes/stellar/scripts/events/index.js`.
- Direct `console.log(...)` is also present for diagnostics and status messages in `themes/stellar/source/js/services/memos.js`, `themes/stellar/source/js/plugins/video.js`, `themes/stellar/source/js/plugins/voice.js`, and `themes/stellar/scripts/commands/new-note.js`.
- When extending existing files, preserve the file’s current logging style; for new server-side Hexo lifecycle messages, prefer `hexo.log.*` over raw `console.log` when Hexo context is available.

## Comments

**When to Comment:**
- Files commonly begin with brief provenance or purpose comments, such as the header in `themes/stellar/source/js/plugins/pjax.js`, the origin note in `themes/stellar/source/js/services/siteinfo.js`, and version/source comments in `themes/stellar/scripts/tags/lib/tabs.js`.
- Inline comments are used to explain non-obvious behavior, especially around DOM updates, optimistic UI, and config transformation, e.g. `themes/stellar/source/js/services/vote.js`, `themes/stellar/source/js/services/rating.js`, and `themes/stellar/source/js/plugins/pjax.js`.
- Comments are bilingual in places; both English and Chinese are current-state acceptable in `themes/stellar/source/js/plugins/pjax.js`, `themes/stellar/source/js/services/memos.js`, and `themes/stellar/_config.yml`.

**JSDoc/TSDoc:**
- Minimal JSDoc-style block comments are used selectively for important functions or files, for example in `themes/stellar/source/js/plugins/pjax.js` and `themes/stellar/source/js/main.js`.
- Full API-style JSDoc is not a consistent convention across `themes/stellar/source/js/` or `themes/stellar/scripts/`.

## Function Design

**Size:**
- Utility/service files often contain several small focused helpers plus one initializer, e.g. `themes/stellar/source/js/services/vote.js` and `themes/stellar/source/js/services/rating.js`.
- Complex browser plugins can be large single-file modules with many nested helpers, as in `themes/stellar/source/js/plugins/pjax.js`.
- Hexo registration files stay thin and delegate behavior to `lib/` files, as in `themes/stellar/scripts/tags/index.js` and `themes/stellar/scripts/events/index.js`.

**Parameters:**
- DOM-oriented functions typically accept a live element plus primitive config values, such as `loadVote(el)`, `submitRating(el, value)`, and `createMemoCell(item, memos, users, hide, default_avatar, host)`.
- Hexo tag factories accept `(args, content)` or `(rawArgs, content)` and parse with `ctx.args.map(...)`, as in `themes/stellar/scripts/tags/lib/tabs.js` and `themes/stellar/scripts/tags/lib/timeline.js`.
- Generator/filter functions accept Hexo-provided `locals`, `data`, or `ctx` objects and mutate/transform them in place, as in `themes/stellar/scripts/generators/search.js` and `themes/stellar/scripts/filters/index.js`.

**Return Values:**
- Browser initializers mostly return nothing and work through DOM mutation or side effects, e.g. `initVotes()` in `themes/stellar/source/js/services/vote.js` and `setCardLink(...)` in `themes/stellar/source/js/services/siteinfo.js`.
- Hexo tag/filter/helper modules return strings or transformed objects, such as HTML strings in `themes/stellar/scripts/tags/lib/tabs.js` and data objects in `themes/stellar/scripts/filters/index.js`.
- Guard clauses often return `''`, `{}`, `null`, or plain early `return` for unsupported states, as in `themes/stellar/scripts/tags/lib/tabs.js`, `themes/stellar/scripts/generators/search.js`, and `themes/stellar/scripts/helpers/utils.js`.

## Module Design

**Exports:**
- Server-side Hexo modules use CommonJS exports almost exclusively.
- The dominant pattern is a factory export that captures Hexo context: `module.exports = ctx => { ... }` or `module.exports = ctx => function(args) { ... }`, seen throughout `themes/stellar/scripts/tags/lib/*.js`, `themes/stellar/scripts/events/lib/*.js`, and `themes/stellar/scripts/helpers/*.js`.
- Some modules export named properties on `module.exports`, such as `module.exports.processSite = function(htmlContent) { ... }` in `themes/stellar/scripts/filters/lib/img_onerror.js` and `themes/stellar/scripts/filters/lib/img_lazyload.js`.

**Barrel Files:**
- Barrel/registration files are used to wire modules into Hexo extension points rather than re-export APIs:
  - `themes/stellar/scripts/tags/index.js` registers tag plugins.
  - `themes/stellar/scripts/events/index.js` registers Hexo lifecycle hooks.
  - `themes/stellar/scripts/filters/index.js` registers render filters.
- Follow this pattern when adding new behavior: add implementation in `themes/stellar/scripts/**/lib/*.js`, then register it from the nearest `index.js`.

---

*Convention analysis: 2026-04-03*
