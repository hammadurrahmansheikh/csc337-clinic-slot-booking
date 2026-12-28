import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="shell py-14">
      <div className="panel mx-auto max-w-md p-6 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight">Log in</h1>
        <p className="mb-6 mt-2 text-muted">Students book appointments. Staff manage them.</p>
        <Suspense><LoginForm /></Suspense>
      </div>
    </div>
  );
}
