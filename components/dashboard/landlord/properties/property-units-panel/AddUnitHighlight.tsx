import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AddUnitHighlight({
  onAdd,
}: {
  onAdd: (value: string) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <div className="flex gap-2">
      <Input
        maxLength={120}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="rounded-none"
      />
      <Button
        type="button"
        variant="outline"
        disabled={!value.trim()}
        onClick={() => {
          onAdd(value.trim());
          setValue("");
        }}
      >
        Add highlight
      </Button>
    </div>
  );
}
