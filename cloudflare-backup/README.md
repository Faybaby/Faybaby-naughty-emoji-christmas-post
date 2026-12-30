# Cloudflare independent backup

This branch tracks the verified v353 backup, based on upstream main a3726454f6f9ae174ebe4dc38a99ba5e51787b0e. It deliberately does not change the production domain or production relay. Do **not** merge it into main as-is.

- Front end uses same-origin `/api/emoji/` on the backup instead of the ChatGPT Sites relay.
- The Worker serves the full built static site and the existing relay implementation with its own D1 DB.
- The backup returns noindex/nofollow and blocks robots crawling; analytics on the official domain are untouched. It rejects cross-origin requests.
- The official website remains published independently. Existing inbox records are not copied to this test deployment. Personal card payloads in old URL fragments remain compatible.

## Rebuild / redeploy

1. Obtain a Cloudflare API token with Workers Scripts and D1 edit permissions limited to the chosen account. Never commit tokens.
2. Create a separate empty D1 database and apply the four SQL migrations in `server/cloud/drizzle/` in filename order, once only. Replace each `--> statement-breakpoint` with a semicolon as required by the SQL execution method.
3. Copy `wrangler.backup.example.jsonc` to `wrangler.backup.jsonc` and fill your account and DB IDs. The already-deployed backup uses the Worker and DB names in the example.
4. `npm test` and `node server/cloud/tests/relay.mjs` (Node 22+ for SQLite). Use npm run build to generate dist.
5. Set `CLOUDFLARE_API_TOKEN` securely in the environment and run `npx wrangler@4.177.0 deploy --config wrangler.backup.jsonc`.
6. Smoke-test the backup URL. The optional live verify script generates synthetic chat and mailbox traffic; run only against this isolated backup.

## Before any production cutover

Confirm hosting permissions, existing relay/mailbox data retention or approved data migration, URL parity, actual device UI tests, DNS and SSL, and rollback. Remove backup-only noindex/robots restrictions only when serving the actual canonical domain. Do not point the official DNS here before this review. The backup URL produces test share links; the official domain still produces canonical links.
