import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ApiError, apiRoute, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { signAccessToken } from "@/lib/token";
import { loginSchema, parse } from "@/lib/validation";

// Compared when the username is unknown, so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 12);

export const POST = apiRoute(async (request, { log }) => {
  const { username, password } = parse(loginSchema, await readJson(request));
  const user = await db.user.findUnique({ where: { username } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    log.warn("login failed");
    throw new ApiError(401, "INVALID_CREDENTIALS", "Incorrect username or password.");
  }
  log.info({ userId: user.id, role: user.role }, "login succeeded");
  return NextResponse.json({
    accessToken: await signAccessToken(user.id, user.role),
    user: { id: user.id, username: user.username, role: user.role },
  });
});
