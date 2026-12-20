import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { EmptyState, Icon, Message } from './components/index.js';
import { Pagination, Skeleton } from './extended';

export type DataTableAlign = 'left' | 'right' | 'center';
export type SortDirection = 'asc' | 'desc';

export interface DataTableColumn<T> {
  /** Identifiant unique de la colonne. */
  key: string;
  /** Libellé affiché dans l'en-tête desktop et devant la valeur sur carte mobile. */
  header: string;
  /** Rendu de la cellule. */
  render: (row: T) => ReactNode;
  /** Valeur brute utilisée si la colonne est triable. */
  sortValue?: (row: T) => string | number | null | undefined;
  /** Alignement horizontal (utiliser `right` pour les montants FCFA). */
  align?: DataTableAlign;
  /** Masquer la colonne sur l'en-tête mobile (utile pour une colonne d'action en bas de carte). */
  mobileRole?: 'title' | 'meta' | 'amount' | 'action' | 'field';
  /** Largeur optionnelle CSS sur desktop. */
  className?: string;
}

export interface DataTableLabels {
  loading?: string;
  emptyTitle?: string;
  emptyText?: string;
  errorTitle?: string;
  retry?: string;
  sortHint?: string;
  paginationLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: (current: number, total: number) => string;
}

export interface DataTableProps<T> {
  rows: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  /** Libellé accessible du tableau (obligatoire pour les lecteurs d'écran). */
  caption: string;
  /** Masquer visuellement la légende tout en la gardant accessible. */
  hideCaption?: boolean;
  /** Affiche des lignes squelettes pendant le chargement. */
  loading?: boolean;
  /** Message d'erreur éventuel affiché avec une action de reprise. */
  error?: string | null;
  onRetry?: () => void;
  /** Action optionnelle dans l'état vide. */
  emptyAction?: ReactNode;
  /** Interaction optionnelle lorsqu'une ligne ou carte est sélectionnée. */
  onRowClick?: (row: T) => void;
  /** Pagination locale optionnelle. */
  pageSize?: number;
  /** Page contrôlée en externe (1-based). */
  page?: number;
  onPageChange?: (page: number) => void;
  /** Nombre total de pages si la pagination est gérée côté serveur. */
  totalPages?: number;
  /** Colonne de tri initiale. */
  initialSortKey?: string;
  initialSortDirection?: SortDirection;
  /** Textes traduisibles (valeurs françaises par défaut). */
  labels?: DataTableLabels;
  className?: string;
}

const ALIGN_CLASS: Record<DataTableAlign, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

function compareSortValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
  direction: SortDirection
): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;

  const result =
    typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), 'fr', { numeric: true, sensitivity: 'base' });

  return direction === 'asc' ? result : -result;
}

function handleRowKeyDown<T>(
  event: KeyboardEvent<HTMLElement>,
  row: T,
  onRowClick?: (row: T) => void
) {
  if (!onRowClick) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onRowClick(row);
  }
}

/**
 * Tableau responsive SamaPlace :
 * - Desktop (`sm+`) : tableau sémantique haute lisibilité plein soleil.
 * - Mobile (`<640px`) : cartes empilées sans défilement horizontal.
 * Utilise uniquement les tokens visuels SamaPlace.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  caption,
  hideCaption = true,
  loading = false,
  error = null,
  onRetry,
  emptyAction,
  onRowClick,
  pageSize,
  page: controlledPage,
  onPageChange,
  totalPages: controlledTotalPages,
  initialSortKey,
  initialSortDirection = 'asc',
  labels,
  className = '',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(initialSortKey ?? null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(initialSortDirection);
  const [internalPage, setInternalPage] = useState(1);

  const loadingText = labels?.loading ?? 'Chargement des données…';
  const emptyTitle = labels?.emptyTitle ?? 'Aucune donnée à afficher';
  const emptyText = labels?.emptyText ?? 'Aucun élément ne correspond à votre sélection.';
  const errorTitle = labels?.errorTitle ?? 'Chargement impossible';
  const retryText = labels?.retry ?? 'Réessayer';

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const column = columns.find((col) => col.key === sortKey);
    if (!column?.sortValue) return rows;
    return [...rows].sort((a, b) =>
      compareSortValues(column.sortValue?.(a), column.sortValue?.(b), sortDirection)
    );
  }, [rows, columns, sortKey, sortDirection]);

  const computedTotalPages = useMemo(() => {
    if (controlledTotalPages !== undefined) return Math.max(1, controlledTotalPages);
    if (!pageSize || pageSize <= 0) return 1;
    return Math.max(1, Math.ceil(sortedRows.length / pageSize));
  }, [controlledTotalPages, pageSize, sortedRows.length]);

  const activePage = Math.min(Math.max(controlledPage ?? internalPage, 1), computedTotalPages);

  const visibleRows = useMemo(() => {
    if (!pageSize || pageSize <= 0 || controlledTotalPages !== undefined) return sortedRows;
    const start = (activePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, pageSize, controlledTotalPages, activePage]);

  function toggleSort(column: DataTableColumn<T>) {
    if (!column.sortValue) return;
    if (sortKey === column.key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column.key);
      setSortDirection('asc');
    }
    if (controlledPage === undefined) setInternalPage(1);
    onPageChange?.(1);
  }

  function changePage(nextPage: number) {
    if (controlledPage === undefined) setInternalPage(nextPage);
    onPageChange?.(nextPage);
  }

  if (loading) {
    return (
      <div
        className={`rounded-carte bg-carte p-4 shadow-carte ${className}`.trim()}
        aria-busy="true"
        aria-live="polite"
      >
        <p className="mb-3 text-aide font-semibold text-encre-douce">{loadingText}</p>
        <div className="grid gap-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="grid gap-2 border-t border-bordure pt-3 first:border-t-0 first:pt-0">
              <Skeleton forme="titre" className="w-2/5" />
              <Skeleton forme="ligne" className="w-4/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`grid gap-3 ${className}`.trim()}>
        <Message ton="erreur" titre={errorTitle}>
          <div className="grid gap-3">
            <span>{error}</span>
            {onRetry && (
              <div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="sp-bouton sp-bouton-secondaire sp-bouton-compact"
                >
                  {retryText}
                </button>
              </div>
            )}
          </div>
        </Message>
      </div>
    );
  }

  if (sortedRows.length === 0) {
    return (
      <div className={`rounded-carte bg-carte p-4 shadow-carte ${className}`.trim()}>
        <EmptyState titre={emptyTitle} texte={emptyText} action={emptyAction} />
      </div>
    );
  }

  const titleColumn = columns.find((col) => col.mobileRole === 'title') ?? columns[0];
  const amountColumn = columns.find((col) => col.mobileRole === 'amount');
  const actionColumn = columns.find((col) => col.mobileRole === 'action');
  const bodyColumns = columns.filter(
    (col) => col !== titleColumn && col !== amountColumn && col !== actionColumn
  );

  return (
    <div className={`grid gap-4 ${className}`.trim()}>
      {/* Vue mobile (< 640px) : cartes empilées lisibles en plein soleil, zéro scroll horizontal */}
      <ul
        role="list"
        aria-label={caption}
        className="grid gap-3 sm:hidden"
      >
        {visibleRows.map((row) => {
          const rowKey = getRowKey(row);
          const clickable = Boolean(onRowClick);
          return (
            <li
              key={rowKey}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onClick={clickable ? () => onRowClick?.(row) : undefined}
              onKeyDown={clickable ? (event) => handleRowKeyDown(event, row, onRowClick) : undefined}
              className={`rounded-carte border border-bordure bg-carte p-4 shadow-carte transition ${
                clickable ? 'cursor-pointer hover:border-primaire active:scale-[0.99]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                {titleColumn && (
                  <div className="min-w-0 flex-1 text-corps-fort text-encre">
                    {titleColumn.render(row)}
                  </div>
                )}
                {amountColumn && (
                  <div className="shrink-0 text-right text-corps-fort font-extrabold text-primaire tabular-nums">
                    {amountColumn.render(row)}
                  </div>
                )}
              </div>

              {bodyColumns.length > 0 && (
                <dl className="mt-3 grid gap-2 border-t border-bordure pt-3">
                  {bodyColumns.map((column) => (
                    <div key={column.key} className="flex items-center justify-between gap-3 text-aide">
                      <dt className="shrink-0 font-medium text-encre-douce">{column.header}</dt>
                      <dd className={`min-w-0 text-right font-semibold text-encre ${column.align === 'right' ? 'tabular-nums' : ''}`}>
                        {column.render(row)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {actionColumn && (
                <div className="mt-3 border-t border-bordure pt-3">
                  {actionColumn.render(row)}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Vue desktop (>= 640px) : tableau sémantique accessible */}
      <div className="hidden overflow-x-auto rounded-carte border border-bordure bg-carte shadow-carte sm:block">
        <table className="w-full border-collapse text-left">
          <caption className={hideCaption ? 'sr-only' : 'border-b border-bordure px-4 py-3 text-left text-corps-fort text-primaire'}>
            {caption}
          </caption>
          <thead className="border-b-2 border-bordure bg-glace-50">
            <tr>
              {columns.map((column) => {
                const isSorted = sortKey === column.key;
                const alignClass = ALIGN_CLASS[column.align ?? 'left'];
                const sortable = Boolean(column.sortValue);
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      sortable
                        ? isSorted
                          ? sortDirection === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                        : undefined
                    }
                    className={`px-4 py-3 text-aide font-bold text-primaire ${alignClass} ${column.className ?? ''}`.trim()}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column)}
                        className={`inline-flex min-h-cible items-center gap-1.5 rounded-petit px-1 -mx-1 font-bold text-primaire hover:bg-accent-doux ${
                          column.align === 'right' ? 'ml-auto flex-row-reverse' : ''
                        }`}
                      >
                        <span>{column.header}</span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center text-mention ${isSorted ? 'opacity-100' : 'opacity-45'}`}
                        >
                          {isSorted ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-bordure">
            {visibleRows.map((row) => {
              const rowKey = getRowKey(row);
              const clickable = Boolean(onRowClick);
              return (
                <tr
                  key={rowKey}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={clickable ? () => onRowClick?.(row) : undefined}
                  onKeyDown={clickable ? (event) => handleRowKeyDown(event, row, onRowClick) : undefined}
                  className={`transition ${
                    clickable ? 'cursor-pointer hover:bg-accent-doux/50 focus-visible:bg-accent-doux/60' : 'hover:bg-glace-50/70'
                  }`}
                >
                  {columns.map((column) => {
                    const alignClass = ALIGN_CLASS[column.align ?? 'left'];
                    return (
                      <td
                        key={column.key}
                        className={`px-4 py-3.5 text-corps text-encre ${alignClass} ${
                          column.align === 'right' ? 'tabular-nums' : ''
                        } ${column.className ?? ''}`.trim()}
                      >
                        {column.render(row)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {computedTotalPages > 1 && (
        <Pagination
          page={activePage}
          totalPages={computedTotalPages}
          onChange={changePage}
          label={labels?.paginationLabel}
          precedentLabel={labels?.previousLabel}
          suivantLabel={labels?.nextLabel}
          pageLabel={labels?.pageLabel}
        />
      )}
    </div>
  );
}

/**
 * Petit indicateur visuel de colonne triable/mobile si besoin de réutiliser
 * l'icône d'information dans un en-tête externe.
 */
export function DataTableCount({ count, label }: { count: number; label: string }) {
  return (
    <p className="inline-flex items-center gap-1.5 text-aide font-semibold text-encre-douce">
      <Icon nom="info" className="size-4.5" />
      <span>
        {count} {label}
      </span>
    </p>
  );
}
