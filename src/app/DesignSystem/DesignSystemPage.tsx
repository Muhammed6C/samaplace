import { useState, type ReactNode } from 'react';
import {
  AmountField,
  Avatar,
  BalanceCard,
  Badge,
  BottomNav,
  Button,
  Card,
  EmptyState,
  Field,
  FieldHelp,
  Icon,
  List,
  ListItem,
  Message,
  NOMS_ICONES,
  PhoneField,
  ProgressBar,
  Sheet,
  Steps,
  TopBar,
  formatMontant,
} from '@shared/design-system';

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
  const [montant, setMontant] = useState<number | null>(60000);
  const [telephone, setTelephone] = useState('771234567');
  const [operateur, setOperateur] = useState('Wave');
  const [etape, setEtape] = useState(1);
  const [navigation, setNavigation] = useState('accueil');
  const [chargement, setChargement] = useState(false);
  const [reussi, setReussi] = useState(false);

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

      <footer className="text-aide text-encre-douce">
        Les valeurs proviennent des tokens de `design-system/samaplace-design-system/tokens.json`.
      </footer>
    </div>
  );
}
