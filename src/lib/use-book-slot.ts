"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Appointment, Slot } from "@/types/clinic";
import { clientApi } from "./client-api";

export const keys = {
  appointments: ["appointments", "mine"] as const,
  availableSlots: ["slots", "available"] as const,
  slot: (id: string) => ["slots", "detail", id] as const,
};

export const isOptimistic = (appointment: Appointment) => appointment.id.startsWith("optimistic-");

/** Books a slot, showing the appointment at once and removing it again if the API refuses. */
export function useBookSlot() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (slot: Slot) => clientApi.book(slot.id),
    onMutate: async (slot) => {
      await client.cancelQueries({ queryKey: keys.appointments });
      const previous = client.getQueryData<Appointment[]>(keys.appointments);
      const now = new Date().toISOString();
      const optimistic: Appointment = {
        id: `optimistic-${slot.id}`,
        status: "PENDING",
        createdAt: now,
        updatedAt: now,
        clinicSlot: { ...slot, availability: "BOOKED" },
      };
      if (previous) client.setQueryData(keys.appointments, [optimistic, ...previous]);
      return { previous };
    },
    onError: (_error, _slot, context) => {
      if (context?.previous) client.setQueryData(keys.appointments, context.previous);
    },
    // Not awaited, so an error message is shown without waiting for the refetch.
    onSettled: () => {
      void client.invalidateQueries({ queryKey: keys.appointments });
      void client.invalidateQueries({ queryKey: ["slots"] });
    },
  });
}
