"use client";

import { getSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

/** Only same-site paths are followed after login. */
function safePath(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username")).trim();
    const password = String(form.get("password"));
    if (!username || !password) return setError("Enter your username and password.");
    setError("");
    setPending(true);
    const attempt = () => signIn("credentials", { username, password, redirect: false }).catch(() => null);
    let result = await attempt();
    let session = result?.ok ? await getSession() : null;
    if (result?.ok && !session) {
      // On a first visit, another tab can replace the CSRF cookie mid-login. NextAuth then
      // answers "ok" without signing in, so try once more with the settled cookie.
      result = await attempt();
      session = result?.ok ? await getSession() : null;
    }
    if (!session) {
      setPending(false);
      return setError(
        result?.error === "CredentialsSignin"
          ? "Incorrect username or password."
          : "Login is not available right now. Please try again.",
      );
    }
    const home = session.user.role === "staff" ? "/staff" : "/dashboard";
    router.replace(safePath(params.get("callbackUrl")) ?? home);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block font-semibold">Username</label>
        <input id="username" name="username" className="field" autoComplete="username" autoCapitalize="none" required />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-semibold">Password</label>
        <input id="password" name="password" type="password" className="field" autoComplete="current-password" required />
      </div>
      {error && <p role="alert" className="alert">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
