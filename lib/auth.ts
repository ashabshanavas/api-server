export type UserRole = "admin" | "brand";

export type AuthSession = {
  email: string;
  role: UserRole;
  brandId?: string;
  exp: number;
};

export const SESSION_COOKIE_NAME = "bd_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const DEMO_ACCOUNTS: Record<
  string,
  { role: UserRole; brandId?: string; name: string }
> = {
  "admin@bigdealz.com": { role: "admin", name: "Admin User" },
  // "lulu@bigdealz.com": {
  //   role: "brand",
  //   brandId: "lulu-hypermarket",
  //   name: "LuLu Hypermarket",
  // },
  // "nestogroup@bigdealz.com": {
  //   role: "brand",
  //   brandId: "nesto-group",
  //   name: "Nesto Group",
  // },
  // "carrefour@bigdealz.com": {
  //   role: "brand",
  //   brandId: "carrefour",
  //   name: "Carrefour",
  // },
};

export function createSession(email: string): AuthSession | null {
  const account = DEMO_ACCOUNTS[email];
  if (!account) return null;

  return {
    email,
    role: account.role,
    ...(account.brandId ? { brandId: account.brandId } : {}),
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
}

export function parseSessionCookie(value: string | undefined): AuthSession | null {
  if (!value) return null;
  try {
    const session = JSON.parse(value) as AuthSession;
    if (
      !session.email ||
      !session.role ||
      typeof session.exp !== "number" ||
      session.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    const account = DEMO_ACCOUNTS[session.email];
    if (!account || account.role !== session.role) return null;
    if (session.role === "brand" && session.brandId !== account.brandId) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function getAccountDisplayName(email: string): string {
  return DEMO_ACCOUNTS[email]?.name ?? email;
}
