'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ToastProvider } from 'steadymeet-ui';
import type { LocaleKey } from '@/lib/resources';

export interface Me { id: string; email: string; name: string; role: 'ADMIN' | 'EDITOR' | 'AUTHOR' }

const LocaleCtx = createContext<{ locale: LocaleKey; setLocale: (l: LocaleKey) => void }>({ locale: 'en', setLocale: () => {} });
const MeCtx = createContext<Me | null>(null);

export const useLocale = () => useContext(LocaleCtx);
export const useMe = () => useContext(MeCtx);
export const MeProvider = MeCtx.Provider;

export function Providers({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleKey>('en');
  useEffect(() => {
    try { const v = localStorage.getItem('wacren_admin_locale'); if (v === 'en' || v === 'fr' || v === 'pt') setLocaleState(v); } catch { /* private mode */ }
  }, []);
  const setLocale = useCallback((l: LocaleKey) => {
    setLocaleState(l);
    try { localStorage.setItem('wacren_admin_locale', l); } catch { /* ignore */ }
  }, []);
  return (
    <ToastProvider>
      <LocaleCtx.Provider value={{ locale, setLocale }}>{children}</LocaleCtx.Provider>
    </ToastProvider>
  );
}
