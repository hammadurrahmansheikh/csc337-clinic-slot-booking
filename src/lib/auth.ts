import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import type { Role } from "@/types/clinic";
import { ApiError } from "./api";
import { db } from "./db";
import { verifyAccessToken } from "./token";

/** Origin of this deployment, taken from configuration rather than the request's Host header. */
function appOrigin(): string {
  if (process.env.NEXTAUTH_URL) return new URL(process.env.NEXTAUTH_URL).origin;
  const host = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_URL;
  return host ? `https://${host}` : `http://localhost:${process.env.PORT ?? 3000}`;
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: { username: { label: "Username" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        const response = await fetch(`${appOrigin()}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: credentials?.username, password: credentials?.password }),
          cache: "no-store",
        });
        if (response.status === 401 || response.status === 422) return null;
        if (!response.ok) throw new Error("LoginUnavailable");
        // The access token stays on the server: browser calls use the httpOnly session cookie.
        const { user } = (await response.json()) as {
          user: { id: string; username: string; role: Role };
        };
        return { id: user.id, name: user.username, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.role;
      return session;
    },
  },
};

const findUser = (id: string) =>
  db.user.findUnique({ where: { id }, select: { id: true, username: true, role: true, createdAt: true } });

/** The signed-in user for Server Components, read again from the database. */
export async function currentUser() {
  const session = await getServerSession(authOptions);
  return session ? findUser(session.user.id) : null;
}

/** Authorizes an API call by Bearer token or session cookie, using the role stored in the database. */
export async function requireRole(request: NextRequest, role: Role) {
  const authorization = request.headers.get("authorization");
  const userId = authorization
    ? await verifyAccessToken(authorization.replace(/^Bearer\s+/i, ""))
    : (await getToken({ req: request }))?.sub;
  const user = userId ? await findUser(userId) : null;
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Please sign in to continue.");
  if (user.role !== role) {
    throw new ApiError(403, "FORBIDDEN", `Only ${role === "staff" ? "staff" : "students"} can do this.`);
  }
  return user;
}
