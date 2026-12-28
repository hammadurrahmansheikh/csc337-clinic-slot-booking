"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { clientApi } from "@/lib/client-api";
import { keys, useBookSlot } from "@/lib/use-book-slot";
import type { Slot } from "@/types/clinic";
import { AvailabilityBadge } from "./badges";

/** Live availability and booking on top of the cached details page. */
export function BookingPanel({ slot: cached }: { slot: Slot }) {
  const { data: session, status } = useSession();
  const { data: slot = cached } = useQuery({
    queryKey: keys.slot(cached.id),
    queryFn: () => clientApi.slot(cached.id),
    placeholderData: cached,
  });
  const booking = useBookSlot();
  const available = slot.availability === "AVAILABLE";

  return (
    <section aria-labelledby="booking-heading" className="panel p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="booking-heading" className="text-xl font-bold">Book this slot</h2>
        {!booking.isSuccess && <AvailabilityBadge availability={slot.availability} />}
      </div>

      {booking.isSuccess ? (
        <div role="status" className="mt-4 rounded-lg bg-brand-soft p-4 text-brand-dark">
          <p className="font-bold">Your appointment is booked.</p>
          <p className="mt-1">It is pending until clinic staff confirm it.</p>
          <Link href="/dashboard" className="btn-primary mt-4 w-full">View my appointments</Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {booking.isError && <p role="alert" className="alert">{booking.error.message}</p>}
          {!available && !booking.isError && <p className="text-muted">Someone has already booked this slot.</p>}
          {available && status === "unauthenticated" && (
            <>
              <p className="text-muted">Log in with your student account to book.</p>
              <Link href={`/login?callbackUrl=/resources/${slot.id}`} className="btn-primary w-full">Log in to book</Link>
            </>
          )}
          {available && session?.user.role === "staff" && (
            <p className="text-muted">Staff accounts manage appointments and cannot book them.</p>
          )}
          {available && session?.user.role === "student" && (
            <button type="button" className="btn-primary w-full" disabled={booking.isPending} onClick={() => booking.mutate(slot)}>
              {booking.isPending ? "Booking…" : "Book appointment"}
            </button>
          )}
          {!available && <Link href="/resources" className="btn-secondary w-full">Find another slot</Link>}
        </div>
      )}
    </section>
  );
}
