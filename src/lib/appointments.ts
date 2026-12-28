import { Prisma } from "@/generated/prisma/client";
import type { Appointment, AppointmentStatus, StaffAppointment } from "@/types/clinic";
import { ApiError } from "./api";
import { clinicTime, clinicToday } from "./dates";
import { db } from "./db";
import { toSlot } from "./slots";
import { nextStatus } from "./status";

type Row = Prisma.AppointmentGetPayload<{ include: { clinicSlot: true } }>;

function toAppointment({ id, status, createdAt, updatedAt, clinicSlot }: Row): Appointment {
  return {
    id, status, clinicSlot: toSlot(clinicSlot),
    createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString(),
  };
}

const slotTaken = () =>
  new ApiError(409, "SLOT_TAKEN", "This clinic slot has already been booked. Please choose another slot.");

/**
 * Claims the slot and creates the appointment in one transaction. The conditional
 * update lets a single request win; the unique clinicSlotId is the final safeguard.
 */
export async function createAppointment(userId: string, clinicSlotId: string): Promise<Appointment> {
  try {
    return await db.$transaction(async (tx) => {
      const slot = await tx.clinicSlot.findUnique({ where: { id: clinicSlotId } });
      if (!slot) throw new ApiError(404, "SLOT_NOT_FOUND", "This clinic slot does not exist.");
      const today = clinicToday();
      if (slot.date < today || (+slot.date === +today && slot.startTime <= clinicTime())) {
        throw new ApiError(422, "SLOT_EXPIRED", "This clinic slot has already started.");
      }
      const claimed = await tx.clinicSlot.updateMany({
        where: { id: clinicSlotId, availability: "AVAILABLE" },
        data: { availability: "BOOKED" },
      });
      if (claimed.count === 0) throw slotTaken();
      return toAppointment(
        await tx.appointment.create({ data: { userId, clinicSlotId }, include: { clinicSlot: true } }),
      );
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw slotTaken();
    }
    throw error;
  }
}

export async function listAppointmentsFor(userId: string): Promise<Appointment[]> {
  const rows = await db.appointment.findMany({
    where: { userId }, include: { clinicSlot: true }, orderBy: { createdAt: "desc" },
  });
  return rows.map(toAppointment);
}

export async function listAllAppointments(): Promise<StaffAppointment[]> {
  const rows = await db.appointment.findMany({
    include: { clinicSlot: true, user: { select: { id: true, username: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return rows.map((row) => ({ ...toAppointment(row), student: row.user }));
}

export async function changeStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const current = await db.appointment.findUnique({ where: { id } });
  if (!current) throw new ApiError(404, "APPOINTMENT_NOT_FOUND", "This appointment does not exist.");
  const next = nextStatus(current.status);
  if (status !== next) {
    throw new ApiError(
      422, "INVALID_TRANSITION",
      next
        ? `A ${current.status} appointment can only move to ${next}.`
        : `A ${current.status} appointment cannot change status.`,
    );
  }
  // Matching on the old status stops two staff members applying the same step twice.
  const updated = await db.appointment.updateMany({
    where: { id, status: current.status }, data: { status },
  });
  if (updated.count === 0) {
    throw new ApiError(409, "STATUS_CHANGED", "This appointment was just updated by someone else.");
  }
  return toAppointment(
    await db.appointment.findUniqueOrThrow({ where: { id }, include: { clinicSlot: true } }),
  );
}
