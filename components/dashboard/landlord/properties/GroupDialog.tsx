"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  useCreateLandlordPropertyGroup,
  useRemoveLandlordPropertyGroup,
  useRenameLandlordPropertyGroup,
} from "@/hooks/query/landlord-properties.hooks";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { PropertyGroup } from "@/types/landlord";
import type { GroupAction } from "./GroupCard";

export type GroupDialogRequest =
  | { kind: "create" }
  | { kind: GroupAction; group: PropertyGroup };

interface GroupFields {
  name: string;
  location: string;
  coverImage: string;
}

interface CoverOption {
  url: string;
  label: string;
}

export function GroupDialog({
  request,
  onClose,
  onCreated,
  onDeleted,
  returnFocusId,
  coverOptions,
}: {
  request: GroupDialogRequest;
  onClose: () => void;
  onCreated?: (group: PropertyGroup) => void;
  onDeleted?: () => void;
  returnFocusId?: string;
  coverOptions?: CoverOption[];
}) {
  const t = useTranslations("landlord.properties.groupDialog");
  const createMutation = useCreateLandlordPropertyGroup();
  const renameMutation = useRenameLandlordPropertyGroup();
  const deleteMutation = useRemoveLandlordPropertyGroup();
  const group = request.kind === "create" ? undefined : request.group;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GroupFields>({
    defaultValues: {
      name: group?.name ?? "",
      location: group?.location ?? "",
      coverImage: group?.coverImage ?? "",
    },
  });
  const { kind } = request;
  const Modal = kind === "delete" ? AlertDialog : Dialog;
  const isPending =
    isSubmitting ||
    createMutation.isPending ||
    renameMutation.isPending ||
    deleteMutation.isPending;

  async function submit(fields: GroupFields) {
    try {
      if (request.kind === "create") {
        const created = await createMutation.mutateAsync({
          name: fields.name.trim(),
          location: fields.location.trim() || null,
        });
        toast.success(t("toastCreated", { name: created.name }));
        onCreated?.(created);
      } else if (request.kind === "rename") {
        await renameMutation.mutateAsync({
          id: request.group.id,
          input: {
            name: fields.name.trim(),
            location: fields.location.trim() || null,
            ...(coverOptions ? { coverImage: fields.coverImage || null } : {}),
          },
        });
        toast.success(t("toastUpdated"));
      }
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("saveError"));
    }
  }

  async function confirmDelete() {
    if (request.kind !== "delete") return;
    try {
      await deleteMutation.mutateAsync(request.group.id);
      toast.success(t("toastDeleted", { name: request.group.name }));
      onClose();
      onDeleted?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("deleteError"));
    }
  }

  return (
    <Modal.Root
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <Modal.Portal>
        <Modal.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Modal.Popup
          finalFocus={() =>
            (returnFocusId && document.getElementById(returnFocusId)) ||
            document.getElementById("portfolio-title") ||
            true
          }
          className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-5 overflow-y-auto rounded-none border border-line bg-white p-5 shadow-lg"
        >
          <Modal.Title className="text-xl font-semibold text-ink">
            {t(`titles.${kind}`)}
          </Modal.Title>
          {request.kind === "delete" ? (
            <>
              <Modal.Description className="text-sm text-body">
                {t("deleteDescription", { name: request.group.name })}
              </Modal.Description>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  className="rounded-none"
                  onClick={onClose}
                  disabled={isPending}
                >
                  {t("cancel")}
                </Button>
                <Button
                  variant="destructive"
                  className="rounded-none"
                  onClick={confirmDelete}
                  disabled={isPending}
                >
                  {isPending ? t("saving") : t("deleteGroup")}
                </Button>
              </div>
            </>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit(submit)}
              className="space-y-4"
            >
              <Field>
                <FieldLabel htmlFor="group-name">
                  {t("groupNameLabel")}
                </FieldLabel>
                <Input
                  id="group-name"
                  className="rounded-none"
                  maxLength={100}
                  aria-required
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name && "group-name-error"}
                  {...register("name", {
                    validate: (value) => {
                      if (!value.trim()) return t("groupNameRequired");
                      if (value.trim().length > 100) return t("groupNameTooLong");
                      return true;
                    },
                  })}
                />
                <FieldError id="group-name-error">
                  {errors.name?.message}
                </FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="group-location">{t("locationLabel")}</FieldLabel>
                <Input
                  id="group-location"
                  className="rounded-none"
                  maxLength={160}
                  {...register("location")}
                />
              </Field>
              {coverOptions && (
                <Field>
                  <FieldLabel htmlFor="group-cover-image">{t("coverImageLabel")}</FieldLabel>
                  <select
                    id="group-cover-image"
                    className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink"
                    {...register("coverImage")}
                  >
                    <option value="">{t("coverImageNone")}</option>
                    {coverOptions.map((option) => (
                      <option key={option.url} value={option.url}>{option.label}</option>
                    ))}
                  </select>
                </Field>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none"
                  onClick={onClose}
                  disabled={isPending}
                >
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  className="rounded-none"
                  disabled={isPending}
                >
                  {isPending
                    ? t("saving")
                    : kind === "create"
                      ? t("createSubmit")
                      : t("applyChanges")}
                </Button>
              </div>
            </form>
          )}
        </Modal.Popup>
      </Modal.Portal>
    </Modal.Root>
  );
}
