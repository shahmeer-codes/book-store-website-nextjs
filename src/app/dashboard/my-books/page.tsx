"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, BookOpen, Search, MoreVertical, Edit2, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { getMyStore } from "@/services/storeService";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import { formatPrice } from "@/utils/formatDate";
import toast from "react-hot-toast";

export default function MyBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const store = await getMyStore();
      if (!store) {
        setBooks([]);
        return;
      }
      const { data } = await getBooks({ storeId: store.id, limit: 100 });
      setBooks(data);
    } catch (err) {
      console.error("Dashboard books load error:", err);
      toast.error("Failed to load your books");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = Array.isArray(books) ? books.filter(b =>
    (b?.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (b?.storeName || "Unknown").toLowerCase().includes(search.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6 animate-fade-in pt-20">
      <div className="bg-background border-b border-border/40 pb-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest mb-2">
              <BookOpen className="w-3.5 h-3.5" /> Inventory Management
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">My Publications</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="lg" className="h-12 rounded-xl font-bold text-xs uppercase tracking-widest border-border/60 hover:bg-muted" onClick={loadData} disabled={loading}>
              Synchronize
            </Button>
            <Button size="lg" className="h-12 px-8 rounded-xl gap-3 font-bold text-xs uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" asChild>
              <Link href="/dashboard/create-book"><Plus className="w-4 h-4" /> Global Listing</Link>
            </Button>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-6 border-b border-border/40 flex flex-col md:flex-row gap-6 items-center justify-between bg-muted/5">
            <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search index by title or metadata..."
                className="pl-11 h-12 bg-background border-border shadow-sm rounded-xl focus-visible:ring-primary/20 font-medium"
              />
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-[10px] font-bold border-border/60 bg-background px-3 py-1 uppercase tracking-widest">
                {filtered.length} Units Located
              </Badge>
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-14 rounded" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-24 ml-auto" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead className="hidden lg:table-cell">Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Inventory</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(filtered) && filtered.map((book) => {
                  if (!book?.id) return null;
                  return (
                    <TableRow key={book.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-12 bg-muted rounded overflow-hidden flex-shrink-0 relative border border-border/40">
                            <img src={book?.coverImage || "/placeholder-book.png"} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">{book?.title || "Untitled"}</p>
                            <p className="text-xs text-muted-foreground truncate">{book?.author || "Anonymous"}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="font-normal">{book?.category || "General"}</Badge>
                      </TableCell>
                      <TableCell className="text-sm font-medium">{formatPrice(book?.price || 0)}</TableCell>
                      <TableCell className="text-sm">
                        <span className="text-amber-500 font-bold uppercase tracking-widest text-[10px]">
                          {(book as any)?.stock || 0} units
                        </span>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-lg"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl border-border/40">
                            {book?.id && (
                              <DropdownMenuItem asChild>
                                <Link href={`/books/${book.id}`} className="flex items-center gap-2 cursor-pointer">
                                  <ExternalLink className="w-3.5 h-3.5" /> View Public
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
                              <Edit2 className="w-3.5 h-3.5" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-32 px-8 bg-muted/5">
              <div className="w-20 h-20 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto mb-8">
                <BookOpen className="w-10 h-10 text-muted-foreground/30" />
              </div>
              <h3 className="text-2xl font-extrabold tracking-tight mb-3">No publications detected</h3>
              <p className="text-muted-foreground font-medium max-w-sm mx-auto mb-10 italic">
                "Start scaling your presence by adding your first literary asset to the global marketplace."
              </p>
              <Button size="lg" className="h-14 px-10 rounded-2xl gap-3 font-bold text-sm bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" asChild>
                <Link href="/dashboard/create-book"><Plus className="w-5 h-5 mr-2" /> Initialize Collection</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
