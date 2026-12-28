"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { clientApi } from "@/lib/client-api";
import { formatDate } from "@/lib/dates";
import { isOptimistic, keys, useBookSlot } from "@/lib/use-book-slot";
import type { Appointment } from "@/types/clinic";
import { StatusBadge } from "./badges";
import { BookingForm } from "./booking-form";

export function StudentDashboard() {
  const appointments = useQuery({ queryKey: keys.appointments, queryFn: clientApi.myAppointments });
  const slots = useQuery({ queryKey: keys.availableSlots, queryFn: clientApi.availableSlots });
  const booking = useBookSlot();

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <section aria-labelledby="appointments-heading">
        <h2 id="appointments-heading" className="mb-4 text-xl font-bold">Your appointments</h2>
        {appointments.isPending && <LoadingList />}
        {appointments.isError && (
          <div role="alert" className="alert flex flex-wrap items-center justify-between gap-3">
            <p>Your appointments could not be loaded. {appointments.error.message}</p>
            <button type="button" className="btn-secondary" onClick={() => appointments.refetch()}>Try again</button>
          </div>
        )}
        {appointments.data?.length === 0 && (
          <p className="panel p-6 text-muted">You have no appointments yet. Choose a slot in the form to book your first one.</p>
        )}
        {appointments.data && appointments.data.length > 0 && (
          <ul className="space-y-3">
            {appointments.data.map((item) => <AppointmentRow key={item.id} appointment={item} />)}
          </ul>
        )}
      </section>

      <section aria-labelledby="book-heading" className="panel p-6 lg:sticky lg:top-6">
        <h2 id="book-heading" className="mb-4 text-xl font-bold">Book an appointment</h2>
        {slots.isPending && <p role="status" className="text-muted">Loading open slots…</p>}
        {slots.isError && (
          <div role="alert" className="alert">
            <p>Open slots could not be loaded. {slots.error.message}</p>
            <button type="button" className="mt-2 font-semibold underline" onClick={() => slots.refetch()}>Try again</button>
          </div>
        )}
        {slots.data && (
          <BookingForm
            slots={slots.data}
            pending={booking.isPending}
            serverError={booking.error?.message}
            onBook={(slot) => booking.mutate(slot)}
          />
        )}
        {booking.isSuccess && (
          <p role="status" className="mt-4 rounded-lg bg-brand-soft px-4 py-3 text-brand-dark">
            Appointment booked with {booking.data.clinicSlot.doctorName}.
          </p>
        )}
      </section>
    </div>
  );
}

function AppointmentRow({ appointment }: { appointment: Appointment }) {
  const { clinicSlot: slot, status, createdAt } = appointment;
  const saving = isOptimistic(appointment);
  return (
    <li
      data-testid="appointment"
      data-slot-id={slot.id}
      data-saving={saving}
      className={`panel flex flex-wrap items-center justify-between gap-4 p-5 ${saving ? "opacity-60" : ""}`}
    >
      <div>
        <p className="font-bold tabular-nums">{formatDate(slot.date)}, {slot.startTime} to {slot.endTime}</p>
        <p>{slot.doctorName}, {slot.clinicName}</p>
        <p className="mt-1 text-sm text-muted">
          {saving ? "Saving…" : `Requested ${formatDate(createdAt.slice(0, 10))}`}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <StatusBadge status={status} />
        <Link href={`/resources/${slot.id}`} className="font-semibold text-brand underline-offset-4 hover:underline">Details</Link>
      </div>
    </li>
  );
}

function LoadingList() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading your appointments…</span>
      {[0, 1, 2].map((key) => (
        <div key={key} className="panel h-28 bg-line/40 motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
