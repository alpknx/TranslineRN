import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {NativeModules, Platform} from 'react-native';

import ru from './locales/ru.json';
import en from './locales/en.json';
import type {Language} from '@entities/user/types';

const FALLBACK: Language = 'ru';

function detectDeviceLanguage(): Language {
  try {
    const locale =
      Platform.OS === 'ios'
        ? (NativeModules.SettingsManager?.settings?.AppleLocale as
            | string
            | undefined) ??
          (
            NativeModules.SettingsManager?.settings
              ?.AppleLanguages as string[] | undefined
          )?.[0]
        : (NativeModules.I18nManager?.localeIdentifier as string | undefined);
    if (locale && locale.toLowerCase().startsWith('en')) {
      return 'en';
    }
    return 'ru';
  } catch {
    return FALLBACK;
  }
}

export const initI18n = (initialLanguage?: Language): Promise<unknown> =>
  i18n.use(initReactI18next).init({
    resources: {
      ru: {translation: ru},
      en: {translation: en},
    },
    lng: initialLanguage ?? detectDeviceLanguage(),
    fallbackLng: FALLBACK,
    interpolation: {escapeValue: false},
    returnNull: false,
    compatibilityJSON: 'v4',
  });

export default i18n;
