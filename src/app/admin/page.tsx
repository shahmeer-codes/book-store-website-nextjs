"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/ui/page-header";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from "recharts";
import { Users, Store, BookOpen, TrendingUp, DollarSign, ArrowUp, Activity } from "lucide-react";
import api from "@/services/api";
import { cn } from "@/lib/utils";

interface AdminStats {
  totalUsers: number;
  newUsersThisMonth: number;
  totalStores: number;
  activeStores: number;
  totalBooks: number;
  monthlyData: { month: string; books: number; users: number }[];
}

const FALLBACK_MONTHLY = [
  { month: "Oct", revenue: 0, books: 0, users: 0 },
  { month: "Nov", revenue: 0, books: 0, users: 0 },
  { month: "Dec", revenue: 0, books: 0, users: 0 },
  { month: "Jan", revenue: 0, books: 0, users: 0 },
  { month: "Feb", revenue: 0, books: 0, users: 0 },
  { month: "Mar", revenue: 0, books: 0, users: 0 },
];

const chartStyle = {
  tooltip: {
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: 12,
    fontSize: 12,
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  grid: "hsl(var(--border))",
  axis: { fontSize: 11, fill: "hsl(var(--muted-foreground))" },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/stats");
      setStats(data?.data || null);
    } catch (err) {
      console.error("Failed to load admin stats", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const statCards = stats ? [
    { label: "Total Users", value: (stats?.totalUsers || 0).toLocaleString(), delta: `+${stats?.newUsersThisMonth || 0} this month`, icon: Users, color: "text-sky-500", bg: "bg-sky-500/10" },
    { label: "Active Stores", value: (stats?.activeStores || 0).toString(), delta: `${stats?.totalStores || 0} total`, icon: Store, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Total Books", value: (stats?.totalBooks || 0).toLocaleString(), delta: "Physical items", icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
    { label: "Revenue", value: "$0", delta: "Coming soon", icon: DollarSign, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "Status", value: "Active", delta: "All systems go", icon: Activity, color: "text-sky-600", bg: "bg-sky-600/10" },
  ] : [];

  const monthlyData = stats?.monthlyData?.length ? stats.monthlyData : FALLBACK_MONTHLY;

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={Activity}
        badge="Live Analytics"
        title="Platform Overview"
        description="Real-time metrics and platform analytics"
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
          : statCards.map(({ label, value, delta, icon: Icon, color, bg }, idx) => (
            <Card key={label} className="border-border/50 bg-card pt-5 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 rounded-2xl animate-fade-in group" style={{ animationDelay: `${idx * 0.05}s` }}>
              <CardContent className="p-6">
                <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-200`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="font-extrabold text-2xl leading-none mb-2 tracking-tight">{value}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">{label}</p>
                <div className="flex items-center gap-1.5 pt-2 border-t border-border/50">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-[11px] text-emerald-500 font-bold uppercase tracking-wider">{delta}</span>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>


      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Manage Users", href: "/admin/users", icon: Users, count: stats?.totalUsers ?? 0, color: "text-sky-500" },
          { label: "Manage Stores", href: "/admin/stores", icon: Store, count: stats?.totalStores ?? 0, color: "text-emerald-500" },
          { label: "Manage Books", href: "/admin/books", icon: BookOpen, count: stats?.totalBooks ?? 0, color: "text-primary" },
        ].map(({ label, href, icon: Icon, count, color }) => (
          <a key={href} href={href} className="group">
            <Card className="border-border/50 p-5  hover:border-primary/30 transition-all duration-300 rounded-2xl hover:shadow-lg hover:shadow-primary/5 bg-card">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
                  <p className="text-3xl font-extrabold tracking-tight">{loading ? "—" : count.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center transition-transform group-hover:scale-110 duration-200">
                  <Icon className={cn("w-7 h-7 opacity-20 transition-opacity group-hover:opacity-100", color)} />
                </div>
              </CardContent>
            </Card>
          </a>
        ))}
      </div>


      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-border/50 rounded-2xl overflow-hidden shadow-sm">
          <CardHeader className="pb-2 border-b border-border/40 mb-6">
            <CardTitle className="flex items-center gap-2.5 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <DollarSign className="w-4 h-4 text-primary" /> Projected Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyle.grid} vertical={false} />
                <XAxis dataKey="month" tick={chartStyle.axis} axisLine={false} tickLine={false} />
                <YAxis tick={chartStyle.axis} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartStyle.tooltip} />
                <Area type="monotone" dataKey="books" stroke="hsl(var(--primary))" fill="url(#revenueGrad)" strokeWidth={2} name="Books" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 rounded-2xl overflow-hidden shadow-sm">
          <CardHeader className="pb-2 border-b border-border/40 mb-6">
            <CardTitle className="flex items-center gap-2.5 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <Users className="w-4 h-4 text-sky-500" /> Growth Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyle.grid} vertical={false} />
                <XAxis dataKey="month" tick={chartStyle.axis} axisLine={false} tickLine={false} />
                <YAxis tick={chartStyle.axis} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartStyle.tooltip} />
                <Bar dataKey="users" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Users" />
                <Bar dataKey="books" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} name="Books" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>


    </div>
  );
}
