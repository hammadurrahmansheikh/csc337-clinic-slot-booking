export const CORRELATION_HEADER = "x-correlation-id";

/** Reuses a well-formed incoming ID, otherwise creates one. */
export function correlationIdFrom(headers: Headers): string {
  const incoming = headers.get(CORRELATION_HEADER);
  return incoming && /^[\w.:-]{1,128}$/.test(incoming) ? incoming : crypto.randomUUID();
}
