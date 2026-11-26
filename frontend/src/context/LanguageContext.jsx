import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LANGUAGES, TRANSLATIONS } from '../i18n';

const LanguageContext = createContext(null);

const resolveKey = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('loadopt_language');
    return TRANSLATIONS[saved] ? saved : 'en';
  });

  const currentLanguage = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  useEffect(() => {
    localStorage.setItem('loadopt_language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = currentLanguage.dir;
  }, [language, currentLanguage.dir]);

  const t = useCallback(
    (key, params = {}) => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
      let text = resolveKey(dict, key);
      if (text === undefined) {
        text = resolveKey(TRANSLATIONS.en, key);
      }
      if (typeof text !== 'string') {
        return text !== undefined ? text : key;
      }
      return Object.entries(params).reduce(
        (str, [paramKey, paramVal]) => str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal)),
        text
      );
    },
    [language]
  );

  const translateStatus = useCallback(
    (status) => {
      if (!status) return '';
      const mapped = t(`common.statusMap.${status}`);
      return mapped && !mapped.startsWith('common.statusMap.') ? mapped : status;
    },
    [t]
  );

  const translatePriority = useCallback(
    (priority) => {
      if (!priority) return '';
      const mapped = t(`common.priorityMap.${priority}`);
      return mapped && !mapped.startsWith('common.priorityMap.') ? mapped : priority;
    },
    [t]
  );

  const translateRole = useCallback(
    (role) => {
      if (!role) return '';
      const mapped = t(`common.roleMap.${role}`);
      return mapped && !mapped.startsWith('common.roleMap.') ? mapped : role.replace('_', ' ');
    },
    [t]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        currentLanguage,
        languages: LANGUAGES,
        isRtl: currentLanguage.dir === 'rtl',
        t,
        translateStatus,
        translatePriority,
        translateRole,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
