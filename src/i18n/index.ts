/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { APP_LOCALE, DEFAULT_LOCALE } from '@/stores/accountStore';
import en from './en.json';
import es from './es.json';

const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur'];

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es } },
  lng: APP_LOCALE,
  fallbackLng: [APP_LOCALE, 'en'],
  interpolation: { escapeValue: false },
});

export function setLocale(locale: string) {
  // The server reports DEFAULT_LOCALE for accounts that never chose a language.
  const lang = locale === DEFAULT_LOCALE ? APP_LOCALE : locale.split('_')[0].split('-')[0];
  i18n.changeLanguage(lang);
  document.documentElement.lang = i18n.resolvedLanguage ?? APP_LOCALE;
  const isRtl = RTL_LANGUAGES.includes(lang);
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
}

export default i18n;
