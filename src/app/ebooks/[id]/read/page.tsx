"use client";
import React, { useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PDFReader } from "@/components/reader/PDFReader";
import { ChapterCard } from "@/components/chapters/ChapterCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getBookById, getChaptersByEbookId } from "@/utils/mockData";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, List, X, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

function ReaderClient({ bookId, chapterId }: { bookId: string; chapterId?: string }) {
  const book = getBookById(bookId);
  if (!book || book.type !== "ebook") notFound();

  const chapters = getChaptersByEbookId(bookId);
  const [activeChapterId, setActiveChapterId] = useState(chapterId || chapters[0]?.id);
  const [showSidebar, setShowSidebar] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);

  const activeChapter = chapters.find(c => c.id === activeChapterId) || chapters[0];
  const activeIdx = chapters.findIndex(c => c.id === activeChapterId);
  const prevChapter = chapters[activeIdx - 1];
  const nextChapter = chapters[activeIdx + 1];
  const progress = chapters.length > 0 ? ((activeIdx + 1) / chapters.length) * 100 : 0;

  if (!activeChapter) return <div className="flex items-center justify-center h-screen"><p>No chapters available</p></div>;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div className={cn(
        "flex flex-col border-r border-border bg-card transition-all duration-300 shrink-0",
        showSidebar ? "w-72" : "w-0 overflow-hidden"
      )}>
        <div className="p-4 border-b border-border">
          <Link href={`/ebooks/${bookId}`} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to eBook
          </Link>
          <h2 className="font-display font-bold text-sm leading-snug line-clamp-2 mb-2">{book.title}</h2>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Chapter {activeIdx + 1} of {chapters.length}</span>
            <span className="text-xs font-medium text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
        <ScrollArea className="flex-1 p-3">
          <div className="space-y-1.5">
            {chapters.map((ch, idx) => (
              <div key={ch.id} onClick={() => setActiveChapterId(ch.id)}>
                <ChapterCard chapter={ch} ebookId={bookId} isActive={ch.id === activeChapterId} isCompleted={idx < activeIdx} />
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Reader */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowSidebar(!showSidebar)}>
              {showSidebar ? <X className="w-4 h-4" /> : <List className="w-4 h-4" />}
            </Button>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium truncate max-w-xs hidden sm:block">{book.title}</span>
            </div>
            {activeChapter && <Badge variant="secondary" className="text-xs">Ch. {activeChapter.chapterNumber}: {activeChapter.title}</Badge>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => { setBookmarked(!bookmarked); toast(bookmarked ? "Bookmark removed" : "Chapter bookmarked!", { icon: bookmarked ? "🗑️" : "🔖" }); }}
            >
              <Bookmark className={cn("w-4 h-4", bookmarked && "fill-primary text-primary")} />
            </Button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-hidden p-4">
          <PDFReader pdfUrl={activeChapter.pdfUrl} chapterTitle={activeChapter.title} />
        </div>

        {/* Bottom Chapter Nav */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card/80 backdrop-blur-sm shrink-0">
          <Button
            variant="outline"
            size="sm"
            disabled={!prevChapter}
            onClick={() => prevChapter && setActiveChapterId(prevChapter.id)}
            className="gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Chapter
          </Button>
          <span className="text-xs text-muted-foreground hidden sm:block">
            Chapter {activeIdx + 1} / {chapters.length}
          </span>
          <Button
            variant="gradient"
            size="sm"
            disabled={!nextChapter}
            onClick={() => nextChapter && setActiveChapterId(nextChapter.id)}
            className="gap-1.5"
          >
            Next Chapter <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function EbookReaderPage({ params, searchParams }: { params: { id: string }; searchParams: { chapter?: string } }) {
  return <ReaderClient bookId={params.id} chapterId={searchParams.chapter} />;
}
