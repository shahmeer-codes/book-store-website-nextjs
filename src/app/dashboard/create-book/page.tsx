"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { ImageUpload } from "@/components/ui/image-upload";
import { createBook } from "@/services/bookService";
import { BookOpen, CheckCircle, ArrowLeft, ArrowRight, Loader2, Sparkles, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const categories = [
  "Fiction", "Non-Fiction", "Science", "History", "Technology",
  "Self-Help", "Biography", "Romance", "Mystery", "Fantasy",
];
const steps = ["Book Details", "Cover Image", "Publish"];

export default function CreateBookPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: "", author: "", description: "", price: "", category: "", stock: "",
    cover_image: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [publishing, setPublishing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [newBookId, setNewBookId] = useState<string | null>(null);

  const validateStep0 = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.author.trim()) errs.author = "Author name is required";
    if (!form.price) errs.price = "Price is required";
    else if (parseFloat(form.price) < 0) errs.price = "Price must be positive";
    if (!form.category) errs.category = "Please select a category";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 0 && !validateStep0()) return;
    setStep(s => s + 1);
  };

  const handleCreate = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (!form.price) { toast.error("Price is required"); return; }
    if (!form.category) { toast.error("Please select a category"); return; }

    try {
      setPublishing(true)
      // Create book
      const book = await createBook({
        title: form.title.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price),
        author: form.author.trim(),
        category: form.category,
        cover_image: form.cover_image,
        type: "physical",
        stock: form.stock ? parseInt(form.stock) : 0
      });

      setNewBookId(String(book.id));
      setIsDone(true);
      toast.success("Book listed successfully! 🎉");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg ?? "Failed to publish book");
    } finally {
      setPublishing(false);
    }
  };

  if (isDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24  gap-5 text-center animate-fade-in">
        <div className="w-20 h-20 bg-emerald-500/15 rounded-full flex items-center justify-center animate-fade-in-scale">
          <CheckCircle className="w-10 h-10 text-emerald-500" />
        </div>
        <div>
          <h2 className="font-display font-bold text-2xl tracking-tight mb-1.5">Book Listed!</h2>
          <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
            Your book is now live in the marketplace. Readers can discover and purchase it.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => {
            setIsDone(false); setStep(0);
            setForm({ title: "", author: "", description: "", price: "", category: "", stock: "", cover_image: "" });
            setErrors({});
          }}>
            Add Another Book
          </Button>
          <Button variant="gradient" onClick={() => newBookId ? router.push(`/books/${newBookId}`) : router.push("/books")}>
            View in Store
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pt-10">
      <div className="bg-background border-b border-border/40 pb-8 mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
            <Plus className="w-5 h-5 text-primary" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Marketplace Asset
          </div>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Add a New Book</h1>
        <p className="text-muted-foreground text-sm font-medium">List a physical publication in your global store</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-10">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div className={cn("flex items-center gap-2 text-sm font-medium", i <= step ? "text-foreground" : "text-muted-foreground/50")}>
              <div className={cn(
                "w-10 h-10 rounded-[1.25rem] flex items-center justify-center text-xs font-bold transition-all duration-500",
                i < step ? "bg-emerald-500 text-white rotate-[360deg]" : i === step ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-110" : "bg-muted text-muted-foreground"
              )}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className="hidden sm:block font-bold uppercase tracking-widest text-[10px]">{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn("flex-1 h-1 rounded-full transition-colors duration-500 mx-2", i < step ? "bg-emerald-500" : "bg-border/60")} />
            )}
          </React.Fragment>
        ))}
      </div>

      <Card className="border-border/60 shadow-xl p-5 shadow-primary/5 rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-8">
          {step === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField label="Title" required error={errors.title}>
                  <Input
                    value={form.title}
                    onChange={e => { setForm({ ...form, title: e.target.value }); setErrors(p => ({ ...p, title: "" })); }}
                    placeholder="e.g. Beyond the Horizon"
                    className="h-12 rounded-xl"
                  />
                </FormField>
                <FormField label="Author" required error={errors.author}>
                  <Input
                    value={form.author}
                    onChange={e => { setForm({ ...form, author: e.target.value }); setErrors(p => ({ ...p, author: "" })); }}
                    placeholder="e.g. Dr. Elias Vance"
                    className="h-12 rounded-xl"
                  />
                </FormField>
              </div>
              <FormField label="Description" hint="Tell readers about the core narrative or value.">
                <Textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide a compelling description of the publication..."
                  rows={4}
                  className="rounded-xl resize-none"
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField label="Price ($)" required error={errors.price}>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={e => { setForm({ ...form, price: e.target.value }); setErrors(p => ({ ...p, price: "" })); }}
                    placeholder="29.99"
                    min="0"
                    step="0.01"
                    className="h-12 rounded-xl"
                  />
                </FormField>
                <FormField label="Inventory Count" hint="Units available for dispatch.">
                  <Input
                    type="number"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })}
                    placeholder="150"
                    min="0"
                    className="h-12 rounded-xl"
                  />
                </FormField>
              </div>
              <FormField label="Category" required error={errors.category}>
                <div className="flex flex-wrap gap-2 pt-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setForm({ ...form, category: cat }); setErrors(p => ({ ...p, category: "" })); }}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all duration-300",
                        form.category === cat
                          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105"
                          : "border-border/60 hover:border-primary/40 text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </FormField>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-6">
                <h3 className="text-xl font-extrabold tracking-tight mb-2">Cover Visualization</h3>
                <p className="text-xs text-muted-foreground">Upload a high-fidelity cover for better marketplace conversion.</p>
              </div>

              <ImageUpload
                value={form.cover_image}
                onChange={(url) => setForm({ ...form, cover_image: url })}
                label="Book Cover"
                folder="bookvault/books"
              />

              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                <p className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" /> High Quality Recommended
                </p>
                <p className="text-xs text-muted-foreground mt-1 font-medium">Use portrait aspect ratio (2:3) for best appearance across devices.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-fade-in">
              <div className="text-center">
                <h3 className="text-xl font-extrabold tracking-tight mb-2">Final Validation</h3>
                <p className="text-xs text-muted-foreground">Verify your asset details before global deployment.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-border/40 bg-muted/5 p-4 rounded-2xl">
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-border/40 pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Asset Identity</span>
                      <Badge variant="outline" className="text-[9px] uppercase">{form.category || "Uncategorized"}</Badge>
                    </div>
                    <p className="font-extrabold tracking-tight text-lg">{form.title}</p>
                    <p className="text-xs font-medium text-muted-foreground">by {form.author}</p>
                  </div>
                </Card>

                <Card className="border-border/40 bg-muted/5 p-4 rounded-2xl">
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-border/40 pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Fiscal & Stock</span>
                      <span className="text-emerald-500 font-black tracking-tight text-sm">${form.price}</span>
                    </div>
                    <p className="text-sm font-bold">Inventory Units</p>
                    <p className="text-xs text-muted-foreground">{form.stock || "0"} volumes ready for dispatch</p>
                  </div>
                </Card>

                {form.cover_image && (
                  <Card className="border-border/40 bg-muted/5 p-3 rounded-2xl col-span-1 md:col-span-2 flex items-center gap-4">
                    <div className="relative w-12 h-16 rounded-lg overflow-hidden border border-border/60">
                      <img src={form.cover_image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest">Cover Synchronized</p>
                      <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-1">✓ Cloudinary Secure Link Ready</p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6">
        <Button
          variant="outline"
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          className="h-12 px-8 rounded-xl gap-3 font-bold text-xs uppercase tracking-widest border-border/60 hover:bg-muted"
        >
          <ArrowLeft className="w-4 h-4" /> Sequential Back
        </Button>

        {step < steps.length - 1 ? (
          <Button
            variant="gradient"
            onClick={handleNext}
            className="h-12 px-8 rounded-xl gap-3 font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20"
          >
            Advance Step <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="gradient"
            onClick={handleCreate}
            disabled={publishing}
            className="h-12 px-10 rounded-xl gap-3 font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20"
          >
            {publishing ? <><Loader2 className="w-4 h-4 animate-spin" /> Synchronizing...</> : <><BookOpen className="w-4 h-4" /> Deploy Publication</>}
          </Button>
        )}
      </div>
    </div>
  );
}
