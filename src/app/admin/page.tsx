"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from "recharts";
import { Users, Store, BookOpen, TrendingUp, DollarSign, FileText, ArrowUp, Activity } from "lucide-react";
import api from "@/services/api";

interface AdminStats {
  totalUsers: number;
  newUsersThisMonth: number;
  totalStores: number;
  activeStores: number;
  totalBooks: number;
  totalEbooks: number;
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
  tooltip: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 },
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
      setStats(data.data);
    } catch (err) {
      console.error("Failed to load admin stats", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const statCards = stats ? [
    { label: "Total Users", value: stats.totalUsers.toLocaleString(), delta: `+${stats.newUsersThisMonth} this month`, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Stores", value: stats.activeStores.toString(), delta: `${stats.totalStores} total`, icon: Store, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Total Books", value: stats.totalBooks.toLocaleString(), delta: "Physical books", icon: BookOpen, color: "text-brand-500", bg: "bg-brand-500/10" },
    { label: "Free eBooks", value: stats.totalEbooks.toString(), delta: "In library", icon: FileText, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Monthly Revenue", value: "$0", delta: "Coming soon", icon: DollarSign, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "Platform", value: "Live", delta: "All systems go", icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-500/10" },
  ] : [];

  const monthlyData = stats?.monthlyData?.length ? stats.monthlyData : FALLBACK_MONTHLY;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Activity className="w-5 h-5 text-brand-500" />
          <Badge variant="brand">Live Analytics</Badge>
        </div>
        <h1 className="font-display font-bold text-2xl md:text-3xl">Platform Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Real-time metrics and platform analytics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
          : statCards.map(({ label, value, delta, icon: Icon, color, bg }) => (
            <Card key={label} className="card-hover">
              <CardContent className="p-4">
                <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center mb-2.5`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <p className="font-bold text-xl leading-none mb-1">{value}</p>
                <p className="text-xs text-muted-foreground mb-1">{label}</p>
                <div className="flex items-center gap-1">
                  <ArrowUp className="w-2.5 h-2.5 text-emerald-500" />
                  <span className="text-[10px] text-emerald-500 font-medium">{delta}</span>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-brand-500" /> Monthly Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyle.grid} />
                <XAxis dataKey="month" tick={chartStyle.axis} />
                <YAxis tick={chartStyle.axis} />
                <Tooltip contentStyle={chartStyle.tooltip} />
                <Area type="monotone" dataKey="books" stroke="hsl(var(--primary))" fill="url(#revenueGrad)" strokeWidth={2} name="Books" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" /> New Books & Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyle.grid} />
                <XAxis dataKey="month" tick={chartStyle.axis} />
                <YAxis tick={chartStyle.axis} />
                <Tooltip contentStyle={chartStyle.tooltip} />
                <Bar dataKey="users" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Users" />
                <Bar dataKey="books" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Books" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Manage Users", href: "/admin/users", icon: Users, count: stats?.totalUsers ?? 0 },
          { label: "Manage Stores", href: "/admin/stores", icon: Store, count: stats?.totalStores ?? 0 },
          { label: "Manage Books", href: "/admin/books", icon: BookOpen, count: stats?.totalBooks ?? 0 },
          { label: "Free eBooks", href: "/ebooks", icon: FileText, count: stats?.totalEbooks ?? 0 },
        ].map(({ label, href, icon: Icon, count }) => (
          <a key={href} href={href}>
            <Card className="card-hover cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-2xl font-bold mt-1">{loading ? "—" : count.toLocaleString()}</p>
                </div>
                <Icon className="w-8 h-8 text-muted-foreground/30" />
              </CardContent>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
