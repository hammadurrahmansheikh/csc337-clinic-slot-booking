"use client";

import { useState, type FormEvent } from "react";
import { formatDate } from "@/lib/dates";
import type { Slot } from "@/types/clinic";

interface Props {
  slots: Slot[];
  onBook: (slot: Slot) => void;
  pending?: boolean;
  serverError?: string | null;
}

export function BookingForm({ slots, onBook, pending = false, serverError }: Props) {
  const [slotId, setSlotId] = useState("");
  const [validationError, setValidationError] = useState("");
  const error = validationError || serverError;

  function submit(event: FormEvent) {
    event.preventDefault();
    const slot = slots.find(({ id }) => id === slotId);
    if (!slot) return setValidationError("Choose a clinic slot to book.");
    setValidationError("");
    onBook(slot);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <label htmlFor="clinicSlotId" className="mb-1.5 block font-semibold">Clinic slot</label>
        <select
          id="clinicSlotId"
          className="field"
          value={slotId}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "booking-error" : undefined}
          onChange={(event) => {
            setSlotId(event.target.value);
            setValidationError("");
          }}
        >
          <option value="">Choose a slot</option>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {formatDate(slot.date)}, {slot.startTime}: {slot.doctorName} ({slot.clinicName})
            </option>
          ))}
        </select>
      </div>
      {error && <p id="booking-error" role="alert" className="alert">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Booking…" : "Book appointment"}
      </button>
    </form>
  );
}
