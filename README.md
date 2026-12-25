# Dzayu Hijab

Next.js storefront and Howaski operations dashboard. Production data is stored in Neon PostgreSQL.

## Local development

1. Install dependencies with `pnpm install --frozen-lockfile`.
2. Copy `.env.example` to `.env.local` and set the Neon URLs and a unique Howaski owner email/password.
   - `DATABASE_URL` must be Neon’s pooled URL for web requests.
   - `DIRECT_DATABASE_URL` must be the direct, non-pooled URL for migrations.
3. Apply the schema and seed the catalog:

   ```sh
   pnpm run db:deploy
   pnpm run db:seed
   ```

4. Run `pnpm dev` (the site listens on port 8443).

The seed creates product motifs and quantity pricing only. It deliberately does not invent stock or cost values. Sign in at `/howaski` and record actual batch quantities and unit costs before accepting orders.

## Vercel

- Use the Next.js framework preset and `pnpm install --frozen-lockfile`; the production build is `pnpm build`.
- Add `DATABASE_URL`, `DIRECT_DATABASE_URL`, `HOWASKI_ADMIN_EMAIL`, and `HOWASKI_ADMIN_PASSWORD` to the appropriate Vercel environment scopes. Keep preview databases separate from production.
- Run `pnpm run db:deploy` against the intended Neon branch before routing production traffic, then run `pnpm run db:seed` once per branch.

The checkout is currently domestic Indonesia only, priced in IDR with a fixed Rp18,000 shipping estimate. QRIS payment is manual: pending orders are not recorded as revenue until an authorized Howaski operator checks the actual payment mutation and verifies the exact amount. Do not mark an order paid based on a screenshot.

## Storefront contact

- Optionally set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the verified WhatsApp Business number in international format (digits only, without `+`).
- When it is unset, the storefront does not display a direct WhatsApp Business link in the footer or channel section. The payment handoff keeps the generic WhatsApp share flow so customers can still send the prepared confirmation message.
