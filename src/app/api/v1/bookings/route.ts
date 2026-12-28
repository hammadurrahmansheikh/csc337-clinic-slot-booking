import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { apiRoute, readJson } from "@/lib/api";
import { createAppointment } from "@/lib/appointments";
import { requireRole } from "@/lib/auth";
import { bookingSchema, parse } from "@/lib/validation";

export const POST = apiRoute(async (request, { log }) => {
  const user = await requireRole(request, "student");
  const { clinicSlotId } = parse(bookingSchema, await readJson(request));
  const appointment = await createAppointment(user.id, clinicSlotId);
  // Refresh the cached (ISR) details page straight away.
  revalidatePath(`/resources/${clinicSlotId}`);
  log.info({ userId: user.id, appointmentId: appointment.id, clinicSlotId }, "appointment created");
  return NextResponse.json({ data: appointment }, { status: 201 });
});
