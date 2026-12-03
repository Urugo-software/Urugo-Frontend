"use client";

import { useId, type Ref } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import { Controller, type UseFormReturn } from "react-hook-form";
import toast from "react-hot-toast";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  useAssignLandlordPropertyGroup,
  useLandlordPropertyCollection,
  useLandlordPropertyGroups,
} from "@/hooks/query/landlord-properties.hooks";
import { partitionProperties } from "@/utils/property-groups";
import type { MembershipRequest } from "./MembershipDialog";
import { PropertyChecklist } from "./PropertyChecklist";

export interface MembershipValues {
  propertyIds: string[];
  toGroupId: string;
}

const selectStyle = "h-10 w-full cursor-pointer rounded-none border border-input bg-white px-2.5 text-sm focus-visible:outline-ring";
const feedback = { id: "landlord-property-membership" };

export default function MembershipForm({ request, form, formRef, selectedPropertyId, onClose }: {
  request: MembershipRequest;
  form: UseFormReturn<MembershipValues>;
  formRef: Ref<HTMLFormElement>;
  selectedPropertyId?: string;
  onClose: () => void;
}) {
  const t = useTranslations("landlord.properties.membership");
  const formId = useId();
  const groupsQuery = useLandlordPropertyGroups();
  const propertiesQuery = useLandlordPropertyCollection();
  const assignmentMutation = useAssignLandlordPropertyGroup();
  const groups = groupsQuery.data?.groups ?? [];
  const properties = propertiesQuery.data ?? [];
  const { kind, propertyId } = request;
  const sourceId = request.kind === "add" ? null : request.fromGroupId;
  const fixedTargetId = request.kind === "add" ? request.toGroupId : undefined;
  const { byGroup, ungrouped } = partitionProperties(groups, properties);
  const eligible = sourceId === null ? ungrouped : (byGroup.get(sourceId) ?? []);
  const destinations = groups.filter((group) => group.id !== sourceId);
  const propertyName = properties.find((property) => property.id === selectedPropertyId)?.name;
  const groupName = groups.find((group) => group.id === (fixedTargetId ?? sourceId))?.name;
  const Modal = kind === "remove" ? AlertDialog : Dialog;

  async function submit(fields: MembershipValues) {
    if (groupsQuery.isLoading || propertiesQuery.isLoading) {
      toast.error(t("loadBeforeUpdating"), feedback);
      return;
    }
    if (groupsQuery.isError || propertiesQuery.isError) {
      toast.error(t("loadError"), feedback);
      return;
    }
    const selectedIds = [...new Set(fields.propertyIds)];
    if (!selectedIds.length) {
      toast.error(t("selectAtLeastOne"), feedback);
      return;
    }
    if (selectedIds.length > 100) {
      toast.error(t("maxSelectionError", { max: 100 }), feedback);
      return;
    }
    const eligibleIds = new Set(eligible.map((property) => property.id));
    if (selectedIds.some((id) => !eligibleIds.has(id))) {
      toast.error(t("selectionChanged"), feedback);
      return;
    }

    const toGroupId = kind === "remove" ? null : fields.toGroupId;
    try {
      const result = await assignmentMutation.mutateAsync({
        propertyIds: selectedIds,
        groupId: toGroupId,
      });
      if (kind === "remove") {
        toast.success(
          t("toastRemoved", {
            propertyName: propertyName ?? t("fallbackThePropertyCap"),
          }),
          feedback,
        );
      } else {
        const destination =
          groups.find((group) => group.id === toGroupId)?.name ??
          t("fallbackDestination");
        const subject =
          result.updatedCount === 1
            ? (propertyName ?? t("oneProperty"))
            : t("countProperties", { count: result.updatedCount });
        toast.success(
          t(kind === "add" ? "toastAdded" : "toastMoved", {
            subject,
            destination,
          }),
          feedback,
        );
      }
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("updateError"),
        feedback,
      );
    }
  }

  return (
    <form id={formId} ref={formRef} noValidate onSubmit={form.handleSubmit(submit)} className="space-y-4">
      <Modal.Description className="text-sm text-body">
        {kind === "add" &&
          (groupName
            ? t("addDescNamed", { groupName })
            : t("addDescGeneric"))}
        {kind === "move" &&
          t("moveDesc", {
            propertyName: propertyName ?? t("fallbackProperty"),
            groupName: groupName ?? t("fallbackGroup"),
          })}
        {kind === "remove" &&
          t("removeDesc", {
            groupName: groupName ?? t("fallbackGroup"),
            propertyName: propertyName ?? t("fallbackTheProperty"),
          })}
      </Modal.Description>
      {(groupsQuery.isLoading || propertiesQuery.isLoading) && (
        <p role="status" className="text-sm text-body">{t("loadingOptions")}</p>
      )}
      {(groupsQuery.isError || propertiesQuery.isError) && (
        <p role="alert" className="text-sm text-danger">{t("loadError")}</p>
      )}
      {(kind === "add" || !propertyId) && <Controller control={form.control} name="propertyIds" render={({ field }) => {
        if (kind === "add") return <PropertyChecklist properties={eligible} selected={field.value} onChange={field.onChange} />;
        return (
          <Field>
            <FieldLabel htmlFor="membership-property">{t("propertyFieldLabel")}</FieldLabel>
            <select id="membership-property" ref={field.ref} value={field.value[0] ?? ""} className={selectStyle}
              onBlur={field.onBlur} onChange={(event) => field.onChange(event.target.value ? [event.target.value] : [])}>
              <option value="">{t("chooseProperty")}</option>
              {eligible.map((property) => <option key={property.id} value={property.id}>{property.name} · {property.location}</option>)}
            </select>
          </Field>
        );
      }} />}
      {kind !== "remove" && !fixedTargetId && <Field>
        <FieldLabel htmlFor="membership-target">{t("destinationGroupLabel")}</FieldLabel>
        <select id="membership-target" className={selectStyle} {...form.register("toGroupId", { required: true })}>
          <option value="">{t("chooseGroup")}</option>
          {destinations.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
        </select>
        {!destinations.length && <p className="text-sm text-body">{t("createAnotherGroupHint")}</p>}
      </Field>}
    </form>
  );
}
