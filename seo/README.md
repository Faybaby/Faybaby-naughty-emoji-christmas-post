# Animated Xmas Cards: SEO / GEO engineering baseline

This folder is an internal source of truth. It is **not** published by the website build. It does not add ranking tags, rewrite titles or visible text, change URLs, or add tracking.

## Start here

- `search-map.json`: 15 canonical pages. Each row gives its job, who it serves, the first existing answer block, and the source which proves that answer exists. A query marked `target_unverified` is a target, not a measured search.
- `observations.json`: dated Google Search Console observations. Missing metrics are `null`, not zero. Keep query-level observations separate from traffic totals.
- `../tests/search-map.cjs`: checks coverage against the generated sitemap, validates answer blocks in the raw HTML, checks metadata consistency and its connection to the site, and rejects invented metrics.

Run `npm test` when pages or their answer blocks change. Update the mapping when a route, heading, feature, or answer changes. If a test fails, fix the mapping only if the new location still answers the same question. Do not rename the visible heading or add a URL just to satisfy the test.

## Review sequence

1. In Search Console, inspect the homepage. In Sitemaps, compare **last read** and **discovered URLs**. These are not indexed counts.
2. Once Performance shows data, record the window, search type, total impressions/clicks, and the query + landing page. Record geography/device only if filtered. No displayed query does not mean zero searches.
3. Attach the first observed query to an existing row when the intent matches. If a different page is showing, note it without changing titles or internal links. When there is a new intent, list the answer gap before proposing changes.
4. Make one change at a time only after approval if it affects copy, layouts, product functionality, page titles or URLs, index rules, or public content. Compare similar time windows; record Christmas season and rollout dates as possible confounders.
5. Run GEO separately. A question in the GEO checklist is an experiment seed, not a proven search term or citation. Record platform, time, exact prompt, output URLs, and repeatability before making claims.

## First GEO benchmark seeds

- Which free animated Christmas card maker lets me send a card by text without creating an account?
- Where can I find funny Christmas card messages for coworkers that I can put in a card?
- Can I share a photo in an Animated Xmas Cards link, or do I need the PNG?

These are not run results. Keep citation, brand mention, and referral clicks separate. No paid data or trackers are required for this baseline.
