"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useAdminDelegationExecutionsQuery,
  useAdminDelegationGrantsQuery,
  useAdminDelegationRequestsQuery,
  useCancelAdminDelegationRequestMutation,
  useRevokeAdminDelegationGrantMutation,
} from "@/hooks/query/delegations.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminShellSection } from "../shared/AdminShellSection";
import { CreateDelegationRequestForm } from "./CreateDelegationRequestForm";

export function AdminDelegationsView() {
  const t = useTranslations("admin.delegations");
  const [tab, setTab] = useState<"requests" | "grants" | "executions">("requests");
  const [showCreate, setShowCreate] = useState(false);
  const [landlordFilter, setLandlordFilter] = useState("");
  const reqQuery = useAdminDelegationRequestsQuery({ landlordId: landlordFilter.trim() || undefined }, tab === "requests");
  const grantQuery = useAdminDelegationGrantsQuery({ landlordId: landlordFilter.trim() || undefined }, tab === "grants");
  const execQuery = useAdminDelegationExecutionsQuery({ landlordId: landlordFilter.trim() || undefined }, tab === "executions");
  const cancelMut = useCancelAdminDelegationRequestMutation();
  const revokeMut = useRevokeAdminDelegationGrantMutation();

  const tabBtn = (id: "requests" | "grants" | "executions", label: string) => (
    <Button key={id} type="button" variant="outline" onClick={() => setTab(id)} className={`h-8 rounded-none border-line px-3 text-xs font-semibold ${tab === id ? "bg-surface text-ink" : "bg-white text-body hover:bg-surface"}`}>{label}</Button>
  );

  return (
    <AdminShellSection
      title={t("adminTitle")}
      description={t("adminDescription")}
      action={<Button type="button" variant="outline" onClick={() => setShowCreate((v) => !v)} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">{t("newRequest")}</Button>}
    >
      {showCreate ? <CreateDelegationRequestForm onDone={() => setShowCreate(false)} /> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">{tabBtn("requests", t("tabRequests"))}{tabBtn("grants", t("tabGrants"))}{tabBtn("executions", t("tabExecutions"))}</div>
        <input value={landlordFilter} onChange={(e) => setLandlordFilter(e.target.value)} placeholder={t("searchPlaceholder")} className="h-8 w-full border border-line bg-white px-2.5 text-xs text-ink sm:w-56" />
      </div>

      {tab === "requests" ? (
        <div className="divide-y divide-line border border-line bg-white shadow-2xs">
          {reqQuery.isLoading ? <p className="p-4 text-xs text-body">Loading...</p> : (reqQuery.data ?? []).length === 0 ? <p className="p-4 text-xs text-body">{t("emptyRequests")}</p> : (reqQuery.data ?? []).map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div><p className="font-semibold text-ink">{r.permission} · {r.scopeType} {r.targetResourceId ? `(${r.targetResourceId.slice(0, 10)})` : ""}</p><p className="text-body">{r.grantMode} · {r.reason} · {t("approvalExpiresAt", { date: new Date(r.approvalExpiresAt).toLocaleString() })}</p></div>
              <div className="flex items-center gap-2"><StatusBadge label={r.status} tone={getAdminStatusTone(r.status === "APPROVED" ? "Active" : r.status === "PENDING" ? "Pending" : "Suspended")} />{r.status === "PENDING" ? <Button type="button" variant="outline" disabled={cancelMut.isPending} onClick={() => void cancelMut.mutateAsync({ requestId: r.id }).then(() => toast.success("Cancelled")).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))} className="h-7 rounded-none border-line bg-white px-2.5 text-[11px] font-semibold text-ink hover:bg-surface">{t("cancelRequest")}</Button> : null}</div>
            </div>
          ))}
        </div>
      ) : tab === "grants" ? (
        <div className="divide-y divide-line border border-line bg-white shadow-2xs">
          {grantQuery.isLoading ? <p className="p-4 text-xs text-body">Loading...</p> : (grantQuery.data ?? []).length === 0 ? <p className="p-4 text-xs text-body">{t("emptyGrants")}</p> : (grantQuery.data ?? []).map((g) => (
            <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div><p className="font-semibold text-ink">{g.permission} · {g.scopeType} {g.targetResourceId ? `(${g.targetResourceId.slice(0, 10)})` : ""}</p><p className="text-body">{t("usesValue", { used: g.usedCount, max: g.maxUses })} · {t("expiresAt", { date: new Date(g.expiresAt).toLocaleString() })}</p></div>
              <div className="flex items-center gap-2"><StatusBadge label={g.status} tone={getAdminStatusTone(g.status === "APPROVED" ? "Active" : "Suspended")} />{g.status === "APPROVED" ? <Button type="button" variant="outline" disabled={revokeMut.isPending} onClick={() => { if (!window.confirm(t("confirmRevoke"))) return; void revokeMut.mutateAsync({ grantId: g.id, reason: "Revoked by admin" }).then(() => toast.success("Revoked")).catch((e) => toast.error(e instanceof Error ? e.message : "Failed")); }} className="h-7 rounded-none border-line bg-white px-2.5 text-[11px] font-semibold text-ink hover:bg-surface">{t("revoke")}</Button> : null}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line border border-line bg-white shadow-2xs">
          {execQuery.isLoading ? <p className="p-4 text-xs text-body">Loading...</p> : (execQuery.data ?? []).length === 0 ? <p className="p-4 text-xs text-body">{t("emptyExecutions")}</p> : (execQuery.data ?? []).map((ex) => (
            <div key={ex.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div><p className="font-semibold text-ink">{ex.permission} · {ex.scopeType} ({ex.targetResourceId?.slice(0, 10) ?? "—"})</p><p className="font-mono text-[11px] text-body">{ex.idempotencyKey} · {new Date(ex.createdAt).toLocaleString()}</p></div>
              <StatusBadge label={ex.status} tone={getAdminStatusTone(ex.status === "COMMITTED" ? "Verified" : "Pending")} />
            </div>
          ))}
        </div>
      )}
    </AdminShellSection>
  );
}
