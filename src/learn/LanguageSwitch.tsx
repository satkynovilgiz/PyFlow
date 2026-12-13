import { setLanguage, useLanguage } from './use-language';

export function LanguageSwitch() {
  const language = useLanguage();
  return <div role="group" aria-label={language === 'ru' ? 'Сменить язык' : 'Language'} className="flex rounded-ctl border border-line bg-surface p-0.5 text-xs font-semibold">
    {(['en', 'ru'] as const).map(code => <button key={code} type="button" lang={code} aria-label={code === 'en' ? 'English' : 'Русский'} aria-pressed={language === code} onClick={() => setLanguage(code)}
      className="rounded-md px-2.5 py-1 uppercase text-soft transition-colors aria-pressed:bg-raised aria-pressed:text-ink">{code}</button>)}
  </div>;
}
