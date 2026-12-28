import { NextRequest, NextResponse } from "next/server";
import { CORRELATION_HEADER, correlationIdFrom } from "./correlation";
import { logger, type Logger } from "./logger";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
  }
}

type Handler<P> = (
  request: NextRequest,
  context: { params: P; log: Logger },
) => Promise<NextResponse>;

/** Adds correlation IDs, request logging and one error format to a route handler. */
export function apiRoute<P = Record<string, never>>(handler: Handler<P>) {
  return async (request: NextRequest, { params }: { params: Promise<P> }) => {
    const started = performance.now();
    const correlationId = correlationIdFrom(request.headers);
    const log = logger.child({
      correlationId,
      method: request.method,
      path: request.nextUrl.pathname,
    });
    log.info("request received");

    let response: NextResponse;
    try {
      response = await handler(request, { params: await params, log });
    } catch (error) {
      const known = error instanceof ApiError;
      if (!known) log.error({ err: error }, "unhandled error");
      const { status, code, message, details } = known
        ? error
        : new ApiError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
      response = NextResponse.json(
        { error: { code, message, ...(details ? { details } : {}), correlationId } },
        { status },
      );
    }
    response.headers.set(CORRELATION_HEADER, correlationId);
    response.headers.set("Cache-Control", "no-store");
    log.info(
      { status: response.status, durationMs: Math.round(performance.now() - started) },
      "request completed",
    );
    return response;
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(422, "VALIDATION_ERROR", "The request body must be valid JSON.");
  }
}
