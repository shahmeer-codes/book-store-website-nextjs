import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "@/context/NotificationContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: { default: "BookVault — Books & eBooks Marketplace", template: "%s | BookVault" },
  description: "Discover, buy and read thousands of books and free eBooks. A multi-vendor marketplace powered by independent stores.",
  keywords: ["books", "ebooks", "reading", "marketplace", "free ebooks", "buy books online"],
  openGraph: {
    title: "BookVault",
    description: "Multi-vendor book marketplace + free eBook reading platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.variable} ${playfair.variable} font-sans min-h-screen bg-background`}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <NotificationProvider>
              <WishlistProvider>
                <CartProvider>
                  {children}
                  <Toaster
                    position="top-right"
                    toastOptions={{
                      style: {
                        background: "hsl(var(--card))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.75rem",
                        fontSize: "0.875rem",
                      },
                      duration: 3000,
                    }}
                  />
                </CartProvider>
              </WishlistProvider>
            </NotificationProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
