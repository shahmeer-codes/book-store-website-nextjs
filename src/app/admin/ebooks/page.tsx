"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { ChapterCard } from "@/components/chapters/ChapterCard";
import { getEbooks, getChaptersByEbookId } from "@/utils/mockData";
import { FileText, Search, MoreHorizontal, Trash2, Eye, Layers } from "lucide-react";

export default function AdminEbooksPage() {
  const ebooks = getEbooks();
  const [search, setSearch] = useState("");
  const [viewEbook, setViewEbook] = useState<string | null>(null);

  const filtered = ebooks.filter(b => !search || b.title.toLowerCase().includes(search.toLowerCase()));
  const viewedEbook = viewEbook ? ebooks.find(b => b.id === viewEbook) : null;
  const viewedChapters = viewEbook ? getChaptersByEbookId(viewEbook) : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><FileText className="w-6 h-6 text-amber-500" /> eBook Management</h1>
        <p className="text-muted-foreground text-sm mt-1">{ebooks.length} free eBooks on platform</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search eBooks..." className="pl-9 h-9" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>eBook</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Chapters</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(book => {
                const chapters = getChaptersByEbookId(book.id);
                return (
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
                    <TableCell>
                      <Badge variant="info" className="text-xs gap-1">
                        <Layers className="w-3 h-3" /> {chapters.length} ch.
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">⭐ {book.rating}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setViewEbook(book.id)}>
                            <Eye className="w-3.5 h-3.5 mr-2" /> View Chapters
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive">
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove eBook
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Chapter Viewer Dialog */}
      <Dialog open={!!viewEbook} onOpenChange={() => setViewEbook(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Layers className="w-4 h-4" /> {viewedEbook?.title} — Chapters
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {viewedChapters.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No chapters uploaded</p>
            ) : (
              viewedChapters.map(ch => (
                <ChapterCard key={ch.id} chapter={ch} ebookId={viewedEbook?.id || ""} />
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
