import { NextResponse } from "next/server";
import { apiRoute } from "@/lib/api";
import { listSlots } from "@/lib/slots";
import { listSchema, parse } from "@/lib/validation";

export const GET = apiRoute(async (request, { log }) => {
  const query = parse(listSchema, Object.fromEntries(request.nextUrl.searchParams));
  const result = await listSlots(query);
  log.info({ page: query.page, total: result.pagination.total }, "clinic slots listed");
  return NextResponse.json(result);
});
