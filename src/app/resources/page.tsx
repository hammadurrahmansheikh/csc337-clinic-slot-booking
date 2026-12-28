import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { SlotCard } from "@/components/slot-card";
import { listSlots } from "@/lib/slots";
import { listSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Clinic slots" };
// SSR: search, page and availability must be current on every request.
export const dynamic = "force-dynamic";

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function ResourcesPage({ searchParams }: { searchParams: Search }) {
  const { q: rawQ, page: rawPage } = await searchParams;
  const parsed = listSchema.safeParse({ q: rawQ, page: rawPage });
  const query = parsed.success ? parsed.data : listSchema.parse({});
  const { data, pagination } = await listSlots(query);
  const { page, total, totalPages } = pagination;
  const href = (target: number) =>
    `/resources?${new URLSearchParams({ ...(query.q ? { q: query.q } : {}), page: String(target) })}`;

  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold tracking-tight">Clinic slots</h1>
      <p className="mt-2 text-muted">Upcoming appointment times, soonest first.</p>
      <Form action="/resources" role="search" className="mt-6 flex flex-wrap gap-3">
        <label htmlFor="q" className="sr-only">Search by clinic or doctor</label>
        <input
          key={query.q} id="q" name="q" type="search" defaultValue={query.q} maxLength={100}
          placeholder="Search by clinic or doctor" className="field max-w-md flex-1"
        />
        <button type="submit" className="btn-primary">Search</button>
        {query.q && <Link href="/resources" className="btn-secondary">Clear</Link>}
      </Form>
      <p className="mt-6 text-sm text-muted" role="status">
        {total} {total === 1 ? "slot" : "slots"}{query.q && ` for “${query.q}”`}
      </p>
      {data.length > 0 ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((slot) => <SlotCard key={slot.id} slot={slot} />)}
        </div>
      ) : (
        <p className="panel mt-3 p-6 text-muted">No slots found. Try another clinic or doctor name.</p>
      )}
      <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
        {page > 1 ? <Link href={href(page - 1)} className="btn-secondary">Previous</Link> : <span />}
        <span className="text-muted">Page {page} of {totalPages}</span>
        {page < totalPages ? <Link href={href(page + 1)} className="btn-secondary">Next</Link> : <span />}
      </nav>
    </div>
  );
}
