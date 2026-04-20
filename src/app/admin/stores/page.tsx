"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  MoreVertical,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Store,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

import { getStores, updateStore, deleteStore } from "@/services/storeService";
import type { Store as StoreType } from "@/services/storeService";

import toast from "react-hot-toast";

export default function AdminStoresPage() {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getStores({ limit: 100 });
      setStores(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load stores");
      setStores([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleVerified = async (store: StoreType) => {
    if (!store?.id) return;

    try {
      await updateStore(String(store.id), {
        isVerified: !store.isVerified,
      });

      toast.success("Store updated");
      loadData();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!id) return;

    if (!confirm("Delete this store?")) return;

    try {
      await deleteStore(id);
      toast.success("Store deleted");
      loadData();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const filtered = Array.isArray(stores)
    ? stores.filter((s) =>
      (s?.name || s?.store_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (s?.owner_name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Store}
        title="Store Registry"
        description={
          loading
            ? "Loading stores..."
            : `${stores.length} registered stores`
        }
      />

      <Card>
        <CardContent className="p-0">
          {/* HEADER */}
          <div className="p-6 border-b flex justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-2.5 w-4 h-4" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stores..."
                className="pl-9"
              />
            </div>

            <Badge variant="outline">{filtered.length} stores</Badge>
          </div>

          {/* TABLE OR EMPTY */}
          {loading ? (
            <div className="p-6">Loading...</div>
          ) : filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Store</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Books</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              {/* ✅ ONLY ONE TableBody (FIXED) */}
              <TableBody>
                {filtered.map((store) => {
                  if (!store?.id) return null;

                  return (
                    <TableRow key={store.id}>
                      <TableCell>
                        {store?.name || "Unnamed"}
                      </TableCell>

                      <TableCell>
                        {store?.owner_name || "Unknown"}
                      </TableCell>

                      <TableCell>
                        {store?.bookCount || 0}
                      </TableCell>

                      <TableCell>
                        {store?.isVerified ? (
                          <Badge>Verified</Badge>
                        ) : (
                          <Badge variant="secondary">
                            Standard
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            {store?.id && (
                              <DropdownMenuItem asChild>
                                <Link href={`/stores/${store.id}`}>
                                  <ExternalLink className="mr-2 w-4 h-4" />
                                  View
                                </Link>
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => toggleVerified(store)}
                            >
                              {store?.isVerified
                                ? "Unverify"
                                : "Verify"}
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() =>
                                handleDelete(String(store.id))
                              }
                              className="text-red-500"
                            >
                              <Trash2 className="mr-2 w-4 h-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="p-12 text-center">
              <Store className="mx-auto mb-4 w-10 h-10 opacity-40" />
              <h3 className="font-semibold">No stores found</h3>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}