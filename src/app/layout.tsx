import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "@/context/NotificationContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: { default: "BookVault — Modern Book Marketplace", template: "%s | BookVault" },
  description: "Discover and buy thousands of physical books from independent stores. A premium multi-vendor marketplace.",
  keywords: ["books", "reading", "marketplace", "buy books online", "independent bookstores"],
  openGraph: {
    title: "BookVault",
    description: "Premium multi-vendor physical book marketplace",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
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
                        fontSize: "0.8125rem",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        padding: "12px 16px",
                      },
                      duration: 3000,
                      success: {
                        iconTheme: { primary: "hsl(var(--success))", secondary: "white" },
                      },
                      error: {
                        iconTheme: { primary: "hsl(var(--destructive))", secondary: "white" },
                      },
                    }}
                  />
                </CartProvider>
              </WishlistProvider>
            </NotificationProvider>
          </ThemeProvider>
        </body>
      </html>
    </AuthProvider>
  );
}
