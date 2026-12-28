import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";

test("shows a validation error and does not book when no slot is chosen", async () => {
  const onBook = jest.fn();
  render(<BookingForm slots={[]} onBook={onBook} />);

  await userEvent.click(screen.getByRole("button", { name: "Book appointment" }));

  expect(screen.getByRole("alert")).toHaveTextContent("Choose a clinic slot to book.");
  expect(screen.getByLabelText("Clinic slot")).toBeInvalid();
  expect(onBook).not.toHaveBeenCalled();
});
