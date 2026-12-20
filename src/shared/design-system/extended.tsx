import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Button, Field, FieldHelp, Icon } from './components/index.js';
import type { FieldProps, NomIcone } from './components/index.js';

type FieldFeedback = {
  libelle: string;
  aide?: ReactNode;
  erreur?: ReactNode;
  className?: string;
};

function describedBy(existing: string | undefined, helpId: string, includeHelp: boolean) {
  return [existing, includeHelp ? helpId : undefined].filter(Boolean).join(' ') || undefined;
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'>, FieldFeedback {
  options: Array<{ valeur: string; libelle: string; disabled?: boolean }>;
  placeholder?: string;
}

export function SelectField({ libelle, aide, erreur, className = '', options, placeholder, id, ...props }: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-aide`;
  const message = erreur || aide;

  return (
    <div className={`sp-champ-bloc ${className}`.trim()}>
      <label htmlFor={fieldId} className="sp-libelle">{libelle}</label>
      <div className={`sp-champ ${erreur ? 'sp-champ-erreur' : ''}`}>
        <select
          {...props}
          id={fieldId}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={describedBy(props['aria-describedby'], helpId, Boolean(message))}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.valeur} value={option.valeur} disabled={option.disabled}>
              {option.libelle}
            </option>
          ))}
        </select>
      </div>
      {message && <FieldHelp id={helpId} ton={erreur ? 'erreur' : 'aide'}>{message}</FieldHelp>}
    </div>
  );
}

export interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldFeedback {}

export function TextareaField({ libelle, aide, erreur, className = '', id, ...props }: TextareaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-aide`;
  const message = erreur || aide;

  return (
    <div className={`sp-champ-bloc ${className}`.trim()}>
      <label htmlFor={fieldId} className="sp-libelle">{libelle}</label>
      <div className={`sp-champ sp-zone-texte ${erreur ? 'sp-champ-erreur' : ''}`}>
        <textarea
          {...props}
          id={fieldId}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={describedBy(props['aria-describedby'], helpId, Boolean(message))}
        />
      </div>
      {message && <FieldHelp id={helpId} ton={erreur ? 'erreur' : 'aide'}>{message}</FieldHelp>}
    </div>
  );
}

export interface DateFieldProps extends Omit<FieldProps, 'type'> {
  minDate?: string;
  maxDate?: string;
}

export function DateField({ minDate, maxDate, ...props }: DateFieldProps) {
  return <Field {...props} type="date" min={minDate} max={maxDate} />;
}

export interface FileFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>, FieldFeedback {}

export function FileField({ libelle, aide, erreur, className = '', id, ...props }: FileFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-aide`;
  const message = erreur || aide;

  return (
    <div className={`sp-champ-bloc ${className}`.trim()}>
      <label htmlFor={fieldId} className="sp-libelle">{libelle}</label>
      <input
        {...props}
        id={fieldId}
        type="file"
        className="sp-fichier-input"
        aria-invalid={erreur ? true : undefined}
        aria-describedby={describedBy(props['aria-describedby'], helpId, Boolean(message))}
      />
      {message && <FieldHelp id={helpId} ton={erreur ? 'erreur' : 'aide'}>{message}</FieldHelp>}
    </div>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  libelle: ReactNode;
  aide?: ReactNode;
  erreur?: ReactNode;
}

export function Checkbox({ libelle, aide, erreur, id, className = '', ...props }: CheckboxProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-aide`;
  const message = erreur || aide;

  return (
    <div className={`sp-selection ${className}`.trim()}>
      <label htmlFor={fieldId} className="sp-selection-ligne">
        <input {...props} id={fieldId} type="checkbox" aria-invalid={erreur ? true : undefined} aria-describedby={describedBy(props['aria-describedby'], helpId, Boolean(message))} />
        <span>{libelle}</span>
      </label>
      {message && <FieldHelp id={helpId} ton={erreur ? 'erreur' : 'aide'}>{message}</FieldHelp>}
    </div>
  );
}

export interface RadioGroupProps {
  libelle: string;
  name?: string;
  valeur?: string;
  valeurInitiale?: string;
  options: Array<{ valeur: string; libelle: string; description?: string; disabled?: boolean }>;
  onChange?: (valeur: string) => void;
  aide?: ReactNode;
  erreur?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
}

export function RadioGroup({ libelle, name, valeur, valeurInitiale = '', options, onChange, aide, erreur, orientation = 'vertical' }: RadioGroupProps) {
  const autoId = useId();
  const [interne, setInterne] = useState(valeurInitiale);
  const groupName = name ?? autoId;
  const selected = valeur ?? interne;
  const helpId = `${groupName}-aide`;
  const message = erreur || aide;

  return (
    <fieldset className="sp-choix-groupe" aria-describedby={message ? helpId : undefined}>
      <legend className="sp-libelle">{libelle}</legend>
      <div className={`sp-choix-options ${orientation === 'horizontal' ? 'sp-choix-horizontal' : ''}`}>
        {options.map((option, index) => {
          const optionId = `${groupName}-${index}`;
          return (
            <label key={option.valeur} className="sp-selection-ligne" htmlFor={optionId}>
              <input
                id={optionId}
                type="radio"
                name={groupName}
                value={option.valeur}
                checked={selected === option.valeur}
                disabled={option.disabled}
                onChange={() => {
                  if (valeur === undefined) setInterne(option.valeur);
                  onChange?.(option.valeur);
                }}
                aria-invalid={erreur ? true : undefined}
              />
              <span className="grid gap-0.5">
                <span>{option.libelle}</span>
                {option.description && <span className="sp-choix-description">{option.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {message && <FieldHelp id={helpId} ton={erreur ? 'erreur' : 'aide'}>{message}</FieldHelp>}
    </fieldset>
  );
}

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  libelle: ReactNode;
  description?: ReactNode;
}

export function Switch({ libelle, description, id, className = '', ...props }: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;

  return (
    <label className={`sp-interrupteur ${className}`.trim()} htmlFor={switchId}>
      <span className="grid gap-0.5">
        <span className="sp-selection-texte">{libelle}</span>
        {description && <span className="sp-choix-description">{description}</span>}
      </span>
      <input {...props} id={switchId} type="checkbox" role="switch" />
      <span className="sp-interrupteur-piste" aria-hidden="true"><span /></span>
    </label>
  );
}

export interface SearchFieldProps extends Omit<FieldProps, 'type' | 'value' | 'onChange' | 'suffixe'> {
  libelle: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  clearLabel?: string;
}

export function SearchField({ value, onChange, onClear, clearLabel = 'Effacer la recherche', ...props }: SearchFieldProps) {
  return (
    <Field
      {...props}
      type="search"
      value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      suffixe={value && onClear ? (
        <button className="sp-effacer" type="button" aria-label={clearLabel} onClick={onClear}>
          <Icon nom="croix" />
        </button>
      ) : undefined}
    />
  );
}

export interface SpinnerProps {
  label: string;
  taille?: 'petit' | 'normal' | 'grand';
  className?: string;
}

export function Spinner({ label, taille = 'normal', className = '' }: SpinnerProps) {
  return (
    <span className={`sp-chargement ${className}`.trim()} role="status">
      <span className={`sp-roue sp-roue-${taille}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export interface SkeletonProps {
  forme?: 'ligne' | 'titre' | 'cercle' | 'carte';
  className?: string;
}

export function Skeleton({ forme = 'ligne', className = '' }: SkeletonProps) {
  return <span aria-hidden="true" className={`sp-squelette sp-squelette-${forme} ${className}`.trim()} />;
}

export function Divider({ children, className = '' }: { children?: ReactNode; className?: string }) {
  if (!children) return <hr className={`sp-separateur ${className}`.trim()} />;
  return (
    <div className={`sp-separateur-texte ${className}`.trim()}>
      <span />
      <span>{children}</span>
      <span />
    </div>
  );
}

export interface AccordionItemProps {
  titre: string;
  children: ReactNode;
  ouvertParDefaut?: boolean;
  className?: string;
}

export function AccordionItem({ titre, children, ouvertParDefaut = false, className = '' }: AccordionItemProps) {
  return (
    <details className={`sp-accordeon ${className}`.trim()} open={ouvertParDefaut}>
      <summary>{titre}</summary>
      <div className="sp-accordeon-contenu">{children}</div>
    </details>
  );
}

export interface BreadcrumbsProps {
  items: Array<{ libelle: string; href?: string }>;
  label?: string;
}

export function Breadcrumbs({ items, label = 'Fil d’Ariane' }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className="sp-fil-ariane">
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={`${item.libelle}-${index}`}>
              {index > 0 && <span className="sp-fil-ariane-separateur" aria-hidden="true">/</span>}
              {item.href && !current
                ? <a href={item.href}>{item.libelle}</a>
                : <span aria-current={current ? 'page' : undefined}>{item.libelle}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TabsProps {
  items: Array<{ id: string; libelle: string; contenu: ReactNode; icone?: NomIcone; disabled?: boolean }>;
  actif?: string;
  onChange?: (id: string) => void;
  label: string;
}

export function Tabs({ items, actif, onChange, label }: TabsProps) {
  const autoId = useId();
  const [interne, setInterne] = useState(items[0]?.id);
  const selected = actif ?? interne;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activePanel = items.find((item) => item.id === selected);

  function selectTab(id: string) {
    if (actif === undefined) setInterne(id);
    onChange?.(id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const enabled = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.disabled);
    const current = enabled.findIndex(({ item }) => item.id === selected);
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (current + 1 + enabled.length) % enabled.length;
    if (event.key === 'ArrowLeft') nextIndex = (current - 1 + enabled.length) % enabled.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = enabled.length - 1;
    if (nextIndex === undefined || enabled.length === 0) return;
    event.preventDefault();
    const next = enabled[nextIndex];
    if (!next) return;
    selectTab(next.item.id);
    tabRefs.current[next.index]?.focus();
  }

  return (
    <div className="grid gap-4">
      <div className="sp-onglets" role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => { tabRefs.current[index] = element; }}
            id={`${autoId}-tab-${item.id}`}
            type="button"
            role="tab"
            className="sp-onglet"
            aria-selected={selected === item.id}
            aria-controls={`${autoId}-panel-${item.id}`}
            tabIndex={selected === item.id ? 0 : -1}
            disabled={item.disabled}
            onClick={() => selectTab(item.id)}
          >
            {item.icone && <Icon nom={item.icone} />}
            {item.libelle}
          </button>
        ))}
      </div>
      {activePanel && (
        <div id={`${autoId}-panel-${activePanel.id}`} role="tabpanel" aria-labelledby={`${autoId}-tab-${activePanel.id}`} tabIndex={0}>
          {activePanel.contenu}
        </div>
      )}
    </div>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
  precedentLabel?: string;
  suivantLabel?: string;
  pageLabel?: (current: number, total: number) => string;
}

export function Pagination({
  page,
  totalPages,
  onChange,
  label = 'Pagination',
  precedentLabel = 'Précédent',
  suivantLabel = 'Suivant',
  pageLabel = (current, total) => `Page ${current} sur ${total}`,
}: PaginationProps) {
  if (totalPages < 2) return null;
  const current = Math.min(Math.max(page, 1), totalPages);
  return (
    <nav className="sp-pagination" aria-label={label}>
      <button type="button" className="sp-pagination-bouton" disabled={current <= 1} onClick={() => onChange(current - 1)}>
        {precedentLabel}
      </button>
      <span aria-live="polite">{pageLabel(current, totalPages)}</span>
      <button type="button" className="sp-pagination-bouton" disabled={current >= totalPages} onClick={() => onChange(current + 1)}>
        {suivantLabel}
      </button>
    </nav>
  );
}

export interface ModalProps {
  open: boolean;
  titre: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  closeLabel?: string;
}

export function Modal({ open, titre, onClose, children, className = '', closeLabel = 'Fermer' }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`sp-dialog ${className}`.trim()}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sp-dialog-contenu">
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId}>{titre}</h2>
          <button type="button" className="sp-entete-bouton" aria-label={closeLabel} onClick={onClose}>
            <Icon nom="croix" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export interface ConfirmDialogProps extends Omit<ModalProps, 'children'> {
  children?: ReactNode;
  message: ReactNode;
  confirmation: string;
  annulation?: string;
  danger?: boolean;
  chargement?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  titre,
  message,
  confirmation,
  annulation = 'Annuler',
  danger = false,
  chargement = false,
  closeLabel,
  children,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} titre={titre} onClose={onClose} closeLabel={closeLabel}>
      <div className="grid gap-5">
        <p>{message}</p>
        {children}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variante="secondaire" onClick={onClose}>{annulation}</Button>
          <Button variante={danger ? 'danger' : 'primaire'} chargement={chargement} onClick={() => void onConfirm()}>
            {confirmation}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
