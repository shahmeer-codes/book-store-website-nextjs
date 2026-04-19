"use client";
import React from "react";
import Link from "next/link";
import { FileText, Clock, ChevronRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Chapter } from "@/utils/mockData";

interface ChapterCardProps {
  chapter: Chapter;
  ebookId: string;
  isActive?: boolean;
  isCompleted?: boolean;
}

export function ChapterCard({ chapter, ebookId, isActive = false, isCompleted = false }: ChapterCardProps) {
  return (
    <Link href={`/ebooks/${ebookId}/read?chapter=${chapter.id}`}>
      <div className={cn(
        "group flex items-start gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer",
        isActive
          ? "border-primary bg-primary/10"
          : "border-border bg-card hover:border-primary/50 hover:bg-accent/50"
      )}>
        {/* Chapter Number */}
        <div className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs transition-colors",
          isActive ? "bg-primary text-primary-foreground" :
          isCompleted ? "bg-emerald-500/20 text-emerald-500" :
          "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
        )}>
          {isCompleted ? "✓" : chapter.chapterNumber}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={cn(
            "text-sm font-semibold leading-snug mb-0.5 line-clamp-1 transition-colors",
            isActive ? "text-primary" : "group-hover:text-primary"
          )}>
            {chapter.title}
          </p>
          {chapter.summary && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-1.5">
              {chapter.summary}
            </p>
          )}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">{chapter.duration}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <FileText className="w-3 h-3" />
              <span className="text-[10px]">PDF</span>
            </div>
          </div>
        </div>

        <ChevronRight className={cn(
          "w-4 h-4 shrink-0 mt-1 transition-all",
          isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5"
        )} />
      </div>
    </Link>
  );
}
