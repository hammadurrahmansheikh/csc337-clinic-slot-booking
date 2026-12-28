"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/client-api";
import { formatDate } from "@/lib/dates";
import { nextStatus } from "@/lib/status";
import type { AppointmentStatus, StaffAppointment } from "@/types/clinic";
import { StatusBadge } from "./badges";

const actions: Partial<Record<AppointmentStatus, string>> = {
  CONFIRMED: "Confirm",
  COMPLETED: "Mark completed",
};

export function StaffAppointments({ appointments }: { appointments: StaffAppointment[] }) {
  const router = useRouter();
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) => clientApi.setStatus(id, status),
    onSettled: () => router.refresh(),
  });

  if (appointments.length === 0) {
    return <p className="panel p-6 text-muted">No appointments yet. New bookings from students appear here.</p>;
  }
  return (
    <>
      {update.isError && <p role="alert" className="alert mb-4">{update.error.message}</p>}
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[46rem] text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              {["Student", "Date and time", "Doctor", "Status", "Action"].map((heading) => (
                <th key={heading} scope="col" className="px-5 py-3 font-semibold">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {appointments.map(({ id, student, clinicSlot: slot, status }) => {
              const next = nextStatus(status);
              return (
                <tr key={id} data-slot-id={slot.id}>
                  <td className="px-5 py-4 font-semibold">{student.username}</td>
                  <td className="px-5 py-4 tabular-nums">
                    {formatDate(slot.date)}
                    <span className="block text-sm text-muted">{slot.startTime} to {slot.endTime}</span>
                  </td>
                  <td className="px-5 py-4">
                    {slot.doctorName}
                    <span className="block text-sm text-muted">{slot.clinicName}</span>
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={status} /></td>
                  <td className="px-5 py-4">
                    {next ? (
                      <button
                        type="button"
                        className="btn-secondary whitespace-nowrap"
                        disabled={update.isPending}
                        onClick={() => update.mutate({ id, status: next })}
                      >
                        {actions[next]}
                      </button>
                    ) : (
                      <span className="text-sm text-muted">No further action</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
