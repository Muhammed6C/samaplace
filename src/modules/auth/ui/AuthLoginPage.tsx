import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { Button } from '@shared/ui-primitives/Button';

const DEMO_PROFILES = [
  { phone: '+221770000001', label: 'Admin SamaPlace (Console SaaS)' },
  { phone: '+221770000002', label: 'Gestionnaire-Comptable (Sandaga)' },
  { phone: '+221770000003', label: 'Décideur Lecture Seule (Sandaga)' },
  { phone: '+221770000004', label: 'Agent de Terrain Hors-Ligne (Sandaga)' },
  { phone: '+221771234567', label: 'Occupant Commerçant OTP (Sandaga)' },
];

export function AuthLoginPage() {
  const loginDemo = useAuthStore((s) => s.loginDemo);

  function openProprietaireWorkspace() {
    sessionStorage.setItem('samaplace:next_route', '/proprietaire');
    void loginDemo('+221770000002');
  }

  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl border bg-carte p-6 shadow-sm space-y-4">
      <h1 className="text-xl font-bold text-encre">Connexion SamaPlace (L1)</h1>
      <p className="text-sm text-encre-douce">
        Sélectionnez un profil actif pour tester l’isolation RBAC et les parcours métier.
      </p>
      <div className="space-y-2">
        {DEMO_PROFILES.map((p) => (
          <Button
            key={p.phone}
            variant="secondary"
            className="w-full justify-start"
            onClick={() => {
              sessionStorage.removeItem('samaplace:next_route');
              void loginDemo(p.phone);
            }}
          >
            {p.label}
          </Button>
        ))}
        <Button
          variant="primary"
          className="w-full justify-start"
          onClick={openProprietaireWorkspace}
        >
          Propriétaire (Espace dédié)
        </Button>
      </div>
    </div>
  );
}
