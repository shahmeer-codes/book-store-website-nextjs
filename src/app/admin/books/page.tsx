"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  MoreVertical,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import { getBooks, updateBook, deleteBook } from "@/services/bookService";
import type { Book } from "@/services/bookService";

import toast from "react-hot-toast";

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // 🔹 Load Data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getBooks({ limit: 100 });
      const data = res?.data;

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Admin books load error:", err);
      toast.error("Failed to load books");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 🔹 Toggle Featured
  const toggleFeatured = async (book: Book) => {
    if (!book?.id) {
      toast.error("Invalid book");
      return;
    }

    try {
      await updateBook(String(book.id), {
        isFeatured: !book?.isFeatured,
      });

      toast.success(
        `${book?.title || "Book"} ${!book?.isFeatured ? "featured" : "unfeatured"
        }`
      );

      loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update book");
    }
  };

  // 🔹 Delete Book
  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error("Invalid ID");
      return;
    }

    if (!confirm("Are you sure you want to delete this book?")) return;

    try {
      await deleteBook(id);
      toast.success("Book deleted");
      loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete book");
    }
  };

  // 🔹 Filter
  const filtered = Array.isArray(books)
    ? books.filter((b) =>
      (
        b?.title ||
        b?.author ||
        b?.category ||
        b?.storeName ||
        b?.store_name ||
        ""
      )
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    : [];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <PageHeader
        icon={Package}
        title="Inventory Control"
        description={
          loading
            ? "Fetching inventory..."
            : `Managing ${books.length} publications`
        }
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {/* CARD */}
      <Card>
        <CardContent className="p-0">
          {/* SEARCH BAR */}
          <div className="p-6 border-b flex flex-col md:flex-row justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inventory..."
                className="pl-9 h-11"
              />
            </div>

            <Badge variant="outline" className="px-4 py-1">{filtered.length} volumes</Badge>
          </div>

          {/* CONTENT */}
          {loading ? (
            <TableSkeleton columns={5} rows={6} />
          ) : filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Highlights</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((book) => {
                  if (!book?.id) return null;

                  return (
                    <TableRow key={book.id} className="hover:bg-muted/30">
                      {/* BOOK */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-14 bg-muted rounded overflow-hidden flex-shrink-0 border border-border/40">
                             <img
                                src={book?.coverImage || "/placeholder-book.png"}
                                className="w-full h-full object-cover"
                              />
                          </div>
                          <div>
                            <p className="font-medium">
                              {book?.title || "Untitled"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {book?.author || "Anonymous"}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* STORE */}
                      <TableCell>
                        <span className="font-medium text-xs">
                          {book?.storeName || "Unknown"}
                        </span>
                      </TableCell>

                      {/* CATEGORY */}
                      <TableCell>
                        <Badge variant="secondary" className="px-3 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider">
                          {book?.category === "unknown" ? "General" : (book?.category || "General")}
                        </Badge>
                      </TableCell>

                      {/* STATUS */}
                      <TableCell>
                        <div className="flex gap-2 flex-wrap">
                          {book?.isFeatured && (
                            <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Featured</Badge>
                          )}
                          {book?.isTrending && (
                            <Badge className="bg-primary/10 text-primary border-primary/20">
                              Trending
                            </Badge>
                          )}
                          {!book?.isFeatured && !book?.isTrending && (
                             <span className="text-muted-foreground text-xs">—</span>
                          )}
                        </div>
                      </TableCell>

                      {/* ACTIONS */}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-lg hover:bg-muted">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end" className="rounded-xl">
                            {book?.id && (
                              <DropdownMenuItem asChild>
                                <Link href={`/books/${book.id}`} className="cursor-pointer">
                                  <ExternalLink className="mr-2 w-4 h-4" />
                                  View Public
                                </Link>
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => toggleFeatured(book)}
                              className="cursor-pointer"
                            >
                              {book?.isFeatured ? (
                                <XCircle className="mr-2 w-4 h-4" />
                              ) : (
                                <CheckCircle2 className="mr-2 w-4 h-4" />
                              )}
                              {book?.isFeatured
                                ? "Unfeature"
                                : "Feature"}
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => {
                                if (!book?.id) return;
                                handleDelete(String(book.id));
                              }}
                              className="text-destructive cursor-pointer"
                            >
                              <Trash2 className="mr-2 w-4 h-4" />
                              Delete Permanent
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
            <div className="p-10">
              <EmptyState
                icon={Package}
                title="No books found"
                description="Try adjusting your search or add new books."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}