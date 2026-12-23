"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Trash2, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useProfileAvatar } from "@/hooks/mutate/useProfileAvatar";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

interface ProfilePictureManagerProps {
  src?: string | null;
  name: string;
}

export function ProfilePictureManager({ src, name }: ProfilePictureManagerProps) {
  const t = useTranslations("common.avatar");
  const inputRef = useRef<HTMLInputElement>(null);
  const { upload, remove, progress, isBusy } = useProfileAvatar();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    if (!ALLOWED_TYPES.has(file.type)) { setError(t("invalidType")); clearSelection(); return; }
    if (file.size === 0) { setError(t("emptyFile")); clearSelection(); return; }
    if (file.size > MAX_BYTES) { setError(t("tooLarge")); clearSelection(); return; }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || isBusy) return;
    setError(null);
    try {
      await upload.mutateAsync(selectedFile);
      clearSelection();
      toast.success(t("uploadSuccess"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadError"));
    }
  };

  const handleRemove = async () => {
    if (!src || isBusy) return;
    setError(null);
    try {
      await remove.mutateAsync();
      clearSelection();
      toast.success(t("removeSuccess"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("removeError"));
    }
  };

  return (
    <div className="space-y-3 border border-line bg-white p-4">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar src={previewUrl ?? src} name={name} className="size-16 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="text-sm font-semibold text-ink">{t("heading")}</p>
            <p className="text-xs text-body">{t("hint")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileChange} disabled={isBusy} />
            {selectedFile ? (<>
              <Button type="button" size="sm" disabled={isBusy} onClick={() => void handleUpload()} className="h-9 cursor-pointer rounded-none bg-brand-blue text-xs font-semibold text-white hover:bg-brand-blue/90">
                <Upload aria-hidden="true" className="mr-1.5 size-3.5" />{upload.isPending ? t("uploading", { progress }) : t("savePhoto")}
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={isBusy} onClick={clearSelection} className="h-9 cursor-pointer rounded-none text-xs">
                <X aria-hidden="true" className="mr-1.5 size-3.5" />{t("cancel")}
              </Button>
            </>) : (<>
              <Button type="button" size="sm" variant="outline" disabled={isBusy} onClick={() => inputRef.current?.click()} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
                <Camera aria-hidden="true" className="mr-1.5 size-3.5" />{src ? t("replace") : t("choose")}
              </Button>
              {src && <Button type="button" size="sm" variant="outline" disabled={isBusy} onClick={() => void handleRemove()} className="h-9 cursor-pointer rounded-none border-rose-200 text-xs text-rose-700 hover:bg-rose-50">
                <Trash2 aria-hidden="true" className="mr-1.5 size-3.5" />{remove.isPending ? t("removing") : t("remove")}
              </Button>}
            </>)}
          </div>
        </div>
      </div>
      {upload.isPending && (
        <div className="h-1.5 w-full overflow-hidden bg-surface" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-brand-blue transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
    </div>
  );
}
