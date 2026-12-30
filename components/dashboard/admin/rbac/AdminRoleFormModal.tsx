"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreatePlatformRoleMutation,
  useUpdatePlatformRoleMutation,
} from "@/hooks/query/admin-rbac.hooks";
import type { PlatformRoleDto } from "@/lib/api/admin-rbac.api";

interface RoleFormValues {
  key: string;
  name: string;
  description: string;
}

export function AdminRoleFormModal({
  open,
  editingRole,
  onClose,
}: {
  open: boolean;
  editingRole: PlatformRoleDto | null;
  onClose: () => void;
}) {
  const t = useTranslations("admin.rbac");
  const createRole = useCreatePlatformRoleMutation();
  const updateRole = useUpdatePlatformRoleMutation();
  const isEditing = Boolean(editingRole);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RoleFormValues>({
    defaultValues: { key: "", name: "", description: "" },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      key: editingRole?.key ?? "",
      name: editingRole?.name ?? "",
      description: editingRole?.description ?? "",
    });
  }, [editingRole, open, reset]);

  const onSubmit = async (values: RoleFormValues) => {
    try {
      if (editingRole) {
        await updateRole.mutateAsync({
          roleId: editingRole.id,
          payload: { name: values.name, description: values.description || null },
        });
        toast.success(t("roleUpdatedToast"));
      } else {
        await createRole.mutateAsync({
          key: values.key,
          name: values.name,
          description: values.description || undefined,
          permissions: [],
        });
        toast.success(t("roleCreatedToast"));
      }
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionFailed"));
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? t("editRoleTitle") : t("createRoleTitle")}
      description={isEditing ? t("editRoleDesc") : t("createRoleDesc")}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className="h-9 rounded-none border-line text-xs font-semibold">
            {t("cancel")}
          </Button>
          <Button type="submit" variant="outline" form="platform-role-form" disabled={createRole.isPending || updateRole.isPending} className="h-9 rounded-none border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-surface/80 focus-visible:border-ink/40 focus-visible:ring-ink/15">
            {isEditing ? t("save") : t("create")}
          </Button>
        </>
      }
    >
      <form id="platform-role-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {!isEditing ? (
          <div>
            <label className="block text-xs font-semibold text-ink">{t("roleKeyLabel")} *</label>
            <Input
              {...register("key", { required: t("roleKeyRequired"), minLength: { value: 2, message: t("roleKeyRequired") } })}
              placeholder="OPERATIONS_LEAD"
              className="mt-1 h-10 rounded-none border-line bg-white text-sm uppercase"
            />
            {errors.key ? <p className="mt-1 text-xs text-rose-700">{errors.key.message}</p> : null}
          </div>
        ) : null}
        <div>
          <label className="block text-xs font-semibold text-ink">{t("roleNameLabel")} *</label>
          <Input
            {...register("name", { required: t("roleNameRequired"), minLength: { value: 2, message: t("roleNameRequired") } })}
            className="mt-1 h-10 rounded-none border-line bg-white text-sm"
          />
          {errors.name ? <p className="mt-1 text-xs text-rose-700">{errors.name.message}</p> : null}
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink">{t("roleDescriptionLabel")}</label>
          <Input {...register("description")} className="mt-1 h-10 rounded-none border-line bg-white text-sm" />
        </div>
      </form>
    </ModalDialog>
  );
}
