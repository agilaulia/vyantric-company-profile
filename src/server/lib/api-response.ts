import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { AppError, validationError } from "./errors";

const meta = () => ({ timestamp: new Date().toISOString() });

export function ok<T>(data: T, message = "Request processed successfully", status = 200, extraMeta?: Record<string, unknown>) {
  return NextResponse.json({ success: true, message, data, meta: { ...meta(), ...extraMeta } }, { status });
}

export function fail(err: AppError) {
  return NextResponse.json(
    {
      success: false,
      message: err.message,
      error: { code: err.code, ...(err.details ? { details: err.details } : {}) },
      meta: meta(),
    },
    { status: err.status, headers: err.headers },
  );
}

/** Convert a ZodError into our 400 envelope. */
export function fromZod(error: ZodError): AppError {
  return validationError(
    error.issues.map((i) => ({ field: i.path.join(".") || undefined, message: i.message })),
  );
}

/**
 * Wraps a route handler so every failure leaves as the standard JSON envelope.
 * Unknown errors are logged server-side and returned as a generic 500 — internal
 * details (stack traces, SQL, connection strings) never reach the client.
 */
export function route<C = unknown>(handler: (req: NextRequest, ctx: C) => Promise<Response>) {
  return async (req: NextRequest, ctx: C): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof AppError) return fail(err);
      if (err instanceof ZodError) return fail(fromZod(err));
      console.error("[api] unhandled error:", err);
      return fail(new AppError(500, "INTERNAL_ERROR", "Something went wrong on our side."));
    }
  };
}
