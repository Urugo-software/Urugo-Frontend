import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buildSnapshotVariableContext, deriveAgreementConfirmationState, interpolateAdminAgreementText, isTrustworthySnapshot, type LeaseVariableContext } from "@/utils/admin-lease-agreement";
import { AdminLeaseAgreementPreview, type AgreementVersionRow } from "./AdminLeaseAgreementPreview";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

interface AgreementArticle { number?: number; title?: string; content?: string }

export interface LeaseAgreementViewData {
  id: string;
  referenceNumber: string;
  language: string;
  status: string;
  version: number;
  currentVersionId?: string | null;
  articles?: unknown;
  versions?: AgreementVersionRow[];
  confirmations?: Array<{ id: string; versionId?: string; party: string; confirmedLegalName: string; method: string; consentAcceptedAt: string }>;
}

export function AdminLeaseAgreementSection({ agreement, leaseContext }: { agreement: LeaseAgreementViewData | null | undefined; leaseContext: LeaseVariableContext }) {
  const t = useTranslations("admin.leaseAgreement");
  if (!agreement) {
    return (
      <section className="border border-line bg-white p-5 shadow-2xs">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
        <p className="mt-2 text-sm text-body">{t("noAgreement")}</p>
      </section>
    );
  }

  const confirmations = agreement.confirmations ?? [];
  const versions = agreement.versions ?? [];
  const currentVersion = agreement.currentVersionId ? versions.find((v) => v.id === agreement.currentVersionId) : undefined;
  const confState = deriveAgreementConfirmationState(agreement.status, confirmations, agreement.currentVersionId);
  const isFullyConfirmed = confState.state === "FULLY_CONFIRMED";
  const isDraftLike = agreement.status.toUpperCase() === "DRAFT" || agreement.status.toUpperCase() === "CHANGES_REQUESTED";
  const hasImmutableSnapshot = isTrustworthySnapshot(currentVersion);

  const confirmationsByVersion = new Map<string, number>();
  for (const c of confirmations) if (c.versionId) confirmationsByVersion.set(c.versionId, (confirmationsByVersion.get(c.versionId) ?? 0) + 1);

  // Never interpolate mutable current records for confirmed/finalized agreements lacking a trustworthy snapshot.
  const canRenderPreview = hasImmutableSnapshot || (isDraftLike && confirmations.length === 0);
  const sourceArticles: AgreementArticle[] = hasImmutableSnapshot ? (currentVersion.snapshot.articles ?? []) : Array.isArray(agreement.articles) ? (agreement.articles as AgreementArticle[]) : [];
  const renderContext = hasImmutableSnapshot ? buildSnapshotVariableContext(currentVersion.snapshot) : leaseContext;

  const allMissing = new Set<string>();
  const renderedArticles = canRenderPreview
    ? sourceArticles.map((art) => {
        const res = interpolateAdminAgreementText(art.content ?? "", renderContext);
        for (const token of res.missingTokens) allMissing.add(token);
        return { ...art, renderedContent: res.rendered };
      })
    : null;

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
          <p className="text-xs text-body">{agreement.referenceNumber} · v{agreement.version} · {agreement.language.toUpperCase()}</p>
        </div>
        <StatusBadge label={confState.state.replaceAll("_", " ")} tone={getAdminStatusTone(isFullyConfirmed ? "Verified" : "Pending")} />
      </div>

      <div className="space-y-4 p-5 text-sm">
        {hasImmutableSnapshot ? (
          <p className="border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">{t("immutableSnapshotNotice", { hash: currentVersion.contentSha256.slice(0, 16) })}</p>
        ) : isDraftLike && canRenderPreview ? (
          <p className="border border-line bg-surface/60 px-3 py-2 text-xs text-ink">{t("liveDraftPreviewNotice")}</p>
        ) : null}

        {!isFullyConfirmed ? (
          <p className="border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {t("draftNotice")}{confState.pendingParties.length > 0 ? ` · ${t("pendingParty", { parties: confState.pendingParties.join(", ") })}` : ""}
          </p>
        ) : null}

        {canRenderPreview && allMissing.size > 0 ? <p className="border border-line bg-surface/60 px-3 py-2 text-xs text-ink">{t("missingFieldsWarning", { count: allMissing.size })}</p> : null}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">{t("confirmationsTitle", { count: confirmations.length })}</p>
          {confirmations.length === 0 ? <p className="text-xs text-body">{t("noConfirmations")}</p> : (
            <div className="space-y-1.5">
              {confirmations.map((c) => (
                <div key={c.id} className="flex flex-wrap justify-between gap-2 border border-line bg-surface/40 px-3 py-2 text-xs">
                  <span className="font-semibold text-ink">{c.party}: {c.confirmedLegalName}</span>
                  <span className="tabular-nums text-body">{c.method} · {new Date(c.consentAcceptedAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <AdminLeaseAgreementPreview
          articles={renderedArticles}
          versions={versions}
          currentVersionId={agreement.currentVersionId}
          unavailableNotice={canRenderPreview ? null : t("snapshotUnavailableNotice")}
          confirmationsByVersion={confirmationsByVersion}
        />
      </div>
    </section>
  );
}
