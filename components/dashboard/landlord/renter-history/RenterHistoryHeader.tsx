import { getTranslations } from "next-intl/server";

export async function RenterHistoryHeader() {
  const t = await getTranslations("landlord.renterHistory.live");

  return (
    <header className="max-w-7xl">
      <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {t("title")}
      </h1>
      <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
    </header>
  );
}
