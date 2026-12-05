import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { formatRwf } from "@/utils/format";

export function UnitMetaLine({ unit }: { unit: PropertyUnitDto }) {
  return (
    <p className="text-xs text-body">
      {typeof unit.monthlyRent === "number"
        ? `${formatRwf(unit.monthlyRent)} / mo`
        : "Rent not set"}
      {" · "}
      {unit.bedrooms ?? "—"} bd / {unit.bathrooms ?? "—"} ba
      {unit.floor ? ` · Floor ${unit.floor}` : ""}
      {unit.availableFrom
        ? ` · Available ${unit.availableFrom.slice(0, 10)}`
        : ""}
    </p>
  );
}
