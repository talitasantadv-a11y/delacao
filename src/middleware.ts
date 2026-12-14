import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const FINANCEIRO_ONLY_PREFIXES = ["/financeiro"];
const ADMIN_ONLY_PREFIXES = ["/atletas/gerenciar", "/usuarios"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isPublic = pathname === "/login" || pathname.startsWith("/api/auth");

  if (isPublic) return NextResponse.next();

  const session = req.auth;
  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.user.role;

  if (
    FINANCEIRO_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) &&
    role !== "ADMIN" &&
    role !== "FINANCEIRO"
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (
    ADMIN_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) &&
    role !== "ADMIN"
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads).*)"],
};
