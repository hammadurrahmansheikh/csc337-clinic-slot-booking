import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { CORRELATION_HEADER, correlationIdFrom } from "@/lib/correlation";

/**
 * Gives every request a correlation ID and redirects early from protected pages.
 * Pages and API routes check authorization again on the server.
 */
export async function proxy(request: NextRequest) {
  const correlationId = correlationIdFrom(request.headers);
  const { pathname } = request.nextUrl;

  let response: NextResponse | undefined;
  if (/^\/(dashboard|staff)(\/|$)/.test(pathname)) {
    const token = await getToken({ req: request });
    if (!token) {
      const login = new URL("/login", request.url);
      login.searchParams.set("callbackUrl", pathname);
      response = NextResponse.redirect(login);
    } else if (pathname.startsWith("/staff") && token.role !== "staff") {
      response = NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }
  if (!response) {
    const headers = new Headers(request.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"] };
