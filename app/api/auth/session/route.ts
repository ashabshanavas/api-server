import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getAccountDisplayName,
  parseSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const session = parseSessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    brandId: session.brandId,
    name: getAccountDisplayName(session.email),
  });
}
