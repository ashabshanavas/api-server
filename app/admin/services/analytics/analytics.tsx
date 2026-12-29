import { supabase } from '../../utils/supabase';

/** One day on a chart. `d` is a calendar day ("2026-10-19") on the Qatar clock. */
export interface DayPoint {
  d: string;
  n: number;
}

export interface CountItem {
  n: number;
}

export interface AnalyticsData {
  generated_at: string;
  days: number;
  users: {
    total: number;
    signups: number;
    signups_prev: number;
    active_7d: number;
    active_30d: number;
    profiles: number;
    premium: number;
    signups_by_day: DayPoint[];
  };
  engagement: {
    lists_total: number;
    lists: number;
    lists_prev: number;
    lists_by_day: DayPoint[];
    alerts_total: number;
    alerts_active: number;
    alerts_created: number;
    triggers_total: number;
    triggers: number;
    triggers_prev: number;
    triggers_by_day: DayPoint[];
    notifications_sent: number;
    push_tokens_active: number;
    push_by_device: (CountItem & { device: string })[];
    top_alert_categories: (CountItem & { category: string })[];
  };
  sessions: {
    total: number;
    period: number;
    avg_seconds: number | null;
    last_session_at: string | null;
    by_day: DayPoint[];
  };
  catalog: {
    products_total: number;
    products_live: number;
    products_added: number;
    products_24h: number;
    products_by_day: DayPoint[];
    flyers_total: number;
    flyers_live: number;
    flyers_added: number;
    flyers_24h: number;
    flyers_by_day: DayPoint[];
    stores_total: number;
    stores_active: number;
    products_by_store: (CountItem & { store: string })[];
    top_categories: (CountItem & { category: string })[];
  };
  shouts: {
    total: number;
    showing_now: number;
    views: number;
    clicks: number;
  };
}

export const ANALYTICS_RANGES = [7, 30, 90] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

/**
 * Everything the Analytics page shows, in one request. The numbers are worked out in the
 * database by the `admin_analytics` function, which returns counts only (no personal data),
 * so nothing is downloaded row by row.
 */
export async function getAnalytics(days: AnalyticsRange): Promise<AnalyticsData> {
  const { data, error } = await supabase.rpc('admin_analytics', { p_days: days });

  if (error) {
    throw new Error(`Failed to load analytics: ${error.message}`);
  }
  return data as AnalyticsData;
}

/** Change from the previous period as a percentage, or null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}