export type Role = "student" | "staff";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED";

export interface Slot {
  id: string;
  clinicName: string;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  availability: "AVAILABLE" | "BOOKED";
}

export interface Appointment {
  id: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
  clinicSlot: Slot;
}

export interface StaffAppointment extends Appointment {
  student: { id: string; username: string };
}

export interface Page<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
