import { student } from "@/config/student";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="shell flex flex-col gap-1 py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <p className="font-semibold text-ink">
          {student.name} | {student.registrationNumber}
        </p>
        <p>CSC337 Advanced Web Technologies, Lab Final</p>
      </div>
    </footer>
  );
}
