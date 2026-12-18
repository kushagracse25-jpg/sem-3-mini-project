import React, { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('sv_lang') || 'en');

  const setLang = (nextLang) => {
    if (!translations[nextLang]) return;
    setLangState(nextLang);
    localStorage.setItem('sv_lang', nextLang);
  };

  const t = (path) => {
    const keys = path.split('.');
    let cur = translations[lang] || translations.en;
    for (const k of keys) {
      cur = cur?.[k];
      if (cur === undefined) break;
    }
    if (cur !== undefined) return cur;

    // Fallback to English
    let fb = translations.en;
    for (const k of keys) {
      fb = fb?.[k];
      if (fb === undefined) return path;
    }
    return fb || path;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
