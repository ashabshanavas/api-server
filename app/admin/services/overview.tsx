import { supabase } from '../utils/supabase';

export interface ListAnalytics {
  listCount: number;
  listsToday: number;
}

export interface ProdCard {
  monthlyProdCount: number; // Total added this month
  addedProdCount: number;   // Added in last 24h
  activeProdCount: number;  // Currently active products
}

export async function getListData(): Promise<ListAnalytics> {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [totalRes, todayRes] = await Promise.all([
    supabase.from('lists').select('id', { count: 'exact', head: true }),
    supabase.from('lists').select('id', { count: 'exact', head: true }).gte('created_at', twentyFourHoursAgo),
  ]);

  return {
    listCount: totalRes.count ?? 0,
    listsToday: todayRes.count ?? 0,
  };
}
export interface UserAnalytics {
  totalUsers: number;
  usersToday: number;
  avgSessionSeconds: number;
  avgSessionFormatted: string;
}

export async function getUserData(): Promise<UserAnalytics> {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [totalRes, todayRes, sessionsRes] = await Promise.all([
    // 1. Total registered users
    supabase.from('profiles').select('id', { count: 'exact', head: true }),

    // 2. Users created in last 24 hours
    supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', twentyFourHoursAgo),

    // 3. Session duration values for averaging
    supabase.from('user_sessions').select('duration_seconds'),
  ]);

  const totalUsers = totalRes.count ?? 0;
  const usersToday = todayRes.count ?? 0;

  // Calculate Average Session Duration
  const sessions = sessionsRes.data ?? [];
  const validSessions = sessions.filter((s) => typeof s.duration_seconds === 'number');

  let avgSeconds = 0;
  if (validSessions.length > 0) {
    const totalDuration = validSessions.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
    avgSeconds = Math.round(totalDuration / validSessions.length);
  }

  // Format into min / sec (e.g. 4m 12s)
  const minutes = Math.floor(avgSeconds / 60);
  const remainingSeconds = avgSeconds % 60;
  const formattedDuration = minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;

  return {
    totalUsers,
    usersToday,
    avgSessionSeconds: avgSeconds,
    avgSessionFormatted: formattedDuration,
  };
}
export async function getProductData(): Promise<ProdCard> {
  const now = new Date();
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const todayDateStr = now.toISOString().split('T')[0];
  const startOfMonthIso = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfNextMonthIso = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();

  const [monthlyRes, todayRes, activeRes] = await Promise.all([

    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfMonthIso)
      .lt('created_at', startOfNextMonthIso),

    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', twentyFourHoursAgo),

    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .gte('expiry_date', todayDateStr),
  ]);

  return {
    monthlyProdCount: monthlyRes.count ?? 0,
    addedProdCount: todayRes.count ?? 0,
    activeProdCount: activeRes.count ?? 0,
  };
}

// export async function getFlyers()