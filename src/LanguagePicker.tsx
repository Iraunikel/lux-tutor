import {language,switchLanguage,type Language} from './i18n';

export function LanguagePicker(){
 const ru=language==='ru';
 return <label className="language-picker">
  <span aria-hidden="true">{language.toUpperCase()} ▾</span>
  <select value={language} aria-label={ru?'Язык курса':'Course language'} onChange={event=>switchLanguage(event.target.value as Language)}>
   <option value="ru" lang="ru">RU · Русский</option>
   <option value="en" lang="en">EN · English</option>
   <option disabled value="fr">FR · Français — {ru?'скоро':'coming soon'}</option>
   <option disabled value="pt">PT · Português — {ru?'скоро':'coming soon'}</option>
  </select>
 </label>
}
