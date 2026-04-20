import { query } from "../lib/db";

async function fixSchema() {
  console.log("--- Fixing MySQL Schema ---");
  try {
    const tableInfo = async (name: string) => {
      const cols = await query<any[]>(`SHOW COLUMNS FROM ${name}`);
      return cols.map(c => c.Field);
    };

    // 1. Books table
    console.log("Checking 'books' table...");
    const booksCols = await tableInfo("books");
    
    if (!booksCols.includes("author")) await query("ALTER TABLE books ADD COLUMN author VARCHAR(255) AFTER title");
    if (!booksCols.includes("category")) await query("ALTER TABLE books ADD COLUMN category VARCHAR(100) AFTER price");
    if (!booksCols.includes("stock")) await query("ALTER TABLE books ADD COLUMN stock INT DEFAULT 0 AFTER type");
    if (!booksCols.includes("is_featured")) await query("ALTER TABLE books ADD COLUMN is_featured TINYINT(1) DEFAULT 0");
    if (!booksCols.includes("is_trending")) await query("ALTER TABLE books ADD COLUMN is_trending TINYINT(1) DEFAULT 0");
    if (!booksCols.includes("review_count")) await query("ALTER TABLE books ADD COLUMN review_count INT DEFAULT 0");
    if (!booksCols.includes("tags")) await query("ALTER TABLE books ADD COLUMN tags JSON");
    
    if (booksCols.includes("image_url") && !booksCols.includes("cover_image")) {
      await query("ALTER TABLE books CHANGE COLUMN image_url cover_image TEXT");
    }

    // 2. Stores table
    console.log("Checking 'stores' table...");
    const storesCols = await tableInfo("stores");
    
    if (storesCols.includes("user_id") && !storesCols.includes("owner_id")) {
      await query("ALTER TABLE stores CHANGE COLUMN user_id owner_id INT");
    }
    if (storesCols.includes("store_name") && !storesCols.includes("name")) {
      await query("ALTER TABLE stores CHANGE COLUMN store_name name VARCHAR(255)");
    }
    if (storesCols.includes("logo_url") && !storesCols.includes("logo")) {
      await query("ALTER TABLE stores CHANGE COLUMN logo_url logo TEXT");
    }
    if (!storesCols.includes("banner")) await query("ALTER TABLE stores ADD COLUMN banner TEXT");
    if (!storesCols.includes("is_verified")) await query("ALTER TABLE stores ADD COLUMN is_verified TINYINT(1) DEFAULT 0");
    if (!storesCols.includes("tags")) await query("ALTER TABLE stores ADD COLUMN tags JSON");

    // 5. Users table
    console.log("Checking 'users' table...");
    const usersCols = await tableInfo("users");
    
    if (!usersCols.includes("avatar_url")) await query("ALTER TABLE users ADD COLUMN avatar_url TEXT AFTER email");
    if (!usersCols.includes("is_active")) await query("ALTER TABLE users ADD COLUMN is_active TINYINT(1) DEFAULT 1 AFTER role");
    
    await query("ALTER TABLE users MODIFY COLUMN role ENUM('user', 'store_owner', 'admin') DEFAULT 'user'");

    console.log("✅ Schema updated successfully!");
  } catch (err) {
    console.error("❌ Schema fix failed:", err);
  } finally {
    process.exit();
  }
}

fixSchema();
