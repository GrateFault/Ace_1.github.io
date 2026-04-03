# External Integrations

**Analysis Date:** 2026-04-03

## APIs & External Services

**Hosting & Repository Platform:**
- GitHub Pages - Hosts the generated static site
  - SDK/Client: GitHub Actions workflow steps in `.github/workflows/pages.yml`
  - Auth: GitHub Actions `pages` and `id-token` permissions in `.github/workflows/pages.yml`
- GitHub repository metadata APIs - Supported by the Stellar theme `ghinfo` and related widgets in `themes/stellar/source/js/services/ghinfo.js` and `themes/stellar/_data/widgets.yml`
  - SDK/Client: native `fetch`/`utils.request`
  - Auth: Not configured in this repository; API URL is supplied per widget via `data-api`

**Search:**
- Local JSON search - Active search mode selected by `search.service: local_search` in `themes/stellar/_config.yml`
  - SDK/Client: generated `search.json` from `themes/stellar/scripts/generators/search.js` and browser fetch in `themes/stellar/source/js/search/local-search.js`
  - Auth: None
- Algolia search - Optional alternative supported but not configured in `themes/stellar/_config.yml`
  - SDK/Client: `themes/stellar/source/js/search/algolia-search.js`
  - Auth: `appId`, `apiKey`, `indexName` fields in `themes/stellar/_config.yml`

**Comments & Community:**
- Giscus - Optional GitHub Discussions-backed comments supported in `themes/stellar/layout/_partial/comments/giscus/script.ejs`
  - SDK/Client: script loaded from `https://giscus.app/client.js` configured in `themes/stellar/_config.yml`
  - Auth: `data-repo`, `data-repo-id`, `data-category`, `data-category-id` in `themes/stellar/_config.yml`
- Utterances - Optional GitHub Issues-backed comments supported in `themes/stellar/layout/_partial/comments/utterances/script.ejs`
  - SDK/Client: script loaded from `https://utteranc.es/client.js`
  - Auth: `repo`, `issue-term`, and related attributes in `themes/stellar/_config.yml`
- Beaudar - Optional GitHub Issues-backed comments configured in `themes/stellar/_config.yml`
  - SDK/Client: theme partials under `themes/stellar/layout/_partial/comments/beaudar/`
  - Auth: `repo`, `issue-term`, `branch`, and related fields in `themes/stellar/_config.yml`
- Twikoo - Optional comments service supported in `themes/stellar/layout/_partial/comments/twikoo/script.ejs`
  - SDK/Client: script URL in `themes/stellar/_config.yml`
  - Auth: `envId` in `themes/stellar/_config.yml`
- Waline - Optional comments service supported in `themes/stellar/layout/_partial/comments/waline/script.ejs`
  - SDK/Client: `@waline/client` CDN assets configured in `themes/stellar/_config.yml`
  - Auth: `serverURL` in `themes/stellar/_config.yml`; optional image uploader credentials are also defined there
- Artalk - Optional comments service supported in `themes/stellar/layout/_partial/comments/artalk/script.ejs`
  - SDK/Client: Artalk CDN assets configured in `themes/stellar/_config.yml`
  - Auth: `server` and `site` in `themes/stellar/_config.yml`; optional image uploader token also lives there

**Content/Data Services:**
- Site Info API - Optional metadata enrichment for link cards and chat widgets
  - SDK/Client: `themes/stellar/source/js/services/siteinfo.js`
  - Auth: None detected; default chat API endpoint configured as `https://siteinfo.listentothewind.cn/api/v1` in `themes/stellar/_config.yml`
- Rating API - Optional rating widget backend
  - SDK/Client: `themes/stellar/source/js/services/rating.js` referenced by `themes/stellar/_config.yml`
  - Auth: None detected; API configured as `https://star-vote.xaox.cc/api/rating` in `themes/stellar/_config.yml`
- Vote API - Optional voting widget backend
  - SDK/Client: `themes/stellar/source/js/services/vote.js` referenced by `themes/stellar/_config.yml`
  - Auth: None detected; API configured as `https://star-vote.xaox.cc/api/vote` in `themes/stellar/_config.yml`
- Memos API - Optional timeline/microblog data source
  - SDK/Client: `themes/stellar/source/js/services/memos.js`
  - Auth: None in code; endpoint is supplied through `data-api` attributes
- RSS/Atom feeds - Optional remote feed ingestion for widgets/timelines
  - SDK/Client: `themes/stellar/source/js/services/rss.js`
  - Auth: None
- Friends / Friends Circle / Weibo / Contributors / Timeline APIs - Optional remote data sources exposed through Stellar data services in `themes/stellar/_config.yml` and corresponding client files in `themes/stellar/source/js/services/*.js`
  - SDK/Client: browser `fetch` or `utils.request`
  - Auth: None detected in repository; endpoints are expected via widget configuration or page markup

**CDN Assets:**
- jsDelivr, gcore.jsdelivr, unpkg, cdnjs, and Microsoft-hosted `jsd.onmicrosoft.cn` are used for front-end assets in `themes/stellar/_config.yml`
  - SDK/Client: injected `<script>` and `<link>` URLs by theme partials and helpers
  - Auth: None

## Data Storage

**Databases:**
- No application database is configured at the root project level in `package.json` or `_config.yml`
- Theme-supported third-party services may store comment or social data externally when enabled, including Giscus/GitHub Discussions, Utterances/GitHub Issues, Twikoo, Waline, Artalk, and Memos, all configured from `themes/stellar/_config.yml`

**File Storage:**
- Local filesystem only for authored content and generated assets, using `source/`, `scaffolds/`, `themes/`, and `public/` as configured in `_config.yml`
- Optional remote image upload backends are supported for Waline and Artalk through fields in `themes/stellar/_config.yml`

**Caching:**
- Browser localStorage cache is used for local search data in `themes/stellar/source/js/search/local-search.js`
- No server-side cache service is detected

## Authentication & Identity

**Auth Provider:**
- None for the core site itself; the generated site is a static public website from `_config.yml` and `.github/workflows/pages.yml`
- Optional identity/auth is delegated to whichever comment provider is enabled in `themes/stellar/_config.yml` (GitHub via Giscus/Utterances/Beaudar, or service-specific auth for Twikoo/Waline/Artalk)
  - Implementation: provider-hosted authentication loaded through theme partials in `themes/stellar/layout/_partial/comments/**`

## Monitoring & Observability

**Error Tracking:**
- None detected

**Logs:**
- GitHub Actions job logs for build and deploy in `.github/workflows/pages.yml`
- Browser console logging appears in some theme services such as `themes/stellar/source/js/services/memos.js` and browser warnings in `themes/stellar/source/js/search/local-search.js`

## CI/CD & Deployment

**Hosting:**
- GitHub Pages, deployed from `.github/workflows/pages.yml`

**CI Pipeline:**
- GitHub Actions - install dependencies with pnpm, run `pnpm exec hexo generate`, then upload `public/` and deploy Pages in `.github/workflows/pages.yml`

## Environment Configuration

**Required env vars:**
- No required root env vars are detected for the core Hexo site
- When optional integrations are enabled, populate provider-specific config values in `themes/stellar/_config.yml`, including:
  - Algolia: `appId`, `apiKey`, `indexName`
  - Twikoo: `envId`
  - Waline: `serverURL`, optional uploader token fields
  - Artalk: `server`, `site`, optional uploader token fields
  - Giscus: `data-repo`, `data-repo-id`, `data-category`, `data-category-id`
  - Utterances / Beaudar: `repo` and issue mapping fields

**Secrets location:**
- No checked-in secrets file is detected
- Integration credentials, if used, are stored inline in `themes/stellar/_config.yml` configuration fields

## Webhooks & Callbacks

**Incoming:**
- None detected in the root site
- Optional third-party comment/image services may expose their own hosted callbacks outside this repository; this repository only embeds client-side configuration in `themes/stellar/_config.yml` and `themes/stellar/layout/_partial/comments/**`

**Outgoing:**
- Build/deploy calls from GitHub Actions to GitHub Pages in `.github/workflows/pages.yml`
- Browser-originated HTTP requests to configured third-party APIs from `themes/stellar/source/js/search/local-search.js`, `themes/stellar/source/js/services/siteinfo.js`, `themes/stellar/source/js/services/ghinfo.js`, `themes/stellar/source/js/services/memos.js`, and other files under `themes/stellar/source/js/services/`

---

*Integration audit: 2026-04-03*
