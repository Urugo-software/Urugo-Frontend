import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UnitsPanelHeader({
  count,
  onAdd,
}: {
  count: number;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
      <div>
        <h3 className="text-sm font-bold text-ink">
          Building Units ({count})
        </h3>
        <p className="text-xs text-body">
          Manage unit rental terms, photos, and independent publication status.
        </p>
      </div>
      <Button
        type="button"
        onClick={onAdd}
        className="cursor-pointer rounded-none text-xs"
      >
        <Plus aria-hidden="true" className="size-4" />
        <span>Add Unit</span>
      </Button>
    </div>
  );
}
