import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@app/index.css';
import { AppProviders } from '@app/Providers/AppProviders';
import { AppRouter } from '@app/Router/AppRouter';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>
);
