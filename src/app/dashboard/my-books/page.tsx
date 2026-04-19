"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mockBooks } from "@/utils/mockData";
import { formatPrice } from "@/utils/formatDate";
import { BookMarked, Edit, Trash2, Plus, Star, Package, BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export default function MyBooksPage() {
  const [books, setBooks] = useState(mockBooks.filter(b => b.storeId === "s1"));
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setBooks(prev => prev.filter(b => b.id !== id));
    setDeleteId(null);
    toast.success("Book removed successfully");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-blue-500" /> My Books
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{books.length} listing{books.length !== 1 ? "s" : ""} in your store</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/dashboard/create-ebook"><BookOpen className="w-4 h-4 mr-1.5" /> Add eBook</Link></Button>
          <Button variant="gradient" asChild><Link href="/dashboard/create-book"><Plus className="w-4 h-4 mr-1.5" /> Add Book</Link></Button>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border rounded-2xl">
          <BookMarked className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="font-semibold text-xl mb-2">No books yet</h3>
          <Button variant="gradient" asChild><Link href="/dashboard/create-book">Add Your First Book</Link></Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {books.map(book => (
            <Card key={book.id} className="card-hover">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="relative w-16 h-20 rounded-lg overflow-hidden shrink-0">
                    <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="64px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold line-clamp-1">{book.title}</h3>
                        <p className="text-sm text-muted-foreground">{book.author}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(book.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <Badge variant={book.type === "ebook" ? "success" : "secondary"} className="text-xs">
                        {book.type === "ebook" ? <BookOpen className="w-3 h-3 mr-1" /> : <Package className="w-3 h-3 mr-1" />}
                        {book.type === "ebook" ? "eBook" : "Physical"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">{book.category}</Badge>
                      <div className="flex items-center gap-1 text-xs">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{book.rating}</span>
                      </div>
                      <span className={cn("text-sm font-bold", book.price === 0 ? "text-emerald-500" : "")}>
                        {formatPrice(book.price)}
                      </span>
                      {book.stock !== undefined && (
                        <span className="text-xs text-muted-foreground">{book.stock} in stock</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Book</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to remove this book? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete Book</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
