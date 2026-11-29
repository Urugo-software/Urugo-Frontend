export type RegistrationStartEmailStatus = "QUEUED" | "RESENT" | "COOLDOWN";

export interface RegistrationStartResult {
  requestId: string;
  emailStatus: RegistrationStartEmailStatus;
  retryAfterSeconds?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Maps the API envelope into the frontend's registration start model. */
export function mapRegistrationStartResponse(
  response: unknown,
  allowResume = false,
): RegistrationStartResult | null {
  if (!isRecord(response) || !isRecord(response.data)) return null;
  const envelope = response.data;
  if (envelope.success !== true || !isRecord(envelope.data)) return null;

  const payload = envelope.data;
  const validEmailStatus = payload.emailStatus === "QUEUED" ||
    (allowResume && (payload.emailStatus === "RESENT" || payload.emailStatus === "COOLDOWN"));
  if (typeof payload.requestId !== "string" || !payload.requestId || !validEmailStatus) {
    return null;
  }

  const result: RegistrationStartResult = {
    requestId: payload.requestId,
    emailStatus: payload.emailStatus as RegistrationStartEmailStatus,
  };
  if (
    payload.emailStatus === "COOLDOWN" &&
    typeof payload.retryAfterSeconds === "number" &&
    Number.isFinite(payload.retryAfterSeconds) &&
    payload.retryAfterSeconds > 0
  ) {
    result.retryAfterSeconds = Math.ceil(payload.retryAfterSeconds);
  }
  return result;
}
