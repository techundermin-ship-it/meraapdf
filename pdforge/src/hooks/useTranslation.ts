'use client';

import { useState, useEffect, useCallback } from 'react';
import { getLocale, setLocale, getTranslation, type Locale, locales } from '@/lib/i18n';

export function useTranslation() {
  const [locale, setCurrentLocale] = useState<Locale>('en');

  useEffect(() => {
    setCurrentLocale(getLocale());
  }, []);

  const changeLocale = useCallback((newLocale: Locale) => {
    setCurrentLocale(newLocale);
    setLocale(newLocale);
  }, []);

  const t = useCallback(
    (key: string): string => {
      return getTranslation(locale, key as any);
    },
    [locale]
  );

  return { locale, changeLocale, t, locales };
}
