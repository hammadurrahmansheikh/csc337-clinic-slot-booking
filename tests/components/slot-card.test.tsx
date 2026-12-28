import { render, screen } from "@testing-library/react";
import { SlotCard } from "@/components/slot-card";
import type { Slot } from "@/types/clinic";

const slot: Slot = {
  id: "slot-1", clinicName: "Dental Clinic", doctorName: "Dr. Sana Malik",
  date: "2027-01-15", startTime: "09:00", endTime: "09:30", availability: "AVAILABLE",
};

test("shows whether a clinic slot is available or booked", () => {
  const { rerender } = render(<SlotCard slot={slot} />);
  expect(screen.getByText("Available")).toBeInTheDocument();
  expect(screen.queryByText("Booked")).not.toBeInTheDocument();

  rerender(<SlotCard slot={{ ...slot, availability: "BOOKED" }} />);
  expect(screen.getByText("Booked")).toBeInTheDocument();
  expect(screen.queryByText("Available")).not.toBeInTheDocument();
});
