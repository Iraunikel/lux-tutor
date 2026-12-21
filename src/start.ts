import {prepareLanguage} from './i18n';
prepareLanguage().then(()=>import('./main')).catch(()=>{
 const status=document.querySelector('#startup [role=status]');
 if(status)status.textContent=document.documentElement.lang==='en'?'Could not load the course. Please refresh the page.':'Не удалось открыть курс. Обновите страницу.';
});
