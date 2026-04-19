"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from "recharts";
import { Users, Store, BookOpen, TrendingUp, DollarSign, FileText, ArrowUp, Activity } from "lucide-react";
import { adminStats } from "@/utils/mockData";

const statCards = [
  { label: "Total Users", value: adminStats.totalUsers.toLocaleString(), delta: `+${adminStats.newUsersThisMonth}`, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
  { label: "Active Stores", value: adminStats.activeStores.toString(), delta: `${adminStats.totalStores} total`, icon: Store, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { label: "Total Books", value: adminStats.totalBooks.toLocaleString(), delta: "+8.4% this month", icon: BookOpen, color: "text-brand-500", bg: "bg-brand-500/10" },
  { label: "Free eBooks", value: adminStats.totalEbooks.toString(), delta: "+12 new", icon: FileText, color: "text-amber-500", bg: "bg-amber-500/10" },
  { label: "Monthly Revenue", value: `$${adminStats.revenueThisMonth.toLocaleString()}`, delta: "+12.4%", icon: DollarSign, color: "text-rose-500", bg: "bg-rose-500/10" },
  { label: "Total Revenue", value: `$${adminStats.totalRevenue.toLocaleString()}`, delta: "All time", icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-500/10" },
];

const chartStyle = {
  tooltip: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 },
  grid: "hsl(var(--border))",
  axis: { fontSize: 11, fill: "hsl(var(--muted-foreground))" },
};

export default function AdminDashboard() {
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
        {statCards.map(({ label, value, delta, icon: Icon, color, bg }) => (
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
              <AreaChart data={adminStats.monthlyData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyle.grid} />
                <XAxis dataKey="month" tick={chartStyle.axis} />
                <YAxis tick={chartStyle.axis} />
                <Tooltip contentStyle={chartStyle.tooltip} formatter={(v: any) => [`$${v.toLocaleString()}`, "Revenue"]} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revenueGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" /> New Users & Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={adminStats.monthlyData}>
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
          { label: "Manage Users", href: "/admin/users", icon: Users, count: adminStats.totalUsers },
          { label: "Manage Stores", href: "/admin/stores", icon: Store, count: adminStats.totalStores },
          { label: "Manage Books", href: "/admin/books", icon: BookOpen, count: adminStats.totalBooks },
          { label: "Content Queue", href: "/admin/content", icon: FileText, count: 8 },
        ].map(({ label, href, icon: Icon, count }) => (
          <a key={href} href={href}>
            <Card className="card-hover cursor-pointer">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-2xl font-bold mt-1">{count.toLocaleString()}</p>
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
