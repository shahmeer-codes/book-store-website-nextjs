export type BookType = "physical" | "ebook";
export type BookCategory = "Fiction" | "Non-Fiction" | "Science" | "History" | "Technology" | "Self-Help" | "Biography" | "Romance" | "Mystery" | "Fantasy";

export interface Chapter {
  id: string;
  ebookId: string;
  chapterNumber: number;
  title: string;
  summary: string;
  pdfUrl: string;
  duration: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  category: BookCategory;
  coverImage: string;
  storeId: string;
  storeName: string;
  type: BookType;
  chapters?: Chapter[];
  chapterCount?: number;
  tags: string[];
  publishedAt: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  stock?: number;
}

export interface Store {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  logo: string;
  banner: string;
  followerCount: number;
  bookCount: number;
  ebookCount: number;
  rating: number;
  isVerified: boolean;
  createdAt: string;
  tags: string[];
}

export interface User {
  id: string;
  clerkId: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: "user" | "store_owner" | "admin";
  storeId?: string;
  joinedAt: string;
  isActive: boolean;
}

export interface Notification {
  id: string;
  type: "wishlist" | "new_book" | "store_update" | "admin" | "sale";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  bookId?: string;
  storeId?: string;
}

// ── Mock Chapters ───────────────────────────────────────────────────────────
export const mockChapters: Chapter[] = [
  { id: "ch1", ebookId: "eb1", chapterNumber: 1, title: "The Beginning of Everything", summary: "An exploration of the universe's origin and the fundamental forces that shaped existence.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "25 min" },
  { id: "ch2", ebookId: "eb1", chapterNumber: 2, title: "Quantum Mechanics Unveiled", summary: "Diving deep into the strange world of particles and wave functions.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "30 min" },
  { id: "ch3", ebookId: "eb1", chapterNumber: 3, title: "The Fabric of Space-Time", summary: "Einstein's relativity and what it means for our understanding of reality.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "35 min" },
  { id: "ch4", ebookId: "eb1", chapterNumber: 4, title: "Dark Matter & Dark Energy", summary: "The invisible forces that comprise 95% of the universe.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "28 min" },
  { id: "ch5", ebookId: "eb1", chapterNumber: 5, title: "The Future of Humanity", summary: "Predictions and possibilities for our species across cosmic time.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "22 min" },
  { id: "ch6", ebookId: "eb2", chapterNumber: 1, title: "Introduction to Neural Networks", summary: "The foundational building blocks of modern AI systems.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "40 min" },
  { id: "ch7", ebookId: "eb2", chapterNumber: 2, title: "Deep Learning Architectures", summary: "CNNs, RNNs, Transformers and when to use each.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "45 min" },
  { id: "ch8", ebookId: "eb2", chapterNumber: 3, title: "Training Your First Model", summary: "Step-by-step guide to building, training, and evaluating a neural network.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "50 min" },
  { id: "ch9", ebookId: "eb3", chapterNumber: 1, title: "The Art of Storytelling", summary: "How great authors craft narratives that captivate millions.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "20 min" },
  { id: "ch10", ebookId: "eb3", chapterNumber: 2, title: "Character Development Mastery", summary: "Creating unforgettable three-dimensional characters.", pdfUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf", duration: "35 min" },
];

// ── Mock Books ────────────────────────────────────────────────────────────────
export const mockBooks: Book[] = [
  {
    id: "b1", title: "The Midnight Library", author: "Matt Haig",
    description: "Between life and death there is a library. When Nora Seed finds herself there, she has a chance to try out any of the lives she might have lived. But which life is truly worth living?",
    price: 14.99, rating: 4.7, reviewCount: 2847, category: "Fiction",
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop",
    storeId: "s1", storeName: "PageTurner Books", type: "physical",
    tags: ["fiction", "philosophy", "life"], publishedAt: "2024-01-15", isTrending: true, isFeatured: true, stock: 12,
  },
  {
    id: "b2", title: "Atomic Habits", author: "James Clear",
    description: "An easy and proven way to build good habits and break bad ones. Tiny Changes, Remarkable Results.",
    price: 16.99, rating: 4.9, reviewCount: 15632, category: "Self-Help",
    coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=600&fit=crop",
    storeId: "s2", storeName: "MindfulReads", type: "physical",
    tags: ["habits", "productivity", "psychology"], publishedAt: "2024-02-01", isTrending: true, isFeatured: true, stock: 45,
  },
  {
    id: "b3", title: "Project Hail Mary", author: "Andy Weir",
    description: "A lone astronaut must save the earth from disaster. But there's a twist — he doesn't know it. He can't even remember his own name.",
    price: 13.99, rating: 4.8, reviewCount: 8921, category: "Science",
    coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=600&fit=crop",
    storeId: "s1", storeName: "PageTurner Books", type: "physical",
    tags: ["sci-fi", "space", "adventure"], publishedAt: "2024-01-28", isTrending: true, stock: 8,
  },
  {
    id: "b4", title: "The Psychology of Money", author: "Morgan Housel",
    description: "Timeless lessons on wealth, greed, and happiness. Doing well with money isn't necessarily about what you know.",
    price: 12.99, rating: 4.6, reviewCount: 11204, category: "Non-Fiction",
    coverImage: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=400&h=600&fit=crop",
    storeId: "s3", storeName: "WealthWise Library", type: "physical",
    tags: ["finance", "psychology", "money"], publishedAt: "2024-03-10", isFeatured: true, stock: 29,
  },
  {
    id: "b5", title: "Dune", author: "Frank Herbert",
    description: "Set in the distant future amidst a feudal interstellar society, Dune tells the story of young Paul Atreides as he leads a revolution.",
    price: 15.99, rating: 4.8, reviewCount: 22340, category: "Fantasy",
    coverImage: "https://images.unsplash.com/photo-1617957743089-62d2f30dd19e?w=400&h=600&fit=crop",
    storeId: "s4", storeName: "The Fantasy Vault", type: "physical",
    tags: ["fantasy", "sci-fi", "epic"], publishedAt: "2024-01-05", isTrending: true, stock: 17,
  },
  {
    id: "b6", title: "Sapiens", author: "Yuval Noah Harari",
    description: "A brief history of humankind. How did our species come to dominate the planet? What makes us so special?",
    price: 17.99, rating: 4.7, reviewCount: 19882, category: "History",
    coverImage: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=400&h=600&fit=crop",
    storeId: "s5", storeName: "Knowledge Harbor", type: "physical",
    tags: ["history", "anthropology", "evolution"], publishedAt: "2024-02-20", isFeatured: true, stock: 31,
  },
  {
    id: "eb1", title: "A Brief History of Time", author: "Stephen Hawking",
    description: "A landmark volume in science writing by one of the great minds of our time. Explores the structure, origin, development, and eventual fate of the universe.",
    price: 0, rating: 4.9, reviewCount: 34521, category: "Science",
    coverImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&h=600&fit=crop",
    storeId: "s1", storeName: "PageTurner Books", type: "ebook",
    chapterCount: 5, tags: ["science", "physics", "space"], publishedAt: "2024-01-01", isTrending: true, isFeatured: true,
  },
  {
    id: "eb2", title: "Deep Learning Fundamentals", author: "Ian Goodfellow",
    description: "A comprehensive guide to deep learning, covering neural networks, training techniques, and cutting-edge architectures.",
    price: 0, rating: 4.8, reviewCount: 7834, category: "Technology",
    coverImage: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&h=600&fit=crop",
    storeId: "s5", storeName: "Knowledge Harbor", type: "ebook",
    chapterCount: 3, tags: ["AI", "machine learning", "technology"], publishedAt: "2024-03-01", isFeatured: true,
  },
  {
    id: "eb3", title: "The Writer's Craft", author: "Stephen King",
    description: "Part memoir, part creative writing guide — an invaluable resource for any writer at any level.",
    price: 0, rating: 4.6, reviewCount: 5621, category: "Non-Fiction",
    coverImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=600&fit=crop",
    storeId: "s2", storeName: "MindfulReads", type: "ebook",
    chapterCount: 2, tags: ["writing", "creativity", "craft"], publishedAt: "2024-02-15", isTrending: true,
  },
  {
    id: "b7", title: "Clean Code", author: "Robert C. Martin",
    description: "A handbook of agile software craftsmanship. Even bad code can function. But if code isn't clean, it can cripple a development organization.",
    price: 29.99, rating: 4.5, reviewCount: 8920, category: "Technology",
    coverImage: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=600&fit=crop",
    storeId: "s5", storeName: "Knowledge Harbor", type: "physical",
    tags: ["programming", "software", "best-practices"], publishedAt: "2024-03-15", stock: 20,
  },
  {
    id: "b8", title: "The Great Gatsby", author: "F. Scott Fitzgerald",
    description: "A story of the fabulously wealthy Jay Gatsby and his new found love with the beautiful Daisy Buchanan.",
    price: 8.99, rating: 4.3, reviewCount: 45230, category: "Fiction",
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop",
    storeId: "s4", storeName: "The Fantasy Vault", type: "physical",
    tags: ["classic", "fiction", "american"], publishedAt: "2024-01-20", stock: 55,
  },
];

// ── Mock Stores ────────────────────────────────────────────────────────────────
export const mockStores: Store[] = [
  { id: "s1", ownerId: "u1", name: "PageTurner Books", description: "Your premier destination for literary masterpieces. Curated collections for every taste.", logo: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&h=400&fit=crop", followerCount: 12840, bookCount: 148, ebookCount: 32, rating: 4.8, isVerified: true, createdAt: "2023-06-15", tags: ["fiction", "classics", "ebooks"] },
  { id: "s2", ownerId: "u2", name: "MindfulReads", description: "Books that transform minds. Specializing in self-help, psychology, and personal development.", logo: "https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=400&fit=crop", followerCount: 8920, bookCount: 86, ebookCount: 21, rating: 4.7, isVerified: true, createdAt: "2023-08-20", tags: ["self-help", "psychology", "mindfulness"] },
  { id: "s3", ownerId: "u3", name: "WealthWise Library", description: "Financial wisdom at your fingertips. From beginner investing to advanced wealth strategies.", logo: "https://images.unsplash.com/photo-1460472178825-e5240623afd5?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&h=400&fit=crop", followerCount: 5430, bookCount: 54, ebookCount: 12, rating: 4.6, isVerified: true, createdAt: "2023-09-01", tags: ["finance", "investing", "business"] },
  { id: "s4", ownerId: "u4", name: "The Fantasy Vault", description: "Epic worlds, legendary heroes, and unforgettable adventures. The ultimate fantasy & sci-fi collection.", logo: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1604580864964-0462f5d5b1a8?w=1200&h=400&fit=crop", followerCount: 21500, bookCount: 210, ebookCount: 45, rating: 4.9, isVerified: true, createdAt: "2023-04-12", tags: ["fantasy", "sci-fi", "adventure"] },
  { id: "s5", ownerId: "u5", name: "Knowledge Harbor", description: "Technical books, science, history and non-fiction for the endlessly curious.", logo: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=200&h=200&fit=crop", banner: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=400&fit=crop", followerCount: 9870, bookCount: 123, ebookCount: 38, rating: 4.7, isVerified: false, createdAt: "2023-07-30", tags: ["science", "technology", "history"] },
];

// ── Mock Users ────────────────────────────────────────────────────────────────
export const mockUsers: User[] = [
  { id: "u1", clerkId: "clerk_u1", name: "Alex Morrison", email: "alex@bookvault.com", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face", role: "store_owner", storeId: "s1", joinedAt: "2023-06-15", isActive: true },
  { id: "u2", clerkId: "clerk_u2", name: "Sarah Chen", email: "sarah@bookvault.com", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face", role: "store_owner", storeId: "s2", joinedAt: "2023-08-20", isActive: true },
  { id: "u3", clerkId: "clerk_u3", name: "James Wilson", email: "james@bookvault.com", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face", role: "store_owner", storeId: "s3", joinedAt: "2023-09-01", isActive: true },
  { id: "u4", clerkId: "clerk_u4", name: "Emma Rodriguez", email: "emma@bookvault.com", avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face", role: "store_owner", storeId: "s4", joinedAt: "2023-04-12", isActive: true },
  { id: "u5", clerkId: "clerk_u5", name: "Daniel Park", email: "daniel@bookvault.com", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face", role: "admin", joinedAt: "2023-01-01", isActive: true },
  { id: "u6", clerkId: "clerk_u6", name: "Lisa Thompson", email: "lisa@example.com", avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face", role: "user", joinedAt: "2024-01-10", isActive: true },
  { id: "u7", clerkId: "clerk_u7", name: "Ryan Kim", email: "ryan@example.com", avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face", role: "user", joinedAt: "2024-02-14", isActive: false },
];

// ── Mock Notifications ─────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { id: "n1", type: "wishlist", title: "Price Drop Alert!", message: "The Midnight Library is now $2 off — it's on your wishlist!", isRead: false, createdAt: "2024-03-20T10:30:00Z", bookId: "b1" },
  { id: "n2", type: "new_book", title: "New Arrival", message: "PageTurner Books just added 3 new titles you might love.", isRead: false, createdAt: "2024-03-19T14:20:00Z", storeId: "s1" },
  { id: "n3", type: "store_update", title: "The Fantasy Vault", message: "Your followed store launched a weekend sale — up to 40% off!", isRead: true, createdAt: "2024-03-18T09:00:00Z", storeId: "s4" },
  { id: "n4", type: "admin", title: "Welcome to BookVault!", message: "Your account has been verified. Start exploring thousands of books.", isRead: true, createdAt: "2024-03-17T08:00:00Z" },
  { id: "n5", type: "sale", title: "Flash Sale Live", message: "24-hour flash sale on all eBooks. Read for free, forever!", isRead: false, createdAt: "2024-03-20T08:00:00Z" },
];

// ── Helper getters ─────────────────────────────────────────────────────────────
export const getEbooks = () => mockBooks.filter(b => b.type === "ebook");
export const getPhysicalBooks = () => mockBooks.filter(b => b.type === "physical");
export const getTrendingBooks = () => mockBooks.filter(b => b.isTrending);
export const getFeaturedBooks = () => mockBooks.filter(b => b.isFeatured);
export const getBookById = (id: string) => mockBooks.find(b => b.id === id);
export const getStoreById = (id: string) => mockStores.find(s => s.id === id);
export const getChaptersByEbookId = (ebookId: string) => mockChapters.filter(c => c.ebookId === ebookId);
export const getBooksByStore = (storeId: string) => mockBooks.filter(b => b.storeId === storeId);

export const categories: BookCategory[] = [
  "Fiction", "Non-Fiction", "Science", "History", "Technology",
  "Self-Help", "Biography", "Romance", "Mystery", "Fantasy",
];

export const adminStats = {
  totalUsers: 1284,
  totalStores: 42,
  totalBooks: 3820,
  totalEbooks: 548,
  totalRevenue: 184920,
  revenueThisMonth: 24750,
  newUsersThisMonth: 184,
  activeStores: 38,
  monthlyData: [
    { month: "Oct", revenue: 18200, books: 310, users: 120 },
    { month: "Nov", revenue: 21500, books: 380, users: 145 },
    { month: "Dec", revenue: 28900, books: 520, users: 210 },
    { month: "Jan", revenue: 22100, books: 415, users: 168 },
    { month: "Feb", revenue: 19800, books: 390, users: 155 },
    { month: "Mar", revenue: 24750, books: 450, users: 184 },
  ],
};
