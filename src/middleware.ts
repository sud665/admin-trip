import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Prototype: skip actual Supabase auth check
  // In production, this would verify the user's session
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/guide/:path*"],
};
