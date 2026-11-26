import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export const Navbar = () => {
  const { user } = useAuth();
  const { backgroundTheme, setBackgroundTheme, themeOptions } = useTheme();
  const { language, setLanguage, currentLanguage, languages, t } = useLanguage();
  const location = useLocation();
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const langMenuRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setIsThemeMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const routeSegment = location.pathname.replace('/', '') || 'dashboard';

  const getPageTitle = (path) => {
    switch (path) {
      case '/dashboard':
        return t('nav.pageTitles.dashboard');
      case '/trucks':
        return t('nav.pageTitles.trucks');
      case '/packages':
        return t('nav.pageTitles.packages');
      case '/optimization':
        return t('nav.pageTitles.optimization');
      case '/delivery':
        return t('nav.pageTitles.delivery');
      case '/simulation':
        return t('nav.pageTitles.simulation');
      case '/reports':
        return t('nav.pageTitles.reports');
      case '/users':
        return t('nav.pageTitles.users');
      case '/tracking':
        return t('nav.pageTitles.tracking');
      default:
        return t('nav.pageTitles.default');
    }
  };

  const breadcrumbLabel = t(`nav.breadcrumbs.${routeSegment}`);
  const activeThemeLabel = t(`nav.themes.${backgroundTheme}.label`);

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 shadow-xs z-20">
      <div>
        <h1 className="text-base font-bold text-slate-900 tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>LoadOpt</span>
          <span>/</span>
          <span className="capitalize">
            {breadcrumbLabel.startsWith('nav.breadcrumbs.') ? routeSegment : breadcrumbLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Language Selector */}
        <div className="relative" ref={langMenuRef}>
          <button
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
            title={t('nav.selectLanguage')}
          >
            <span>{currentLanguage.nativeLabel}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isLangMenuOpen && (
            <div className="absolute end-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 text-xs z-50 animate-in fade-in">
              <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {t('nav.selectLanguage')}
              </div>
              <div className="space-y-1">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setIsLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-start transition cursor-pointer ${
                      language === lang.code
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <div>
                      <div>{lang.nativeLabel}</div>
                      {lang.nativeLabel !== lang.label && (
                        <div className="text-[10px] text-slate-400 font-normal">{lang.label}</div>
                      )}
                    </div>
                    {language === lang.code && <Check className="w-4 h-4 text-blue-600 shrink-0 ms-2" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Background Theme Selector */}
        <div className="relative" ref={themeMenuRef}>
          <button
            onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
            title={t('nav.changeBackgroundTheme')}
          >
            <span className="hidden md:inline">{activeThemeLabel}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isThemeMenuOpen && (
            <div className="absolute end-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 text-xs z-50 animate-in fade-in">
              <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {t('nav.selectBackgroundStyle')}
              </div>
              <div className="space-y-1">
                {themeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setBackgroundTheme(opt.id);
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-start transition cursor-pointer ${
                      backgroundTheme === opt.id
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <div>
                      <div>{t(`nav.themes.${opt.id}.label`)}</div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {t(`nav.themes.${opt.id}.description`)}
                      </div>
                    </div>
                    {backgroundTheme === opt.id && <Check className="w-4 h-4 text-blue-600 shrink-0 ms-2" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="flex items-center gap-2 ps-2 border-s border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div className="hidden sm:block text-start">
            <p className="text-xs font-bold text-slate-900 leading-none">{user?.name || 'User'}</p>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-none" dir="ltr">
              {user?.email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
