# Technology Stack

**Analysis Date:** 2026-04-03

## Languages

**Primary:**
- JavaScript (Node.js/CommonJS in theme scripts, browser JavaScript in theme assets) - Used by the site runtime and theme implementation in `package.json`, `themes/stellar/package.json`, `themes/stellar/scripts/**/*.js`, and `themes/stellar/source/js/**/*.js`
- YAML - Used for site and theme configuration in `_config.yml`, `themes/stellar/_config.yml`, `.github/workflows/pages.yml`, and `themes/stellar/_data/**/*.yml`

**Secondary:**
- Markdown - Used for authored content and scaffolds in `source/_posts/*.md`, `scaffolds/*.md`, and referenced by the local search generator in `themes/stellar/scripts/generators/search.js`
- EJS - Used for Hexo theme templates in `themes/stellar/layout/**/*.ejs`
- Stylus - Used for theme styling in `themes/stellar/source/css/**/*.styl`
- JSON - Used for package metadata and generated/search-related data in `package.json`, `pnpm-lock.yaml`, `themes/stellar/giscus.json`, and `db.json`

## Runtime

**Environment:**
- Node.js 20.20.2 locally, with Node.js 20 pinned in CI via `.github/workflows/pages.yml`
- Hexo 8.1.1 declared in `package.json`

**Package Manager:**
- pnpm 10.28.1 in active use for the root project, evidenced by `pnpm-lock.yaml` and `.github/workflows/pages.yml`
- npm lockfile also exists inside the vendored theme at `themes/stellar/package-lock.json`
- Lockfile: present (`pnpm-lock.yaml` at repo root)

## Frameworks

**Core:**
- Hexo ^8.0.0 / 8.1.1 - Static site generator and CLI used by scripts in `package.json` and configured by `_config.yml`
- Stellar theme 1.33.1 - Active presentation/content framework selected by `theme: stellar` in `_config.yml` and implemented in `themes/stellar/_config.yml`

**Testing:**
- Not detected at the root project level in `package.json`
- The vendored theme exposes only a placeholder `test` script in `themes/stellar/package.json`

**Build/Dev:**
- `hexo generate` - Production build command exposed as `build` in `package.json`
- `hexo server` - Local development server exposed as `server` in `package.json`
- `hexo clean` - Output/cache cleanup exposed as `clean` in `package.json`
- GitHub Actions Pages workflow - CI build/deploy pipeline in `.github/workflows/pages.yml`

## Key Dependencies

**Critical:**
- `hexo` ^8.0.0 - Core static site engine and CLI, declared in `package.json`
- `hexo-renderer-marked` ^7.0.0 - Markdown rendering pipeline for authored content in `package.json`
- `hexo-renderer-ejs` ^2.0.0 - EJS template rendering for `themes/stellar/layout/**/*.ejs`, declared in `package.json`
- `hexo-renderer-stylus` ^3.0.1 - Stylus asset compilation for `themes/stellar/source/css/**/*.styl`, declared in `package.json`
- `hexo-server` ^3.0.0 - Local preview server used by `pnpm server`, declared in `package.json`

**Infrastructure:**
- `hexo-generator-index` ^4.0.0 - Home/index page generation in `package.json`
- `hexo-generator-archive` ^2.0.0 - Archive page generation in `package.json`
- `hexo-generator-category` ^2.0.0 - Category page generation in `package.json`
- `hexo-generator-tag` ^2.0.0 - Tag page generation in `package.json`
- `hexo-seo` ^2.0.1 - SEO metadata generation in `package.json`
- `hexo-fs` ^5.0.1 and `hexo-util` ^4.0.0 - Hexo utility/runtime support in `package.json`; `hexo-util` is imported directly by `themes/stellar/scripts/generators/search.js`
- `cheerio` ^1.1.0 - Theme-side HTML processing in `themes/stellar/package.json`
- `probe-image-size` ^7.2.3 - Theme-side image metadata handling in `themes/stellar/package.json`

## Configuration

**Environment:**
- Site-level behavior is configured primarily in `_config.yml`, including URL, root path, permalink strategy, content directories, and active theme selection
- Theme behavior and optional integrations are configured in `themes/stellar/_config.yml`, including search, comments, widgets, plugins, CDN assets, and remote data services
- GitHub Pages deployment is configured in `.github/workflows/pages.yml`
- No root `.env` file was detected by repository globbing; integration secrets are expected to be filled into config fields in `themes/stellar/_config.yml` rather than loaded from checked-in env files

**Build:**
- Root build scripts live in `package.json`
- Hexo site config lives in `_config.yml`
- Theme config lives in `themes/stellar/_config.yml`
- GitHub Pages CI/build config lives in `.github/workflows/pages.yml`
- Search index generation logic lives in `themes/stellar/scripts/generators/search.js`

## Platform Requirements

**Development:**
- Install Node.js 20.x to match `.github/workflows/pages.yml` and the observed local runtime
- Install pnpm 10.x to match `.github/workflows/pages.yml` and the observed local package manager version
- Run site commands from the repository root using scripts in `package.json`

**Production:**
- Deployment target is GitHub Pages via the workflow in `.github/workflows/pages.yml`
- Build output is the generated static site in `public/`, uploaded by `.github/workflows/pages.yml`

---

*Stack analysis: 2026-04-03*
