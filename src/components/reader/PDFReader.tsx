"use client";
import React, { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Minimize2, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Worker config
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFReaderProps {
  pdfUrl: string;
  chapterTitle?: string;
}

export function PDFReader({ pdfUrl, chapterTitle }: PDFReaderProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
    setError(null);
  }, []);

  const onDocumentLoadError = useCallback((err: Error) => {
    setIsLoading(false);
    setError(`Failed to load PDF: ${err.message}`);
  }, []);

  const goToPrevPage = () => setCurrentPage(p => Math.max(1, p - 1));
  const goToNextPage = () => setCurrentPage(p => Math.min(numPages, p + 1));
  const zoomIn = () => setScale(s => Math.min(2.5, s + 0.15));
  const zoomOut = () => setScale(s => Math.max(0.5, s - 0.15));
  const toggleFullscreen = () => setIsFullscreen(f => !f);

  const progress = numPages > 0 ? (currentPage / numPages) * 100 : 0;

  return (
    <div className={cn(
      "flex flex-col bg-muted/30 rounded-2xl border border-border overflow-hidden",
      isFullscreen && "fixed inset-0 z-50 rounded-none"
    )}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-card border-b border-border gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-primary shrink-0" />
          {chapterTitle && <span className="text-sm font-medium truncate">{chapterTitle}</span>}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Zoom Controls */}
          <Button variant="ghost" size="icon" onClick={zoomOut} className="h-8 w-8" title="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-xs text-muted-foreground w-12 text-center">{Math.round(scale * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={zoomIn} className="h-8 w-8" title="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </Button>

          <div className="w-px h-5 bg-border mx-1" />

          {/* Page Navigation */}
          <Button variant="ghost" size="icon" onClick={goToPrevPage} disabled={currentPage <= 1} className="h-8 w-8">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-xs font-medium min-w-[4rem] text-center">
            {isLoading ? "–" : `${currentPage} / ${numPages}`}
          </span>
          <Button variant="ghost" size="icon" onClick={goToNextPage} disabled={currentPage >= numPages} className="h-8 w-8">
            <ChevronRight className="w-4 h-4" />
          </Button>

          <div className="w-px h-5 bg-border mx-1" />

          <Button variant="ghost" size="icon" onClick={toggleFullscreen} className="h-8 w-8" title="Toggle fullscreen">
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Reading Progress */}
      {numPages > 0 && (
        <div className="px-0">
          <Progress value={progress} className="h-0.5 rounded-none" />
        </div>
      )}

      {/* PDF Viewer */}
      <div className={cn("flex-1 overflow-auto flex justify-center py-6 px-4", isFullscreen && "h-screen")}>
        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" size="sm" onClick={() => { setError(null); setIsLoading(true); }}>Retry</Button>
          </div>
        ) : (
          <div className="relative">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-10 bg-background/50 rounded-xl">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Loading PDF...</p>
                </div>
              </div>
            )}
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading=""
              className="shadow-2xl rounded-xl overflow-hidden"
            >
              <Page
                pageNumber={currentPage}
                scale={scale}
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="rounded-xl"
              />
            </Document>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="flex items-center justify-center gap-4 px-4 py-3 border-t border-border bg-card">
        <Button variant="outline" size="sm" onClick={goToPrevPage} disabled={currentPage <= 1} className="gap-1.5">
          <ChevronLeft className="w-4 h-4" /> Previous
        </Button>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: Math.min(numPages, 7) }).map((_, i) => {
            const page = i + 1;
            return (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  currentPage === page ? "bg-primary w-4" : "bg-muted-foreground/30 hover:bg-muted-foreground/60"
                )}
              />
            );
          })}
          {numPages > 7 && <span className="text-xs text-muted-foreground">...</span>}
        </div>
        <Button variant="outline" size="sm" onClick={goToNextPage} disabled={currentPage >= numPages} className="gap-1.5">
          Next <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
