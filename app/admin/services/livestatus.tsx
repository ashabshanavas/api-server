import { supabase } from '../utils/supabase';

/** A live flyer that stops showing within the next two days. `expiry` is a calendar day ("2026-10-19"). */
export interface ExpiringFlyer {
  id: string;
  shop: string;
  offer: string;
  expiry: string;
  products: number;
}

/**
 * A flyer that has detected items on its pages but no products yet, so the products have not
 * been created from the detections. `pages` is how many distinct pages have detections and
 * `detections` is counted from the latest result per page.
 */
export interface AwaitingFlyer {
  id: string;
  shop: string;
  offer: string;
  expiry: string | null;
  total_pages: number | null;
  pages: number;
  detections: number;
}

/**
 * What is happening in the app right now, as shoppers see it:
 *  - "live" means in date AND switched on (the product, its flyer and its store)
 *  - "hidden" means switched off by an admin
 */
export interface LiveStatus {
  generated_at: string;
  products: {
    live: number;
    hidden: number;
    added_24h: number;
  };
  flyers: {
    live: number;
    total: number;
    added_24h: number;
    hidden: number;
    expiring_count: number;
    expiring: ExpiringFlyer[];
    awaiting_products_count: number;
    awaiting_products: AwaitingFlyer[];
  };
  stores: {
    total: number;
    active: number;
    off: { id: number; brand: string }[];
  };
  users: {
    total: number;
    active_7d: number;
  };
  shouts: {
    total: number;
    showing_now: number;
    scheduled: number;
    drafts: number;
    ending_24h: number;
  };
}

/**
 * One request for the Overview's "right now" numbers. They are worked out in the database by the
 * `admin_overview` function, which returns counts and a short list of flyers and stores (no personal data).
 */
export async function getLiveStatus(): Promise<LiveStatus> {
  const { data, error } = await supabase.rpc('admin_overview');

  if (error) {
    throw new Error(`Failed to load live status: ${error.message}`);
  }
  return data as LiveStatus;
}