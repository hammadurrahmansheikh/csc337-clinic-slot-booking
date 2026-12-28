import type { Appointment, AppointmentStatus, Page, Slot } from "@/types/clinic";

export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new RequestError(0, "Could not reach the server. Check your connection and try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new RequestError(response.status, body?.error?.message ?? "Something went wrong. Please try again.");
  }
  return body as T;
}

const send = (method: string, body: unknown): RequestInit => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});

export const clientApi = {
  myAppointments: async () => (await request<{ data: Appointment[] }>("/api/v1/bookings/mine")).data,
  availableSlots: async () =>
    (await request<Page<Slot>>("/api/v1/resources?available=true&limit=100")).data,
  slot: async (id: string) => (await request<{ data: Slot }>(`/api/v1/resources/${id}`)).data,
  book: async (clinicSlotId: string) =>
    (await request<{ data: Appointment }>("/api/v1/bookings", send("POST", { clinicSlotId }))).data,
  setStatus: async (id: string, status: AppointmentStatus) =>
    (await request<{ data: Appointment }>(`/api/v1/bookings/${id}/status`, send("PATCH", { status }))).data,
};
