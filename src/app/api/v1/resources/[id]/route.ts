import { NextResponse } from "next/server";
import { ApiError, apiRoute } from "@/lib/api";
import { getSlot } from "@/lib/slots";

export const GET = apiRoute<{ id: string }>(async (_request, { params }) => {
  const slot = await getSlot(params.id);
  if (!slot) throw new ApiError(404, "SLOT_NOT_FOUND", "This clinic slot does not exist.");
  return NextResponse.json({ data: slot });
});
