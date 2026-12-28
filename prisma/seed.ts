import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { clinicToday } from "../src/lib/dates";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  }),
});

const accounts = [
  { username: "student1", password: "pass1234", role: "student" as const },
  { username: "staff1", password: "pass1234", role: "staff" as const },
];

const doctors = [
  ["General Medicine Clinic", "Dr. Ayesha Khan"],
  ["General Medicine Clinic", "Dr. Bilal Ahmed"],
  ["Dental Clinic", "Dr. Sana Malik"],
  ["Eye Care Clinic", "Dr. Usman Tariq"],
  ["Physiotherapy Clinic", "Dr. Hina Raza"],
  ["Dermatology Clinic", "Dr. Omar Farooq"],
  ["Nutrition Clinic", "Dr. Maryam Iqbal"],
  ["Counselling Clinic", "Dr. Zain Abbas"],
];
const times = [
  ["09:00", "09:30"],
  ["10:30", "11:00"],
  ["12:00", "12:30"],
  ["14:00", "14:30"],
  ["15:30", "16:00"],
];

async function main() {
  for (const { username, password, role } of accounts) {
    await prisma.user.upsert({
      where: { username },
      update: {},
      create: { username, role, passwordHash: await bcrypt.hash(password, 12) },
    });
  }

  // Safe to run on every deployment: slots are added only when few open ones remain.
  const today = clinicToday();
  const open = await prisma.clinicSlot.count({
    where: { date: { gt: today }, availability: "AVAILABLE" },
  });
  let created = 0;
  if (open < 20) {
    const data = Array.from({ length: 80 }, (_, i) => {
      const [clinicName, doctorName] = doctors[i % doctors.length];
      const [startTime, endTime] = times[(i + Math.floor(i / doctors.length)) % times.length];
      const date = new Date(today);
      // Two slots a day, so the seeded calendar stays bookable for weeks.
      date.setUTCDate(date.getUTCDate() + 1 + Math.floor(i / 2));
      return { clinicName, doctorName, startTime, endTime, date };
    });
    created = (await prisma.clinicSlot.createMany({ data, skipDuplicates: true })).count;
  }
  console.log(`Seed complete: ${accounts.length} accounts ready, ${created} clinic slots added.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
