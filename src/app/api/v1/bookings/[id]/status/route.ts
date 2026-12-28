import { NextResponse } from "next/server";
import { apiRoute, readJson } from "@/lib/api";
import { changeStatus } from "@/lib/appointments";
import { requireRole } from "@/lib/auth";
import { parse, statusSchema } from "@/lib/validation";

export const PATCH = apiRoute<{ id: string }>(async (request, { params, log }) => {
  const staff = await requireRole(request, "staff");
  const { status } = parse(statusSchema, await readJson(request));
  const appointment = await changeStatus(params.id, status);
  log.info({ staffId: staff.id, appointmentId: appointment.id, status }, "appointment status changed");
  return NextResponse.json({ data: appointment });
});
