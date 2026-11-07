import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Importa tus archivos de traducción
import translationEN from '../translations/en/global.json';
import translationES from '../translations/es/globa.json';

// Los recursos de idioma
const resources = {
  en: {
    translation: translationEN,
  },
  es: {
    translation: translationES,
  },
};

i18n
  .use(initReactI18next) // pasa i18n a react-i18next
  .init({
    resources,
    lng: 'es', // idioma inicial
    fallbackLng: 'en', // idioma de reserva

    interpolation: {
      escapeValue: false, // no necesitamos escapar valores en React
    },
  });

export default i18n;



