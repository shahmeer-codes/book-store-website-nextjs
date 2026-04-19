"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { mockStores } from "@/utils/mockData";
import { Store, Search, MoreHorizontal, ShieldCheck, Trash2, Eye, ShieldX } from "lucide-react";
import { formatNumber } from "@/utils/formatDate";
import toast from "react-hot-toast";

export default function AdminStoresPage() {
  const [stores, setStores] = useState(mockStores);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = stores.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()));

  const toggleVerify = (id: string) => {
    setStores(prev => prev.map(s => s.id === id ? { ...s, isVerified: !s.isVerified } : s));
    toast.success("Store verification updated");
  };

  const deleteStore = (id: string) => {
    setStores(prev => prev.filter(s => s.id !== id));
    setDeleteId(null);
    toast.success("Store removed");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><Store className="w-6 h-6 text-emerald-500" /> Store Management</h1>
        <p className="text-muted-foreground text-sm mt-1">{stores.length} active stores</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search stores..." className="pl-9 h-9" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store</TableHead>
                <TableHead>Books</TableHead>
                <TableHead>eBooks</TableHead>
                <TableHead>Followers</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(store => (
                <TableRow key={store.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="relative w-8 h-8 rounded-lg overflow-hidden shrink-0">
                        <Image src={store.logo} alt={store.name} fill className="object-cover" sizes="32px" />
                      </div>
                      <span className="font-medium text-sm">{store.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{store.bookCount}</TableCell>
                  <TableCell className="text-sm">{store.ebookCount}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatNumber(store.followerCount)}</TableCell>
                  <TableCell className="text-sm">⭐ {store.rating}</TableCell>
                  <TableCell>
                    <Badge variant={store.isVerified ? "success" : "secondary"} className="text-xs gap-1">
                      {store.isVerified ? <><ShieldCheck className="w-3 h-3" /> Verified</> : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="w-3.5 h-3.5 mr-2" /> View Store</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleVerify(store.id)}>
                          {store.isVerified ? <><ShieldX className="w-3.5 h-3.5 mr-2" /> Unverify</> : <><ShieldCheck className="w-3.5 h-3.5 mr-2" /> Verify</>}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setDeleteId(store.id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove Store
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Remove Store</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will remove the store and all its listings.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteStore(deleteId)}>Remove Store</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
