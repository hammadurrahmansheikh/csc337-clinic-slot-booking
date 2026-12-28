import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  base: { service: "clinic-slot-booking" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: ["password", "passwordHash", "accessToken", "authorization", "cookie",
      "*.password", "*.passwordHash", "*.accessToken", "*.authorization", "*.cookie"],
    censor: "[redacted]",
  },
});

export type Logger = typeof logger;
