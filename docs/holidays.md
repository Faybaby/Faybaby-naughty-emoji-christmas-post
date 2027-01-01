# Holiday cards

## Directory and routes

The home gallery links to `/holiday-cards/`. That directory lists 60 occasions. It covers all 11 recurring U.S. federal holidays, selected family, religious, cultural and civic observances, and the next regional Inauguration Day. It does not cover every state, city or local observance.

- `/chinese-new-year-cards/` is the only Spring Festival landing page. The old `/lunar-new-year-cards/` file uses a noindex directive and a client-side redirect that preserves the query and fragment. A legacy `#card=` still opens the original illustration. Keep this route out of the sitemap.
- `/christmas-cards/` retains the Christmas gallery, scratch reveal, box sets and existing sender.
- `/animated-new-year-cards/` is January 1. Its optional choice game and the separate `/new-year-card/` receiver still work.
- `/easter-cards/` offers a rabbit in a top hat, lilies at sunrise and a marching band of chicks. Orthodox Easter has its own date and messages. The Easter and January 1 pages can still read older paper gifts and folding links.
- The 58 holiday paths keep all 174 original positions for delivered links. The active collection has 28 painted covers across 14 dates. Seven dates have three choices and a random draw. Seven have one cover with all three editable wishes. The other 44 dates offer three messages to copy and still open delivered cards.
- The directory separates illustrated collections from text messages. Only published covers appear in the home gallery, saved designs, suggestions, filters, card pickers, random draws, social images and image sitemap. Christmas and Spring Festival keep their own collections.

## Dating a new edition

Review `src/holidays/calendar.cjs` each year. Check the [federal list](https://www.usa.gov/holidays), [5 U.S.C. ` 6103](https://www.law.cornell.edu/uscode/text/5/6103) and a [dated U.S. calendar](https://www.timeanddate.com/holidays/us/2027). The display follows the day of celebration. Office closure dates may differ. Verify moving holidays and any multi-day observance individually.

1. Change the edition year, moving dates, notes that mention a year, directory summary and associated test fixtures. Review the lunar zodiac, paper templates and January game separately. The leaping lambs on `new-year-2.webp` include the year in the drawing. Reserve a new artwork version before changing a published cover.
2. A two-digit month represents a month-long or flexible observance. Use MM-DD for dates within the edition. YYYY-MM-DD is for specific exceptions, including January 20, 2029. Check sunset starts and lunar sighting estimates in the full date labels.
3. Preserve published routes, event IDs and motif order. Links and favorites reference an edition number within an event. Changing that order would change an existing recipient's cover.
4. Update the source modification date and relevant search map entries. Keep one canonical per topic and one link per event in the directory.

## Delivered cards

Keep the original drawing keys, `names.cjs` titles, SVG renderer and transparent stamp images stable. Version 1 recipients load the original SVGs from `/holiday-art/` even when their holiday has no published covers. New messages use version 2. A reply uses an available design for the same holiday, or links to the gallery when there are none.

The static build needs only Node. Lettering outlines and preview images are checked in. When lettering changes, run `python scripts/holiday-titles.py` with fontTools installed. When artwork or preview wording changes, run `node scripts/holiday-share.cjs` with Playwright and Chromium available. The optional `CHROME` environment variable selects a browser executable. Pass individual event IDs, `home` or `calendar` to update a subset. Then run `npm test` to rebuild and check the site.

## Painted covers

The captions in `src/holidays/covers.cjs` are the publishing list. Keep the original slot for each illustration.

1. Register the motif with its English and Chinese captions in `src/holidays/covers.cjs`. Add `public/holiday-art/<event>-<number>.webp` with a 3:4 aspect ratio. Use the one-based position of the existing motif. The current prints are 1086 × 1448. Keep the greeting inside the artwork legible at 170 px wide.
2. Add `<event>-<number>-motion.svg` beside it. Match the viewBox to the print. Use a transparent overlay with local SVG shapes and finite animations that return to the print within five seconds. Place the action at the actual subject, such as the lamp wicks on the Diwali street. Leave a complete greeting visible when motion is disabled. Keep executable code and external resources out of the drawing.
3. Update any wishes that depend on the subject in `calendar.cjs` and the corresponding answer in `seo/search-map.json` if the introductory sentence changed.
4. For example, run `node scripts/holiday-share.cjs diwali` to regenerate the three 450 × 600 gallery thumbnails and the link preview. Include `home calendar` when changing a featured cover used in those link previews. Commit the WebPs, SVGs and JPEGs together. Run `npm test`.
5. The gallery and holiday page share `layer.js`. They cache the source and give each visible card a fresh SVG timeline in its own shadow root. Reopen the same card after it finishes in WebKit. Switch quickly and verify the last selection has the matching animation.

Links with `#wish=` version 1 keep the original SVG. Version 2 selects the WebP illustration and its matching animation. The receiver, envelope stamp, replay and PNG export use the sent edition. Favorites open the current cover for the same motif when available. Unpublished IDs do not show up in the gallery or light up the saved icon. Keep both file formats at their published URLs and extend the version mapping in `edition.js` before replacing a sent WebP.

## What to verify

- Filter by month and category, search in either language and open a selected print. Save it, open the saved gallery, then start writing with that same print.
- Test a single-cover holiday and a messages-only date with a stale `?design=3#write`. Neither should draw an archived cover. Check the saved icon with only retired IDs stored.
- Check both color themes, narrow and wide screens and reduced motion. The full static cover remains readable if playback fails.
- Write a note, change the design without losing the text, preview it, download the PNG and copy a link. Open it in a fresh context, tap the sealed envelope, read the note and reply. Confirm the reply swaps the names.
- Test a previous Spring Festival card, a previous Easter gift and both versions of the same Diwali slot. Check that missing or invalid fragments never execute user markup.
- A new illustrated link contains a version, event ID, motif index, language, names and message in the URL fragment. The fragment is encoded. Anyone with the link can read it. Do not log, publish or index personal fragments. Sharing a link or a static PNG from this flow does not send mail automatically.
