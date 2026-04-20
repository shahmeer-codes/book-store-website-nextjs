# 📚 BookVault | Premium Physical Book Marketplace

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-blue?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Asset_Pipeline-blueviolet?style=for-the-badge&logo=cloudinary)](https://cloudinary.com/)

**BookVault** is a modern, high-performance multi-vendor marketplace designed exclusively for physical book transactions. Built with a focus on premium aesthetics, seamless vendor workflows, and robust administrative control, it transforms the traditional bookstore into a state-of-the-art SaaS experience.

---

## ✨ Key Features

### 🏢 Multi-Vendor Ecosystem
- **Vendor Dashboard**: Real-time sales analytics, inventory management, and store customization.
- **Storefronts**: Dedicated showcase pages for individual retailers with verified badges.
- **Publication Lifecycle**: Advanced book creation flow with standard metadata (Author, Category, Inventory) and Cloudinary-powered image synchronization.

### 🛍️ Premium Shopper Experience
- **Modern UI/UX**: Glassmorphism, smooth micro-animations, and dynamic light/dark mode support.
- **Social Proof**: Integrated 1-5 star review system with immediate aggregate synchronization (Average Rating & Review Count).
- **Commerce Flow**: Intuitive shopping basket (Cart) and persistent personal Wishlist.
- **Secure Auth**: Custom JWT-based authentication system using `jose` for secure session management.

### 🛡️ Administrative Hardening
- **Admin Panel**: Comprehensive oversight of all users, books, and marketplace statistics.
- **Asset Pipeline**: Industrial-grade image upload and optimization using Cloudinary.
- **Database Integrity**: Normalized MySQL schema designed for high-concurrency physical inventory tracking.

---

## 🚀 Tech Stack

- **Core**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/), [Framer Motion](https://www.framer.com/motion/)
- **Backend/API**: Next.js Serverless Routes, [Axios](https://axios-http.com/)
- **Database**: [MySQL](https://www.mysql.com/) with Singleton Pool Management
- **Security**: [Jose](https://github.com/panva/jose) (JWT), Role-Based Access Control (RBAC)
- **Asset Management**: [Cloudinary](https://cloudinary.com/) API

---

## 🛠️ Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/book-vault.git
cd book-vault
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory and populate it with your credentials:

```env
# Custom Authentication
JWT_SECRET=your_jwt_secret
ADMIN_JWT_SECRET=your_admin_jwt_secret

# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=BookVault

# Database (MySQL)
DATABASE_URL=mysql://user:password@localhost:3306/bookvault_db
```

### 4. Database Setup
Ensure you have a MySQL instance running and create the necessary tables. You can find the schema definitions within the `/src/lib/db.ts` and API route comments.

### 5. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 📂 Project Structure

```text
src/
├── app/              # Next.js App Router (Pages & API)
├── components/       # UI Library & Layout Components
├── context/          # React Context (Auth, Cart, Wishlist)
├── lib/              # Database & Shared Utilities
├── services/         # API Communication Layer
└── utils/            # Helper Functions & Formatters
```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contact

Shahmeer Rana - [@github_username](https://github.com/shahmeer-codes) - ranashahmeerarshad@gmail.com

Project Link: [https://github.com/shahmeer-codes/book-store-website-nextjs](https://github.com/shahmeer-codes/book-store-website-nextjs)
