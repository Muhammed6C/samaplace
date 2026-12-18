import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, Circle, CreditCard, Users, Wallet, Boxes } from 'lucide-react';
import type { ExecutionContext } from '@core/contracts/ports';
import { Button, Card, Message, ProgressBar } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

type ChecklistData = {
  hasProperties: boolean;
  hasRentRules: boolean;
  payoutVerified: boolean;
};

export function InstitutionSetupChecklistPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const { listSites, listZones, listSpaces, getBillingRule, getPayoutConfiguration } = useInstitutionSetup(ctx);
  const [data, setData] = useState<ChecklistData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([listSites(), listZones(), listSpaces(), getBillingRule(), getPayoutConfiguration()])
      .then(([sites, zones, spaces, billingRule, payout]) => {
        if (!active) return;
        setData({
          hasProperties: sites.length > 0 && zones.length > 0 && spaces.length > 0,
          hasRentRules: billingRule !== null,
          payoutVerified: payout?.status === 'VERIFIED',
        });
      })
      .catch(() => {
        if (active) setError('La progression de configuration n’a pas pu être chargée.');
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const steps = useMemo(() => [
    {
      title: 'Ajouter vos biens',
      detail: 'Créez vos sites, zones et locaux pour organiser votre activité.',
      complete: data?.hasProperties ?? false,
      href: `/app/${tenant}/properties`,
      action: data?.hasProperties ? 'Voir mes biens' : 'Configurer mes biens',
      icon: <Boxes size={20} aria-hidden="true" />,
    },
    {
      title: 'Régler les loyers et frais',
      detail: 'Choisissez la date d’échéance, la tolérance et les frais de paiement.',
      complete: data?.hasRentRules ?? false,
      href: `/app/${tenant}/settings/rent`,
      action: data?.hasRentRules ? 'Modifier les règles' : 'Configurer les règles',
      icon: <CreditCard size={20} aria-hidden="true" />,
    },
    {
      title: 'Configurer l’encaissement',
      detail: 'Ajoutez et vérifiez le compte qui recevra les loyers.',
      complete: data?.payoutVerified ?? false,
      href: `/app/${tenant}/settings/payouts`,
      action: data?.payoutVerified ? 'Modifier le compte' : 'Configurer le compte',
      icon: <Wallet size={20} aria-hidden="true" />,
    },
    {
      title: 'Inviter votre équipe',
      detail: 'Ajoutez un comptable pour vous aider à suivre les paiements.',
      complete: false,
      href: `/app/${tenant}/settings/team`,
      action: 'Gérer l’équipe',
      icon: <Users size={20} aria-hidden="true" />,
    },
  ], [data, tenant]);

  const completedCount = steps.filter((step) => step.complete).length;
  const isComplete = completedCount === steps.length;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <p className="text-sm font-semibold text-primaire">Bienvenue dans votre espace</p>
        <h1 className="mt-1 text-2xl font-bold text-encre">Préparons votre espace</h1>
        <p className="mt-2 max-w-2xl text-sm text-encre-douce">
          Suivez ces étapes à votre rythme. Votre progression est enregistrée au fur et à mesure de la configuration.
        </p>
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">{error}</Message>}
      {!data && !error && <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement de votre progression…</p></Card>}

      {data && (
        <>
          <Card as="section" className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-encre">Votre progression</h2>
              <span className="text-sm font-semibold text-primaire">{completedCount} sur {steps.length} étapes</span>
            </div>
            <ProgressBar valeur={completedCount / steps.length} libelle="Configuration de l’espace" />
          </Card>

          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Card as="article" className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${step.complete ? 'bg-succes-doux text-succes-texte' : 'bg-accent-doux text-primaire'}`} aria-hidden="true">
                    {step.complete ? <Check size={20} /> : <Circle size={20} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-encre-douce">Étape {index + 1}</p>
                    <h2 className="mt-1 font-bold text-encre">{step.title}</h2>
                    <p className="mt-1 text-sm text-encre-douce">{step.detail}</p>
                  </div>
                  <Link
                    to={step.href}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-bouton border border-bordure-champ px-4 text-sm font-semibold text-primaire no-underline hover:bg-accent-doux"
                  >
                    {step.icon}{step.action}<ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </Card>
              </li>
            ))}
          </ol>

          {isComplete ? (
            <Message ton="succes" titre="Votre espace est prêt">Vous avez terminé les étapes de configuration.</Message>
          ) : (
            <Message ton="attente" titre="Paiements désactivés">
              Les paiements de démonstration resteront désactivés jusqu’à la vérification du compte d’encaissement et la fin de la configuration requise.
            </Message>
          )}
          <p className="text-center text-sm text-encre-douce">
            Vous pouvez quitter cette page et revenir plus tard : vos réglages restent enregistrés dans votre espace.
          </p>
          <div className="flex justify-end">
            <Button variante="discret" taille="compact" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Reprendre la configuration
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
