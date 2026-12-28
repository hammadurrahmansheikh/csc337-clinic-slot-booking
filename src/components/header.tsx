"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Home" },
    { href: "/resources", label: "Clinic slots" },
    ...(session?.user.role === "student" ? [{ href: "/dashboard", label: "My appointments" }] : []),
    ...(session?.user.role === "staff" ? [{ href: "/staff", label: "Manage appointments" }] : []),
  ];

  return (
    <header className="border-b border-line bg-white">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight text-brand">ClinicSlot</Link>
        <nav aria-label="Main" className="order-3 flex w-full flex-wrap gap-1 sm:order-none sm:w-auto sm:flex-1">
          {links.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 font-medium ${active ? "bg-brand-soft text-brand-dark" : "text-muted hover:text-ink"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        {/* Fixed height keeps the header steady while the session loads. */}
        <div className="flex min-h-11 items-center gap-3">
          {status === "authenticated" && (
            <>
              <span className="text-sm text-muted">{session.user.name}</span>
              <button type="button" className="btn-secondary" onClick={() => signOut({ callbackUrl: "/" })}>
                Log out
              </button>
            </>
          )}
          {status === "unauthenticated" && <Link href="/login" className="btn-primary">Log in</Link>}
        </div>
      </div>
    </header>
  );
}
