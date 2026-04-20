"use client";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page-header";
import { ShieldCheck, Clock, CheckCircle, XCircle, BookOpen, Eye } from "lucide-react";
import toast from "react-hot-toast";

interface ContentItem {
  id: string;
  type: "book";
  title: string;
  author: string;
  store: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
}

const initialContent: ContentItem[] = [
  { id: "c1", type: "book", title: "The Hidden Path", author: "James Lee", store: "PageTurner Books", submittedAt: "2024-03-20", status: "pending" },
  { id: "c3", type: "book", title: "Ocean of Stars", author: "Emma Rodriguez", store: "The Fantasy Vault", submittedAt: "2024-03-18", status: "pending" },
  { id: "c5", type: "book", title: "The Lost Garden", author: "Alex Morrison", store: "PageTurner Books", submittedAt: "2024-03-16", status: "rejected" },
];

export default function AdminContentPage() {
  const [content, setContent] = useState<ContentItem[]>(initialContent);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const updateStatus = (id: string, status: "approved" | "rejected") => {
    if (!id) return;
    setContent(prev => Array.isArray(prev) ? prev.map(c => c?.id === id ? { ...c, status } : c) : []);
    toast.success(`Content ${status}`);
  };

  const pending = Array.isArray(content) ? content.filter(c => c?.status === "pending") : [];
  const approved = Array.isArray(content) ? content.filter(c => c?.status === "approved") : [];
  const rejected = Array.isArray(content) ? content.filter(c => c?.status === "rejected") : [];

  const statusBadge = (status: string) => {
    if (status === "approved") return <Badge variant="outline" className="text-[10px] font-bold border-emerald-500/30 text-emerald-500 bg-emerald-500/5 uppercase tracking-widest px-2 py-0.5 gap-1"><CheckCircle className="w-3 h-3" /> Approved</Badge>;
    if (status === "rejected") return <Badge variant="outline" className="text-[10px] font-bold border-destructive/30 text-destructive bg-destructive/5 uppercase tracking-widest px-2 py-0.5 gap-1"><XCircle className="w-3 h-3" /> Rejected</Badge>;
    return <Badge variant="outline" className="text-[10px] font-bold border-amber-500/30 text-amber-500 bg-amber-500/5 uppercase tracking-widest px-2 py-0.5 gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
  };

  const previewItem = previewId ? content.find(c => c.id === previewId) : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        icon={ShieldCheck}
        title="Verification Queue"
        description="Reviewing and authorizing incoming publications"
        action={
          <Badge variant="outline" className="text-[10px] font-bold border-primary/20 text-primary bg-primary/5 px-3 py-1 uppercase tracking-widest">
            {pending.length} Critical Reviews
          </Badge>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-border/40 shadow-sm rounded-2xl overflow-hidden group">
          <CardContent className="p-6 flex items-center gap-4 bg-muted/5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <Clock className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{pending.length}</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pending Review</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/40 shadow-sm rounded-2xl overflow-hidden group">
          <CardContent className="p-6 flex items-center gap-4 bg-muted/5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{approved.length}</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Authorized</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/40 shadow-sm rounded-2xl overflow-hidden group">
          <CardContent className="p-6 flex items-center gap-4 bg-muted/5">
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <XCircle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{rejected.length}</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Declined</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {Array.isArray(content) && content.map(item => {
          if (!item?.id) return null;
          return (
            <Card key={item.id} className="border-border/50 hover:border-primary/30 transition-all duration-300 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-primary/5 bg-card group">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border border-border/60 shadow-sm bg-primary/10">
                      <BookOpen className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <p className="font-bold text-sm tracking-tight">{item?.title || "Untitled"}</p>
                        <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5">
                          Physical Copy
                        </Badge>
                        {statusBadge(item?.status || "pending")}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                        <span>{item?.author || "Anonymous"}</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span>{item?.store || "Unknown Merchant"}</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span>{item?.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : "Pending"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 shrink-0">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted" onClick={() => setPreviewId(item.id)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    {item?.status === "pending" && (
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="default" className="h-9 px-4 font-bold text-[11px] uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/10 bg-emerald-600 hover:bg-emerald-700 border-none transition-all hover:scale-[1.02]" onClick={() => updateStatus(item.id, "approved")}>
                          Authorize
                        </Button>
                        <Button size="sm" variant="outline" className="h-9 px-4 font-bold text-[11px] uppercase tracking-wider rounded-xl border-destructive/20 text-destructive hover:bg-destructive/5 transition-all hover:scale-[1.02]" onClick={() => updateStatus(item.id, "rejected")}>
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewId} onOpenChange={() => setPreviewId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Content Preview</DialogTitle></DialogHeader>
          {previewItem && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Title: </span><strong>{previewItem.title}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Author: </span><strong>{previewItem.author}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Type: </span><Badge variant="secondary" className="text-xs">{previewItem.type}</Badge></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Store: </span><strong>{previewItem?.store || "Unknown"}</strong></div>
              </div>
              {previewItem?.status === "pending" && (
                <DialogFooter className="gap-2 mt-2">
                  <Button variant="outline" className="border-emerald-500/50 text-emerald-500" onClick={() => { updateStatus(previewItem.id, "approved"); setPreviewId(null); }}>
                    <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                  </Button>
                  <Button variant="outline" className="border-destructive/50 text-destructive" onClick={() => { updateStatus(previewItem.id, "rejected"); setPreviewId(null); }}>
                    <XCircle className="w-4 h-4 mr-1.5" /> Reject
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
