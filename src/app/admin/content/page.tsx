"use client";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ShieldCheck, Clock, CheckCircle, XCircle, BookOpen, FileText, Eye } from "lucide-react";
import toast from "react-hot-toast";

interface ContentItem {
  id: string;
  type: "book" | "ebook";
  title: string;
  author: string;
  store: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
}

const initialContent: ContentItem[] = [
  { id: "c1", type: "book", title: "The Hidden Path", author: "James Lee", store: "PageTurner Books", submittedAt: "2024-03-20", status: "pending" },
  { id: "c2", type: "ebook", title: "Advanced Python Programming", author: "Sarah Kim", store: "Knowledge Harbor", submittedAt: "2024-03-19", status: "pending" },
  { id: "c3", type: "book", title: "Ocean of Stars", author: "Emma Rodriguez", store: "The Fantasy Vault", submittedAt: "2024-03-18", status: "pending" },
  { id: "c4", type: "ebook", title: "Mindful Leadership", author: "Daniel Park", store: "MindfulReads", submittedAt: "2024-03-17", status: "approved" },
  { id: "c5", type: "book", title: "The Lost Garden", author: "Alex Morrison", store: "PageTurner Books", submittedAt: "2024-03-16", status: "rejected" },
];

export default function AdminContentPage() {
  const [content, setContent] = useState<ContentItem[]>(initialContent);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const updateStatus = (id: string, status: "approved" | "rejected") => {
    setContent(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    toast.success(`Content ${status}`);
  };

  const pending = content.filter(c => c.status === "pending");
  const approved = content.filter(c => c.status === "approved");
  const rejected = content.filter(c => c.status === "rejected");

  const statusBadge = (status: string) => {
    if (status === "approved") return <Badge variant="success" className="text-xs gap-1"><CheckCircle className="w-3 h-3" /> Approved</Badge>;
    if (status === "rejected") return <Badge variant="destructive" className="text-xs gap-1"><XCircle className="w-3 h-3" /> Rejected</Badge>;
    return <Badge variant="warning" className="text-xs gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
  };

  const previewItem = previewId ? content.find(c => c.id === previewId) : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-brand-500" /> Content Approval Queue</h1>
        <p className="text-muted-foreground text-sm mt-1">Review and approve or reject submitted content</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 flex items-center gap-3"><Clock className="w-8 h-8 text-amber-500/50" /><div><p className="text-2xl font-bold">{pending.length}</p><p className="text-xs text-muted-foreground">Pending Review</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><CheckCircle className="w-8 h-8 text-emerald-500/50" /><div><p className="text-2xl font-bold">{approved.length}</p><p className="text-xs text-muted-foreground">Approved</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><XCircle className="w-8 h-8 text-destructive/50" /><div><p className="text-2xl font-bold">{rejected.length}</p><p className="text-xs text-muted-foreground">Rejected</p></div></CardContent></Card>
      </div>

      {/* Queue */}
      <div className="space-y-3">
        {content.map(item => (
          <Card key={item.id} className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.type === "ebook" ? "bg-emerald-500/10" : "bg-blue-500/10"}`}>
                    {item.type === "ebook" ? <FileText className="w-4 h-4 text-emerald-500" /> : <BookOpen className="w-4 h-4 text-blue-500" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{item.title}</p>
                      <Badge variant={item.type === "ebook" ? "success" : "info"} className="text-[10px]">
                        {item.type === "ebook" ? "eBook" : "Physical"}
                      </Badge>
                      {statusBadge(item.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">by {item.author} · {item.store}</p>
                    <p className="text-xs text-muted-foreground">Submitted {new Date(item.submittedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setPreviewId(item.id)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  {item.status === "pending" && (
                    <>
                      <Button size="sm" variant="outline" className="h-8 gap-1.5 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10 text-xs" onClick={() => updateStatus(item.id, "approved")}>
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10 text-xs" onClick={() => updateStatus(item.id, "rejected")}>
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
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
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Store: </span><strong>{previewItem.store}</strong></div>
              </div>
              {previewItem.status === "pending" && (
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
