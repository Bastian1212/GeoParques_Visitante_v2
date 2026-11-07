import i18n from 'i18next';

export const loadTranslations = async (endpoint: string) => {
  try {
    const response = await fetch(endpoint);
    const translations = await response.json();

    // Asume que el endpoint devuelve un objeto con claves de idioma como propiedades
    // y las traducciones correspondientes como valores. Por ejemplo:
    // { "en": { "key": "value" }, "es": { "key": "valor" } }
    Object.keys(translations).forEach(lang => {
      i18n.addResourceBundle(lang, 'namespace', translations[lang], true, true);
    });
  } catch { /* La traducción local permanece disponible. */ }
};
