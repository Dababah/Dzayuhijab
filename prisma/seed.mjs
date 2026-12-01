import { existsSync, readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required to seed the catalog.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const productId = "prod_dzayu_premium";
const product = sql`
  INSERT INTO "Product" ("id", "slug", "name", "description", "category", "isActive", "updatedAt")
  VALUES (${productId}, 'dzayu-premium-voal', 'Dzayu Premium Voal',
          'Hijab voal premium dengan motif rancangan Dzayu.', 'Hijab', TRUE, NOW())
  ON CONFLICT ("slug") DO UPDATE
    SET "name" = EXCLUDED."name",
        "description" = EXCLUDED."description",
        "category" = EXCLUDED."category",
        "isActive" = TRUE,
        "updatedAt" = NOW()
`;

const variants = [
  ["variant_seruni_senja", "Seruni Senja", "Dusty lilac", "Botanical"],
  ["variant_arunika", "Arunika", "Slate blue", "Heritage"],
  ["variant_larasa", "Larasa", "Soft ivory", "Floral"],
];

const statements = [product];
for (const [id, motif, color, notes] of variants) {
  statements.push(sql`
    INSERT INTO "ProductVariant" ("id", "productId", "motif", "color", "notes", "isActive")
    VALUES (${id}, ${productId}, ${motif}, ${color}, ${notes}, TRUE)
    ON CONFLICT ("id") DO UPDATE
      SET "productId" = EXCLUDED."productId",
          "motif" = EXCLUDED."motif",
          "color" = EXCLUDED."color",
          "notes" = EXCLUDED."notes",
          "isActive" = TRUE
  `);
}

for (const [minQty, price] of [[1, 189000], [2, 179500], [3, 173000]]) {
  statements.push(sql`
    INSERT INTO "PricingTier" ("id", "productId", "minQty", "price")
    SELECT ${`tier_dzayu_${minQty}`}, ${productId}, ${minQty}, ${price}
    WHERE NOT EXISTS (
      SELECT 1 FROM "PricingTier" WHERE "productId" = ${productId} AND "minQty" = ${minQty}
    )
  `);
}

await sql.transaction(statements);
console.log("Catalog seeded: 1 product, 3 motifs, 3 quantity price tiers. Inventory was not fabricated.");
