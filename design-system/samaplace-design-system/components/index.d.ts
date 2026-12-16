// SamaPlace — types des composants React (documentation ; les sources sont dans components/src).
import type { ReactNode, InputHTMLAttributes, ButtonHTMLAttributes, MouseEvent } from 'react';

export type NomIcone =
  | 'accueil' | 'biens' | 'locataires' | 'payer' | 'encaisser' | 'recu' | 'rappel' | 'signaler' | 'marche'
  | 'historique' | 'securite' | 'aide' | 'oeil' | 'oeil-ferme' | 'coche' | 'croix' | 'info' | 'retour' | 'plus';

export interface IconProps {
  /** Nom de l'icône. */
  nom: NomIcone;
  /** À donner seulement si l'icône est seule à porter le sens (elle devient role="img"). */
  libelle?: string;
  className?: string;
}

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Défaut 'primaire'. Un seul bouton primaire par écran. */
  variante?: 'primaire' | 'secondaire' | 'danger' | 'discret';
  /** 'normal' : 56 px pleine largeur. 'compact' : 48 px, largeur du texte. */
  taille?: 'normal' | 'compact';
  icone?: NomIcone;
  /** Affiche la roue et texteChargement ; les clics sont ignorés. */
  chargement?: boolean;
  /** Défaut « Un instant… ». */
  texteChargement?: string;
  /** Fond menthe et coche. */
  reussi?: boolean;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
}

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  libelle?: string;
  aide?: ReactNode;
  /** Un seul message à la fois : erreur, puis attente, puis succes, puis aide. */
  erreur?: ReactNode;
  attente?: ReactNode;
  succes?: ReactNode;
  prefixe?: ReactNode;
  suffixe?: ReactNode;
  /** Classe du bloc (libellé + champ + message). */
  className?: string;
  /** Classe de la boîte du champ. */
  champClassName?: string;
}

export interface FieldHelpProps {
  id?: string;
  ton?: 'aide' | 'erreur' | 'attente' | 'succes';
  children: ReactNode;
}

export interface AmountFieldProps extends Omit<FieldProps, 'value' | 'onChange'> {
  /** Montant attendu en F CFA : active les messages trop élevé, partiel, exact. */
  attendu?: number;
  rapides?: { libelle: string; valeur: number }[];
  /** Mode contrôlé : nombre, ou null si vide. */
  valeur?: number | null;
  valeurInitiale?: number | null;
  onChange?: (valeur: number | null) => void;
}

export interface PhoneFieldProps extends Omit<FieldProps, 'value' | 'onChange'> {
  operateurs?: string[];
  operateur?: string;
  onOperateurChange?: (operateur: string) => void;
  /** Les 9 chiffres, sans espaces. */
  valeur?: string;
  onChange?: (chiffres: string) => void;
}

export interface CardProps {
  as?: 'div' | 'section' | 'article' | 'li';
  className?: string;
  children?: ReactNode;
}

export interface BalanceCardProps {
  libelle: string;
  /** Montant en F CFA. */
  montant: number;
  /** De 0 à 1. */
  progression?: number;
  detail?: string;
  action?: ReactNode;
  /** Défaut true : bouton œil pour cacher le montant. */
  masquable?: boolean;
  className?: string;
}

export interface ProgressBarProps {
  /** De 0 à 1. */
  valeur: number;
  libelle?: string;
  className?: string;
}

export interface BadgeProps {
  statut: 'paye' | 'attente' | 'retard' | 'nouveau';
  children?: ReactNode;
}

export interface MessageProps {
  ton?: 'succes' | 'attente' | 'erreur' | 'info';
  titre?: ReactNode;
  children?: ReactNode;
}

export interface AvatarProps {
  nom: string;
  className?: string;
}

export interface ListProps {
  titre?: string;
  children: ReactNode;
}

export interface ListItemProps {
  nom?: string;
  titre?: ReactNode;
  sousTitre?: ReactNode;
  /** Montant en F CFA. */
  montant?: number;
  statut?: BadgeProps['statut'];
  /** Remplace l'avatar. */
  debut?: ReactNode;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
}

export interface StepsProps {
  /** 3 étapes au plus. */
  etapes: string[];
  courante?: number;
  onChange?: (index: number) => void;
}

export interface BottomNavProps {
  /** 4 entrées au plus. */
  items: { id: string; libelle: string; icone: NomIcone; href?: string }[];
  actif?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export interface TopBarProps {
  titre: string;
  onRetour?: () => void;
  action?: ReactNode;
}

export interface SheetProps {
  titre?: string;
  lignes?: { libelle: string; valeur: ReactNode; total?: boolean }[];
  children?: ReactNode;
  className?: string;
}

export interface EmptyStateProps {
  icone?: NomIcone;
  titre: string;
  texte?: string;
  action?: ReactNode;
}

export declare function Icon(props: IconProps): JSX.Element | null;
export declare function Button(props: ButtonProps): JSX.Element;
export declare function Field(props: FieldProps): JSX.Element;
export declare function FieldHelp(props: FieldHelpProps): JSX.Element;
export declare function AmountField(props: AmountFieldProps): JSX.Element;
export declare function PhoneField(props: PhoneFieldProps): JSX.Element;
export declare function Card(props: CardProps): JSX.Element;
export declare function BalanceCard(props: BalanceCardProps): JSX.Element;
export declare function ProgressBar(props: ProgressBarProps): JSX.Element;
export declare function Badge(props: BadgeProps): JSX.Element;
export declare function Message(props: MessageProps): JSX.Element;
export declare function Avatar(props: AvatarProps): JSX.Element;
export declare function List(props: ListProps): JSX.Element;
export declare function ListItem(props: ListItemProps): JSX.Element;
export declare function Steps(props: StepsProps): JSX.Element;
export declare function BottomNav(props: BottomNavProps): JSX.Element;
export declare function TopBar(props: TopBarProps): JSX.Element;
export declare function Sheet(props: SheetProps): JSX.Element;
export declare function EmptyState(props: EmptyStateProps): JSX.Element;

export declare const NOMS_ICONES: NomIcone[];
export declare function formatMontant(n: number, unite?: 'F' | 'FCFA'): string;
export declare function formatNombre(n: number): string;
export declare function formatTelephone(chiffres: string): string;
export declare function initiales(nom: string): string;
