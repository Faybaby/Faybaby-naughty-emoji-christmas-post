# Paper Bloom release notes

Build with Node 18 or newer using `npm run build`. Serve the contents of `dist/` at the domain root. Run `npm test` to rebuild and check the existing site and the four spring pages. No new build dependencies are required.

| Path | What to check |
| --- | --- |
| /chinese-new-year-cards/ | Begin with intact red paper. Try the sample, then create and send a card. |
| /chinese-new-year-crafts/ | Read the materials, suggested ages and timing before choosing a craft. |
| /chinese-paper-cutting/ | Switch between guided and free cuts, undo, redo and save a PNG. |
| /chinese-paper-cutting/templates/ | Filter patterns and open the SVG, Letter and A4 files. Print at actual size. |

## Recipient check

Open `/chinese-new-year-cards/#demo-wings-zh` and `/chinese-new-year-cards/#demo-peony-zh` separately. Remove the final `-zh` for English samples in a fresh browser. Open each fold by hand. Check that the wings lift or the petals open before the wish appears. Repeat with reduced motion. Make a return card and open the generated link in a fresh tab.

The URL fragment carries the design and message. Anyone with the full link can read the card. Do not send fragments to analytics, put them in canonical URLs or include personal text in social previews. Keep the studio out of the sitemap. Keep historical Christmas, January and Lunar New Year routes intact.

## Maintaining the artwork

The print assets and stage images are checked in. To regenerate them in a development environment with @napi-rs/canvas and Python 3 with ReportLab, run `node scripts/paper/printkits.cjs` and `node scripts/paper/studio-captures.cjs`. Check registration and the calibration line on both paper sizes before publishing updated templates.

## Search checks after release

Verify all four public URLs, their self-canonicals, robots directives and downloads. Inspect each URL in Search Console and submit the updated sitemap once the release is live. At 24 and 48 hours record crawl state and any canonical mismatch. At seven days check which queries reach each page. At fourteen days review terms in positions 5–20 and inspect high-impression, low-CTR results. Compare only complete US reporting days, split by device and landing page. Keep personal analytics outside this repository. Refresh the lunar date and animal next season without changing paths.
