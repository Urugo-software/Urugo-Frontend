import { GroupDialog } from "../GroupDialog";
import type { PropertyForm } from "./types";

export function CreateGroupDialog({
  form,
  onClose,
}: {
  form: PropertyForm;
  onClose: () => void;
}) {
  return (
    <GroupDialog
      request={{ kind: "create" }}
      returnFocusId="property-group"
      onClose={onClose}
      onCreated={(group) =>
        form.setValue("groupId", group.id, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    />
  );
}
