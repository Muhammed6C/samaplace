import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Installment } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useOccupantsLeases } from '@modules/occupants-leases/application/useOccupantsLeases';
import { computeRemainingInstallmentFcfa } from '@modules/occupants-leases/domain/installment-balance';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  List,
  ListItem,
  Message,
  formatMontant,
} from '@shared/design-system';

type BadgeStatut = 'paye' | 'attente' | 'retard' | 'nouveau';

function mapStatusToBadge(
  status: Installment['status'],
  dueDate: string,
  t: typeof leasesFr,
): { statut: BadgeStatut; label: string } {
  if (status === 'PAID') {
    return { statut: 'paye', label: t.statusPaid };
  }
  if (status === 'OVERDUE') {
    return { statut: 'retard', label: t.statusOverdue };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (status === 'PENDING' && dueDate > today) {
    return { statut: 'nouveau', label: t.statusUpcoming };
  }
  return { statut: 'attente', label: t.statusDue };
}

export function OccupantBalancePage({ ctx }: { ctx: ExecutionContext }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { listInstallments } = useOccupantsLeases(ctx);
  const [items, setItems] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);

  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  useEffect(() => {
    let active = true;
    setLoading(true);
    void listInstallments().then((data) => {
      if (active) {
        setItems(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const currentInstallment = useMemo(() => {
    if (items.length === 0) return null;
    const unpaid = items.find((i) => i.status !== 'PAID');
    return unpaid ?? items[0];
  }, [items]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg space-y-6 p-4">
        <p className="text-[17px] text-encre-douce">{t.loading}</p>
      </div>
    );
  }

  if (!currentInstallment) {
    return (
      <div className="mx-auto max-w-lg space-y-6 p-4">
        <EmptyState icone="biens" titre={t.emptyTitle} texte={t.emptyDescription} />
      </div>
    );
  }

  const remainingAmount = computeRemainingInstallmentFcfa(currentInstallment);
  const currentBadge = mapStatusToBadge(currentInstallment.status, currentInstallment.dueDate, t);
  const canPay = currentInstallment.status !== 'PAID' && remainingAmount > 0;

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 pb-nav">
      <header className="space-y-1">
        <h1 className="text-[28px] leading-[34px] font-bold text-primaire">{t.portalTitle}</h1>
        <p className="text-[16px] leading-[24px] text-encre-douce">{t.portalSubtitle}</p>
      </header>

      <Card className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[16px] font-medium text-encre-douce">{t.rentDueLabel}</p>
            <p className="text-[40px] leading-[44px] font-extrabold tabular-nums text-primaire">
              {formatMontant(remainingAmount)}
            </p>
          </div>
          <Badge statut={currentBadge.statut}>{currentBadge.label}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-fond p-4">
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-encre-douce">{t.dueDateLabel}</p>
            <p className="text-[17px] font-semibold tabular-nums text-encre">
              {currentInstallment.dueDate}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-encre-douce">{t.spacePeriodLabel}</p>
            <p className="text-[17px] font-semibold text-encre">{currentInstallment.periodLabel}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-bordure pt-3 text-[16px]">
          <span className="flex items-center gap-2 text-encre-douce">
            <Icon nom="biens" className="h-5 w-5 text-primaire" />
            {t.spacePaidLabel}
          </span>
          <span className="font-bold tabular-nums text-encre">
            {formatMontant(currentInstallment.paidAmountFcfa)}
          </span>
        </div>

        {canPay && (
          <Button
            variante="primaire"
            icone="payer"
            onClick={() => navigate('/portal/pay')}
          >
            {t.payRentAction}
          </Button>
        )}
      </Card>

      <Message ton="info" titre={t.privacyTitle}>
        {t.privacyNotice}
      </Message>

      {items.length > 1 && (
        <List titre={t.historyTitle}>
          {items.map((inst) => {
            const badge = mapStatusToBadge(inst.status, inst.dueDate, t);
            const rest = computeRemainingInstallmentFcfa(inst);
            return (
              <ListItem
                key={inst.id}
                nom={inst.periodLabel}
                sousTitre={`${t.dueDateLabel} : ${inst.dueDate}`}
                debut={<Icon nom="recu" className="h-5 w-5 text-primaire" />}
                montant={rest}
                statut={badge.statut}
              />
            );
          })}
        </List>
      )}
    </div>
  );
}
