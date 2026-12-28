import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <p className="font-semibold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-muted">Check the address, or start again from the home page.</p>
      <Link href="/" className="btn-primary mt-6">Go to home page</Link>
    </div>
  );
}
