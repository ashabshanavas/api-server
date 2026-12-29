'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  getProductAnalytics,
  getAdminProducts,
  setProductActive,
  createProduct,
  updateProduct,
  deleteProduct,
  formatProductImageUrl,
  ProductAnalytics,
  AdminProductItem,
} from '../services/products/products';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
  Database,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Package,
} from 'lucide-react';

const ITEMS_PER_PAGE = 15;

// The values double as the labels shown in the filter dropdown.
const STATUS_ALL = 'All status';
const STATUS_VISIBLE = 'Visible';
const STATUS_HIDDEN = 'Hidden';
type StatusFilter = typeof STATUS_ALL | typeof STATUS_VISIBLE | typeof STATUS_HIDDEN;

const todayString = () => new Date().toISOString().split('T')[0];

/**
 * A product shows in the app only when its own switch, its flyer and its store
 * are all on. A missing flyer/store (null) never blocks, matching the database
 * view (products_visible).
 */
function getVisibility(p: AdminProductItem): { visible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (p.store_active === false) reasons.push('Store off');
  if (p.flyer_active === false) reasons.push('Flyer off');
  if (p.active === false) reasons.push('Product hidden');
  return { visible: reasons.length === 0, reasons };
}

export function Products() {
  const [metrics, setMetrics] = useState<ProductAnalytics | null>(null);
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search, Filter, and Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(STATUS_ALL);
  const [currentPage, setCurrentPage] = useState(1);

  // Dialog States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Selected Product
  const [selectedProduct, setSelectedProduct] = useState<AdminProductItem | null>(null);

  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formSpecificType, setFormSpecificType] = useState('');
  const [formGenericType, setFormGenericType] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formImagePath, setFormImagePath] = useState('');
  const [formBeforePrice, setFormBeforePrice] = useState('');
  const [formOfferPrice, setFormOfferPrice] = useState('');
  const [formQuantity, setFormQuantity] = useState('');
  const [formUnit, setFormUnit] = useState('');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSpecs, setFormSpecs] = useState('');

  // Load initial dataset & analytics
  const loadData = async () => {
    try {
      setError(null);
      const [analyticsData, adminProductsData] = await Promise.all([
        getProductAnalytics(),
        getAdminProducts(),
      ]);
      setMetrics(analyticsData);
      setProducts(adminProductsData);
    } catch (err: unknown) {
      console.error('Failed to load products data:', err);
      const msg = err instanceof Error ? err.message : 'Failed to load products.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await loadData();
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, []);

  // Extract unique categories for dropdown filter
  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set).sort();
  }, [products]);

  // Visible / hidden counts across all unexpired products
  const { visibleCount, hiddenCount } = useMemo(() => {
    const today = todayString();
    let visible = 0;
    let hidden = 0;
    products.forEach((p) => {
      if (p.expiry_date && p.expiry_date < today) return;
      if (getVisibility(p).visible) visible += 1;
      else hidden += 1;
    });
    return { visibleCount: visible, hiddenCount: hidden };
  }, [products]);

  // Filter handlers
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleCategoryChange = (val: string) => {
    setCategoryFilter(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val: StatusFilter) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  // Filtered products list - unexpired products, optionally by visibility
  const filteredProducts = useMemo(() => {
    const today = todayString();

    return products.filter((p) => {
      // Must not be expired (future expiry or no expiry)
      const isInDate = !p.expiry_date || p.expiry_date >= today;
      if (!isInDate) return false;

      // Visibility matching
      if (statusFilter !== STATUS_ALL) {
        const { visible } = getVisibility(p);
        if (statusFilter === STATUS_VISIBLE && !visible) return false;
        if (statusFilter === STATUS_HIDDEN && visible) return false;
      }

      // Search matching
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        (p.product_name || '').toLowerCase().includes(query) ||
        (p.brand || '').toLowerCase().includes(query) ||
        (p.category || '').toLowerCase().includes(query) ||
        (p.specifictype || '').toLowerCase().includes(query) ||
        (p.generictype || '').toLowerCase().includes(query) ||
        (p.shop_name || '').toLowerCase().includes(query) ||
        (p.offer_name || '').toLowerCase().includes(query);

      // Category matching
      const matchesCategory =
        categoryFilter === 'all' ||
        (p.category || '').toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  // Paginated slice
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  // Helper to reset form
  const resetForm = () => {
    setFormName('');
    setFormCategory('');
    setFormSpecificType('');
    setFormGenericType('');
    setFormBrand('');
    setFormImagePath('');
    setFormBeforePrice('');
    setFormOfferPrice('');
    setFormQuantity('');
    setFormUnit('');
    setFormExpiryDate('');
    setFormDescription('');
    setFormSpecs('');
  };

  // Open Add Dialog
  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  // Open View Dialog
  const handleOpenView = (product: AdminProductItem) => {
    setSelectedProduct(product);
    setIsViewOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (product: AdminProductItem) => {
    setSelectedProduct(product);
    setFormName(product.product_name || '');
    setFormCategory(product.category || '');
    setFormSpecificType(product.specifictype || '');
    setFormGenericType(product.generictype || '');
    setFormBrand(product.brand || '');
    setFormImagePath(product.image_path || '');
    setFormBeforePrice(product.before_price !== null ? String(product.before_price) : '');
    setFormOfferPrice(product.offer_price !== null ? String(product.offer_price) : '');
    setFormQuantity(product.quantity !== null ? String(product.quantity) : '');
    setFormUnit(product.unit || '');
    setFormExpiryDate(product.expiry_date || '');
    setFormDescription(product.description || '');
    setFormSpecs(product.specs ? JSON.stringify(product.specs, null, 2) : '');
    setIsEditOpen(true);
  };

  // Open Delete Dialog
  const handleOpenDelete = (product: AdminProductItem) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  // Parse specs JSON safely
  const parseSpecs = (specsStr: string): Record<string, unknown> | null => {
    if (!specsStr.trim()) return null;
    try {
      return JSON.parse(specsStr);
    } catch {
      return null;
    }
  };

  // Action: Show / hide a single product (does not delete anything)
  const handleToggleActive = async (product: AdminProductItem) => {
    const nextActive = product.active === false;
    const applyActive = (value: boolean) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, active: value } : p)));
      setSelectedProduct((prev) => (prev && prev.id === product.id ? { ...prev, active: value } : prev));
    };

    setTogglingId(product.id);
    applyActive(nextActive); // update the row right away, undo if the save fails
    try {
      await setProductActive(product.id, nextActive);
    } catch (err: unknown) {
      applyActive(!nextActive);
      const msg = err instanceof Error ? err.message : 'Failed to update product visibility.';
      alert(msg);
    } finally {
      setTogglingId(null);
    }
  };

  // Action: Create Product
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    try {
      setSubmitting(true);
      await createProduct({
        product_name: formName.trim(),
        category: formCategory.trim() || null,
        specifictype: formSpecificType.trim() || null,
        generictype: formGenericType.trim() || null,
        brand: formBrand.trim() || null,
        image_path: formImagePath.trim() || null,
        before_price: formBeforePrice ? Number(formBeforePrice) : null,
        offer_price: formOfferPrice ? Number(formOfferPrice) : null,
        quantity: formQuantity ? Number(formQuantity) : null,
        unit: formUnit.trim() || null,
        expiry_date: formExpiryDate || null,
        description: formDescription.trim() || null,
        specs: parseSpecs(formSpecs),
      });
      setIsAddOpen(false);
      resetForm();
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create product.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Update Product
  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !formName.trim()) return;

    try {
      setSubmitting(true);
      await updateProduct(selectedProduct.id, {
        product_name: formName.trim(),
        category: formCategory.trim() || null,
        specifictype: formSpecificType.trim() || null,
        generictype: formGenericType.trim() || null,
        brand: formBrand.trim() || null,
        image_path: formImagePath.trim() || null,
        before_price: formBeforePrice ? Number(formBeforePrice) : null,
        offer_price: formOfferPrice ? Number(formOfferPrice) : null,
        quantity: formQuantity ? Number(formQuantity) : null,
        unit: formUnit.trim() || null,
        expiry_date: formExpiryDate || null,
        description: formDescription.trim() || null,
        specs: parseSpecs(formSpecs),
      });
      setIsEditOpen(false);
      setSelectedProduct(null);
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update product.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Delete Product
  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    try {
      setSubmitting(true);
      await deleteProduct(selectedProduct.id);
      setIsDeleteOpen(false);
      setSelectedProduct(null);
      await loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete product.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !products.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !products.length) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
        {error}
      </div>
    );
  }

  const isPositiveGrowth = (metrics?.percentageChange24h || 0) >= 0;
  const selectedVisibility = selectedProduct ? getVisibility(selectedProduct) : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Products</h1>
          <p className="text-sm text-muted-foreground">
            View, search, edit, show or hide, and create products registered in the database.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleOpenAdd} className="gap-2">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </div>
      </div>

      {/* KPI Analytical Cards */}
      {metrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products in DB</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalProducts.toLocaleString()}</div>
              <div className="flex items-center pt-1 text-xs text-muted-foreground">
                <span
                  className={`flex items-center font-medium mr-1 ${
                    isPositiveGrowth ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  <TrendingUp className="mr-1 h-3 w-3 inline" />
                  {isPositiveGrowth
                    ? `+${metrics.percentageChange24h}%`
                    : `${metrics.percentageChange24h}%`}
                </span>
                from past 24 hours
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active in Table</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">
                {metrics.activeProducts.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                {metrics.totalProducts > 0
                  ? `${((metrics.activeProducts / metrics.totalProducts) * 100).toFixed(0)}% of database currently active`
                  : '0% active'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New (24h)</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{metrics.newProducts24h}</div>
              <p className="text-xs text-muted-foreground pt-1">Products added today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired in DB</CardTitle>
              <AlertCircle className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-rose-600">
                {metrics.expiredProducts.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground pt-1">Excluded from active table</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Products ({filteredProducts.length})</CardTitle>
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 py-0.5 px-2 text-[11px] font-medium flex items-center gap-1"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Not expired
                </Badge>
              </div>
              <CardDescription className="pt-1">
                Visible in app:{' '}
                <span className="font-semibold text-emerald-600">
                  {visibleCount.toLocaleString()}
                </span>{' '}
                · Hidden:{' '}
                <span className="font-semibold text-amber-600">
                  {hiddenCount.toLocaleString()}
                </span>{' '}
                · Total in database:{' '}
                <span className="font-semibold text-foreground">
                  {metrics?.totalProducts.toLocaleString() ?? 0}
                </span>{' '}
                · Images from bigdealz.org/images/&#123;image_path&#125;
              </CardDescription>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>

              {/* Category Select Filter */}
              <Select
                value={categoryFilter}
                onValueChange={(val) => {
                  if (val) handleCategoryChange(val);
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Visibility Select Filter */}
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  if (val) handleStatusChange(val as StatusFilter);
                }}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={STATUS_ALL}>{STATUS_ALL}</SelectItem>
                  <SelectItem value={STATUS_VISIBLE}>{STATUS_VISIBLE}</SelectItem>
                  <SelectItem value={STATUS_HIDDEN}>{STATUS_HIDDEN}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[280px]">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[70px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    No products found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((product) => {
                  const hasDiscount =
                    product.before_price &&
                    product.offer_price &&
                    product.before_price > product.offer_price;
                  const discountPercent = hasDiscount
                    ? Math.round(
                        ((product.before_price! - product.offer_price!) /
                          product.before_price!) *
                          100
                      )
                    : 0;

                  const imageUrl = formatProductImageUrl(product.image_path);
                  const visibility = getVisibility(product);

                  return (
                    <TableRow key={product.id} className={visibility.visible ? '' : 'opacity-60'}>
                      {/* Product Column: Image + Name + Subtitle */}
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md border bg-muted flex items-center justify-center">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.product_name || 'Product'}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  // Fallback to placeholder on broken image
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : null}
                            <Package className="h-5 w-5 text-muted-foreground/60 absolute -z-0" />
                          </div>

                          <div className="min-w-0 max-w-[200px]">
                            <p
                              className="font-medium text-foreground truncate cursor-pointer hover:underline"
                              onClick={() => handleOpenView(product)}
                              title={product.product_name || 'Unnamed Product'}
                            >
                              {product.product_name || 'Unnamed Product'}
                            </p>
                            <span
                              className="text-[11px] text-muted-foreground font-mono truncate block"
                              title={`bigdealz.org/images/${product.image_path || ''}`}
                            >
                              {product.image_path
                                ? `bigdealz.org/images/${product.image_path.replace(/^\/+/, '')}`
                                : 'No image path'}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Category */}
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          {product.category ? (
                            <Badge variant="outline" className="w-fit font-normal text-xs">
                              {product.category}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-xs">—</span>
                          )}
                          {product.specifictype && (
                            <span className="text-[11px] text-muted-foreground truncate">
                              {product.specifictype}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Brand */}
                      <TableCell className="text-sm font-medium">
                        {product.brand || <span className="text-muted-foreground font-normal">—</span>}
                      </TableCell>

                      {/* Price */}
                      <TableCell>
                        <div className="flex flex-col">
                          {product.offer_price !== null ? (
                            <div className="flex items-center gap-1.5 font-semibold text-foreground text-sm">
                              <span>QAR {Number(product.offer_price).toFixed(2)}</span>
                              {hasDiscount && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] px-1 py-0 h-4 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                >
                                  -{discountPercent}%
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">—</span>
                          )}

                          {hasDiscount && (
                            <span className="text-[11px] text-muted-foreground line-through">
                              QAR {Number(product.before_price).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Quantity & Unit */}
                      <TableCell className="text-sm">
                        {product.quantity !== null ? (
                          <span>
                            {product.quantity} {product.unit || ''}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>

                      {/* Expiry */}
                      <TableCell>
                        {product.expiry_date ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-foreground font-medium">
                              {new Date(product.expiry_date).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                            <Badge
                              variant="outline"
                              className="w-fit text-[10px] px-1.5 py-0 h-4 border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            >
                              In date
                            </Badge>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-muted-foreground">No Expiry</span>
                            <Badge
                              variant="outline"
                              className="w-fit text-[10px] px-1.5 py-0 h-4 border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            >
                              In date
                            </Badge>
                          </div>
                        )}
                      </TableCell>

                      {/* Status (visibility in the app) */}
                      <TableCell>
                        {visibility.visible ? (
                          <Badge
                            variant="outline"
                            className="w-fit text-[10px] px-1.5 py-0 h-4 border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          >
                            Visible
                          </Badge>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            <Badge
                              variant="outline"
                              className="w-fit text-[10px] px-1.5 py-0 h-4 border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                            >
                              Hidden
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">
                              {visibility.reasons.join(' · ')}
                            </span>
                          </div>
                        )}
                      </TableCell>

                      {/* Actions */}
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
                            <DropdownMenuItem onClick={() => handleOpenView(product)}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(product)}>
                              <Pencil className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleActive(product)}
                              disabled={togglingId === product.id}
                            >
                              {product.active === false ? (
                                <>
                                  <Eye className="mr-2 h-4 w-4" /> Show product
                                </>
                              ) : (
                                <>
                                  <EyeOff className="mr-2 h-4 w-4" /> Hide product
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDelete(product)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Pagination Controls */}
          {filteredProducts.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-between border-t pt-4 mt-4">
              <p className="text-xs text-muted-foreground">
                Showing{' '}
                <span className="font-medium text-foreground">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>{' '}
                to{' '}
                <span className="font-medium text-foreground">
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}
                </span>{' '}
                of <span className="font-medium text-foreground">{filteredProducts.length}</span>{' '}
                products
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 px-2"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <span className="text-xs text-muted-foreground px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 px-2"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Add Product */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Insert a new product record into the products Supabase table.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProduct} className="space-y-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="add-name">Product Name *</Label>
                <Input
                  id="add-name"
                  placeholder="e.g. Al Rawabi Fresh Milk 1L"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-brand">Brand</Label>
                <Input
                  id="add-brand"
                  placeholder="e.g. Al Rawabi, Nestle, Apple"
                  value={formBrand}
                  onChange={(e) => setFormBrand(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-category">Category</Label>
                <Input
                  id="add-category"
                  placeholder="e.g. Dairy, Electronics, Groceries"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-specifictype">Specific Type</Label>
                <Input
                  id="add-specifictype"
                  placeholder="e.g. Full Fat Milk, Smartphone"
                  value={formSpecificType}
                  onChange={(e) => setFormSpecificType(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-generictype">Generic Type</Label>
                <Input
                  id="add-generictype"
                  placeholder="e.g. Beverage, Tech"
                  value={formGenericType}
                  onChange={(e) => setFormGenericType(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="add-image">Image Path</Label>
                <Input
                  id="add-image"
                  placeholder="e.g. dairy/milk1.jpg or items/apple.png"
                  value={formImagePath}
                  onChange={(e) => setFormImagePath(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  URL rendered as: bigdealz.org/images/&#123;image_path&#125;
                </p>
                {formImagePath && (
                  <div className="mt-2 flex items-center gap-2 p-2 border rounded-md bg-muted/30">
                    <img
                      src={formatProductImageUrl(formImagePath)}
                      alt="Preview"
                      className="h-10 w-10 object-cover rounded"
                      onError={(e) => ((e.target as HTMLElement).style.opacity = '0.3')}
                    />
                    <span className="text-xs text-muted-foreground font-mono truncate">
                      {formatProductImageUrl(formImagePath)}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-before-price">Before Price ($)</Label>
                <Input
                  id="add-before-price"
                  type="number"
                  step="0.01"
                  placeholder="12.00"
                  value={formBeforePrice}
                  onChange={(e) => setFormBeforePrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-offer-price">Offer Price ($)</Label>
                <Input
                  id="add-offer-price"
                  type="number"
                  step="0.01"
                  placeholder="9.99"
                  value={formOfferPrice}
                  onChange={(e) => setFormOfferPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-qty">Quantity</Label>
                <Input
                  id="add-qty"
                  type="number"
                  step="0.01"
                  placeholder="1.00"
                  value={formQuantity}
                  onChange={(e) => setFormQuantity(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="add-unit">Unit</Label>
                <Input
                  id="add-unit"
                  placeholder="e.g. kg, L, pcs, pack"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="add-expiry">Expiry Date</Label>
                <Input
                  id="add-expiry"
                  type="date"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="add-desc">Description</Label>
                <textarea
                  id="add-desc"
                  rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Product description and details..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="add-specs">Specs (JSON format, optional)</Label>
                <textarea
                  id="add-specs"
                  rows={2}
                  className="w-full font-mono text-xs rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder='{"weight": "1kg", "flavor": "Vanilla"}'
                  value={formSpecs}
                  onChange={(e) => setFormSpecs(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Product
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Edit Product */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product #{selectedProduct?.id}</DialogTitle>
            <DialogDescription>Modify product attributes and prices.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdateProduct} className="space-y-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-name">Product Name *</Label>
                <Input
                  id="edit-name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-brand">Brand</Label>
                <Input
                  id="edit-brand"
                  value={formBrand}
                  onChange={(e) => setFormBrand(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-specifictype">Specific Type</Label>
                <Input
                  id="edit-specifictype"
                  value={formSpecificType}
                  onChange={(e) => setFormSpecificType(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-generictype">Generic Type</Label>
                <Input
                  id="edit-generictype"
                  value={formGenericType}
                  onChange={(e) => setFormGenericType(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-image">Image Path</Label>
                <Input
                  id="edit-image"
                  value={formImagePath}
                  onChange={(e) => setFormImagePath(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  URL rendered as: bigdealz.org/images/&#123;image_path&#125;
                </p>
                {formImagePath && (
                  <div className="mt-2 flex items-center gap-2 p-2 border rounded-md bg-muted/30">
                    <img
                      src={formatProductImageUrl(formImagePath)}
                      alt="Preview"
                      className="h-10 w-10 object-cover rounded"
                      onError={(e) => ((e.target as HTMLElement).style.opacity = '0.3')}
                    />
                    <span className="text-xs text-muted-foreground font-mono truncate">
                      {formatProductImageUrl(formImagePath)}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-before-price">Before Price ($)</Label>
                <Input
                  id="edit-before-price"
                  type="number"
                  step="0.01"
                  value={formBeforePrice}
                  onChange={(e) => setFormBeforePrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-offer-price">Offer Price ($)</Label>
                <Input
                  id="edit-offer-price"
                  type="number"
                  step="0.01"
                  value={formOfferPrice}
                  onChange={(e) => setFormOfferPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-qty">Quantity</Label>
                <Input
                  id="edit-qty"
                  type="number"
                  step="0.01"
                  value={formQuantity}
                  onChange={(e) => setFormQuantity(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-unit">Unit</Label>
                <Input
                  id="edit-unit"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-expiry">Expiry Date</Label>
                <Input
                  id="edit-expiry"
                  type="date"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-desc">Description</Label>
                <textarea
                  id="edit-desc"
                  rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-specs">Specs (JSON format)</Label>
                <textarea
                  id="edit-specs"
                  rows={2}
                  className="w-full font-mono text-xs rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={formSpecs}
                  onChange={(e) => setFormSpecs(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Update Product
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: View Details */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.product_name || 'Product Details'}</DialogTitle>
            <DialogDescription>
              ID: {selectedProduct?.id} · Created{' '}
              {selectedProduct?.created_at
                ? new Date(selectedProduct.created_at).toLocaleDateString()
                : ''}
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-4 py-2">
              {/* Product Image */}
              <div className="relative h-48 w-full overflow-hidden rounded-lg border bg-muted flex items-center justify-center">
                {selectedProduct.image_path ? (
                  <img
                    src={formatProductImageUrl(selectedProduct.image_path)}
                    alt={selectedProduct.product_name || 'Product'}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Package className="h-12 w-12 text-muted-foreground/40" />
                )}
              </div>

              {/* Image Path Link */}
              <div className="flex items-center justify-between text-xs p-2.5 rounded-md bg-muted/40 border">
                <span className="text-muted-foreground font-medium">Image URL:</span>
                {selectedProduct.image_path ? (
                  <a
                    href={formatProductImageUrl(selectedProduct.image_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1 font-mono text-xs"
                  >
                    bigdealz.org/images/{selectedProduct.image_path.replace(/^\/+/, '')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-muted-foreground">None</span>
                )}
              </div>

              {/* Visibility */}
              <div className="space-y-2 p-2.5 rounded-md border bg-card">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Visibility in app
                  </span>
                  {selectedVisibility?.visible ? (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      Visible
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                    >
                      Hidden
                    </Badge>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Store</span>
                    <span className="font-medium text-foreground">
                      {selectedProduct.store_active === null
                        ? 'No flyer'
                        : selectedProduct.store_active
                          ? 'On'
                          : 'Off'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Flyer</span>
                    <span className="font-medium text-foreground">
                      {selectedProduct.flyer_active === null
                        ? 'No flyer'
                        : selectedProduct.flyer_active
                          ? 'On'
                          : 'Off'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Product</span>
                    <span className="font-medium text-foreground">
                      {selectedProduct.active === false ? 'Hidden' : 'On'}
                    </span>
                  </div>
                </div>
                {(selectedProduct.shop_name || selectedProduct.offer_name) && (
                  <p className="text-[11px] text-muted-foreground truncate">
                    {selectedProduct.shop_name || '—'} / {selectedProduct.offer_name || '—'}
                    {selectedProduct.page_no ? ` · page ${selectedProduct.page_no}` : ''}
                  </p>
                )}
              </div>

              {/* Attributes Grid */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Brand</span>
                  <span className="font-semibold text-foreground">
                    {selectedProduct.brand || '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Category</span>
                  <span className="font-semibold text-foreground">
                    {selectedProduct.category || '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Offer Price</span>
                  <span className="font-semibold text-emerald-600">
                    {selectedProduct.offer_price !== null
                      ? `QAR ${Number(selectedProduct.offer_price).toFixed(2)}`
                      : '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Before Price</span>
                  <span className="font-semibold text-muted-foreground line-through">
                    {selectedProduct.before_price !== null
                      ? `QAR ${Number(selectedProduct.before_price).toFixed(2)}`
                      : '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Quantity</span>
                  <span className="font-medium text-foreground">
                    {selectedProduct.quantity !== null
                      ? `${selectedProduct.quantity} ${selectedProduct.unit || ''}`
                      : '—'}
                  </span>
                </div>

                <div className="p-2.5 rounded border bg-card">
                  <span className="text-xs text-muted-foreground block">Expiry Date</span>
                  <span className="font-medium text-foreground">
                    {selectedProduct.expiry_date || 'None'}
                  </span>
                </div>
              </div>

              {/* Description */}
              {selectedProduct.description && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground">Description</span>
                  <p className="text-xs text-foreground bg-muted/30 p-2.5 rounded border whitespace-pre-wrap">
                    {selectedProduct.description}
                  </p>
                </div>
              )}

              {/* Specs */}
              {selectedProduct.specs && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground">Specifications</span>
                  <pre className="text-xs font-mono bg-muted/40 p-2.5 rounded border overflow-x-auto">
                    {JSON.stringify(selectedProduct.specs, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-2">
            {selectedProduct && (
              <Button
                variant="outline"
                onClick={() => handleToggleActive(selectedProduct)}
                disabled={togglingId === selectedProduct.id}
                className="gap-2"
              >
                {selectedProduct.active === false ? (
                  <>
                    <Eye className="h-4 w-4" /> Show product
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" /> Hide product
                  </>
                )}
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsViewOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Delete Product */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <strong>{selectedProduct?.product_name || `Product #${selectedProduct?.id}`}</strong>?
              This action cannot be undone. To keep it but remove it from the app, use Hide product
              instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteProduct} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default Products;