import type { z } from "zod";
import type { ClinicSlot } from "@/generated/prisma/client";
import type { Page, Slot } from "@/types/clinic";
import { clinicToday } from "./dates";
import { db } from "./db";
import type { listSchema } from "./validation";

export function toSlot(slot: ClinicSlot): Slot {
  const { id, clinicName, doctorName, date, startTime, endTime, availability } = slot;
  return {
    id, clinicName, doctorName, startTime, endTime, availability,
    date: date.toISOString().slice(0, 10),
  };
}

/** Upcoming slots, soonest first. Same-day slots are left out because they may have started. */
export async function listSlots(
  { page, limit, q, available }: z.output<typeof listSchema>,
): Promise<Page<Slot>> {
  const where = {
    date: { gt: clinicToday() },
    ...(available ? { availability: "AVAILABLE" as const } : {}),
    ...(q
      ? {
          OR: [
            { clinicName: { contains: q, mode: "insensitive" as const } },
            { doctorName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, slots] = await db.$transaction([
    db.clinicSlot.count({ where }),
    db.clinicSlot.findMany({
      where,
      orderBy: [{ date: "asc" }, { startTime: "asc" }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return {
    data: slots.map(toSlot),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getSlot(id: string): Promise<Slot | null> {
  const slot = await db.clinicSlot.findUnique({ where: { id } });
  return slot && toSlot(slot);
}
