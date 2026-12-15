import type { RenterLeaseSummaryDto } from "@/lib/api/renter-payments.api";

interface Props {
  id?: string;
  label: string;
  leases: RenterLeaseSummaryDto[];
  value: string | null;
  onChange: (leaseId: string) => void;
}

export function LeaseSelect({ id, label, leases, value, onChange }: Props) {
  return (
    <select
      id={id}
      aria-label={label}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full max-w-md border border-line bg-white px-3 py-2 text-sm"
    >
      {leases.map((l) => (
        <option key={l.id} value={l.id}>
          {l.property?.title ?? l.id} ({l.status})
        </option>
      ))}
    </select>
  );
}
