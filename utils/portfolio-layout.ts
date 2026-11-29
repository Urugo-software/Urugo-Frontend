export type ViewMode = "grid" | "list";

export function cardLayout(mode: ViewMode): string {
  return mode === "grid"
    ? "grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    : "grid gap-4";
}
