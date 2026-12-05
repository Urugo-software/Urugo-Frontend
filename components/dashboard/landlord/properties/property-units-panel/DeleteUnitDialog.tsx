import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";

interface DeleteUnitDialogProps {
  unit: PropertyUnitDto | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteUnitDialog({
  unit,
  isPending,
  onClose,
  onConfirm,
}: DeleteUnitDialogProps) {
  return (
    <ModalDialog
      open={Boolean(unit)}
      onClose={onClose}
      variant="alert"
      title="Remove unit?"
      description={`Remove "${unit?.displayName ?? "this unit"}"? Historical leases, inquiries, and viewing records are preserved. Removal is blocked if a pending, active, or grace-period lease exists.`}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-none"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
            className="rounded-none"
          >
            Confirm Remove
          </Button>
        </>
      }
    >
      <p className="text-xs text-body">
        If you only want to hide this unit temporarily, use{" "}
        <strong>Unpublish</strong> or <strong>Deactivate</strong> instead.
      </p>
    </ModalDialog>
  );
}
