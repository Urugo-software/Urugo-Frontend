import api from "@/lib/axios";
import {
  buildPropertyReportFormData,
  type PublicPropertyReportCategory,
} from "@/utils/property-report";

export interface SubmitPublicPropertyReportInput {
  propertyId: string;
  category: PublicPropertyReportCategory;
  description: string;
  unitId?: string;
  files?: readonly File[];
}

export interface SubmitPublicPropertyReportResponse {
  id: string;
  reportCode: string;
  status: "OPEN";
  createdAt: string;
}

export async function submitPublicPropertyReport(
  input: SubmitPublicPropertyReportInput,
): Promise<SubmitPublicPropertyReportResponse> {
  const formData = buildPropertyReportFormData({
    category: input.category,
    description: input.description,
    unitId: input.unitId,
    files: input.files,
  });

  // Never hardcode Content-Type: Axios automatically sets multipart/form-data with boundary.
  const res = await api.post<{ data: SubmitPublicPropertyReportResponse }>(
    `/api/properties/${encodeURIComponent(input.propertyId)}/report`,
    formData,
    { _skipAuthRefresh: true },
  );
  return res.data.data;
}
