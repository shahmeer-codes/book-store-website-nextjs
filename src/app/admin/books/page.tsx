"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { mockBooks } from "@/utils/mockData";
import { formatPrice } from "@/utils/formatDate";
import { BookOpen, Search, MoreHorizontal, Trash2, Eye, Edit, Package } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminBooksPage() {
  const [books, setBooks] = useState(mockBooks.filter(b => b.type === "physical"));
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = books.filter(b => !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()));

  const deleteBook = (id: string) => {
    setBooks(prev => prev.filter(b => b.id !== id));
    setDeleteId(null);
    toast.success("Book removed from platform");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><Package className="w-6 h-6 text-brand-500" /> Book Management</h1>
        <p className="text-muted-foreground text-sm mt-1">{books.length} physical books listed</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search books..." className="pl-9 h-9" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(book => (
                <TableRow key={book.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="relative w-8 h-11 rounded overflow-hidden shrink-0">
                        <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="32px" />
                      </div>
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{book.title}</p>
                        <p className="text-xs text-muted-foreground">{book.author}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="text-xs">{book.category}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{book.storeName}</TableCell>
                  <TableCell className="text-sm font-medium">{formatPrice(book.price)}</TableCell>
                  <TableCell className="text-sm">⭐ {book.rating}</TableCell>
                  <TableCell>
                    <Badge variant={book.stock && book.stock > 10 ? "success" : "warning"} className="text-xs">
                      {book.stock ?? "—"} left
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="w-3.5 h-3.5 mr-2" /> View Listing</DropdownMenuItem>
                        <DropdownMenuItem><Edit className="w-3.5 h-3.5 mr-2" /> Edit Book</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setDeleteId(book.id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove Book
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Remove Book</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will remove this book listing from the marketplace.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteBook(deleteId)}>Remove Book</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
