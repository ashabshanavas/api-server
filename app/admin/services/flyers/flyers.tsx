import { supabase } from '../../utils/supabase';

/**
 * A flyer as returned by the `flyers_full` view: the flyer row plus its store
 * info, the visibility switches and a few counts.
 *  - active        -> the flyer's own switch (flyers.active)
 *  - store_active  -> the store's switch (stores.active)
 *  - is_visible    -> effective result: flyer AND store are on
 */
export interface FlyerItem {
  id: string;
  shop_name: string;
  offer_name: string;
  expiry_date: string | null;
  thumbnail_url: string | null;
  birthtime: string | null;
  total_pages: number | null;
  created_at: string | null;
  updated_at: string | null;
  active: boolean;
  store_id: number;
  store_logo: string | null;
  store_active: boolean;
  is_visible: boolean;
  product_count: number;
  hidden_product_count: number;
  predicted_pages: number;
}

/** One detected item on a flyer page. Coordinates are pixels of the page image. */
export interface DetectedObject {
  bbox: { xmin: number; ymin: number; xmax: number; ymax: number };
  class_id: number;
  class_name: string;
  confidence: number;
  item_path: string;
}

export interface FlyerPagePrediction {
  id: string;
  page_no: number | null;
  flyer_public_url: string;
  objects: DetectedObject[];
}

/** The slice of a product the flyer viewer needs. */
export interface FlyerProduct {
  id: number;
  product_name: string | null;
  brand: string | null;
  image_path: string | null;
  offer_price: number | null;
  before_price: number | null;
  quantity: number | null;
  unit: string | null;
  page_no: number | null;
  active: boolean;
}

const BATCH_SIZE = 1000;

/**
 * Page N of a flyer is stored next to page 1, so its URL is the thumbnail URL
 * with `_page_1` swapped for `_page_N` (checked against every stored prediction).
 */
export function getFlyerPageUrl(thumbnailUrl: string | null | undefined, pageNo: number): string {
  if (!thumbnailUrl) return '';
  return thumbnailUrl.replace(/_page_1(\.\w+)$/, `_page_${pageNo}$1`);
}

/**
 * Matching key between a detected object and a product: the cropped file name
 * without folders or extension, e.g. "2026-10-24_page_2_item_1". The detector
 * stores a full local path in `item_path`, products store `image_path`; the
 * file name is the same in both and is unique inside one flyer.
 */
export function itemKey(path: string | null | undefined): string {
  if (!path) return '';
  const base = path.replace(/\\/g, '/').split('/').pop() ?? '';
  return base.replace(/\.[^.]+$/, '').toLowerCase();
}

/**
 * Admin list: every flyer, including hidden ones (from the flyers_full view).
 * The public app should read the `flyers_visible` view instead.
 */
export async function getFlyers(): Promise<FlyerItem[]> {
  let allData: FlyerItem[] = [];
  let from = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('flyers_full')
      .select('*')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + BATCH_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch flyers: ${error.message}`);
    }

    if (data && data.length > 0) {
      allData = allData.concat(data as FlyerItem[]);
      if (data.length < BATCH_SIZE) {
        hasMore = false;
      } else {
        from += BATCH_SIZE;
      }
    } else {
      hasMore = false;
    }
  }

  return allData;
}

/**
 * Show or hide a flyer. Hiding is not deleting. While a flyer is hidden, all of
 * its products are hidden in the app too, and each product keeps its own switch,
 * so showing the flyer again restores exactly what was there before.
 */
export async function setFlyerActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase
    .from('flyers')
    .update({ active })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to ${active ? 'show' : 'hide'} flyer: ${error.message}`);
  }
}

/** Detected items for every page of a flyer that has been processed. */
export async function getFlyerPredictions(flyerId: string): Promise<FlyerPagePrediction[]> {
  const { data, error } = await supabase
    .from('flyer_page_predictions')
    .select('id, page_no, flyer_public_url, objects')
    .eq('flyer_id', flyerId)
    .order('page_no', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch flyer predictions: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    ...row,
    objects: Array.isArray(row.objects) ? (row.objects as DetectedObject[]) : [],
  })) as FlyerPagePrediction[];
}

/** Products that belong to a flyer (used to match them to detected items). */
export async function getFlyerProducts(flyerId: string): Promise<FlyerProduct[]> {
  let allData: FlyerProduct[] = [];
  let from = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('products')
      .select('id, product_name, brand, image_path, offer_price, before_price, quantity, unit, page_no, active')
      .eq('flyer_id', flyerId)
      .order('id', { ascending: true })
      .range(from, from + BATCH_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch flyer products: ${error.message}`);
    }

    if (data && data.length > 0) {
      allData = allData.concat(data as FlyerProduct[]);
      if (data.length < BATCH_SIZE) {
        hasMore = false;
      } else {
        from += BATCH_SIZE;
      }
    } else {
      hasMore = false;
    }
  }

  return allData;
}