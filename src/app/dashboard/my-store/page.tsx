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
import { Store, BookOpen, Users, DollarSign, Edit, Save, Package, Plus, AlertCircle } from "lucide-react";
import { getMyStore, createStore, updateStore } from "@/services/storeService";
import type { Store as StoreType} from "@/services/storeService";
import toast from "react-hot-toast";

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
        setStoreName(data.name);
        setStoreDesc(data.description ?? "");
      }
    } catch (err) {
      console.error("Failed to load store", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMyStore(); }, [fetchMyStore]);

  const handleSave = async () => {
    if (!store) return;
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
      setStoreName(created.name);
      setStoreDesc(created.description ?? "");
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
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display font-bold text-2xl md:text-3xl flex items-center gap-2">
          <Store className="w-6 h-6 text-emerald-500" /> My Store
        </h1>

        <Card>
          <CardContent className="p-10 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <Store className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="font-display font-bold text-xl">You don&apos;t have a store yet</h2>
            <p className="text-muted-foreground text-sm max-w-sm">
              Create your store to start listing books and reaching thousands of readers.
            </p>
            {!showCreate ? (
              <Button variant="gradient" className="gap-2" onClick={() => setShowCreate(true)}>
                <Plus className="w-4 h-4" /> Create My Store
              </Button>
            ) : (
              <div className="w-full max-w-md space-y-4 text-left">
                <div className="space-y-2">
                  <Label>Store Name <span className="text-destructive">*</span></Label>
                  <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. PageTurner Books" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <textarea
                    value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={3}
                    placeholder="What makes your store unique?"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="gradient" className="flex-1" onClick={handleCreateStore} disabled={creating}>
                    {creating ? "Creating..." : "Create Store"}
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const storeStats = [
    { label: "Total Books", value: store.bookCount ?? 0, icon: Package, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "eBooks", value: store.ebookCount ?? 0, icon: BookOpen, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Followers", value: 0, icon: Users, color: "text-brand-500", bg: "bg-brand-500/10" },
    { label: "Revenue", value: "$0", icon: DollarSign, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  const tags = Array.isArray(store.tags) ? store.tags : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-2xl md:text-3xl flex items-center gap-2">
          <Store className="w-6 h-6 text-emerald-500" /> My Store
        </h1>
        <Button
          variant={isEditing ? "gradient" : "outline"}
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="gap-2"
          disabled={saving}
        >
          {isEditing ? <><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Changes"}</> : <><Edit className="w-4 h-4" />Edit Store</>}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {storeStats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className="font-bold text-xl">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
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

        <TabsContent value="overview" className="mt-5">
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
