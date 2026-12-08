import type { Agreement } from "@/types/agreement.types";
import { AgreementFolderCard } from "./AgreementFolderCard";

interface AgreementFolderGridProps {
  agreements: Agreement[];
}

export function AgreementFolderGrid({ agreements }: AgreementFolderGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {agreements.map((agreement) => (
        <AgreementFolderCard key={agreement.id} agreement={agreement} />
      ))}
    </div>
  );
}
