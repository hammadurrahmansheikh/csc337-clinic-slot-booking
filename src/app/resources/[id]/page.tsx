import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BookingPanel } from "@/components/booking-panel";
import { formatDate } from "@/lib/dates";
import { getSlot } from "@/lib/slots";

// ISR: cached for 60 seconds, and refreshed at once when the slot is booked.
export const revalidate = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };
const loadSlot = cache(getSlot);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slot = await loadSlot((await params).id);
  return { title: slot ? `${slot.doctorName}, ${formatDate(slot.date)}` : "Slot not found" };
}

export default async function SlotPage({ params }: Props) {
  const slot = await loadSlot((await params).id);
  if (!slot) notFound();
  const details = [
    ["Clinic", slot.clinicName],
    ["Doctor", slot.doctorName],
    ["Date", formatDate(slot.date)],
    ["Starts", slot.startTime],
    ["Ends", slot.endTime],
  ];

  return (
    <div className="shell py-10">
      <Link href="/resources" className="font-semibold text-brand hover:underline">Back to clinic slots</Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Appointment with {slot.doctorName}</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <dl className="panel divide-y divide-line px-6">
          {details.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[7rem_1fr] gap-4 py-4">
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <BookingPanel slot={slot} />
      </div>
    </div>
  );
}
