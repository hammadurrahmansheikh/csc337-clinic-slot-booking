import { expect, test } from "@playwright/test";

test("a student books an available slot and sees it on the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Log in" }).click();
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Student dashboard" })).toBeVisible();

  // Every run picks a slot nobody has booked yet.
  await page.getByRole("link", { name: "Clinic slots", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Clinic slots" })).toBeVisible();
  const open = page.getByRole("article").filter({ has: page.getByText("Available", { exact: true }) });
  while ((await open.count()) === 0) {
    const current = await page.getByText(/^Page \d+ of \d+$/).innerText();
    await page.getByRole("link", { name: "Next", exact: true }).click();
    await expect(page.getByText(current, { exact: true })).toBeHidden();
  }
  await open.first().getByRole("link", { name: "View slot details" }).click();
  await expect(page).toHaveURL(/\/resources\/.+/);
  const slotId = new URL(page.url()).pathname.split("/").pop();

  await page.getByRole("button", { name: "Book appointment" }).click();
  await expect(page.getByText("Your appointment is booked.")).toBeVisible();

  await page.getByRole("link", { name: "View my appointments" }).click();
  const appointment = page.locator(`[data-testid="appointment"][data-slot-id="${slotId}"]`);
  await expect(appointment).toBeVisible();
  await expect(appointment).toContainText("Pending");
});
