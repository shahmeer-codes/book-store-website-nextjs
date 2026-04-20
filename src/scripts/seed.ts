import { query } from "../lib/db";
import bcrypt from "bcryptjs";
const mockUsers = [
  { name: "Demo Admin", email: "admin@example.com", role: "admin", password: "adminPassword123" },
  { name: "Rana Shahmeer", email: "ranashahmeerarshad@gmail.com", role: "admin", password: "shahmeerrana5146" },
  { name: "Alex Morrison", email: "alex@bookvault.com", role: "store_owner", password: "password123" },
  { name: "Sarah Chen", email: "sarah@bookvault.com", role: "store_owner", password: "password123" },
];

const mockStores = [
  { owner_email: "alex@bookvault.com", name: "PageTurner Books", description: "Your premier destination for literary masterpieces.", logo: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&h=400&fit=crop" },
  { owner_email: "sarah@bookvault.com", name: "MindfulReads", description: "Books that transform minds. Specializing in self-help.", logo: "https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=400&fit=crop" },
];

const mockBooks = [
  { store_idx: 0, title: "The Midnight Library", author: "Matt Haig", price: 14.99, category: "Fiction", type: "physical", is_trending: 1, is_featured: 1, stock: 12, cover_image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop", description: "Between life and death there is a library." },
  { store_idx: 1, title: "Atomic Habits", author: "James Clear", price: 16.99, category: "Self-Help", type: "physical", is_trending: 1, is_featured: 1, stock: 45, cover_image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=600&fit=crop", description: "An easy and proven way to build good habits." },
  { store_idx: 0, title: "Project Hail Mary", author: "Andy Weir", price: 13.99, category: "Science", type: "physical", is_trending: 1, stock: 8, cover_image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=600&fit=crop", description: "A lone astronaut must save the earth." },
  { store_idx: 0, title: "Dune", author: "Frank Herbert", price: 15.99, category: "Fantasy", type: "physical", is_trending: 1, stock: 17, cover_image: "https://images.unsplash.com/photo-1617957743089-62d2f30dd19e?w=400&h=600&fit=crop", description: "Set in the distant future amidst a feudal interstellar society." },
  { store_idx: 1, title: "Sapiens", author: "Yuval Noah Harari", price: 17.99, category: "History", type: "physical", is_featured: 1, stock: 31, cover_image: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=400&h=600&fit=crop", description: "A brief history of humankind." },
];

async function seed() {
  console.log("--- Seeding Database ---");
  try {
    // 1. Seed Users
    console.log("Seeding users...");
    for (const u of mockUsers) {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      await query(
        "INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password = VALUES(password), role = VALUES(role)",
        [u.name, u.email, u.role, hashedPassword]
      );
    }

    // Get user IDs
    const users = await query<any[]>("SELECT id, email FROM users");
    const userMap = new Map(users.map(u => [u.email, u.id]));

    // 2. Seed Stores
    console.log("Seeding stores...");
    for (const s of mockStores) {
      const ownerId = userMap.get(s.owner_email);
      if (ownerId) {
        await query(
          "INSERT IGNORE INTO stores (owner_id, name, description, logo, banner) VALUES (?, ?, ?, ?, ?)",
          [ownerId, s.name, s.description, s.logo, s.banner]
        );
      }
    }

    // Get store IDs
    const stores = await query<any[]>("SELECT id, name FROM stores");
    const storeList = stores; // Indexed by insertion order mostly

    // 3. Seed Books
    console.log("Seeding books...");
    for (const b of mockBooks) {
      const storeRes = storeList[b.store_idx];
      if (storeRes) {
        await query(
          `INSERT IGNORE INTO books (store_id, title, author, description, price, category, cover_image, type, stock, is_featured, is_trending)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [storeRes.id, b.title, b.author, b.description, b.price, b.category, b.cover_image, b.type, b.stock ?? 0, b.is_featured ?? 0, b.is_trending ?? 0]
        );
      }
    }

    console.log("✅ Seeding completed!");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    process.exit();
  }
}

seed();
