import api from "@/lib/axios";

export type ViewingProposalAction = "ACCEPT_PROPOSAL" | "DECLINE_PROPOSAL";

export interface ViewingActionResponse {
  success: boolean;
  message: string;
}

export async function submitViewingProposalAction(token: string, action: ViewingProposalAction) {
  try {
    const response = await api.post<{ message?: string; data?: unknown }>(
      `/api/viewing-actions/${encodeURIComponent(token)}`,
      { action },
    );
    return { message: response.data.message ?? "Your response was submitted." };
  } catch (error) {
    if (typeof error === "object" && error !== null && "response" in error) {
      const response = (error as { response?: { data?: { message?: unknown } } }).response;
      if (typeof response?.data?.message === "string") throw new Error(response.data.message);
    }
    throw new Error("We could not process your response. The link may have expired or already been used.");
  }
}
