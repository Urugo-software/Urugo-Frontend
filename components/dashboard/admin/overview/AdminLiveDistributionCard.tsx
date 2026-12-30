import { useTranslations } from "next-intl";
import type { ApiAdminOverviewDto } from "@/lib/api/admin-platform.api";

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: "#7c3aed",
  LANDLORD: "#0d9488",
  RENTER: "#059669",
  HOME_SEEKER: "#d97706",
  DEVELOPER: "#0284c7",
  BUSINESS: "#64748b",
  AGENT: "#c026d3",
};

const FALLBACK_COLORS = ["#ea580c", "#4f46e5", "#0891b2", "#be123c"];

export function AdminLiveDistributionCard({ overview }: { overview: ApiAdminOverviewDto }) {
  const tL = useTranslations("admin.live");
  const roleEntries = Object.entries(overview.roleCounts).sort((a, b) => b[1] - a[1]);
  const total = roleEntries.reduce((sum, [, c]) => sum + c, 0);
  const maxRole = Math.max(1, ...roleEntries.map(([, c]) => c));

  return (
    <section className="flex h-full flex-col border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("registeredAccounts")}</h3>
        <span className="text-[11px] font-semibold tabular-nums text-body">{total}</span>
      </div>
      <div className="space-y-3 p-5">
        {roleEntries.length === 0 ? (
          <p className="text-sm text-body">{tL("none")}</p>
        ) : (
          roleEntries.map(([role, count], idx) => {
            const color = ROLE_COLORS[role] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length]!;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={role} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <span aria-hidden="true" className="size-2.5 shrink-0" style={{ backgroundColor: color }} />
                    {role}
                  </span>
                  <span className="tabular-nums text-body">{count} ({pct}%)</span>
                </div>
                <div className="h-2.5 w-full bg-surface">
                  <div className="h-full" style={{ width: `${Math.max(4, Math.round((count / maxRole) * 100))}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
