"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Store, Users, DollarSign, Edit, Save, Package, Plus, AlertCircle } from "lucide-react";
import { getMyStore, createStore, updateStore } from "@/services/storeService";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

type MyStore = Awaited<ReturnType<typeof getMyStore>>;

const EMPTY_MONTHLY = [
  { month: "Jan", revenue: 0, books: 0, users: 0 },
  { month: "Feb", revenue: 0, books: 0, users: 0 },
  { month: "Mar", revenue: 0, books: 0, users: 0 },
];

export default function MyStorePage() {
  const [store, setStore] = useState<MyStore>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeDesc, setStoreDesc] = useState("");
  // Create store form
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchMyStore = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMyStore();
      setStore(data);
      if (data) {
        setStoreName(data?.name ?? "");
        setStoreDesc(data?.description ?? "");
      }
    } catch (err) {
      console.error("Failed to load store", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMyStore(); }, [fetchMyStore]);

  const handleSave = async () => {
    if (!store?.id) { toast.error("Store identifier missing"); return; }
    try {
      setSaving(true);
      const updated = await updateStore(String(store.id), { name: storeName, description: storeDesc });
      setStore(updated);
      setIsEditing(false);
      toast.success("Store updated successfully!");
    } catch {
      toast.error("Failed to update store");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateStore = async () => {
    if (!newName.trim()) { toast.error("Store name is required"); return; }
    try {
      setCreating(true);
      const created = await createStore({ name: newName.trim(), description: newDesc });
      setStore(created);
      setStoreName(created?.name ?? "");
      setStoreDesc(created?.description ?? "");
      setShowCreate(false);
      toast.success("Store created! 🎉");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg ?? "Failed to create store");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  // No store yet — show create form
  if (!store) {
    return (
      <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
        <div className="bg-background border-b border-border/40 pb-8 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/20 text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">
              <Store className="w-3.5 h-3.5" /> Merchant Status: Pending
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">Marketplace Onboarding</h1>
          </div>
        </div>

        <Card className="border-border/40 bg-muted/5 rounded-[3rem] overflow-hidden shadow-sm">
          <CardContent className="p-16 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-500/10 flex items-center justify-center mb-8 border border-emerald-500/20">
              <Store className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight mb-4">You don&apos;t have an active outlet</h2>
            <p className="text-muted-foreground font-medium max-w-md mb-10 italic">
              "Create your formal store to begin listing physical books and scale your reach to thousands of global readers."
            </p>
            {!showCreate ? (
              <Button size="lg" className="h-14 px-10 rounded-2xl gap-3 font-bold text-sm bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]" onClick={() => setShowCreate(true)}>
                <Plus className="w-5 h-5" /> Initialize Storefront
              </Button>
            ) : (
              <div className="w-full max-w-lg space-y-8 text-left bg-background p-10 rounded-[2rem] border border-border/60 shadow-2xl">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Store Identity</Label>
                  <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. PageTurner Books" className="h-12 rounded-xl focus-visible:ring-emerald-500/20" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Marketplace Narrative</Label>
                  <textarea
                    value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={4}
                    placeholder="Describe your unique value proposition..."
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none transition-all"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button className="flex-1 h-14 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateStore} disabled={creating}>
                    {creating ? "Processing..." : "Deploy Storefront"}
                  </Button>
                  <Button variant="outline" className="h-14 px-8 rounded-xl font-bold" onClick={() => setShowCreate(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const storeStats = [
    { label: "Total Inventory", value: store?.bookCount ?? 0, icon: Package, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Global Reach", value: 0, icon: Users, color: "text-sky-500", bg: "bg-sky-500/10" },
    { label: "Fiscal Yield", value: "$0", icon: DollarSign, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  const tags = Array.isArray(store.tags) ? store.tags : [];

  return (
    <div className="space-y-6 animate-fade-in pt-50">
      <div className="bg-background border-b border-border/40 pb-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/20 text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">
              <Store className="w-3.5 h-3.5" /> Merchant Portal: {store?.name}
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">Store Controller</h1>
          </div>
          <Button
            size="lg"
            variant={isEditing ? "default" : "outline"}
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className={cn(
              "h-12 px-8 rounded-xl m-20 gap-3 font-bold text-xs uppercase tracking-widest transition-all hover:scale-[1.02]",
              isEditing ? "bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20" : "border-border/60 hover:bg-muted"
            )}
            disabled={saving}
          >
            {isEditing ? <><Save className="w-4 h-4" />{saving ? "Synchronizing..." : "Save Configuration"}</> : <><Edit className="w-4 h-4" />Modify Identity</>}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1  sm:grid-cols-3 gap-6">
        {storeStats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-border/40 bg-muted/5 rounded-2xl overflow-hidden shadow-sm group hover:scale-[1.02] transition-all">
            <CardContent className="p-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", bg)}>
                  <Icon className={cn("w-6 h-6", color)} />
                </div>
                <p className="text-3xl font-black tracking-tight">{value}</p>
              </div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Store Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 ">
          <Card>
            <CardHeader><CardTitle>Store Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={EMPTY_MONTHLY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} name="Revenue ($)" />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-center text-xs text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <AlertCircle className="w-3 h-3" /> Revenue analytics will populate as sales come in
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="mt-5">
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Analytics data will appear as your store grows.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-5">
          <Card>
            <CardHeader><CardTitle>Store Information</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Store Name</Label>
                <Input value={storeName} onChange={e => setStoreName(e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <textarea
                  value={storeDesc} onChange={e => setStoreDesc(e.target.value)}
                  disabled={!isEditing} rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag: string) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                  {tags.length === 0 && <span className="text-sm text-muted-foreground">No tags yet</span>}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
