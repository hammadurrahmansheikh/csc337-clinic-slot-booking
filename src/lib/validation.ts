import { z } from "zod";
import { ApiError } from "./api";

export const loginSchema = z.object({
  username: z.string({ error: "Username is required" }).trim().min(1, "Username is required").max(64),
  password: z.string({ error: "Password is required" }).min(1, "Password is required").max(72),
});
export const bookingSchema = z.object({
  clinicSlotId: z.string({ error: "Choose a clinic slot" }).trim().min(1, "Choose a clinic slot").max(64),
});
export const statusSchema = z.object({ status: z.enum(["PENDING", "CONFIRMED", "COMPLETED"]) });
export const listSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(9),
  q: z.string().trim().max(100).default(""),
  available: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
});

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError(
      422, "VALIDATION_ERROR", "The request is not valid.",
      result.error.issues.map(({ path, message }) => ({ field: path.join("."), message })),
    );
  }
  return result.data;
}
