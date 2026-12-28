import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StaffAppointments } from "@/components/staff-appointments";
import { listAllAppointments } from "@/lib/appointments";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Manage appointments" };
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=/staff");
  if (user.role !== "staff") redirect("/dashboard");
  const appointments = await listAllAppointments();
  const count = (status: string) => appointments.filter((item) => item.status === status).length;

  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold tracking-tight">Staff dashboard</h1>
      <p className="mb-8 mt-2 text-muted">
        {count("PENDING")} pending, {count("CONFIRMED")} confirmed, {count("COMPLETED")} completed.
        Appointments move forward one step at a time.
      </p>
      <StaffAppointments appointments={appointments} />
    </div>
  );
}
