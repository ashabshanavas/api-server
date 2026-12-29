import { supabase } from '../utils/supabase';

export interface StoreItem {
  id: number;
  brand: string | null;
  logo: string | null;
  active: boolean;
  created_at: string;
}

export interface StoreAnalytics {
  totalStores: number;
  activeStores: number;
  inactiveStores: number;
  newStores24h: number;
  percentageChange24h: number;
  recentStores: StoreItem[];
}

export interface CreateStoreInput {
  brand: string;
  logo?: string | null;
  active?: boolean;
}

export interface UpdateStoreInput {
  brand?: string;
  logo?: string | null;
  active?: boolean;
}

/**
 * Fetch analytics overview metrics
 */
export async function getStoreAnalytics(): Promise<StoreAnalytics> {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    { count: totalStores, error: errTotal },
    { count: activeStores, error: errActive },
    { count: newStores24h, error: errNew24h },
    { data: recentStores, error: errRecent },
  ] = await Promise.all([
    supabase.from('stores').select('*', { count: 'estimated', head: true }),
    supabase.from('stores').select('*', { count: 'estimated', head: true }).eq('active', true),
    supabase.from('stores').select('*', { count: 'exact', head: true }).gte('created_at', twentyFourHoursAgo),
    supabase
      .from('stores')
      .select('id, brand, logo, active, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const queryError = errTotal || errActive || errNew24h || errRecent;
  if (queryError) {
    throw new Error(`Store Analytics Error: ${queryError.message}`);
  }

  const total = totalStores || 0;
  const active = activeStores || 0;
  const new24h = newStores24h || 0;
  const previousTotal = Math.max(0, total - new24h);

  const percentageChange24h = previousTotal > 0
    ? Number(((new24h / previousTotal) * 100).toFixed(1))
    : (new24h > 0 ? 100 : 0);

  return {
    totalStores: total,
    activeStores: active,
    inactiveStores: total - active,
    newStores24h: new24h,
    percentageChange24h,
    recentStores: (recentStores as StoreItem[]) || [],
  };
}

/**
 * Fetch all stores list
 */
export async function getAllStores(): Promise<StoreItem[]> {
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch stores: ${error.message}`);
  }

  return (data as StoreItem[]) || [];
}

/**
 * Create a new store
 */
export async function createStore(input: CreateStoreInput): Promise<StoreItem> {
  const { data, error } = await supabase
    .from('stores')
    .insert([
      {
        brand: input.brand,
        logo: input.logo || null,
        active: input.active ?? true,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create store: ${error.message}`);
  }

  return data as StoreItem;
}

/**
 * Update an existing store
 */
export async function updateStore(id: number, input: UpdateStoreInput): Promise<StoreItem> {
  const { data, error } = await supabase
    .from('stores')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update store: ${error.message}`);
  }

  return data as StoreItem;
}

/**
 * Delete a store by ID
 */
export async function deleteStore(id: number): Promise<void> {
  const { error } = await supabase
    .from('stores')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete store: ${error.message}`);
  }
}