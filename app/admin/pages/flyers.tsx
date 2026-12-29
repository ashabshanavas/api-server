'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  getFlyers,
  setFlyerActive,
  getFlyerPredictions,
  getFlyerProducts,
  getFlyerPageUrl,
  itemKey,
  FlyerItem,
  FlyerPagePrediction,
  FlyerProduct,
  DetectedObject,
} from '../services/flyers/flyers';
import { setProductActive, formatProductImageUrl } from '../services/products/products';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  Loader2,
  Search,
  MoreVertical,
  Eye,
  EyeOff,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  ScanSearch,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';

const ITEMS_PER_PAGE = 15;

// The values double as the labels shown in the filter dropdowns.
const STATUS_ALL = 'All status';
const STATUS_VISIBLE = 'Visible';
const STATUS_HIDDEN = 'Hidden';
type StatusFilter = typeof STATUS_ALL | typeof STATUS_VISIBLE | typeof STATUS_HIDDEN;

const DATE_IN = 'In date';
const DATE_EXPIRED = 'Expired';
const DATE_ALL = 'All dates';
type DateFilter = typeof DATE_IN | typeof DATE_EXPIRED | typeof DATE_ALL;

const STORE_ALL = 'All stores';

const todayString = () => new Date().toISOString().split('T')[0];

/** A flyer shows in the app only when the flyer and its store are both on. */
function getFlyerVisibility(f: FlyerItem): { visible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (f.store_active === false) reasons.push('Store off');
  if (f.active === false) reasons.push('Flyer hidden');
  return { visible: reasons.length === 0, reasons };
}

const isExpired = (f: FlyerItem) => !!f.expiry_date && f.expiry_date < todayString();

export function Flyers() {
  const [flyers, setFlyers] = useState<FlyerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search, Filter, and Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState<string>(STORE_ALL);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(STATUS_ALL);
  const [dateFilter, setDateFilter] = useState<DateFilter>(DATE_IN);
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingFlyerId, setTogglingFlyerId] = useState<string | null>(null);

  // Flyer viewer
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [viewerFlyerId, setViewerFlyerId] = useState<string | null>(null);
  const [viewerLoading, setViewerLoading] = useState(false);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Record<number, FlyerPagePrediction>>({});
  const [flyerProducts, setFlyerProducts] = useState<FlyerProduct[]>([]);
  const [pageNo, setPageNo] = useState(1);
  const [imgSizes, setImgSizes] = useState<Record<number, { w: number; h: number }>>({});
  const [showBoxes, setShowBoxes] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [togglingProductId, setTogglingProductId] = useState<number | null>(null);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  const viewerFlyer = useMemo(
    () => flyers.find((f) => f.id === viewerFlyerId) ?? null,
    [flyers, viewerFlyerId]
  );

  // Load flyers
  const loadData = async () => {
    try {
      setError(null);
      setFlyers(await getFlyers());
    } catch (err: unknown) {
      console.error('Failed to load flyers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load flyers.');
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

  // Stores for the filter dropdown
  const storeNames = useMemo(
    () => Array.from(new Set(flyers.map((f) => f.shop_name))).sort(),
    [flyers]
  );

  // Visible / hidden counts across the flyers that are still in date
  const { visibleCount, hiddenCount } = useMemo(() => {
    let visible = 0;
    let hidden = 0;
    flyers.forEach((f) => {
      if (isExpired(f)) return;
      if (getFlyerVisibility(f).visible) visible += 1;
      else hidden += 1;
    });
    return { visibleCount: visible, hiddenCount: hidden };
  }, [flyers]);

  // Filter handlers
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };
  const handleStoreChange = (val: string) => {
    setStoreFilter(val);
    setCurrentPage(1);
  };
  const handleStatusChange = (val: StatusFilter) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };
  const handleDateChange = (val: DateFilter) => {
    setDateFilter(val);
    setCurrentPage(1);
  };

  const filteredFlyers = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return flyers.filter((f) => {
      if (dateFilter === DATE_IN && isExpired(f)) return false;
      if (dateFilter === DATE_EXPIRED && !isExpired(f)) return false;

      if (statusFilter !== STATUS_ALL) {
        const { visible } = getFlyerVisibility(f);
        if (statusFilter === STATUS_VISIBLE && !visible) return false;
        if (statusFilter === STATUS_HIDDEN && visible) return false;
      }

      if (storeFilter !== STORE_ALL && f.shop_name !== storeFilter) return false;

      return (
        !query ||
        f.shop_name.toLowerCase().includes(query) ||
        f.offer_name.toLowerCase().replace(/_/g, ' ').includes(query)
      );
    });
  }, [flyers, searchQuery, storeFilter, statusFilter, dateFilter]);

  const totalPages = Math.ceil(filteredFlyers.length / ITEMS_PER_PAGE) || 1;
  const paginatedFlyers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredFlyers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredFlyers, currentPage]);

  // Action: show / hide a flyer (does not delete anything)
  const handleToggleFlyer = async (flyer: FlyerItem) => {
    const nextActive = flyer.active === false;
    const applyActive = (value: boolean) =>
      setFlyers((prev) =>
        prev.map((f) =>
          f.id === flyer.id ? { ...f, active: value, is_visible: value && f.store_active } : f
        )
      );

    setTogglingFlyerId(flyer.id);
    applyActive(nextActive); // update the row right away, undo if the save fails
    try {
      await setFlyerActive(flyer.id, nextActive);
    } catch (err: unknown) {
      applyActive(!nextActive);
      alert(err instanceof Error ? err.message : 'Failed to update flyer visibility.');
    } finally {
      setTogglingFlyerId(null);
    }
  };

  // Viewer: open a flyer and load its detections and products
  const handleOpenViewer = async (flyer: FlyerItem) => {
    setViewerFlyerId(flyer.id);
    setIsViewerOpen(true);
    setPageNo(1);
    setSelectedIdx(null);
    setHoverIdx(null);
    setPredictions({});
    setFlyerProducts([]);
    setImgSizes({});
    setViewerError(null);
    setViewerLoading(true);
    try {
      const [preds, prods] = await Promise.all([
        getFlyerPredictions(flyer.id),
        getFlyerProducts(flyer.id),
      ]);
      const byPage: Record<number, FlyerPagePrediction> = {};
      preds.forEach((p) => {
        if (p.page_no !== null) byPage[p.page_no] = p;
      });
      setPredictions(byPage);
      setFlyerProducts(prods);
    } catch (err: unknown) {
      setViewerError(err instanceof Error ? err.message : 'Failed to load flyer details.');
    } finally {
      setViewerLoading(false);
    }
  };

  const viewerTotalPages = Math.max(1, viewerFlyer?.total_pages ?? 1);

  const goToPage = (n: number) => {
    setPageNo(Math.min(viewerTotalPages, Math.max(1, n)));
    setSelectedIdx(null);
    setHoverIdx(null);
  };

  // Arrow keys flip pages while the viewer is open
  useEffect(() => {
    if (!isViewerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goToPage(pageNo + 1);
      if (e.key === 'ArrowLeft') goToPage(pageNo - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isViewerOpen, pageNo, viewerTotalPages]);

  // Measure the free space for the page image; it is re-measured whenever the screen or dialog resizes
  useEffect(() => {
    if (!stageEl) return;
    const observer = new ResizeObserver(() =>
      setStageSize({ w: stageEl.clientWidth, h: stageEl.clientHeight })
    );
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, [stageEl]);

  // Products of this flyer, looked up by the detected item's file name
  const productsByKey = useMemo(() => {
    const map = new Map<string, FlyerProduct[]>();
    flyerProducts.forEach((p) => {
      const key = itemKey(p.image_path);
      if (!key) return;
      map.set(key, [...(map.get(key) ?? []), p]);
    });
    return map;
  }, [flyerProducts]);

  const currentObjects: DetectedObject[] = predictions[pageNo]?.objects ?? [];
  const pageUrl = viewerFlyer
    ? predictions[pageNo]?.flyer_public_url ?? getFlyerPageUrl(viewerFlyer.thumbnail_url, pageNo)
    : '';
  const imgSize = imgSizes[pageNo];
  const fit =
    imgSize && stageSize.w > 0 && stageSize.h > 0
      ? (() => {
          const scale = Math.min(stageSize.w / imgSize.w, stageSize.h / imgSize.h);
          return { w: imgSize.w * scale, h: imgSize.h * scale };
        })()
      : null;
  const predictedPageCount = Object.keys(predictions).length;

  const productsFor = (obj: DetectedObject): FlyerProduct[] => productsByKey.get(itemKey(obj.item_path)) ?? [];

  // A box is amber when every matching product is hidden, green when shown, blue when unmatched
  const boxTone = (obj: DetectedObject): 'none' | 'shown' | 'hidden' => {
    const matches = productsFor(obj);
    if (matches.length === 0) return 'none';
    return matches.some((p) => p.active) ? 'shown' : 'hidden';
  };

  const toneClasses = {
    none: 'border-sky-500 bg-sky-500/10',
    shown: 'border-emerald-500 bg-emerald-500/10',
    hidden: 'border-amber-500 bg-amber-500/20 border-dashed',
  } as const;

  // Action: show / hide one product from inside the viewer
  const handleToggleProduct = async (product: FlyerProduct) => {
    if (!viewerFlyer) return;
    const nextActive = !product.active;
    const applyActive = (value: boolean) => {
      setFlyerProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, active: value } : p)));
      setFlyers((prev) =>
        prev.map((f) =>
          f.id === viewerFlyer.id
            ? { ...f, hidden_product_count: Math.max(0, f.hidden_product_count + (value ? -1 : 1)) }
            : f
        )
      );
    };

    setTogglingProductId(product.id);
    applyActive(nextActive);
    try {
      await setProductActive(product.id, nextActive);
    } catch (err: unknown) {
      applyActive(!nextActive);
      alert(err instanceof Error ? err.message : 'Failed to update product visibility.');
    } finally {
      setTogglingProductId(null);
    }
  };

  if (loading && !flyers.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !flyers.length) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
        {error}
      </div>
    );
  }

  const viewerVisibility = viewerFlyer ? getFlyerVisibility(viewerFlyer) : null;
  const selectedObject = selectedIdx !== null ? currentObjects[selectedIdx] : null;
  const selectedMatches = selectedObject ? productsFor(selectedObject) : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Flyers</h1>
          <p className="text-sm text-muted-foreground">
            Show or hide flyers, and open a flyer to see its pages and detected products.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="gap-1.5 w-fit"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Main Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div>
              <CardTitle>Flyers ({filteredFlyers.length})</CardTitle>
              <CardDescription className="pt-1">
                Visible in app:{' '}
                <span className="font-semibold text-emerald-600">{visibleCount.toLocaleString()}</span>{' '}
                · Hidden:{' '}
                <span className="font-semibold text-amber-600">{hiddenCount.toLocaleString()}</span>{' '}
                · In-date flyers only counted · Total flyers:{' '}
                <span className="font-semibold text-foreground">{flyers.length.toLocaleString()}</span>
              </CardDescription>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search flyers..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>

              <Select
                value={storeFilter}
                onValueChange={(val) => {
                  if (val) handleStoreChange(val);
                }}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Store" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={STORE_ALL}>{STORE_ALL}</SelectItem>
                  {storeNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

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

              <Select
                value={dateFilter}
                onValueChange={(val) => {
                  if (val) handleDateChange(val as DateFilter);
                }}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Dates" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DATE_IN}>{DATE_IN}</SelectItem>
                  <SelectItem value={DATE_EXPIRED}>{DATE_EXPIRED}</SelectItem>
                  <SelectItem value={DATE_ALL}>{DATE_ALL}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Flyer</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Pages</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[70px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedFlyers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    No flyers found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedFlyers.map((flyer) => {
                  const visibility = getFlyerVisibility(flyer);
                  const expired = isExpired(flyer);

                  return (
                    <TableRow key={flyer.id} className={visibility.visible ? '' : 'opacity-60'}>
                      {/* Flyer: thumbnail + offer name */}
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleOpenViewer(flyer)}
                            className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded-md border bg-muted flex items-center justify-center"
                            title="Open flyer"
                          >
                            {flyer.thumbnail_url ? (
                              <img
                                src={flyer.thumbnail_url}
                                alt={flyer.offer_name}
                                loading="lazy"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-muted-foreground/60" />
                            )}
                          </button>
                          <div className="min-w-0 max-w-[210px]">
                            <p
                              className="font-medium text-foreground truncate cursor-pointer hover:underline"
                              onClick={() => handleOpenViewer(flyer)}
                              title={flyer.offer_name}
                            >
                              {flyer.offer_name.replace(/_/g, ' ')}
                            </p>
                            <span className="text-[11px] text-muted-foreground font-mono truncate block">
                              {flyer.shop_name}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Store */}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {flyer.store_logo ? (
                            <img
                              src={flyer.store_logo}
                              alt=""
                              className="h-6 w-6 rounded object-contain"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : null}
                          <span className="text-sm font-medium">{flyer.shop_name}</span>
                        </div>
                      </TableCell>

                      {/* Pages */}
                      <TableCell className="text-sm">
                        <div className="flex flex-col">
                          <span>{flyer.total_pages ?? '—'}</span>
                          {flyer.predicted_pages > 0 && (
                            <span className="text-[11px] text-muted-foreground">
                              {flyer.predicted_pages} with detections
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Products */}
                      <TableCell className="text-sm">
                        <div className="flex flex-col">
                          <span>{flyer.product_count.toLocaleString()}</span>
                          {flyer.hidden_product_count > 0 && (
                            <span className="text-[11px] text-amber-600">
                              {flyer.hidden_product_count.toLocaleString()} hidden
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Expiry */}
                      <TableCell>
                        {flyer.expiry_date ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-foreground font-medium">
                              {new Date(flyer.expiry_date).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                            <Badge
                              variant="outline"
                              className={`w-fit text-[10px] px-1.5 py-0 h-4 ${
                                expired
                                  ? 'border-rose-500/30 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                  : 'border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                              }`}
                            >
                              {expired ? 'Expired' : 'In date'}
                            </Badge>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">No Expiry</span>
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
                            <DropdownMenuItem onClick={() => handleOpenViewer(flyer)}>
                              <Layers className="mr-2 h-4 w-4" /> Open flyer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleFlyer(flyer)}
                              disabled={togglingFlyerId === flyer.id}
                            >
                              {flyer.active === false ? (
                                <>
                                  <Eye className="mr-2 h-4 w-4" /> Show flyer
                                </>
                              ) : (
                                <>
                                  <EyeOff className="mr-2 h-4 w-4" /> Hide flyer
                                </>
                              )}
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
          {filteredFlyers.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-between border-t pt-4 mt-4">
              <p className="text-xs text-muted-foreground">
                Showing{' '}
                <span className="font-medium text-foreground">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>{' '}
                to{' '}
                <span className="font-medium text-foreground">
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredFlyers.length)}
                </span>{' '}
                of <span className="font-medium text-foreground">{filteredFlyers.length}</span> flyers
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

      {/* Dialog: Flyer viewer. Fits the screen: the page image scales to the free space and only the side lists scroll. */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent className="sm:max-w-[96vw] w-[96vw] h-[94vh] max-h-[94vh] p-3 sm:p-4 gap-2 flex flex-col overflow-hidden">
          <div className="shrink-0 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2 pr-8">
            <DialogHeader className="min-w-0">
              <DialogTitle className="flex flex-wrap items-center gap-2">
                {viewerFlyer?.offer_name.replace(/_/g, ' ') || 'Flyer'}
                {viewerVisibility &&
                  (viewerVisibility.visible ? (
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
                      Hidden · {viewerVisibility.reasons.join(' · ')}
                    </Badge>
                  ))}
              </DialogTitle>
              <DialogDescription className="truncate">
                {viewerFlyer?.shop_name} · {viewerTotalPages} pages
                {viewerFlyer?.expiry_date ? ` · expires ${viewerFlyer.expiry_date}` : ''} ·{' '}
                {viewerFlyer?.product_count.toLocaleString() ?? 0} products
              </DialogDescription>
            </DialogHeader>

            {viewerFlyer && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => goToPage(pageNo - 1)}
                  disabled={pageNo <= 1}
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </Button>
                <span className="text-xs text-muted-foreground px-1">
                  Page {pageNo} of {viewerTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-2"
                  onClick={() => goToPage(pageNo + 1)}
                  disabled={pageNo >= viewerTotalPages}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant={showBoxes ? 'default' : 'outline'}
                  size="sm"
                  className="h-8 gap-1.5"
                  onClick={() => setShowBoxes((v) => !v)}
                >
                  <ScanSearch className="h-3.5 w-3.5" /> Boxes {showBoxes ? 'on' : 'off'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5"
                  onClick={() => handleToggleFlyer(viewerFlyer)}
                  disabled={togglingFlyerId === viewerFlyer.id}
                >
                  {viewerFlyer.active === false ? (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show flyer
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide flyer
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {viewerError && (
            <div className="shrink-0 p-2 rounded-md bg-destructive/10 text-destructive text-xs font-medium">
              {viewerError}
            </div>
          )}

          {viewerFlyer && (
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
              {/* Page strip: a row under the image on small screens, a column on the left on large ones */}
              <div className="order-3 lg:order-1 shrink-0 h-20 lg:h-auto lg:w-24 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto">
                {Array.from({ length: viewerTotalPages }, (_, i) => i + 1).map((n) => {
                  const hasDetections = !!predictions[n];
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => goToPage(n)}
                      className={`relative shrink-0 h-full lg:h-auto lg:w-full rounded-md border overflow-hidden bg-muted ${
                        n === pageNo ? 'ring-2 ring-primary' : 'opacity-80 hover:opacity-100'
                      }`}
                      title={`Page ${n}`}
                    >
                      <img
                        src={predictions[n]?.flyer_public_url ?? getFlyerPageUrl(viewerFlyer.thumbnail_url, n)}
                        alt={`Page ${n}`}
                        loading="lazy"
                        className="block h-full w-auto lg:h-auto lg:w-full"
                      />
                      <span className="absolute bottom-0 left-0 right-0 bg-background/80 text-[10px] text-center py-0.5">
                        {n}
                        {hasDetections ? ` · ${predictions[n].objects.length}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Page image with boxes, scaled to fit the free space */}
              <div className="order-1 lg:order-2 flex-1 min-h-0 min-w-0 flex flex-col gap-1.5">
                <div
                  ref={setStageEl}
                  className="relative flex-1 min-h-0 rounded-md border bg-muted overflow-hidden flex items-center justify-center"
                >
                  <div
                    className="relative max-h-full max-w-full"
                    style={fit ? { width: fit.w, height: fit.h } : undefined}
                  >
                    {pageUrl ? (
                      <img
                        key={pageUrl}
                        src={pageUrl}
                        alt={`Page ${pageNo}`}
                        draggable={false}
                        className={fit ? 'block h-full w-full select-none' : 'block max-h-full max-w-full select-none'}
                        onLoad={(e) => {
                          const { naturalWidth, naturalHeight } = e.currentTarget;
                          setImgSizes((prev) => ({
                            ...prev,
                            [pageNo]: { w: naturalWidth, h: naturalHeight },
                          }));
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-40 w-40 text-muted-foreground">
                        <ImageIcon className="h-10 w-10" />
                      </div>
                    )}

                    {showBoxes &&
                      fit &&
                      imgSize &&
                      currentObjects.map((obj, idx) => {
                        const left = Math.max(0, (obj.bbox.xmin / imgSize.w) * 100);
                        const top = Math.max(0, (obj.bbox.ymin / imgSize.h) * 100);
                        const width = Math.min(100 - left, ((obj.bbox.xmax - obj.bbox.xmin) / imgSize.w) * 100);
                        const height = Math.min(100 - top, ((obj.bbox.ymax - obj.bbox.ymin) / imgSize.h) * 100);
                        const active = selectedIdx === idx || hoverIdx === idx;

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                            onMouseEnter={() => setHoverIdx(idx)}
                            onMouseLeave={() => setHoverIdx(null)}
                            className={`absolute border-2 ${toneClasses[boxTone(obj)]} ${
                              active ? 'ring-2 ring-white z-10' : ''
                            }`}
                            style={{
                              left: `${left}%`,
                              top: `${top}%`,
                              width: `${width}%`,
                              height: `${height}%`,
                            }}
                            title={productsFor(obj)[0]?.product_name || `Detection #${idx + 1}`}
                          >
                            <span className="absolute -top-0.5 -left-0.5 bg-black/70 text-white text-[9px] leading-none px-1 py-0.5 rounded-br">
                              {idx + 1}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div className="shrink-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>
                    {viewerLoading
                      ? 'Loading detections…'
                      : predictions[pageNo]
                        ? `${currentObjects.length} detections on this page`
                        : predictedPageCount > 0
                          ? 'No detections stored for this page'
                          : 'This flyer has no detection data yet'}
                    {predictedPageCount > 0 && ` · detections exist for ${predictedPageCount} of ${viewerTotalPages} pages`}
                  </span>
                  <span className="hidden sm:flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 border-2 border-emerald-500 bg-emerald-500/10" /> Shown
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 border-2 border-dashed border-amber-500 bg-amber-500/20" /> Hidden
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 border-2 border-sky-500 bg-sky-500/10" /> No product
                    </span>
                  </span>
                </div>
              </div>

              {/* Detections: fixed-height panel under the image on small screens, a column on the right on large ones */}
              <div className="order-2 lg:order-3 shrink-0 h-44 md:h-52 lg:h-auto lg:w-80 min-h-0 flex flex-col gap-2">
                {selectedObject && (
                  <div className="shrink-0 max-h-[50%] overflow-y-auto p-2.5 rounded-md border bg-card space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">Detection #{selectedIdx! + 1}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {Math.round(selectedObject.confidence * 100)}% confidence
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      x {Math.round(selectedObject.bbox.xmin)}–{Math.round(selectedObject.bbox.xmax)} · y{' '}
                      {Math.round(selectedObject.bbox.ymin)}–{Math.round(selectedObject.bbox.ymax)}
                    </p>
                    {selectedMatches.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No product is linked to this detection.</p>
                    ) : (
                      selectedMatches.map((p) => (
                        <div key={p.id} className="space-y-1.5 border-t pt-2">
                          <p className="text-sm font-medium">{p.product_name || `Product #${p.id}`}</p>
                          <p className="text-xs text-muted-foreground">
                            {[p.brand, p.quantity !== null ? `${p.quantity} ${p.unit || ''}` : null]
                              .filter(Boolean)
                              .join(' · ') || '—'}
                          </p>
                          <p className="text-sm font-semibold">
                            {p.offer_price !== null ? `QAR ${Number(p.offer_price).toFixed(2)}` : '—'}
                            {p.before_price !== null && p.offer_price !== null && p.before_price > p.offer_price && (
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground line-through">
                                QAR {Number(p.before_price).toFixed(2)}
                              </span>
                            )}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1.5 text-xs"
                            onClick={() => handleToggleProduct(p)}
                            disabled={togglingProductId === p.id}
                          >
                            {p.active ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" /> Hide product
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" /> Show product
                              </>
                            )}
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                )}

                <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Detections on page {pageNo}
                  </span>
                  {viewerLoading ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : currentObjects.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Nothing detected on this page.</p>
                  ) : (
                    currentObjects.map((obj, idx) => {
                      const matches = productsFor(obj);
                      const first = matches[0];
                      const imageUrl = first ? formatProductImageUrl(first.image_path) : '';
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                          onMouseEnter={() => setHoverIdx(idx)}
                          onMouseLeave={() => setHoverIdx(null)}
                          className={`w-full flex items-center gap-2 p-1.5 rounded-md border text-left ${
                            selectedIdx === idx || hoverIdx === idx ? 'bg-muted' : 'bg-card'
                          } ${boxTone(obj) === 'hidden' ? 'opacity-60' : ''}`}
                        >
                          <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded border bg-muted flex items-center justify-center">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <Package className="h-4 w-4 text-muted-foreground/60" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">
                              #{idx + 1} {first?.product_name || 'No matching product'}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {first && first.offer_price !== null
                                ? `QAR ${Number(first.offer_price).toFixed(2)} · `
                                : ''}
                              {Math.round(obj.confidence * 100)}%
                              {matches.length > 1 ? ` · ${matches.length} duplicates` : ''}
                              {first && !first.active ? ' · hidden' : ''}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default Flyers;