# Holiday cards

## Directory and routes

The home gallery links to `/holiday-cards/`. That directory lists 60 occasions. It covers all 11 recurring U.S. federal holidays, selected family, religious, cultural and civic observances, and the next regional Inauguration Day. It does not cover every state, city or local observance.

- `/chinese-new-year-cards/` is the only Spring Festival landing page. The old `/lunar-new-year-cards/` file uses a noindex directive and a client-side redirect that preserves the query and fragment. A legacy `#card=` still opens the original illustration. Keep this route out of the sitemap.
- `/christmas-cards/` retains the Christmas gallery, scratch reveal, box sets and existing sender.
- `/animated-new-year-cards/` is January 1. Its optional choice game and the separate `/new-year-card/` receiver still work.
- `/easter-cards/` offers an egg hunt, lilies at sunrise and a hatching chick. Orthodox Easter has its own date, illustrations and messages. The Easter and January 1 pages can still read older paper gifts and folding links.
- The other dates use their own static paths. Each of the 58 illustrated collections has three covers, three transparent downloads and three editable suggestions. A cover can be selected directly, drawn at random from the collection or chosen from the home gallery.

## Dating a new edition

Review `src/holidays/calendar.cjs` each year. Check the [federal list](https://www.usa.gov/holidays), [5 U.S.C. ` 6103](https://www.law.cornell.edu/uscode/text/5/6103) and a [dated U.S. calendar](https://www.timeanddate.com/holidays/us/2027). The display follows the day of celebration. Office closure dates may differ. Verify moving holidays and any multi-day observance individually.

1. Change the edition year, moving dates, notes that mention a year, directory summary and associated test fixtures. Review the lunar zodiac, paper templates and January game separately.
2. A two-digit month represents a month-long or flexible observance. Use MM-DD for dates within the edition. YYYY-MM-DD is for specific exceptions, including January 20, 2029. Check sunset starts and lunar sighting estimates in the full date labels.
3. Preserve published routes, event IDs and motif order. Links and favorites reference an edition number within an event. Changing that order would change an existing recipient's cover.
4. Update the source modification date and relevant search map entries. Keep one canonical per topic and one link per event in the directory.

## Creating illustrations

Use a unique key per motif and supply its English and Chinese captions in `names.cjs`. Add the drawing to one of the modules in `src/holidays/`. The drawing returns the subject at the local origin. The print renderer places it on the card and exports an isolated, transparent SVG of the same subject. Use the layering helpers in `ink.cjs` to mark individual moving parts. Verify the final resting pose makes sense on its own for still images, printing and reduced motion.

The static build needs only Node. Lettering outlines and preview images are checked in. When lettering changes, run `python scripts/holiday-titles.py` with fontTools installed. When artwork or preview wording changes, run `node scripts/holiday-share.cjs` with Playwright and Chromium available. The optional `CHROME` environment variable selects a browser executable. Pass individual event IDs, `home` or `calendar` to update a subset. Then run `npm test` to rebuild and check the site.

## What to verify

- Filter by month and category, search in either language and open a selected print. Save it, open the saved gallery, then start writing with that same print.
- Check both color themes, narrow and wide screens and reduced motion. The flat SVG remains readable if playback fails.
- Write a note, change the design without losing the text, preview it, download the PNG and copy a link. Open it in a fresh context, tap the sealed envelope, read the note and reply. Confirm the reply swaps the names.
- Test a previous Spring Festival card and a previous Easter gift. Check that missing or invalid fragments never execute user markup.
- A new illustrated link contains a version, event ID, motif index, language, names and message in the URL fragment. The fragment is encoded. Anyone with the link can read it. Do not log, publish or index personal fragments. Sharing a link or a static PNG from this flow does not send mail automatically.
