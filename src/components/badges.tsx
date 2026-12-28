import type { AppointmentStatus, Slot } from "@/types/clinic";

const base = "inline-block whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-semibold";

export function AvailabilityBadge({ availability }: { availability: Slot["availability"] }) {
  return availability === "AVAILABLE" ? (
    <span className={`${base} bg-brand-soft text-brand-dark`}>Available</span>
  ) : (
    <span className={`${base} bg-danger-soft text-danger`}>Booked</span>
  );
}

const statuses: Record<AppointmentStatus, [label: string, colors: string]> = {
  PENDING: ["Pending", "bg-amber-soft text-[#79500a]"],
  CONFIRMED: ["Confirmed", "bg-brand-soft text-brand-dark"],
  COMPLETED: ["Completed", "bg-ink text-white"],
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const [label, colors] = statuses[status];
  return <span className={`${base} ${colors}`}>{label}</span>;
}
