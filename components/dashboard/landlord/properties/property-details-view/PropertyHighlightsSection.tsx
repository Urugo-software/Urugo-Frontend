import { useTranslations } from "next-intl";

export function PropertyHighlightsSection({
  highlights,
}: {
  highlights: string[];
}) {
  const t = useTranslations("landlord.properties.details");

  return (
    <section className="border border-line bg-white p-5 shadow-2xs sm:p-6">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("highlightsHeading")}
      </h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {highlights.map((highlight, index) => (
          <li
            key={`${index}-${highlight}`}
            className="text-sm text-body"
          >
            • {highlight}
          </li>
        ))}
      </ul>
    </section>
  );
}
