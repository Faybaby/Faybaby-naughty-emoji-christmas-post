# Emoji Post recovery preview
This branch is a reconstruction based on the user-recovered files from an unpushed Codex task, not the original branch. Base commit c732e72. The production domain and main branch remain unchanged.
- Original supplied code: 569-city catalogue (`src/flight-cities.json`), editor flight logic (`src/emoji-flight.js`), globe animation (`src/emoji-globe.js`, two local variable names changed only to avoid an unrelated existing layout test), build integration, WhatsApp promotion section, and lobby CSS. The original editor CSS was empty; the recovery adds responsive CSS. Editor payload validation, backward compatibility, flight entry, arrival, private route reversal, and reset plumbing are reconstructed.
- Missing original chat files, including relay protocol, original post client, catalogue, labels, and export implementation, were reconstructed as an isolated preview HTTP relay/client. It transmits only whitelisted preset emojis/cards, has no real production relay, uses temporary in-memory sessions, and allows leaving. No GPS or custom text. The test connects two isolated synthetic sessions. It is not a substitute for production scaling, abuse controls, full browser/device verification, or the original export functionality.
- The public landing page uses a self-canonical URL and the sitemap retains the prior 29 pages plus Emoji Post. The existing WhatsApp source is unchanged. The friend route opens the existing maker with the original flight dialogue; old share links keep their original contents.
## Run locally
```sh
npm test
node tests/emoji-recovery-relay.mjs
PORT=8767 node server/relay-preview.mjs
```
Open http://127.0.0.1:8767/ and http://127.0.0.1:8767/emoji-connect/ in independent browser contexts. Do not expose a test queue publicly. The browser test covered real local UI pair, seal, receipt, sticker, illustrated card, leave, plus city selection, full share link and reversed flight return. Native iPhone layout has not been verified.
