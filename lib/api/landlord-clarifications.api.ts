import api from "@/lib/axios";
import {
  buildClarificationFormData,
  type LandlordClarificationStatus,
  type LandlordModerationStatus,
} from "@/utils/landlord-clarifications";

export interface LandlordClarificationDto {
  id: string;
  propertyId: string;
  requestReason: string;
  dueAt: string;
  status: LandlordClarificationStatus;
  landlordResponse: string | null;
  responseEvidenceUrls: string[];
  submittedAt: string | null;
  createdAt: string;
  property: {
    title: string;
    propety_number: string;
    moderationStatus: LandlordModerationStatus;
  };
  report: {
    category:
      | "MISLEADING_INFORMATION"
      | "DUPLICATE_LISTING"
      | "FRAUD_SCAM"
      | "INAPPROPRIATE_CONTENT"
      | "UNAVAILABLE_PROPERTY";
    reportCode: string;
  };
}

export async function listLandlordClarifications(): Promise<LandlordClarificationDto[]> {
  const res = await api.get<{ data: LandlordClarificationDto[] }>(
    "/api/landlord/moderation/clarifications",
  );
  return res.data.data;
}

export async function respondToLandlordClarification(
  clarificationId: string,
  payload: { response: string; files?: readonly File[] },
): Promise<void> {
  const formData = buildClarificationFormData(payload);
  // Never hardcode Content-Type: Axios sets multipart/form-data boundary automatically.
  await api.post(
    `/api/landlord/moderation/clarifications/${encodeURIComponent(clarificationId)}/respond`,
    formData,
  );
}
