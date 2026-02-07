import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';
import en from './locales/en.json';
import fr from './locales/fr.json';

const i18n = new I18n({
    en,
    fr
});

// Set the locale once at the beginning of your app.
i18n.locale = getLocales()[0].languageCode ?? 'en';

// When a translation isn't found in the current locale, fallback to the default locale
i18n.enableFallback = true;

export default i18n;
