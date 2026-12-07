import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AddHighlightRow({
  onAdd,
  label,
}: {
  onAdd: (value: string) => void;
  label: string;
}) {
  const [value, setValue] = useState("");

  return (
    <div className="flex items-center gap-2">
      <Input
        value={value}
        maxLength={120}
        className="h-10 rounded-none"
        onChange={(event) => setValue(event.target.value)}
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
        {label}
      </Button>
    </div>
  );
}
