import { NextResponse } from "next/server";
import { apiRoute } from "@/lib/api";
import { listAppointmentsFor } from "@/lib/appointments";
import { requireRole } from "@/lib/auth";

export const GET = apiRoute(async (request) => {
  const user = await requireRole(request, "student");
  return NextResponse.json({ data: await listAppointmentsFor(user.id) });
});
