"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageUpload } from "@/components/ui/image-upload";
import { User, Shield, Loader2, Lock, Sparkles, Save, AlertCircle } from "lucide-react";
import api from "@/services/api";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    avatar_url: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        avatar_url: user.avatar_url || "",
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setLoading(true);
    try {
      await api.patch("/auth/me", {
        name: form.name.trim(),
        avatar_url: form.avatar_url
      });

      toast.success("Profile synchronized successfully!");
      // In a real app with AuthContext, you might want to refresh the user data here
      // But we follow minimal scope as requested.
    } catch (err) {
      console.error("Profile update failed:", err);
      toast.error("Failed to synchronize profile data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pt-20">
      <div className="bg-background border-b border-border/40 pb-8 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Identity Module
          </div>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground text-sm font-medium">Manage your global identity and platform preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Form */}
        <div className="md:col-span-2 space-y-8">
          <Card className="border-border/60 shadow-2xl shadow-primary/5 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="bg-muted/5 border-b border-border/40 p-8">
              <CardTitle className="text-xl font-extrabold tracking-tight">Public Presence</CardTitle>
              <CardDescription className="text-xs font-medium">This metadata is visible to the entire marketplace ecosystem.</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleUpdateProfile} className="space-y-8">

                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-4 mb-2">
                    <Avatar className="h-20 w-20 border-4 border-background shadow-2xl shadow-primary/10 rounded-2xl overflow-hidden">
                      <AvatarImage src={form.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xl font-black">
                        {form.name?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-primary mb-1">Current Visualization</p>
                      <p className="text-[10px] text-muted-foreground font-medium">Resolution synced from Cloudinary</p>
                    </div>
                  </div>

                  <ImageUpload
                    value={form.avatar_url}
                    onChange={(url) => setForm({ ...form, avatar_url: url })}
                    label="Change Profile Picture"
                    folder="bookvault/profiles"
                    className="max-w-md"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  <FormField label="Full Name">
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Jane Doe"
                      className="h-12 rounded-xl"
                    />
                  </FormField>
                  <FormField label="Email Address">
                    <Input
                      value={form.email}
                      disabled
                      className="h-12 rounded-xl bg-muted/30 border-dashed opacity-70 cursor-not-allowed"
                      placeholder="jane@example.com"
                    />
                  </FormField>
                </div>

                <div className="pt-8 border-t border-border/40">
                  <Button type="submit" disabled={loading} className="h-14 px-10 rounded-2xl gap-3 font-extrabold text-[10px] uppercase tracking-[0.2em] bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 transition-all hover:scale-[1.05] active:scale-95">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Synchronize Profile</>}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-destructive/20 bg-destructive/5 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-destructive text-lg font-extrabold tracking-tight flex items-center gap-2">
                <AlertCircle className="w-5 h-5" /> Danger Zone
              </CardTitle>
              <CardDescription className="text-xs font-medium">Irreversible and destructive actions involving account deletion.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <div className="p-4 rounded-2xl border border-destructive/10 bg-background/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold opacity-80">Terminate Account</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest mt-1">Permanently remove your identity</p>
                </div>
                <Button variant="destructive" size="sm" className="h-10 px-6 rounded-xl font-bold text-[10px] uppercase tracking-widest">Execute</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
