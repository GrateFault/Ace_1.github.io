# Codebase Structure

**Analysis Date:** 2026-04-03

## Directory Layout

```text
blog/
├── _config.yml                 # Root Hexo site configuration
├── package.json                # Hexo scripts and dependencies
├── pnpm-lock.yaml              # Root dependency lockfile used by CI
├── .github/                    # GitHub automation, including Pages deployment
├── scaffolds/                  # Markdown front matter templates for new content
├── source/                     # Site-authored Markdown content and static source files
├── themes/
│   └── stellar/                # Vendored Hexo theme with layouts, scripts, and assets
├── .planning/
│   └── codebase/               # Generated codebase mapping documents
├── public/                     # Generated static output (build artifact, not source of truth)
├── node_modules/               # Installed root dependencies
└── db.json                     # Local Hexo/runtime data artifact
```

## Directory Purposes

**Root (`\`./\``):**
- Purpose: Host the Hexo site project and deployment metadata.
- Contains: `\`_config.yml\``, `\`package.json\``, `\`pnpm-lock.yaml\``, `\`.github/\``, `\`source/\``, `\`themes/\``.
- Key files: `\`_config.yml\``, `\`package.json\``, `\`.github/workflows/pages.yml\``.

**`\`.github/\``:**
- Purpose: Store repository automation.
- Contains: GitHub Actions and dependency automation config.
- Key files: `\`.github/workflows/pages.yml\``, `\`.github/dependabot.yml\``.

**`\`scaffolds/\``:**
- Purpose: Define templates for newly created Hexo content.
- Contains: Front matter skeletons for posts, pages, and drafts.
- Key files: `\`scaffolds/post.md\``, `\`scaffolds/page.md\``, `\`scaffolds/draft.md\``.

**`\`source/\``:**
- Purpose: Hold site-owned content that Hexo reads directly.
- Contains: Markdown posts and any future site pages/assets.
- Key files: `\`source/_posts/hello-world.md\``.

**`\`themes/\``:**
- Purpose: Contain installed or vendored themes.
- Contains: The active `\`stellar\`` theme and a placeholder `\`.gitkeep\``.
- Key files: `\`themes/stellar/_config.yml\``, `\`themes/stellar/package.json\``.

**`\`themes/stellar/layout/\``:**
- Purpose: Server-side rendering templates.
- Contains: Top-level page layouts, partials, comment templates, widget templates, and plugin templates.
- Key files: `\`themes/stellar/layout/layout.ejs\``, `\`themes/stellar/layout/index.ejs\``, `\`themes/stellar/layout/_partial/head.ejs\``.

**`\`themes/stellar/scripts/\``:**
- Purpose: Extend Hexo at build time.
- Contains: Lifecycle events, generators, helpers, filters, tag plugins, and console commands.
- Key files: `\`themes/stellar/scripts/events/index.js\``, `\`themes/stellar/scripts/generators/search.js\``, `\`themes/stellar/scripts/commands/new-note.js\``.

**`\`themes/stellar/source/\``:**
- Purpose: Provide theme-owned client assets.
- Contains: Browser JavaScript, Stylus stylesheets, search scripts, plugin scripts, and service scripts.
- Key files: `\`themes/stellar/source/js/main.js\``, `\`themes/stellar/source/js/search/local-search.js\``, `\`themes/stellar/source/css/_custom.styl\``.

**`\`themes/stellar/_data/\``:**
- Purpose: Define theme data registries that are merged into runtime config.
- Contains: Widget definitions, icon mappings, and chat user data.
- Key files: `\`themes/stellar/_data/widgets.yml\``, `\`themes/stellar/_data/icons.yml\``, `\`themes/stellar/_data/chat_users.yml\``.

**`\`themes/stellar/languages/\``:**
- Purpose: Provide theme translation strings.
- Contains: Locale YAML files.
- Key files: `\`themes/stellar/languages/zh-CN.yml\``, `\`themes/stellar/languages/en.yml\``.

**`\`.planning/codebase/\``:**
- Purpose: Store architecture/quality/stack mapping documents for future automation.
- Contains: Generated Markdown docs such as this one.
- Key files: `\`.planning/codebase/ARCHITECTURE.md\``, `\`.planning/codebase/STRUCTURE.md\``.

## Key File Locations

**Entry Points:**
- `\`package.json\``: Defines root commands `build`, `clean`, `deploy`, and `server`.
- `\`themes/stellar/scripts/events/index.js\``: Main theme lifecycle registration entry.
- `\`themes/stellar/layout/layout.ejs\``: Global HTML shell for rendered pages.
- `\`themes/stellar/source/js/main.js\``: Main browser runtime entry.
- `\`.github/workflows/pages.yml\``: CI/CD entry for production deploys.

**Configuration:**
- `\`_config.yml\``: Root Hexo site configuration and active theme selection.
- `\`themes/stellar/_config.yml\``: Theme behavior and page tree configuration.
- `\`themes/stellar/package.json\``: Theme package metadata and internal dependencies.
- `\`themes/stellar/_data/widgets.yml\``: Theme widget registry merged at build time.

**Core Logic:**
- `\`themes/stellar/scripts/events/lib/config.js\``: Config normalization and `_data` merging.
- `\`themes/stellar/scripts/events/lib/doc_tree.js\``: Wiki tree construction and page grouping.
- `\`themes/stellar/scripts/generators/wiki.js\``: Wiki route generation.
- `\`themes/stellar/scripts/generators/topic.js\``: Topic index route generation.
- `\`themes/stellar/scripts/generators/notebooks.js\``: Notebook/note list route generation.
- `\`themes/stellar/scripts/generators/search.js\``: Local search JSON generation.
- `\`themes/stellar/layout/_partial/scripts/services.ejs\``: Client-side service bootstrapping.

**Testing:**
- Not detected. No dedicated `\`test\`` or `\`tests\`` directory and no test runner config were found in the explored paths.

## Naming Conventions

**Files:**
- Root/site config uses Hexo-standard filenames: `\`_config.yml\``, `\`scaffolds/post.md\``.
- Theme layouts use lowercase snake-style EJS names tied to route/layout identifiers: `\`index_wiki.ejs\``, `\`index_topic.ejs\``, `\`404.ejs\``.
- Theme build modules use lowercase JavaScript filenames, often grouped by concern: `\`events/index.js\``, `\`generators/search.js\``, `\`helpers/parse_config.js\``.
- Client service scripts use lowercase names aligned with DOM service IDs: `\`source/js/services/ghinfo.js\``, `\`source/js/services/siteinfo.js\``.

**Directories:**
- Hexo project directories follow framework conventions: `\`source/\``, `\`scaffolds/\``, `\`themes/\``.
- Theme internal directories are organized by execution context: `\`layout/\`` for templates, `\`scripts/\`` for build-time logic, `\`source/\`` for client assets, and `\`_data/\`` for static data registries.
- Nested partial directories are named by UI area or feature, e.g. `\`themes/stellar/layout/_partial/sidebar/\``, `\`themes/stellar/layout/_partial/main/post_list/\``, `\`themes/stellar/layout/_partial/comments/\``.

## Where to Add New Code

**New Feature:**
- Site content feature (new article/page): add Markdown under `\`source/\``; posts belong in `\`source/_posts/\``.
- Theme-rendered feature that changes generated routes: add generator/event/helper code under `\`themes/stellar/scripts/\``.
- Tests: Not applicable in current structure because no test harness is present.

**New Component/Module:**
- New page layout: add an EJS file under `\`themes/stellar/layout/\`` or a reusable partial under `\`themes/stellar/layout/_partial/\``.
- New widget/sidebar element: add partials under `\`themes/stellar/layout/_partial/widgets/\`` and supporting config/data in `\`themes/stellar/_data/widgets.yml\`` or `\`themes/stellar/_config.yml\``.
- New browser behavior: add JS under `\`themes/stellar/source/js/\`` and include/initialize it from `\`themes/stellar/layout/_partial/scripts.ejs\`` or `\`themes/stellar/layout/_partial/scripts/services.ejs\``.

**Utilities:**
- Build-time shared helpers: place them in `\`themes/stellar/scripts/helpers/\``.
- Event-time support logic: place them in `\`themes/stellar/scripts/events/lib/\``.
- Tag plugin helpers: place them in `\`themes/stellar/scripts/tags/lib/\``.

## Special Directories

**`\`node_modules/\``:**
- Purpose: Installed root dependencies.
- Generated: Yes.
- Committed: No in normal practice; present in workspace only.

**`\`themes/stellar/node_modules/\``:**
- Purpose: Theme-local installed dependencies.
- Generated: Yes.
- Committed: No in normal practice; present in workspace only.

**`\`public/\``:**
- Purpose: Generated static site output from Hexo.
- Generated: Yes.
- Committed: Not required as source; deployment workflow rebuilds it.

**`\`.planning/codebase/\``:**
- Purpose: Machine-usable repository analysis documents.
- Generated: Yes.
- Committed: Yes, intended for orchestrator consumption.

**`\`themes/stellar/.github/\``:**
- Purpose: Theme-upstream repository automation metadata.
- Generated: No.
- Committed: Yes, because the theme is vendored into this repository.

---

*Structure analysis: 2026-04-03*
