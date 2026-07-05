import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './app/queryClient.ts';
import './index.css';
import { AppRouter } from './app/AppRouter.tsx';
import { AuthProvider } from './ui/auth/AuthProvider.tsx';
import { AuthBootstrap } from './app/auth/AuthBootstrap.tsx';
import { AuthQueryCacheObserver } from './app/auth/AuthQueryCacheObserver.tsx';
import { ThemeProvider } from './ui/theme/ThemeProvider.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <AuthQueryCacheObserver />
          <AuthBootstrap>
            <AppRouter />
          </AuthBootstrap>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
