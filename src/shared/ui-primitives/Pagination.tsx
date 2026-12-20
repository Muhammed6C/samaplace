type PaginationProps = {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalItems, pageSize, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-bordure px-4 py-3">
      <span className="text-xs text-encre-douce" aria-live="polite">
        {firstItem}–{lastItem} sur {totalItems}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="min-h-9 rounded-lg border border-bordure px-3 text-sm font-semibold text-encre disabled:opacity-40"
        >Précédent</button>
        <span className="min-w-16 text-center text-xs font-medium text-encre-douce">{page} / {pageCount}</span>
        <button
          type="button"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="min-h-9 rounded-lg border border-bordure px-3 text-sm font-semibold text-encre disabled:opacity-40"
        >Suivant</button>
      </div>
    </nav>
  );
}
