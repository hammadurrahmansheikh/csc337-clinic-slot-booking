import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudentDashboard } from "@/components/student-dashboard";
import { currentUser } from "@/lib/auth";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "My appointments" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard");
  if (user.role !== "student") redirect("/staff");
  const info = [
    ["Username", user.username],
    ["Account type", "Student"],
    ["Member since", formatDate(user.createdAt.toISOString().slice(0, 10))],
  ];

  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold tracking-tight">Student dashboard</h1>
      <dl className="mb-10 mt-4 flex flex-wrap gap-x-10 gap-y-3">
        {info.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <StudentDashboard />
    </div>
  );
}
