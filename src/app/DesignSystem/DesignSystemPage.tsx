import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import {
  AmountField,
  AccordionItem,
  Avatar,
  BalanceCard,
  Badge,
  BottomNav,
  Button,
  Breadcrumbs,
  Card,
  Checkbox,
  ConfirmDialog,
  DataTable,
  DataTableCount,
  DateField,
  Divider,
  EmptyState,
  Field,
  FieldHelp,
  FileField,
  Icon,
  LanguageSwitch,
  List,
  ListItem,
  Message,
  Modal,
  NOMS_ICONES,
  Pagination,
  PhoneField,
  ProgressBar,
  RadioGroup,
  SearchField,
  SelectField,
  Skeleton,
  Sheet,
  Spinner,
  Steps,
  Switch,
  Tabs,
  TextareaField,
  TopBar,
  formatMontant,
  type DataTableColumn,
} from '@shared/design-system';

type DemoRentRow = {
  id: string;
  local: string;
  zone: string;
  occupant: string;
  montantFcfa: number;
  statut: 'paye' | 'attente' | 'retard' | 'nouveau';
};

const DEMO_RENT_ROWS: DemoRentRow[] = [
  { id: 'r1', local: 'Boutique A-101', zone: 'Allée Principale', occupant: 'Mamadou Diop', montantFcfa: 75000, statut: 'paye' },
  { id: 'r2', local: 'Boutique A-104', zone: 'Allée Principale', occupant: 'Awa Ndiaye', montantFcfa: 60000, statut: 'retard' },
  { id: 'r3', local: 'Stand B-12', zone: 'Halle Nord', occupant: 'Ibrahima Fall', montantFcfa: 45000, statut: 'attente' },
  { id: 'r4', local: 'Kiosque C-03', zone: 'Parvis Sud', occupant: 'Fatou Sow', montantFcfa: 35000, statut: 'nouveau' },
  { id: 'r5', local: 'Boutique B-08', zone: 'Halle Nord', occupant: 'Ousmane Ba', montantFcfa: 80000, statut: 'paye' },
];

function Showcase({ titre, description, children }: {
  titre: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b border-bordure pb-8">
      <div className="grid gap-1">
        <h2>{titre}</h2>
        <p className="text-encre-douce">{description}</p>
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

export function DesignSystemPage() {
  const { t, i18n } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const [montant, setMontant] = useState<number | null>(60000);
  const [telephone, setTelephone] = useState('771234567');
  const [operateur, setOperateur] = useState('Wave');
  const [etape, setEtape] = useState(1);
  const [navigation, setNavigation] = useState('accueil');
  const [chargement, setChargement] = useState(false);
  const [reussi, setReussi] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [tableState, setTableState] = useState<'ready' | 'loading' | 'empty' | 'error'>('ready');
  const [moyenPaiement, setMoyenPaiement] = useState('wave');
  const [onglet, setOnglet] = useState('resume');
  const [page, setPage] = useState(2);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);

  const filteredDemoRows = useMemo(() => {
    const query = tableSearch.trim().toLowerCase();
    if (!query) return DEMO_RENT_ROWS;
    return DEMO_RENT_ROWS.filter(
      (row) =>
        row.local.toLowerCase().includes(query) ||
        row.occupant.toLowerCase().includes(query) ||
        row.zone.toLowerCase().includes(query)
    );
  }, [tableSearch]);

  const demoColumns = useMemo<DataTableColumn<DemoRentRow>[]>(
    () => [
      {
        key: 'local',
        header: activeLocale === 'wo' ? 'Pal' : 'Local',
        mobileRole: 'title',
        sortValue: (row) => row.local,
        render: (row) => <span className="font-bold text-primaire">{row.local}</span>,
      },
      {
        key: 'occupant',
        header: activeLocale === 'wo' ? 'Jëfandikukat' : 'Occupant',
        sortValue: (row) => row.occupant,
        render: (row) => row.occupant,
      },
      {
        key: 'zone',
        header: activeLocale === 'wo' ? 'Wàll' : 'Zone',
        sortValue: (row) => row.zone,
        render: (row) => row.zone,
      },
      {
        key: 'montant',
        header: activeLocale === 'wo' ? 'Xaalis' : 'Montant',
        align: 'right',
        mobileRole: 'amount',
        sortValue: (row) => row.montantFcfa,
        render: (row) => formatMontant(row.montantFcfa),
      },
      {
        key: 'statut',
        header: activeLocale === 'wo' ? 'Melo' : 'Statut',
        render: (row) => {
          const statusLabels: Record<DemoRentRow['statut'], string> = {
            paye: t('status.paid'),
            attente: t('status.verifying'),
            retard: t('status.overdue'),
            nouveau: t('status.upcoming'),
          };
          return <Badge statut={row.statut}>{statusLabels[row.statut]}</Badge>;
        },
      },
    ],
    [activeLocale, t]
  );

  function simulerAction() {
    if (chargement) return;
    setChargement(true);
    setReussi(false);
    window.setTimeout(() => {
      setChargement(false);
      setReussi(true);
      window.setTimeout(() => setReussi(false), 1800);
    }, 900);
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 py-6">
      <header className="grid gap-2">
        <p className="text-mention font-semibold uppercase tracking-wide text-lien">Référence UI</p>
        <h1>Catalogue des composants</h1>
        <p className="max-w-3xl text-encre-douce">
          Page de démonstration du design system SamaPlace. Modifiez les exemples pour vérifier
          les états, les libellés et le rendu des composants partagés.
        </p>
      </header>

      <Showcase titre="Boutons" description="Actions principales, secondaires, discrètes et états de réponse.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variante="primaire">Ajouter un bien</Button>
          <Button variante="secondaire">Voir les détails</Button>
          <Button variante="danger">Signaler un incident</Button>
          <Button variante="discret">En savoir plus</Button>
          <Button taille="compact" variante="primaire">Action compacte</Button>
          <Button chargement texteChargement="Enregistrement…">Enregistrer</Button>
          <Button reussi>Enregistré</Button>
          <Button disabled>Action indisponible</Button>
          <Button variante="primaire" onClick={simulerAction} chargement={chargement} reussi={reussi}>
            {reussi ? 'Paiement reçu' : 'Simuler un paiement'}
          </Button>
        </div>
      </Showcase>

      <Showcase titre="Champs" description="Libellés visibles, aide, erreurs et champs métier réutilisables.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field libelle="Nom du bien" placeholder="Ex. Boutique 12" aide="Le nom affiché dans votre espace." />
          <Field libelle="Adresse e-mail" type="email" placeholder="nom@exemple.sn" erreur="Vérifiez le format de l’adresse e-mail." />
          <AmountField
            valeur={montant}
            onChange={setMontant}
            attendu={75000}
            rapides={[{ libelle: 'Loyer', valeur: 75000 }, { libelle: 'La moitié', valeur: 37500 }]}
          />
          <PhoneField
            valeur={telephone}
            onChange={setTelephone}
            operateur={operateur}
            onOperateurChange={setOperateur}
          />
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          <FieldHelp ton="aide">Aide affichée sous un champ.</FieldHelp>
          <FieldHelp ton="attente">Vérification en cours.</FieldHelp>
          <FieldHelp ton="succes">Les informations sont correctes.</FieldHelp>
        </div>
      </Showcase>

      <Showcase titre="Sélection et recherche" description="Contrôles complémentaires avec libellés, aides et états accessibles.">
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            libelle="Type de bien"
            placeholder="Choisissez un type"
            defaultValue="boutique"
            options={[
              { valeur: 'boutique', libelle: 'Boutique' },
              { valeur: 'etale', libelle: 'Étal' },
              { valeur: 'entrepot', libelle: 'Entrepôt' },
            ]}
          />
          <DateField libelle="Date d’échéance" defaultValue="2026-12-05" aide="La date à laquelle le loyer est attendu." />
          <SearchField
            libelle="Rechercher un locataire"
            value={recherche}
            onChange={setRecherche}
            onClear={() => setRecherche('')}
            placeholder="Nom ou numéro de téléphone"
          />
          <FileField libelle="Photo du bien" accept="image/*" aide="Formats image, 5 Mo maximum." />
          <TextareaField libelle="Note" rows={3} placeholder="Ajoutez une précision utile…" aide="La note est visible par les personnes autorisées." />
        </div>
        <Checkbox defaultChecked libelle="J’ai vérifié les informations du locataire." aide="Vous pourrez modifier ces informations plus tard." />
        <RadioGroup
          libelle="Moyen de paiement préféré"
          name="moyen-paiement-demo"
          valeur={moyenPaiement}
          onChange={setMoyenPaiement}
          orientation="horizontal"
          options={[
            { valeur: 'wave', libelle: 'Wave' },
            { valeur: 'orange', libelle: 'Orange Money' },
            { valeur: 'especes', libelle: 'Espèces' },
          ]}
        />
        <Switch defaultChecked libelle="Recevoir un rappel" description="Un rappel est envoyé avant la prochaine échéance." />
      </Showcase>

      <Showcase titre="Chargement et séparateurs" description="États temporaires sobres et transitions de contenu.">
        <div className="flex flex-wrap items-center gap-6">
          <Spinner label="Chargement des paiements…" taille="normal" />
          <Spinner label="Enregistrement…" taille="petit" />
          <Spinner label="Mise à jour en cours…" taille="grand" />
        </div>
        <div className="grid max-w-xl gap-3">
          <Skeleton forme="titre" />
          <Skeleton forme="ligne" />
          <div className="flex items-center gap-3"><Skeleton forme="cercle" /><Skeleton forme="carte" /></div>
        </div>
        <Divider />
        <Divider>ou</Divider>
      </Showcase>

      <Showcase titre="Cartes et montants" description="Surfaces de contenu, solde, progression et format FCFA.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="mb-2">Carte de contenu</h3>
            <p className="text-encre-douce">Une carte regroupe les informations qui vont ensemble.</p>
          </Card>
          <BalanceCard
            libelle="Reste à payer"
            montant={25000}
            detail="50 000 F déjà réglés sur 75 000 F."
            progression={2 / 3}
          />
        </div>
        <p className="text-corps-fort">Format monétaire : {formatMontant(montant ?? 0)}</p>
        <ProgressBar valeur={0.68} libelle="68 % du loyer encaissé" />
      </Showcase>

      <Showcase titre="Badges et messages" description="Un statut garde toujours son icône et son libellé.">
        <div className="flex flex-wrap items-center gap-3">
          <Badge statut="paye" />
          <Badge statut="attente" />
          <Badge statut="retard" />
          <Badge statut="nouveau" />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Message ton="succes" titre="Paiement reçu">Votre reçu est disponible.</Message>
          <Message ton="attente" titre="Connexion interrompue">Le paiement partira dès que la connexion revient.</Message>
          <Message ton="erreur" titre="Le paiement n’est pas passé">Votre argent n’a pas été retiré. Réessayez.</Message>
          <Message ton="info" titre="À savoir">Les frais éventuels sont affichés avant le paiement.</Message>
        </div>
      </Showcase>

      <Showcase titre="Personnes et listes" description="Avatar, ligne d’élément et liste avec montant et état.">
        <div className="flex items-center gap-3">
          <Avatar nom="Aminata Ndiaye" />
          <span>Aminata Ndiaye</span>
        </div>
        <List titre="Paiements récents">
          <ListItem nom="Aminata Ndiaye" sousTitre="Boutique 12 · aujourd’hui" montant={60000} statut="paye" />
          <ListItem nom="Moussa Diop" sousTitre="Étal 08 · hier" montant={25000} statut="attente" />
          <ListItem nom="Fatou Fall" sousTitre="Boutique 03 · 5 janv." montant={75000} statut="retard" onClick={() => undefined} />
        </List>
      </Showcase>

      <Showcase titre="Navigation et parcours" description="En-tête, étapes guidées et navigation basse.">
        <Breadcrumbs items={[{ libelle: 'Accueil', href: '/' }, { libelle: 'Biens', href: '/app/marche-sandaga/setup' }, { libelle: 'Boutique 12' }]} />
        <div className="overflow-hidden rounded-carte border border-bordure bg-fond">
          <TopBar titre="Payer mon loyer" onRetour={() => undefined} />
        </div>
        <Steps etapes={['Montant', 'Paiement', 'Vérification']} courante={etape} onChange={setEtape} />
        <div className="max-w-md overflow-hidden rounded-carte border border-bordure bg-carte">
          <BottomNav
            actif={navigation}
            onChange={setNavigation}
            items={[
              { id: 'accueil', libelle: 'Accueil', icone: 'accueil' },
              { id: 'biens', libelle: 'Biens', icone: 'biens' },
              { id: 'payer', libelle: 'Payer', icone: 'payer' },
              { id: 'historique', libelle: 'Historique', icone: 'historique' },
            ]}
          />
        </div>
        <Tabs
          label="Exemple de sections"
          actif={onglet}
          onChange={setOnglet}
          items={[
            { id: 'resume', libelle: 'Résumé', icone: 'accueil', contenu: <Card>Résumé du compte et des paiements.</Card> },
            { id: 'historique', libelle: 'Historique', icone: 'historique', contenu: <Card>Liste des opérations récentes.</Card> },
            { id: 'aide', libelle: 'Aide', icone: 'aide', contenu: <Card>Informations utiles pour votre espace.</Card> },
          ]}
        />
        <Pagination page={page} totalPages={5} onChange={setPage} />
      </Showcase>

      <Showcase titre="Feuille de récapitulatif et état vide" description="Composants pour confirmer une action et guider un premier usage.">
        <div className="max-w-md">
          <Sheet
            titre="Vérifier le paiement"
            lignes={[
              { libelle: 'Loyer', valeur: formatMontant(60000) },
              { libelle: 'Frais', valeur: formatMontant(0) },
              { libelle: 'Total à payer', valeur: formatMontant(60000), total: true },
            ]}
          >
            <Button variante="primaire" icone="payer">Payer mon loyer</Button>
          </Sheet>
        </div>
        <Card>
          <EmptyState
            icone="biens"
            titre="Aucun bien pour le moment"
            texte="Ajoutez votre premier bien pour commencer à suivre les loyers."
            action={<Button taille="compact">Ajouter un bien</Button>}
          />
        </Card>
      </Showcase>

      <Showcase titre="Icônes" description="Les icônes du système, avec libellé visible dans la grille.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {NOMS_ICONES.map((nom) => (
            <div key={nom} className="flex items-center gap-3 rounded-champ bg-carte p-3 shadow-carte">
              <Icon nom={nom} />
              <span className="text-aide">{nom}</span>
            </div>
          ))}
        </div>
      </Showcase>

      <Showcase titre="Fenêtres de dialogue" description="Dialogues natifs accessibles pour afficher un détail ou confirmer une action importante.">
        <div className="flex flex-wrap gap-3">
          <Button taille="compact" variante="secondaire" onClick={() => setModalOuvert(true)}>Ouvrir une fenêtre</Button>
          <Button taille="compact" variante="danger" onClick={() => setConfirmationOuverte(true)}>Tester une confirmation</Button>
        </div>
        <Modal open={modalOuvert} titre="Détail du paiement" onClose={() => setModalOuvert(false)}>
          <p>Le paiement de {formatMontant(60000)} est en attente de confirmation.</p>
          <Button taille="compact" variante="secondaire" onClick={() => setModalOuvert(false)}>Fermer le détail</Button>
        </Modal>
        <ConfirmDialog
          open={confirmationOuverte}
          titre="Annuler ce paiement ?"
          message="Le paiement en attente sera annulé. Cette action ne peut pas être annulée."
          confirmation="Annuler le paiement"
          danger
          onClose={() => setConfirmationOuverte(false)}
          onConfirm={() => setConfirmationOuverte(false)}
        />
      </Showcase>

      <Showcase
        titre="Langue instantanée FR / Wolof"
        description="Testez la bascule en direct : la navigation, les bandeaux, les statuts et le tableau changent sans recharger la page."
      >
        <Card className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid gap-1">
              <p className="text-corps-fort text-encre">
                {activeLocale === 'wo' ? 'Làkk bi ngay jëfandikoo : Wolof' : 'Langue active : Français'}
              </p>
              <p className="text-aide text-encre-douce">
                {t('nav.dashboard')} · {t('nav.properties')} · {t('nav.occupants')} · {t('nav.arrears')}
              </p>
            </div>
            <LanguageSwitch
              value={activeLocale}
              onChange={switchAppLocale}
              showFullNames
              groupLabel={t('lang.groupLabel')}
              frLabel={t('lang.fr')}
              woLabel={t('lang.wo')}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge statut="paye">{t('status.paid')}</Badge>
            <Badge statut="attente">{t('status.verifying')}</Badge>
            <Badge statut="retard">{t('status.overdue')}</Badge>
            <Badge statut="nouveau">{t('status.available')}</Badge>
          </div>
        </Card>
      </Showcase>

      <Showcase
        titre="Tableau responsive (DataTable)"
        description="Tableau lisible plein soleil sur ordinateur, automatiquement transformé en cartes empilées sur petit téléphone."
      >
        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
          <SearchField
            libelle={t('actions.search')}
            placeholder="Ex. Boutique, Mamadou, Nord…"
            value={tableSearch}
            onChange={setTableSearch}
            onClear={() => setTableSearch('')}
            clearLabel={t('actions.clearSearch')}
          />
          <div className="flex flex-wrap gap-2">
            {(['ready', 'loading', 'empty', 'error'] as const).map((state) => (
              <Button
                key={state}
                taille="compact"
                variante={tableState === state ? 'primaire' : 'secondaire'}
                onClick={() => setTableState(state)}
              >
                {state === 'ready' ? 'Données' : state === 'loading' ? 'Chargement' : state === 'empty' ? 'Vide' : 'Erreur'}
              </Button>
            ))}
          </div>
        </div>
        <DataTableCount count={tableState === 'ready' ? filteredDemoRows.length : 0} label={t('table.results')} />
        <DataTable
          rows={tableState === 'empty' ? [] : filteredDemoRows}
          columns={demoColumns}
          getRowKey={(row) => row.id}
          caption="Aperçu des loyers par local"
          loading={tableState === 'loading'}
          error={tableState === 'error' ? t('feedback.networkLost') : null}
          onRetry={() => setTableState('ready')}
          pageSize={3}
          labels={{
            loading: t('table.loading'),
            emptyTitle: t('table.emptyTitle'),
            emptyText: t('table.emptyText'),
            errorTitle: t('table.errorTitle'),
            retry: t('actions.retry'),
            paginationLabel: t('table.paginationLabel'),
            previousLabel: t('actions.previous'),
            nextLabel: t('actions.next'),
            pageLabel: (current, total) => t('table.pageOf', { current, total }),
          }}
        />
      </Showcase>

      <Showcase titre="Contenu repliable" description="Détails secondaires qui restent utilisables au clavier et sur écran tactile.">
        <AccordionItem titre="Comment retrouver un reçu ?">
          Ouvrez l’historique des paiements, puis choisissez « Voir mon reçu ».
        </AccordionItem>
        <AccordionItem titre="À quoi sert cette page ?" ouvertParDefaut>
          Elle rassemble les exemples des composants partagés SamaPlace pour faciliter la revue de cohérence.
        </AccordionItem>
      </Showcase>

      <footer className="text-aide text-encre-douce">
        Les valeurs proviennent des tokens de `design-system/samaplace-design-system/tokens.json`.
      </footer>
    </div>
  );
}
