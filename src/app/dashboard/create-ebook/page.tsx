"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categories } from "@/utils/mockData";
import { Plus, Trash2, FileText, BookOpen, CheckCircle, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface ChapterForm {
  id: string;
  title: string;
  summary: string;
  pdfFile: string | null;
}

export default function CreateEbookPage() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [chapters, setChapters] = useState<ChapterForm[]>([
    { id: "1", title: "", summary: "", pdfFile: null },
  ]);
  const [isDone, setIsDone] = useState(false);

  const addChapter = () => {
    setChapters(prev => [...prev, { id: Date.now().toString(), title: "", summary: "", pdfFile: null }]);
  };

  const removeChapter = (id: string) => {
    if (chapters.length === 1) { toast.error("eBook must have at least one chapter"); return; }
    setChapters(prev => prev.filter(c => c.id !== id));
  };

  const updateChapter = (id: string, field: keyof ChapterForm, value: string) => {
    setChapters(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handlePublish = () => {
    if (!title) { toast.error("eBook title is required"); return; }
    if (chapters.some(c => !c.title)) { toast.error("All chapters must have a title"); return; }
    setIsDone(true);
    toast.success("eBook published! 🎉");
  };

  if (isDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center animate-fade-in">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="font-display font-bold text-2xl">eBook Published!</h2>
        <p className="text-muted-foreground">{chapters.length} chapters uploaded. Readers can now access your eBook for free.</p>
        <Button variant="gradient" onClick={() => { setIsDone(false); setTitle(""); setChapters([{ id: "1", title: "", summary: "", pdfFile: null }]); }}>
          Create Another eBook
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl mb-1 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-500" /> Create eBook
        </h1>
        <p className="text-muted-foreground text-sm">Upload a structured chapter-based eBook. PDFs are stored on Cloudinary.</p>
      </div>

      {/* eBook Metadata */}
      <Card>
        <CardHeader><CardTitle className="text-base">eBook Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Title <span className="text-destructive">*</span></Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="eBook title" />
            </div>
            <div className="space-y-1.5">
              <Label>Author</Label>
              <Input value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author name" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <textarea
              value={description} onChange={e => setDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              rows={3} placeholder="Describe your eBook..."
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium border transition-all", category === cat ? "bg-emerald-500 text-white border-emerald-500" : "border-border hover:border-emerald-500/50")}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chapters */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Chapters
              <Badge variant="secondary" className="text-xs">{chapters.length}</Badge>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">Each chapter is a separate PDF uploaded to Cloudinary</p>
          </div>
          <Button variant="outline" size="sm" onClick={addChapter} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Chapter
          </Button>
        </div>

        <div className="space-y-4">
          {chapters.map((ch, idx) => (
            <Card key={ch.id} className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Chapter Title <span className="text-destructive">*</span></Label>
                        <Input
                          value={ch.title} onChange={e => updateChapter(ch.id, "title", e.target.value)}
                          placeholder={`Chapter ${idx + 1} title`} className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Optional Summary</Label>
                        <Input
                          value={ch.summary} onChange={e => updateChapter(ch.id, "summary", e.target.value)}
                          placeholder="Brief summary..." className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    {/* PDF Upload */}
                    <div
                      className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border hover:border-primary/50 cursor-pointer hover:bg-accent/30 transition-all"
                      onClick={() => toast(`PDF upload ready — add Cloudinary keys to enable`, { icon: "📄" })}
                    >
                      <Upload className="w-4 h-4 text-muted-foreground" />
                      <div className="text-xs">
                        <p className="font-medium">{ch.pdfFile ? `${ch.pdfFile}.pdf` : "Upload chapter PDF"}</p>
                        <p className="text-muted-foreground">Click to upload → stores on Cloudinary</p>
                      </div>
                      <Badge variant="outline" className="ml-auto text-[10px]">PDF</Badge>
                    </div>
                  </div>
                  <button onClick={() => removeChapter(ch.id)} className="text-muted-foreground hover:text-destructive transition-colors shrink-0 mt-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Cloudinary note */}
        <div className="mt-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
            ☁️ PDFs are uploaded to Cloudinary. Add <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and API keys to <code>.env.local</code> to enable real uploads.
          </p>
        </div>
      </div>

      <Button variant="gradient" className="w-full h-12 text-base font-semibold gap-2" onClick={handlePublish}>
        <BookOpen className="w-5 h-5" /> Publish eBook ({chapters.length} chapter{chapters.length !== 1 ? "s" : ""})
      </Button>
    </div>
  );
}
