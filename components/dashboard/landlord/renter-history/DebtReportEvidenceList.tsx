import { ExternalLink } from "lucide-react";

interface DebtReportEvidenceListProps {
  heading: string;
  urls: string[];
  headingClassName?: string;
}

export function DebtReportEvidenceList({
  heading,
  urls,
  headingClassName = "font-semibold uppercase text-faint",
}: DebtReportEvidenceListProps) {
  if (urls.length === 0) return null;

  return (
    <div className="space-y-1.5 text-xs">
      <h2 className={headingClassName}>{heading}</h2>
      {urls.map((url) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 font-medium text-brand-blue hover:underline"
        >
          <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{url}</span>
        </a>
      ))}
    </div>
  );
}
