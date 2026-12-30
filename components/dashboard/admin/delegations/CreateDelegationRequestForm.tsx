"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DELEGATION_EXECUTION_PERMISSIONS, DELEGATION_SCOPES_BY_PERMISSION, type DelegatedGrantMode, type DelegatedScopeType, type DelegationExecutionPermission } from "@/lib/api/delegations.api";
import { useLiveAdminLeasesQuery, useLiveAdminPropertiesQuery, useLiveAdminUsersQuery } from "@/hooks/query/admin-platform.hooks";
import { useCreateAdminDelegationRequestMutation } from "@/hooks/query/delegations.hooks";

export function CreateDelegationRequestForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("admin.delegations");
  const createMut = useCreateAdminDelegationRequestMutation();
  const [landlordSearch, setLandlordSearch] = useState("");
  const [landlordId, setLandlordId] = useState("");
  const [permission, setPermission] = useState<DelegationExecutionPermission>("delegations.execute.properties");
  const [scopeType, setScopeType] = useState<DelegatedScopeType>("PROPERTY");
  const [targetResourceId, setTargetResourceId] = useState("");
  const [grantMode, setGrantMode] = useState<DelegatedGrantMode>("OPERATIONAL");
  const [maxUses, setMaxUses] = useState(5);
  const [ttlHours, setTtlHours] = useState(24);
  const [reason, setReason] = useState("");
  const [payloadText, setPayloadText] = useState("{}");

  const landlordsQ = useLiveAdminUsersQuery({ role: "LANDLORD", search: landlordSearch.trim() || undefined, limit: 20 });
  const propsQ = useLiveAdminPropertiesQuery({ limit: 50 });
  const leasesQ = useLiveAdminLeasesQuery({ limit: 50 });

  const allowedScopes = ["LANDLORD", ...DELEGATION_SCOPES_BY_PERMISSION[permission]] as DelegatedScopeType[];
  const landlordOptions = landlordsQ.data?.users ?? [];
  const propertyOptions = (propsQ.data?.properties ?? []).filter((p) => !landlordId || p.landlord?.id === landlordId);
  const leaseOptions = (leasesQ.data?.items ?? []).filter((l) => !landlordId || l.property.landlord.id === landlordId);

  const handleLandlordChange = (next: string) => {
    setLandlordId(next);
    setTargetResourceId("");
  };
  const handlePermissionChange = (next: DelegationExecutionPermission) => {
    setPermission(next);
    const nextScopes = ["LANDLORD", ...DELEGATION_SCOPES_BY_PERMISSION[next]] as DelegatedScopeType[];
    if (!nextScopes.includes(scopeType)) setScopeType(nextScopes[1] ?? "LANDLORD");
    setTargetResourceId("");
  };
  const handleScopeChange = (next: DelegatedScopeType) => {
    setScopeType(next);
    setTargetResourceId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsedPayload: Record<string, unknown> | null = null;
    if (grantMode === "CHANGE_SPECIFIC") {
      try {
        parsedPayload = JSON.parse(payloadText) as Record<string, unknown>;
      } catch {
        toast.error("Invalid JSON payload");
        return;
      }
    }
    try {
      const res = await createMut.mutateAsync({
        landlordId: landlordId.trim(),
        permission,
        grantMode,
        scopeType,
        targetResourceId: scopeType === "LANDLORD" ? null : targetResourceId.trim(),
        requestedMaxUses: grantMode === "CHANGE_SPECIFIC" ? 1 : maxUses,
        requestedTtlSeconds: Math.min(168, Math.max(1, ttlHours)) * 3600,
        proposedPayload: parsedPayload,
        reason: reason.trim(),
      });
      toast.success(`${t("requestCreated")} · ${t("emailStatus", { status: res.emailDispatchStatus })}`);
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create request");
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 border border-line bg-white p-4 text-xs shadow-2xs">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("createTitle")}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-body">{t("landlordIdLabel")}</span>
          <input value={landlordSearch} onChange={(e) => setLandlordSearch(e.target.value)} placeholder="Search landlord..." className="h-8 w-full border border-line px-2.5 text-xs text-ink" />
          <select required value={landlordId} onChange={(e) => handleLandlordChange(e.target.value)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink">
            <option value="">{landlordsQ.isLoading ? "Loading..." : "Select landlord"}</option>
            {landlordOptions.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </select>
        </label>
        <label className="space-y-1"><span className="text-body">{t("permissionLabel")}</span><select value={permission} onChange={(e) => handlePermissionChange(e.target.value as DelegationExecutionPermission)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink">{DELEGATION_EXECUTION_PERMISSIONS.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
        <label className="space-y-1"><span className="text-body">{t("scopeTypeLabel")}</span><select value={scopeType} onChange={(e) => handleScopeChange(e.target.value as DelegatedScopeType)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink">{allowedScopes.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
        {scopeType === "PROPERTY" ? (
          <label className="space-y-1"><span className="text-body">{t("targetIdLabel")}</span><select required value={targetResourceId} onChange={(e) => setTargetResourceId(e.target.value)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink"><option value="">{propsQ.isLoading ? "Loading..." : "Select property"}</option>{propertyOptions.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.district})</option>)}</select><span className="block text-[11px] text-faint">{t("resourceLimitNotice")}</span></label>
        ) : scopeType === "LEASE" ? (
          <label className="space-y-1"><span className="text-body">{t("targetIdLabel")}</span><select required value={targetResourceId} onChange={(e) => setTargetResourceId(e.target.value)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink"><option value="">{leasesQ.isLoading ? "Loading..." : "Select lease"}</option>{leaseOptions.map((l) => <option key={l.id} value={l.id}>{l.property.title} — {l.renter.name}</option>)}</select><span className="block text-[11px] text-faint">{t("resourceLimitNotice")}</span></label>
        ) : scopeType !== "LANDLORD" ? (
          <label className="space-y-1"><span className="text-body">{t("targetIdLabel")}</span><input required value={targetResourceId} onChange={(e) => setTargetResourceId(e.target.value)} placeholder={`Enter ${scopeType} ID`} className="h-9 w-full border border-line px-2.5 text-xs text-ink" /></label>
        ) : null}
        <label className="space-y-1"><span className="text-body">{t("grantModeLabel")}</span><select value={grantMode} onChange={(e) => setGrantMode(e.target.value as DelegatedGrantMode)} className="h-9 w-full border border-line bg-white px-2 text-xs text-ink"><option value="OPERATIONAL">OPERATIONAL</option><option value="CHANGE_SPECIFIC">CHANGE_SPECIFIC</option></select></label>
        {grantMode === "OPERATIONAL" ? <label className="space-y-1"><span className="text-body">{t("maxUsesLabel")}</span><input type="number" min={1} max={20} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} className="h-9 w-full border border-line px-2.5 text-xs text-ink" /></label> : null}
        <label className="space-y-1"><span className="text-body">{t("ttlHoursLabel")}</span><input type="number" min={1} max={168} value={ttlHours} onChange={(e) => setTtlHours(Number(e.target.value))} className="h-9 w-full border border-line px-2.5 text-xs text-ink" /></label>
      </div>
      <label className="block space-y-1"><span className="text-body">{t("reasonLabel")}</span><input required value={reason} onChange={(e) => setReason(e.target.value)} className="h-9 w-full border border-line px-2.5 text-xs text-ink" /></label>
      {grantMode === "CHANGE_SPECIFIC" ? <label className="block space-y-1"><span className="text-body">{t("payloadJsonLabel")}</span><textarea rows={3} value={payloadText} onChange={(e) => setPayloadText(e.target.value)} className="w-full border border-line p-2 font-mono text-xs text-ink" /></label> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="outline" disabled={createMut.isPending} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">{t("submitRequest")}</Button>
        <Button type="button" variant="outline" onClick={onDone} className="h-9 rounded-none border-line bg-white px-4 text-xs text-body hover:bg-surface">{t("cancel")}</Button>
      </div>
    </form>
  );
}
