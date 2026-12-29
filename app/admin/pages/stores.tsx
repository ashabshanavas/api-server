'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  getStoreAnalytics,
  getAllStores,
  createStore,
  updateStore,
  deleteStore,
  StoreAnalytics,
  StoreItem,
} from '../services/stores';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Store,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';

export function Stores() {
  const [metrics, setMetrics] = useState<StoreAnalytics | null>(null);
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Dialog States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Selected store for Edit/Delete
  const [selectedStore, setSelectedStore] = useState<StoreItem | null>(null);

  // Form Fields State
  const [formBrand, setFormBrand] = useState('');
  const [formLogo, setFormLogo] = useState('');
  const [formActive, setFormActive] = useState(true);

  // Load initial dataset & analytics
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [analyticsData, storesData] = await Promise.all([
        getStoreAnalytics(),
        getAllStores(),
      ]);
      setMetrics(analyticsData);
      setStores(storesData);
    } catch (err: any) {
      console.error('Failed to load stores data:', err);
      setError(err.message || 'Failed to load stores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered stores baseline
  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const matchesSearch = (store.brand || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase().trim());

      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
          ? store.active
          : !store.active;

      return matchesSearch && matchesStatus;
    });
  }, [stores, searchQuery, statusFilter]);

  // Open Add Dialog
  const handleOpenAdd = () => {
    setFormBrand('');
    setFormLogo('');
    setFormActive(true);
    setIsAddOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (store: StoreItem) => {
    setSelectedStore(store);
    setFormBrand(store.brand || '');
    setFormLogo(store.logo || '');
    setFormActive(store.active);
    setIsEditOpen(true);
  };

  // Open Delete Dialog
  const handleOpenDelete = (store: StoreItem) => {
    setSelectedStore(store);
    setIsDeleteOpen(true);
  };

  // Action: Create Store
  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBrand.trim()) return;

    try {
      setSubmitting(true);
      await createStore({
        brand: formBrand.trim(),
        logo: formLogo.trim() || null,
        active: formActive,
      });
      setIsAddOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to create store.');
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Update Store
  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStore || !formBrand.trim()) return;

    try {
      setSubmitting(true);
      await updateStore(selectedStore.id, {
        brand: formBrand.trim(),
        logo: formLogo.trim() || null,
        active: formActive,
      });
      setIsEditOpen(false);
      setSelectedStore(null);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update store.');
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Delete Store
  const handleDeleteStore = async () => {
    if (!selectedStore) return;

    try {
      setSubmitting(true);
      await deleteStore(selectedStore.id);
      setIsDeleteOpen(false);
      setSelectedStore(null);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete store.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !stores.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !stores.length) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
        {error}
      </div>
    );
  }

  const isPositiveGrowth = (metrics?.percentageChange24h || 0) >= 0;

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Stores</h1>
          <p className="text-sm text-muted-foreground">
            Create, search, update, or remove store brands across your app.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Add Store
        </Button>
      </div>


      {metrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalStores.toLocaleString()}</div>
              <div className="flex items-center pt-1 text-xs text-muted-foreground">
                <span
                  className={`flex items-center font-medium mr-1 ${
                    isPositiveGrowth ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  <TrendingUp className="mr-1 h-3 w-3 inline" />
                  {isPositiveGrowth ? `+${metrics.percentageChange24h}%` : `${metrics.percentageChange24h}%`}
                </span>
                from past 24 hours
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New (24h)</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{metrics.newStores24h}</div>
              <p className="text-xs text-muted-foreground pt-1">Stores added since yesterday</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Stores</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.activeStores.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground pt-1">
                {metrics.totalStores > 0
                  ? `${((metrics.activeStores / metrics.totalStores) * 100).toFixed(0)}% active`
                  : '0% active'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inactive Stores</CardTitle>
              <XCircle className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.inactiveStores.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground pt-1">Disabled or unverified</p>
            </CardContent>
          </Card>
        </div>
      )}


      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>All Stores ({filteredStores.length})</CardTitle>
              <CardDescription>Filter, inspect, and update store parameters.</CardDescription>
            </div>

            {/* Controls: Search and Filter */}
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search stores..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  if (val === 'all' || val === 'active' || val === 'inactive') {
                    setStatusFilter(val);
                  }
                }}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store Brand</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created Date</TableHead>
                <TableHead className="w-[80px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No stores found matching your query.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStores.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell className="flex items-center gap-3 font-medium">
                      <Avatar className="h-9 w-9 border">
                        <AvatarImage src={store.logo || ''} alt={store.brand || 'Store'} />
                        <AvatarFallback>
                          {store.brand ? store.brand.slice(0, 2).toUpperCase() : 'ST'}
                        </AvatarFallback>
                      </Avatar>
                      <span>{store.brand || 'Unnamed Store'}</span>
                    </TableCell>

                    <TableCell>
                      {store.active ? (
                        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-50 text-emerald-700">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                          Inactive
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(store.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleOpenEdit(store)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleOpenDelete(store)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Store</DialogTitle>
            <DialogDescription>Create a new store brand in your database.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateStore} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="add-brand">Store Name / Brand</Label>
              <Input
                id="add-brand"
                placeholder="e.g. Carrefour, Lulu, Nesto"
                value={formBrand}
                onChange={(e) => setFormBrand(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="add-logo">Logo URL (Optional)</Label>
              <Input
                id="add-logo"
                placeholder="https://example.com/logo.png"
                value={formLogo}
                onChange={(e) => setFormLogo(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Label htmlFor="add-active" className="cursor-pointer">Active Status</Label>
              <Switch
                id="add-active"
                checked={formActive}
                onCheckedChange={setFormActive}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Store
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>


      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Store</DialogTitle>
            <DialogDescription>Modify parameters for ID: {selectedStore?.id}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateStore} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-brand">Store Name / Brand</Label>
              <Input
                id="edit-brand"
                value={formBrand}
                onChange={(e) => setFormBrand(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-logo">Logo URL</Label>
              <Input
                id="edit-logo"
                placeholder="https://example.com/logo.png"
                value={formLogo}
                onChange={(e) => setFormLogo(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Label htmlFor="edit-active" className="cursor-pointer">Active Status</Label>
              <Switch
                id="edit-active"
                checked={formActive}
                onCheckedChange={setFormActive}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Update Store
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>


      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Store</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedStore?.brand}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteStore} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}