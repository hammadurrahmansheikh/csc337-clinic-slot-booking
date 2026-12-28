import Link from "next/link";
import { formatDate } from "@/lib/dates";
import type { Slot } from "@/types/clinic";
import { AvailabilityBadge } from "./badges";

export function SlotCard({ slot }: { slot: Slot }) {
  return (
    <article className="panel flex flex-col p-5" aria-label={`${slot.doctorName}, ${slot.clinicName}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{formatDate(slot.date)}</p>
          <p className="text-2xl font-bold tabular-nums tracking-tight">{slot.startTime} to {slot.endTime}</p>
        </div>
        <AvailabilityBadge availability={slot.availability} />
      </div>
      <div className="mt-4 border-t border-dashed border-line pt-4">
        <h2 className="text-lg font-semibold">{slot.doctorName}</h2>
        <p className="text-muted">{slot.clinicName}</p>
      </div>
      <Link href={`/resources/${slot.id}`} className="btn-secondary mt-5">View slot details</Link>
    </article>
  );
}
