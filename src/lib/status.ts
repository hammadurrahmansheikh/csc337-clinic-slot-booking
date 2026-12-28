import type { AppointmentStatus } from "@/types/clinic";

const NEXT: Record<AppointmentStatus, AppointmentStatus | null> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "COMPLETED",
  COMPLETED: null,
};

/** The only status an appointment may move to, or null when it is finished. */
export const nextStatus = (status: AppointmentStatus) => NEXT[status];
