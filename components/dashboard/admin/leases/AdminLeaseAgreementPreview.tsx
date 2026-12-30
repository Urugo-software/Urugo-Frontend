import { useTranslations } from "next-intl";

export interface RenderedAgreementArticle {
  number?: number;
  title?: string;
  renderedContent: string;
}

export interface AgreementVersionRow {
  id: string;
  version: number;
  language: string;
  snapshot?: unknown;
  isLegacyBackfill?: boolean;
  contentSha256: string;
  createdAt: string;
}

export function AdminLeaseAgreementPreview({
  articles,
  versions,
  currentVersionId,
  unavailableNotice,
  confirmationsByVersion,
}: {
  articles: RenderedAgreementArticle[] | null;
  versions: AgreementVersionRow[];
  currentVersionId?: string | null;
  unavailableNotice?: string | null;
  confirmationsByVersion?: Map<string, number>;
}) {
  const t = useTranslations("admin.leaseAgreement");

  return (
    <>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">{t("documentPreviewTitle")}</p>
        <p className="mb-2 text-[11px] text-faint">{t("pdfUnavailableNote")}</p>
        {unavailableNotice ? (
          <p className="border border-amber-300 bg-amber-50 px-3 py-3 text-xs text-amber-900">{unavailableNotice}</p>
        ) : !articles || articles.length === 0 ? (
          <p className="text-xs text-body">{t("noArticles")}</p>
        ) : (
          <div className="max-h-[400px] space-y-2.5 overflow-y-auto border border-line bg-surface/20 p-4">
            {articles.map((art, idx) => (
              <div key={idx} className="space-y-1 border-b border-line pb-2.5 last:border-b-0 last:pb-0">
                <p className="text-xs font-bold text-ink">{art.title ?? `Article ${art.number ?? idx + 1}`}</p>
                <p className="whitespace-pre-line text-xs leading-relaxed text-body">{art.renderedContent}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {versions.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">{t("versionsTitle", { count: versions.length })}</p>
          <div className="space-y-1 text-xs">
            {versions.map((v) => {
              const isCurrent = currentVersionId === v.id;
              const confCount = confirmationsByVersion?.get(v.id) ?? 0;
              return (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 border border-line px-3 py-1.5">
                  <span className="font-medium text-ink">
                    v{v.version} ({v.language.toUpperCase()})
                    {isCurrent ? (
                      <span className="ml-2 border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                        {t("currentVersion")}
                      </span>
                    ) : null}
                    {v.isLegacyBackfill ? (
                      <span className="ml-2 border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-900">
                        {t("legacyBackfillBadge")}
                      </span>
                    ) : null}
                    {confCount > 0 ? <span className="ml-2 text-[10px] text-faint">{t("versionConfirmations", { count: confCount })}</span> : null}
                  </span>
                  <span className="font-mono text-[11px] text-body">
                    {v.contentSha256.slice(0, 16)}… · {new Date(v.createdAt).toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </>
  );
}
