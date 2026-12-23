"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  removeProfileAvatarRequest,
  uploadProfileAvatarRequest,
} from "@/lib/api/profile-avatar.api";
import { landlordAccountKeys } from "@/hooks/query/landlord-account.hooks";
import { renterKeys } from "@/hooks/query/renter.hooks";
import { AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";

export function useProfileAvatar() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const syncAvatarCaches = () => {
    void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: landlordAccountKeys.profile });
    void queryClient.invalidateQueries({ queryKey: renterKeys.profile });
  };

  const upload = useMutation({
    mutationFn: (file: File) => {
      setProgress(0);
      return uploadProfileAvatarRequest(file, setProgress);
    },
    onSuccess: () => {
      setProgress(100);
      syncAvatarCaches();
    },
    onError: () => {
      setProgress(0);
    },
  });

  const remove = useMutation({
    mutationFn: () => removeProfileAvatarRequest(),
    onSuccess: () => {
      setProgress(0);
      syncAvatarCaches();
    },
  });

  return { upload, remove, progress, isBusy: upload.isPending || remove.isPending };
}
