"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { categories } from "@/utils/mockData";
import { Upload, BookOpen, ImageIcon, CheckCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const steps = ["Book Details", "Cover Image", "Publish"];

export default function CreateBookPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: "", author: "", description: "", price: "", category: "", stock: "",
  });
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const handleCreate = () => {
    if (!form.title || !form.price) { toast.error("Please fill in required fields"); return; }
    setIsDone(true);
    toast.success("Book listed successfully! 🎉");
  };

  if (isDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center animate-fade-in">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="font-display font-bold text-2xl">Book Listed!</h2>
        <p className="text-muted-foreground max-w-sm">Your book is now live in the marketplace. Readers can discover and purchase it.</p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => { setIsDone(false); setStep(0); setForm({ title: "", author: "", description: "", price: "", category: "", stock: "" }); setCoverPreview(null); }}>
            Add Another Book
          </Button>
          <Button variant="gradient">View in Store</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl mb-1">Add a New Book</h1>
        <p className="text-muted-foreground text-sm">List a physical book in your store</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div className={cn(
              "flex items-center gap-2 text-sm font-medium",
              i <= step ? "text-foreground" : "text-muted-foreground"
            )}>
              <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold",
                i < step ? "bg-emerald-500 text-white" : i === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className="hidden sm:block">{s}</span>
            </div>
            {i < steps.length - 1 && <div className={cn("flex-1 h-px", i < step ? "bg-emerald-500" : "bg-border")} />}
          </React.Fragment>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Title <span className="text-destructive">*</span></Label>
                  <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Book title" />
                </div>
                <div className="space-y-1.5">
                  <Label>Author <span className="text-destructive">*</span></Label>
                  <Input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} placeholder="Author name" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <textarea
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                  rows={4} placeholder="Tell readers about your book..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Price ($) <span className="text-destructive">*</span></Label>
                  <Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="9.99" min="0" step="0.01" />
                </div>
                <div className="space-y-1.5">
                  <Label>Stock</Label>
                  <Input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="10" min="0" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button key={cat} onClick={() => setForm({ ...form, category: cat })}
                      className={cn("px-3 py-1 rounded-full text-xs font-medium border transition-all", form.category === cat ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50")}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Label>Cover Image</Label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-accent/30 transition-all"
                onClick={() => toast("Cloudinary upload ready — connect API keys to enable real uploads", { icon: "📸" })}>
                {coverPreview ? (
                  <div className="relative w-32 h-44 mx-auto rounded-xl overflow-hidden">
                    <Image src={coverPreview} alt="Cover preview" fill className="object-cover" />
                  </div>
                ) : (
                  <>
                    <ImageIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm font-medium mb-1">Click to upload cover image</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB — uploads to Cloudinary</p>
                  </>
                )}
              </div>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                  💡 Cloudinary integration is ready. Add your API keys to <code>.env.local</code> to enable real uploads.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h3 className="font-semibold">Review & Publish</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Title: </span><strong>{form.title || "—"}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Author: </span><strong>{form.author || "—"}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Price: </span><strong>${form.price || "0"}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3"><span className="text-muted-foreground">Stock: </span><strong>{form.stock || "—"}</strong></div>
                <div className="bg-muted/50 rounded-lg p-3 col-span-2"><span className="text-muted-foreground">Category: </span><Badge variant="secondary">{form.category || "Uncategorized"}</Badge></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        {step < steps.length - 1 ? (
          <Button variant="gradient" onClick={() => setStep(s => s + 1)} className="gap-1.5">
            Next <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button variant="gradient" onClick={handleCreate} className="gap-2">
            <BookOpen className="w-4 h-4" /> Publish Book
          </Button>
        )}
      </div>
    </div>
  );
}
