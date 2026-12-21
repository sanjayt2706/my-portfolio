// Usage: npm run seed            fill empty collections from content/seed/*.json
//        npm run seed -- --force replace existing data (enquiries are never touched)
// The logic lives in lib/seed.ts (shared with POST /api/admin/seed); jiti loads the TypeScript.
import { config } from "dotenv";
import { createJiti } from "jiti";

config({ path: ".env.local", quiet: true });
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set in .env.local");
  process.exit(1);
}

const force = process.argv.includes("--force");
const jiti = createJiti(import.meta.url);
// Import after dotenv: lib/db.ts reads MONGODB_URI at module load.
const { connect } = await jiti.import("../lib/db.ts");
const { seedCollections } = await jiti.import("../lib/seed.ts");

const mongoose = await connect();
try {
  console.log(`Seeding database "${mongoose.connection.name}"${force ? " (--force)" : ""}`);
  console.table(await seedCollections({ force }));
} finally {
  await mongoose.disconnect();
}
