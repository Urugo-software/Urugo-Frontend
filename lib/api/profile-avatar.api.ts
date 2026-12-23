import api from "@/lib/axios";

export interface ProfileAvatarResponse {
  success: true;
  message: string;
  data: { image: string | null };
}

export async function uploadProfileAvatarRequest(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string | null> {
  const formData = new FormData();
  formData.append("avatar", file);
  const { data } = await api.post<ProfileAvatarResponse>(
    "/api/profile/avatar",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.min(100, Math.round((event.loaded * 100) / event.total)));
      },
    },
  );
  return data.data.image;
}

export async function removeProfileAvatarRequest(): Promise<void> {
  await api.delete<ProfileAvatarResponse>("/api/profile/avatar");
}
