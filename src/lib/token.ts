import { jwtVerify, SignJWT } from "jose";

const ISSUER = "clinic-slot-booking";

function key() {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export const signAccessToken = (userId: string, role: string) =>
  new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId).setIssuer(ISSUER).setIssuedAt().setExpirationTime("1h")
    .sign(key());

export async function verifyAccessToken(token: string): Promise<string | null> {
  const secret = key();
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
