import { supabase } from '../../utils/supabase';

export interface ProductItem {
  id: number;
  product_name: string | null;
  category: string | null;
  specifictype: string | null;
  image_path: string | null;
  before_price: number | null;
  offer_price: number | null;
  description: string | null;
  generictype: string | null;
  brand: string | null;
  specs: Record<string, unknown> | null;
  quantity: number | null;
  unit: string | null;
  expiry_date: string | null;
  created_at: string;
}

/**
 * A product as returned by the `products_full` view: the product row plus its
 * flyer / store info and the three visibility switches.
 *  - active        -> the product's own switch (products.active)
 *  - flyer_active  -> the flyer's switch (null when the product has no flyer)
 *  - store_active  -> the store's switch (null when the product has no flyer)
 *  - is_visible    -> effective result: all three switches are on
 */
export interface AdminProductItem extends ProductItem {
  active: boolean;
  flyer_id: string | null;
  page_no: number | null;
  shop_name: string | null;
  offer_name: string | null;
  store_id: number | null;
  store_logo: string | null;
  flyer_active: boolean | null;
  store_active: boolean | null;
  is_visible: boolean;
}

export interface ProductAnalytics {
  totalProducts: number;
  activeProducts: number;
  expiredProducts: number;
  newProducts24h: number;
  percentageChange24h: number;
}

export interface CreateProductInput {
  product_name: string;
  category?: string | null;
  specifictype?: string | null;
  image_path?: string | null;
  before_price?: number | null;
  offer_price?: number | null;
  description?: string | null;
  generictype?: string | null;
  brand?: string | null;
  specs?: Record<string, unknown> | null;
  quantity?: number | null;
  unit?: string | null;
  expiry_date?: string | null;
}

export interface UpdateProductInput {
  product_name?: string;
  category?: string | null;
  specifictype?: string | null;
  image_path?: string | null;
  before_price?: number | null;
  offer_price?: number | null;
  description?: string | null;
  generictype?: string | null;
  brand?: string | null;
  specs?: Record<string, unknown> | null;
  quantity?: number | null;
  unit?: string | null;
  expiry_date?: string | null;
}

/**
 * Returns the public image URL following the format:
 * bigdealz.org/images/{image_path}
 */
export function formatProductImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  let clean = imagePath.replace(/^\/+/, '');
  if (clean.startsWith('images/')) {
    clean = clean.replace(/^images\//, '');
  }
  return `https://bigdealz.org/images/${clean}`;
}

/**
 * Fetch analytics overview metrics for products
 */
export async function getProductAnalytics(): Promise<ProductAnalytics> {
  const now = new Date();
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const todayDateStr = now.toISOString().split('T')[0];

  const [
    { count: totalProducts, error: errTotal },
    { count: activeProducts, error: errActive },
    { count: expiredProducts, error: errExpired },
    { count: newProducts24h, error: errNew24h },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }).or(`expiry_date.gte.${todayDateStr},expiry_date.is.null`),
    supabase.from('products').select('*', { count: 'exact', head: true }).lt('expiry_date', todayDateStr),
    supabase.from('products').select('*', { count: 'exact', head: true }).gte('created_at', twentyFourHoursAgo),
  ]);

  const queryError = errTotal || errActive || errExpired || errNew24h;
  if (queryError) {
    console.warn('Product analytics warning:', queryError.message);
  }

  const total = totalProducts || 0;
  const active = activeProducts || 0;
  const expired = expiredProducts || 0;
  const new24h = newProducts24h || 0;
  const previousTotal = Math.max(0, total - new24h);

  const percentageChange24h = previousTotal > 0
    ? Number(((new24h / previousTotal) * 100).toFixed(1))
    : (new24h > 0 ? 100 : 0);

  return {
    totalProducts: total,
    activeProducts: active,
    expiredProducts: expired,
    newProducts24h: new24h,
    percentageChange24h,
  };
}

/**
 * Fetch all products in the database
 */
export async function getAllProducts(): Promise<ProductItem[]> {
  const BATCH_SIZE = 1000;
  let allData: ProductItem[] = [];
  let from = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, from + BATCH_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    if (data && data.length > 0) {
      allData = allData.concat(data as ProductItem[]);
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
 * Fetch all active products (future expiry date or unexpired)
 */
export async function getActiveProducts(): Promise<ProductItem[]> {
  const todayDateStr = new Date().toISOString().split('T')[0];
  const BATCH_SIZE = 1000;
  let allData: ProductItem[] = [];
  let from = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`expiry_date.gte.${todayDateStr},expiry_date.is.null`)
      .order('created_at', { ascending: false })
      .range(from, from + BATCH_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch active products: ${error.message}`);
    }

    if (data && data.length > 0) {
      allData = allData.concat(data as ProductItem[]);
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
 * Admin list: every unexpired product INCLUDING hidden ones, with the flyer /
 * store switches and the effective `is_visible` result (from the products_full
 * view). Use this in the admin panel so hidden products can be shown again.
 * The public app should read the `products_visible` view instead.
 */
export async function getAdminProducts(): Promise<AdminProductItem[]> {
  const todayDateStr = new Date().toISOString().split('T')[0];
  const BATCH_SIZE = 1000;
  let allData: AdminProductItem[] = [];
  let from = 0;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('products_full')
      .select('*')
      .or(`expiry_date.gte.${todayDateStr},expiry_date.is.null`)
      // id as a tiebreaker keeps batches stable when created_at values repeat
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + BATCH_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    if (data && data.length > 0) {
      allData = allData.concat(data as AdminProductItem[]);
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
 * Show or hide a single product. Hiding is not deleting: the row stays and can
 * be shown again. A product is only visible in the app when its flyer and its
 * store are also active.
 */
export async function setProductActive(id: number, active: boolean): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ active })
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to ${active ? 'show' : 'hide'} product: ${error.message}`);
  }
}

/**
 * Create a new product
 */
export async function createProduct(input: CreateProductInput): Promise<ProductItem> {
  const { data, error } = await supabase
    .from('products')
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create product: ${error.message}`);
  }

  return data as ProductItem;
}

/**
 * Update an existing product
 */
export async function updateProduct(id: number, input: UpdateProductInput): Promise<ProductItem> {
  const { data, error } = await supabase
    .from('products')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update product: ${error.message}`);
  }

  return data as ProductItem;
}

/**
 * Delete a product by ID
 */
export async function deleteProduct(id: number): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}