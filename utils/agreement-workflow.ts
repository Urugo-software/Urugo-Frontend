import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
  AgreementStatus,
} from "@/types/agreement.types";

const EDITABLE_AGREEMENT_STATUSES: ReadonlySet<AgreementStatus> = new Set([
  "Draft",
  "Ready for Review",
  "Changes Requested",
]);

export function isAgreementEditable(status: AgreementStatus): boolean {
  return EDITABLE_AGREEMENT_STATUSES.has(status);
}

export function isOpenEndedAgreement(
  agreement: Partial<Pick<Agreement, "tenancyDurationMonths" | "tenancyEndDate">>,
): boolean {
  const hasEndDate =
    typeof agreement.tenancyEndDate === "string" &&
    agreement.tenancyEndDate.trim().length > 0;
  return agreement.tenancyDurationMonths == null && !hasEndDate;
}

export function parseOptionalDurationMonths(
  value: unknown,
): number | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;

  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function renumberArticles(
  articles: AgreementArticle[],
): AgreementArticle[] {
  return articles.map((article, index) => ({
    ...article,
    number: index + 1,
  }));
}

export function moveArticleUp(
  articles: AgreementArticle[],
  index: number,
): AgreementArticle[] {
  if (index <= 0 || index >= articles.length) return articles;
  const copy = [...articles];
  const item = copy[index];
  copy[index] = copy[index - 1];
  copy[index - 1] = item;
  return renumberArticles(copy);
}

export function moveArticleDown(
  articles: AgreementArticle[],
  index: number,
): AgreementArticle[] {
  if (index < 0 || index >= articles.length - 1) return articles;
  const copy = [...articles];
  const item = copy[index];
  copy[index] = copy[index + 1];
  copy[index + 1] = item;
  return renumberArticles(copy);
}

export function updateArticle(
  articles: AgreementArticle[],
  id: string,
  updates: Partial<AgreementArticle>,
): AgreementArticle[] {
  return articles.map((article) =>
    article.id === id ? { ...article, ...updates } : article,
  );
}

export function deleteArticle(
  articles: AgreementArticle[],
  id: string,
): AgreementArticle[] {
  return renumberArticles(articles.filter((article) => article.id !== id));
}

export function insertArticleAt(
  articles: AgreementArticle[],
  newArticle: AgreementArticle,
  insertIndex?: number,
): AgreementArticle[] {
  const index =
    typeof insertIndex === "number"
      ? Math.max(0, Math.min(articles.length, insertIndex))
      : articles.length;
  const copy = [...articles];
  copy.splice(index, 0, newArticle);
  return renumberArticles(copy);
}

export function moveArticleToIndex(
  articles: AgreementArticle[],
  fromIndex: number,
  toIndex: number,
): AgreementArticle[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    fromIndex >= articles.length ||
    toIndex < 0 ||
    toIndex >= articles.length
  ) {
    return articles;
  }

  const copy = [...articles];
  const [moved] = copy.splice(fromIndex, 1);
  if (!moved) return articles;

  copy.splice(Math.min(toIndex, copy.length), 0, moved);
  return renumberArticles(copy);
}

export interface AgreementArticleChanges {
  added: AgreementArticle[];
  removed: AgreementArticle[];
  edited: AgreementArticle[];
  reordered: boolean;
  hasChanges: boolean;
}

function getArticleComparisonKey(article: AgreementArticle): string {
  return typeof article.standardNumber === "number"
    ? `standard:${article.standardNumber}`
    : `article:${article.id}`;
}

export function summarizeArticleChanges(
  originalArticles: AgreementArticle[],
  currentArticles: AgreementArticle[],
): AgreementArticleChanges {
  const originalByKey = new Map(
    originalArticles.map((article) => [
      getArticleComparisonKey(article),
      article,
    ]),
  );
  const currentByKey = new Map(
    currentArticles.map((article) => [
      getArticleComparisonKey(article),
      article,
    ]),
  );

  const added = currentArticles.filter(
    (article) => !originalByKey.has(getArticleComparisonKey(article)),
  );
  const removed = originalArticles.filter(
    (article) => !currentByKey.has(getArticleComparisonKey(article)),
  );
  const edited = currentArticles.filter((article) => {
    const previous = originalByKey.get(getArticleComparisonKey(article));
    return Boolean(
      previous &&
        (previous.title !== article.title ||
          previous.content !== article.content),
    );
  });

  const originalKeys = originalArticles.map(getArticleComparisonKey);
  const currentKeys = currentArticles.map(getArticleComparisonKey);
  const originalKeySet = new Set(originalKeys);
  const currentKeySet = new Set(currentKeys);
  const commonOriginalOrder = originalKeys.filter((key) =>
    currentKeySet.has(key),
  );
  const commonCurrentOrder = currentKeys.filter((key) =>
    originalKeySet.has(key),
  );
  const reordered = commonOriginalOrder.some(
    (key, index) => key !== commonCurrentOrder[index],
  );

  return {
    added,
    removed,
    edited,
    reordered,
    hasChanges:
      added.length > 0 ||
      removed.length > 0 ||
      edited.length > 0 ||
      reordered,
  };
}

export function createAgreementVersionDraft(
  source: Agreement,
  newId: string,
  now = new Date().toISOString(),
): Agreement {
  const version = source.version + 1;

  return {
    ...source,
    id: newId,
    referenceNumber: `${source.referenceNumber.replace(/-R\d+$/, "")}-R${version}`,
    status: "Draft",
    version,
    createdAt: now,
    updatedAt: now,
    renterSignature: undefined,
    landlordSignature: undefined,
    changeRequests: [],
    supersedes: source.id,
    tenancyStartDate: source.tenancyEndDate || now.slice(0, 10),
  };
}

export interface AgreementDurationVariables {
  DURATION_MONTHS: number | "";
  TENANCY_END_DATE: string | undefined;
  DURATION_TERM: string;
  DURATION_RENEWAL_CLAUSE: string;
}

function formatOptionalEndDate(dateStr: string | undefined): string | undefined {
  if (!dateStr?.trim()) return undefined;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr.trim();
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getAgreementDurationVariables(
  agreement: Partial<Pick<Agreement, "tenancyDurationMonths" | "tenancyEndDate">>,
  language: AgreementLanguage,
): AgreementDurationVariables {
  const durationMonths = agreement.tenancyDurationMonths;
  const formattedEndDate = formatOptionalEndDate(agreement.tenancyEndDate);
  const isKinyarwanda = language === "rw";

  if (durationMonths == null && !formattedEndDate) {
    return {
      DURATION_MONTHS: "",
      TENANCY_END_DATE: undefined,
      DURATION_TERM: isKinyarwanda
        ? "akazakomeza igihe kitazwi kandi nta tariki yarangirira ihariye"
        : "and continues on an open-ended basis with no fixed expiry date",
      DURATION_RENEWAL_CLAUSE: isKinyarwanda
        ? "Azakomeza kugira agaciro kugeza igihe aseswe n'impande zombi cyangwa imwe muri zo hakurikijwe amabwiriza y'iyi nyandiko."
        : "It shall remain in force until terminated by either party in accordance with the notice provisions of this agreement.",
    };
  }

  if (durationMonths == null && formattedEndDate) {
    return {
      DURATION_MONTHS: "",
      TENANCY_END_DATE: formattedEndDate,
      DURATION_TERM: isKinyarwanda
        ? `kugeza ku itariki ya ${formattedEndDate}`
        : `for a fixed term ending on ${formattedEndDate}`,
      DURATION_RENEWAL_CLAUSE: isKinyarwanda
        ? "Iyo icyo gihe kirangiye, amasezerano ashobora kongerwa binyuze mu bwumvikane bwanditse hagati y'impande zombi nibura iminsi mirongo itatu (30) mbere y'uko arangira. Bitabaye ibyo, ahinduka amasezerano y'ukwezi ku kundi asozwa binyuze mu kubimenyesha bisanzwe."
        : "Upon expiration of the initial term, the agreement may be renewed upon mutual written agreement between both parties at least thirty (30) days prior to expiration. Otherwise, it shall convert to a month-to-month tenancy terminable by standard notice.",
    };
  }

  return {
    DURATION_MONTHS: durationMonths ?? "",
    TENANCY_END_DATE: formattedEndDate,
    DURATION_TERM: isKinyarwanda
      ? `akazamara igihe cy'amezi ${durationMonths}`
      : `for an initial agreed period of ${durationMonths} month${
          durationMonths === 1 ? "" : "s"
        }`,
    DURATION_RENEWAL_CLAUSE: isKinyarwanda
      ? "Iyo icyo gihe kirangiye, amasezerano ashobora kongerwa binyuze mu bwumvikane bwanditse hagati y'impande zombi nibura iminsi mirongo itatu (30) mbere y'uko arangira. Bitabaye ibyo, ahinduka amasezerano y'ukwezi ku kundi asozwa binyuze mu kubimenyesha bisanzwe."
      : "Upon expiration of the initial term, the agreement may be renewed upon mutual written agreement between both parties at least thirty (30) days prior to expiration. Otherwise, it shall convert to a month-to-month tenancy terminable by standard notice.",
  };
}

export type ArticleSelectionError = "empty" | "invalid_number" | "out_of_range";

export type ArticleSelectionResult =
  | { ok: true; article: AgreementArticle; index: number }
  | { ok: false; error: ArticleSelectionError; min: number; max: number };

export function selectVisibleArticleByNumber(
  visibleArticles: readonly AgreementArticle[],
  rawInput: string | number,
): ArticleSelectionResult {
  const max = visibleArticles.length;
  const min = max > 0 ? 1 : 0;

  if (typeof rawInput === "string" && rawInput.trim() === "") {
    return { ok: false, error: "empty", min, max };
  }

  const normalized = typeof rawInput === "number" ? String(rawInput) : rawInput.trim();
  if (!/^\d+$/.test(normalized)) {
    return { ok: false, error: "invalid_number", min, max };
  }

  const parsedNumber = Number.parseInt(normalized, 10);
  if (!Number.isSafeInteger(parsedNumber) || parsedNumber < 1 || parsedNumber > max) {
    return { ok: false, error: "out_of_range", min, max };
  }

  const index = visibleArticles.findIndex(
    (article) => article.number === parsedNumber,
  );
  const resolvedIndex = index !== -1 ? index : parsedNumber - 1;
  const article = visibleArticles[resolvedIndex];

  if (!article) {
    return { ok: false, error: "out_of_range", min, max };
  }

  return { ok: true, article, index: resolvedIndex };
}
