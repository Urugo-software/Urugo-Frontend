import { Button } from "@/components/ui/button";

interface RenterDocumentsPaginationProps {
  labels: { next: string; pageOf: string; pagination: string; previous: string };
  onPageChange: (page: number) => void;
  page: number;
  pages: number;
}

export function RenterDocumentsPagination({
  labels,
  onPageChange,
  page,
  pages,
}: RenterDocumentsPaginationProps) {
  return (
    <nav className="flex items-center justify-end gap-2" aria-label={labels.pagination}>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {labels.previous}
      </Button>
      <span className="text-xs text-body">{labels.pageOf}</span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        {labels.next}
      </Button>
    </nav>
  );
}
