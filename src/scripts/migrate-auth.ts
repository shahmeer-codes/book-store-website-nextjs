import { query } from "../lib/db";

async function migrate() {
  console.log("--- Starting Auth Migration ---");
  try {
    // 1. Add password column
    console.log("Adding password column...");
    try {
      await query(`ALTER TABLE users ADD COLUMN password VARCHAR(255) AFTER email`);
    } catch (err: any) {
      if (err.message.includes("Duplicate column name")) {
        console.log("Password column already exists.");
      } else {
        throw err;
      }
    }

    // 2. Add avatar_url column
    console.log("Adding avatar_url column...");
    try {
      await query(`ALTER TABLE users ADD COLUMN avatar_url TEXT AFTER password`);
    } catch (err: any) {
      if (err.message.includes("Duplicate column name")) {
        console.log("Avatar_url column already exists.");
      } else {
        throw err;
      }
    }

    // 3. Make clerk_id optional
    console.log("Making clerk_id nullable...");
    await query(`ALTER TABLE users MODIFY COLUMN clerk_id VARCHAR(255) NULL`);

    console.log("✅ Migration completed successfully!");
  } catch (err) {
    console.error("❌ Migration failed:", err);
  } finally {
    process.exit();
  }
}

migrate();
