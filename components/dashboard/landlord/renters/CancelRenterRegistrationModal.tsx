import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";

interface CancelRenterActionModalProps {
  open: boolean;
  title: string;
  description: string;
  body: string;
  keepLabel: string;
  confirmLabel: string;
  tone?: "danger" | "primary";
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function CancelRenterRegistrationModal({
  open,
  title,
  description,
  body,
  keepLabel,
  confirmLabel,
  tone = "danger",
  isSubmitting,
  onClose,
  onConfirm,
}: CancelRenterActionModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      variant={tone === "danger" ? "alert" : "dialog"}
      maxWidthClassName="max-w-md"
      title={title}
      description={description}
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose} className="h-9 rounded-none text-xs">
            {keepLabel}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className={
              tone === "primary"
                ? "h-9 rounded-none bg-ink text-xs font-semibold text-white hover:bg-black"
                : "h-9 rounded-none bg-rose-700 text-xs font-semibold text-white hover:bg-rose-800"
            }
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-xs leading-relaxed text-body">{body}</p>
    </ModalDialog>
  );
}
