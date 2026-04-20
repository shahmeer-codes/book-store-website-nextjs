import React from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Globe, Mail, Heart } from "lucide-react";

const footerLinks = {
  Marketplace: [
    { label: "Browse Books", href: "/books" },
    { label: "All Stores", href: "/stores" },
    { label: "Categories", href: "/books?filter=category" },
  ],
  Platform: [
    { label: "Sell Books", href: "/dashboard/create-book" },
    { label: "Open a Store", href: "/dashboard/my-store" },
    { label: "Dashboard", href: "/dashboard" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Contact", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background mt-24">
      <div className="container mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6 group">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/10 transition-all duration-200">
                  <BookOpen className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg tracking-tight">
                  <span className="text-primary">Book</span>Vault
                </span>
              </div>
            </Link>
            <p className="text-[13px] text-muted-foreground leading-relaxed max-w-xs mb-8">
              The modern multi-vendor book marketplace where readers discover great books and store owners build thriving businesses.
            </p>
            <div className="flex items-center gap-2">
              {[
                { icon: Globe, href: "#" },
                { icon: ExternalLink, href: "#" },
                { icon: Mail, href: "#" },
              ].map(({ icon: Icon, href }, idx) => (
                <a
                  key={idx}
                  href={href}
                  className="w-9 h-9 rounded-xl border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-accent/50 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground/70 mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map(link => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} BookVault. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground/60 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 fill-rose-500 text-rose-500" /> for book lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
