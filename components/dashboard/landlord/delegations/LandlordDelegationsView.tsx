"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useApproveLandlordDelegationMutation,
  useLandlordDelegationGrantsQuery,
  useLandlordDelegationRequestsQuery,
  useRejectLandlordDelegationMutation,
  useRevokeLandlordDelegationMutation,
} from "@/hooks/query/delegations.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function LandlordDelegationsView() {
  const t = useTranslations("admin.delegations");
  const [tab, setTab] = useState<"requests" | "grants">("requests");
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const reqQuery = useLandlordDelegationRequestsQuery();
  const grantQuery = useLandlordDelegationGrantsQuery();
  const approveMut = useApproveLandlordDelegationMutation();
  const rejectMut = useRejectLandlordDelegationMutation();
  const revokeMut = useRevokeLandlordDelegationMutation();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-ink">{t("landlordTitle")}</h1>
        <p className="text-[13px] text-body">{t("landlordDescription")}</p>
      </div>
      <div className="flex gap-1.5">
        <Button type="button" variant="outline" onClick={() => setTab("requests")} className={`h-8 rounded-none border-line px-3 text-xs font-semibold ${tab === "requests" ? "bg-surface text-ink" : "bg-white text-body"}`}>{t("tabRequests")}</Button>
        <Button type="button" variant="outline" onClick={() => setTab("grants")} className={`h-8 rounded-none border-line px-3 text-xs font-semibold ${tab === "grants" ? "bg-surface text-ink" : "bg-white text-body"}`}>{t("tabGrants")}</Button>
      </div>

      {tab === "requests" ? (
        <div className="divide-y divide-line border border-line bg-white shadow-2xs">
          {reqQuery.isLoading ? <p className="p-4 text-xs text-body">Loading...</p> : (reqQuery.data ?? []).length === 0 ? <p className="p-4 text-xs text-body">{t("emptyRequests")}</p> : (reqQuery.data ?? []).map((r) => (
            <div key={r.id} className="space-y-2 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{r.permission} · {r.scopeType} {r.targetResourceId ? `(${r.targetResourceId})` : ""}</p>
                <StatusBadge label={r.status} tone={getAdminStatusTone(r.status === "APPROVED" ? "Active" : r.status === "PENDING" ? "Pending" : "Suspended")} />
              </div>
              <p className="text-body">{r.grantMode} · {t("usesValue", { used: 0, max: r.requestedMaxUses })} · {r.reason}</p>
              {r.status === "PENDING" ? (
                <div className="space-y-2 border-t border-line pt-2">
                  <p className="border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">{t("approvalWarning")}</p>
                  <div className="flex flex-wrap gap-2">
                    <input value={tokens[r.id] ?? ""} onChange={(e) => setTokens((prev) => ({ ...prev, [r.id]: e.target.value }))} placeholder={t("tokenLabel")} className="h-8 flex-1 border border-line px-2.5 text-xs text-ink" />
                    <Button type="button" variant="outline" disabled={approveMut.isPending || !(tokens[r.id] ?? "").trim()} onClick={() => void approveMut.mutateAsync({ requestId: r.id, token: (tokens[r.id] ?? "").trim() }).then(() => toast.success("Approved")).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))} className="h-8 rounded-none border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface">{t("approve")}</Button>
                    <Button type="button" variant="outline" disabled={rejectMut.isPending || !(tokens[r.id] ?? "").trim()} onClick={() => void rejectMut.mutateAsync({ requestId: r.id, token: (tokens[r.id] ?? "").trim() }).then(() => toast.success("Rejected")).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))} className="h-8 rounded-none border-line bg-white px-3 text-xs text-body hover:bg-surface">{t("reject")}</Button>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line border border-line bg-white shadow-2xs">
          {grantQuery.isLoading ? <p className="p-4 text-xs text-body">Loading...</p> : (grantQuery.data ?? []).length === 0 ? <p className="p-4 text-xs text-body">{t("emptyGrants")}</p> : (grantQuery.data ?? []).map((g) => (
            <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div><p className="font-semibold text-ink">{g.permission} · {g.scopeType}</p><p className="text-body">{t("usesValue", { used: g.usedCount, max: g.maxUses })} · {t("expiresAt", { date: new Date(g.expiresAt).toLocaleString() })}</p></div>
              <div className="flex items-center gap-2"><StatusBadge label={g.status} tone={getAdminStatusTone(g.status === "APPROVED" ? "Active" : "Suspended")} />{g.status === "APPROVED" ? <Button type="button" variant="outline" disabled={revokeMut.isPending} onClick={() => { if (!window.confirm(t("confirmRevoke"))) return; void revokeMut.mutateAsync({ grantId: g.id, reason: "Revoked by landlord" }).then(() => toast.success("Revoked")).catch((e) => toast.error(e instanceof Error ? e.message : "Failed")); }} className="h-7 rounded-none border-line bg-white px-2.5 text-[11px] font-semibold text-ink hover:bg-surface">{t("revoke")}</Button> : null}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
