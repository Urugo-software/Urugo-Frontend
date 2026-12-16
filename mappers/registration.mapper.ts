export type RegistrationStartEmailStatus = "QUEUED" | "RESENT" | "COOLDOWN";

export type LandlordRenterInvitationOutcome = "CREATED" | "IDEMPOTENT_REPLAY";
export type LandlordRenterInvitationEmailStatus = "QUEUED" | "ALREADY_QUEUED";

export interface LandlordRenterInvitationResult {
  requestId: string;
  outcome: LandlordRenterInvitationOutcome;
  replayed: boolean;
  emailStatus: LandlordRenterInvitationEmailStatus;
}

export type LandlordManualRenterResult =
  | {
      requestId: string;
      renterId: string;
      outcome: LandlordRenterInvitationOutcome;
      replayed: boolean;
      associationStatus: "ACTIVE";
      accountStatus: "PENDING_ACTIVATION";
    }
  | {
      requestId: string;
      outcome: LandlordRenterInvitationOutcome;
      replayed: boolean;
      associationStatus: "PENDING_CONSENT";
      accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED";
      emailStatus: LandlordRenterInvitationEmailStatus;
    };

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

/** Maps POST /api/landlord/renters envelopes into a strict typed invitation result. */
export function mapLandlordRenterInvitationResponse(
  response: unknown,
): LandlordRenterInvitationResult | null {
  if (!isRecord(response) || !isRecord(response.data)) return null;
  const envelope = response.data;
  if (envelope.success !== true || !isRecord(envelope.data)) return null;

  const payload = envelope.data;
  if (typeof payload.requestId !== "string" || !payload.requestId.trim()) {
    return null;
  }

  const isReplay =
    payload.replayed === true ||
    payload.outcome === "IDEMPOTENT_REPLAY" ||
    payload.emailStatus === "ALREADY_QUEUED";

  if (isReplay) {
    if (
      payload.emailStatus !== undefined &&
      payload.emailStatus !== "ALREADY_QUEUED"
    ) {
      return null;
    }
    return {
      requestId: payload.requestId,
      outcome: "IDEMPOTENT_REPLAY",
      replayed: true,
      emailStatus: "ALREADY_QUEUED",
    };
  }

  if (payload.emailStatus !== "QUEUED") {
    return null;
  }
  if (payload.outcome !== undefined && payload.outcome !== "CREATED") {
    return null;
  }

  return {
    requestId: payload.requestId,
    outcome: "CREATED",
    replayed: false,
    emailStatus: "QUEUED",
  };
}

/** Maps POST /api/landlord/renters/manual envelopes into a strict typed manual registration result. */
export function mapLandlordManualRenterResponse(
  response: unknown,
): LandlordManualRenterResult | null {
  if (!isRecord(response) || !isRecord(response.data)) return null;
  const envelope = response.data;
  if (envelope.success !== true || !isRecord(envelope.data)) return null;

  const payload = envelope.data;
  if (typeof payload.requestId !== "string" || !payload.requestId.trim()) {
    return null;
  }

  const isReplay =
    payload.replayed === true || payload.outcome === "IDEMPOTENT_REPLAY";

  if (payload.associationStatus === "PENDING_CONSENT") {
    if (payload.accountStatus !== "EXISTING_ACCOUNT_CONSENT_REQUIRED") {
      return null;
    }
    if (isReplay) {
      if (payload.emailStatus !== undefined && payload.emailStatus !== "ALREADY_QUEUED") {
        return null;
      }
      return {
        requestId: payload.requestId,
        outcome: "IDEMPOTENT_REPLAY",
        replayed: true,
        associationStatus: "PENDING_CONSENT",
        accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED",
        emailStatus: "ALREADY_QUEUED",
      };
    }
    if (payload.emailStatus !== "QUEUED") {
      return null;
    }
    if (payload.outcome !== undefined && payload.outcome !== "CREATED") {
      return null;
    }
    return {
      requestId: payload.requestId,
      outcome: "CREATED",
      replayed: false,
      associationStatus: "PENDING_CONSENT",
      accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED",
      emailStatus: "QUEUED",
    };
  }

  if (typeof payload.renterId !== "string" || !payload.renterId.trim()) {
    return null;
  }

  if (payload.associationStatus !== undefined && payload.associationStatus !== "ACTIVE") {
    return null;
  }
  if (payload.accountStatus !== undefined && payload.accountStatus !== "PENDING_ACTIVATION") {
    return null;
  }

  if (isReplay) {
    if (payload.outcome !== undefined && payload.outcome !== "IDEMPOTENT_REPLAY") {
      return null;
    }
    return {
      requestId: payload.requestId,
      renterId: payload.renterId,
      outcome: "IDEMPOTENT_REPLAY",
      replayed: true,
      associationStatus: "ACTIVE",
      accountStatus: "PENDING_ACTIVATION",
    };
  }

  if (payload.outcome !== undefined && payload.outcome !== "CREATED") {
    return null;
  }

  return {
    requestId: payload.requestId,
    renterId: payload.renterId,
    outcome: "CREATED",
    replayed: false,
    associationStatus: "ACTIVE",
    accountStatus: "PENDING_ACTIVATION",
  };
}
