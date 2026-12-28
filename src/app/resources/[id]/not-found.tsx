import Link from "next/link";

export default function SlotNotFound() {
  return (
    <div className="shell py-20">
      <p className="font-semibold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">This clinic slot does not exist</h1>
      <p className="mt-2 text-muted">The link may be wrong, or the slot may have been removed.</p>
      <Link href="/resources" className="btn-primary mt-6">Browse clinic slots</Link>
    </div>
  );
}
