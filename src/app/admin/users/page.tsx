"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import api from "@/services/api";
import { Users, Search, MoreHorizontal, Shield, Trash2, Eye, UserCheck, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface DbUser {
  id: number;
  clerk_id: string;
  name: string;
  email: string;
  avatar_url: string;
  role: "user" | "store_owner" | "admin";
  is_active: number;
  created_at: string;
  store_name?: string;
}

const roleBadge = (role: string) => {
  if (role === "admin") return <Badge variant="destructive" className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">Admin</Badge>;
  if (role === "store_owner") return <Badge variant="outline" className="text-[10px] font-bold border-sky-500/30 text-sky-500 bg-sky-500/5 uppercase tracking-wider px-2 py-0.5">Store Owner</Badge>;
  return <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">User</Badge>;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<DbUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/users", { params: { limit: 100 } });
      setUsers(data.data ?? []);
    } catch (err) {
      console.error("Failed to fetch users", err);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = Array.isArray(users) ? users.filter(u =>
    !search || (u?.name || "").toLowerCase().includes(search.toLowerCase()) || (u?.email || "").includes(search)
  ) : [];

  const changeRole = async (id: number, role: "user" | "store_owner" | "admin") => {
    try {
      setActionLoading(true);
      await api.patch(`/admin/users/${id}`, { role });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
      toast.success("Role updated");
    } catch {
      toast.error("Failed to update role");
    } finally {
      setActionLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    try {
      setActionLoading(true);
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      setDeleteId(null);
      toast.success("User removed");
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in ">
      <PageHeader
        icon={Users}
        title="Account Directory"
        description={loading ? "Synchronizing data..." : `Overseeing ${users.length} active platform accounts`}
        action={
          <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading} className="gap-2 rounded-xl border-border/60 font-bold text-[11px] uppercase tracking-wider px-5">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Sync Database
          </Button>
        }
      />

      <Card className="border-border/50 rounded-2xl overflow-hidden shadow-sm shadow-primary/5">
        <div className="p-6 border-b border-border/40 bg-muted/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by name or email..." className="pl-10 h-10 bg-background border-border/60 focus-visible:border-primary/50 text-sm rounded-xl" />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-bold border-border/60 px-3 py-1 uppercase">{filtered.length} Results</Badge>
          </div>
        </div>
        <CardContent className="p-0">
          {loading ? (
            <TableSkeleton columns={5} rows={6} showAvatar />
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title="No users found"
                description={search ? "Try a different search term." : "No registered users yet."}
              />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow className="hover:bg-transparent border-border/40">
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">User Identity</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Communication</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Access Level</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Status</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4 text-right pr-6">Management</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(filtered) && filtered.map(user => {
                  if (!user?.id) return null;
                  return (
                    <TableRow key={user.id} className="border-border/20 group hover:bg-muted/5 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-border/60">
                            <AvatarImage src={user?.avatar_url} />
                            <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                              {user?.name ? user.name[0].toUpperCase() : "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm tracking-tight">{user?.name || "Anonymous User"}</span>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">ID: {user?.clerk_id?.slice(-6) || "N/A"}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-sm font-medium text-muted-foreground">{user?.email || "No email provided"}</TableCell>
                      <TableCell className="py-4">{roleBadge(user?.role || "user")}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant={user.is_active ? "outline" : "secondary"} className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 transition-all", user.is_active ? "border-emerald-500/30 text-emerald-500 bg-emerald-500/5" : "bg-muted/40")}>
                          {user.is_active ? "Authorized" : "Suspended"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-background hover:shadow-sm" disabled={actionLoading}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl shadow-xl border-border/40">
                            <div className="px-2 py-2 mb-1">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">User Actions</p>
                            </div>
                            <DropdownMenuItem className="rounded-xl font-medium"><Eye className="w-4 h-4 mr-2" /> View Details</DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1" />
                            <div className="px-2 py-2 mb-1 mt-1">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Permissions</p>
                            </div>
                            <DropdownMenuItem className="rounded-xl font-medium" onClick={() => changeRole(user.id, "store_owner")}><UserCheck className="w-4 h-4 mr-2" /> Promote to Owner</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl font-medium" onClick={() => changeRole(user.id, "admin")}><Shield className="w-4 h-4 mr-2" /> Grant Admin</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl font-medium" onClick={() => changeRole(user.id, "user")}><Users className="w-4 h-4 mr-2" /> Revoke to User</DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1" />
                            <DropdownMenuItem onClick={() => setDeleteId(user.id)} className="rounded-xl font-bold text-destructive focus:text-destructive focus:bg-destructive/10">
                              <Trash2 className="w-4 h-4 mr-2" /> Remove Account
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              This will permanently remove the user and all their data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" disabled={actionLoading} onClick={() => deleteId && deleteUser(deleteId)}>
              {actionLoading ? "Deleting..." : "Delete User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
