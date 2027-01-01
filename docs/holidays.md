# Holiday cards

## Directory and routes

The home gallery links to `/holiday-cards/`. That directory lists 60 occasions. It covers all 11 recurring U.S. federal holidays, selected family, religious, cultural and civic observances, and the next regional Inauguration Day. It does not cover every state, city or local observance.

- `/chinese-new-year-cards/` is the only Spring Festival landing page. The old `/lunar-new-year-cards/` file uses a noindex directive and a client-side redirect that preserves the query and fragment. A legacy `#card=` still opens the original illustration. Keep this route out of the sitemap.
- `/christmas-cards/` retains the Christmas gallery, scratch reveal, box sets and existing sender.
- `/animated-new-year-cards/` is January 1. Its optional choice game and the separate `/new-year-card/` receiver still work.
- `/easter-cards/` offers a rabbit in a top hat, lilies at sunrise and a marching band of chicks. Orthodox Easter has its own date and messages. The Easter and January 1 pages can still read older paper gifts and folding links.
- The 58 holiday paths keep all 174 original positions for delivered links. The active collection has 28 painted covers across 14 dates. Seven dates have three choices and a random draw. Seven have one cover with all three editable wishes. The other 44 dates offer three messages to copy or send as a folded paper card and still open delivered cards.
- The directory separates illustrated collections from text messages. Only published covers appear in the home gallery, saved designs, suggestions, filters, card pickers, random draws, social images and image sitemap. Christmas and Spring Festival keep their own collections.

## Today's feature

The home page stays at `/`. The static gallery works without scripting. With scripting, `src/holiday-clock.js` checks the visitor’s local date on load, at the next local midnight and when the tab returns to the foreground. It schedules the next check from the calendar, so changing the clock for daylight saving does not shift the day. The reader can browse adjacent dates or go back to today without resetting a gallery search.

Events that begin today take priority, with a specific date ahead of a month-long event. Otherwise `src/holidays/feature.cjs` gives illustrated holidays up to 14 days on the front page, 21 for Spring Festival, 28 for Christmas and 6 for New Year’s Day. Shared dates, ongoing events and a closer holiday may appear as links. A date without a published illustration gets a letter with its own wording. Letters stay out of the card draw.

The calendar uses published dates for the edition. Beyond that year the clock calculates fixed dates, weekday rules and dates relative to Western Easter. It skips holidays that require a new calendar or an independent date check. Review the published calendar and dated artwork before the next edition.

## Paper interiors

The 28 paintings each have an individual cut in `public/spring-paper/portraits/`. Keep the numeric order of `prints` in `src/holidays/paper.cjs` stable. The IDs 0–19 belong to older sheets. IDs 20–47 identify these 28 cuts, even when several prints share an occasion. New designs go at the end of the list. The other dates use existing Paper Bloom sheets with their own greetings.

A portrait uses one 600 × 600 even-odd path. The first contour is the silhouette. The `guides` table in `public/spring-paper/studio/portraits.js` selects three openings by zero-based contour index and names each in both languages. Choose details a visitor can recognize away from faces. Preserve the complete even-odd print at every step, including any small shapes inside openings. The remaining cuts supply the fine detail. Use absolute M, L, C and Z commands for the guided contours. The workshop trims the folded corners and opens the paper before these cuts so an asymmetric drawing keeps its pose. The preview, cutting surface, delivered card and PNG use the same drawing.

After `npm run build`, run `node scripts/check-paper-portraits.cjs` with Playwright and Chromium to check each cut against the finished drawing. Set `CHROME` to a local Chromium executable if needed. On a phone, open `/mothers-day-cards/?design=2#paper`. Trace the petal, cup and toast. At steps 4 and 5 check that the child’s features and the flower on the cup are intact. Check the scissors stay clear of both the step labels and the progress bar.

Open `/april-fools-day-cards/?design=2#paper` to try the violin fish. Pause a cut, leave the desk, open a sample and return. Verify the cut survives. Change the design before writing and check its suggested note changes too. Type a message, change designs again and check the message remains. Senders pass their drafts to the desk by same-origin messaging. A share link encodes the final letter in `#gift=`, so treat the whole link as personal.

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
