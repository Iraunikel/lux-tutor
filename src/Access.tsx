import {t as tr} from './i18n';
import {useState} from 'react';
import {send} from './api';
import './access.css';

export type Mode='login'|'register'|'change'|'backup'|'recover';
function updated(hash:string){
 try{localStorage.setItem('lux-session',String(Date.now()))}catch{}
 location.replace(hash);location.reload();
}
export function SignOut(){
 const [error,set]=useState('');
 return <><button className="link" onClick={async()=>{try{await send('auth/logout',{});updated('#curriculum')}catch{set(tr('Обновите страницу и повторите выход.'))}}}>{tr("Выйти")}</button>
 {error&&<span role="alert">{error}</span>}</>
}
export function SaveCode({code}:{code:string}){
 const [notice,set]=useState('');
 return <div className="edition"><section className="access">
 <h1>{tr("Сохраните код")}</h1>
 <p>{tr("Если забудете пароль, этот код вернёт доступ к вашему прогрессу. Сохраните его в менеджере паролей. Код показывается один раз и заменяет предыдущий.")}</p>
 <code className="backup-code" dir="ltr">{code}</code>
 <div className="action-row"><button className="link" onClick={async()=>{
  try{await navigator.clipboard.writeText(code);set(tr('Скопировано.'))}catch{set(tr('Выделите код и скопируйте вручную.'))}
 }}>{tr("Скопировать код")}</button><span role="status">{notice}</span></div>
 <div className="action-row"><button className="button primary" onClick={()=>updated('#progress')}>{tr("В личный кабинет →")}</button></div>
 </section></div>
}
const titles={login:tr('Вход'),change:tr('Сменить пароль'),register:tr('Регистрация'),recover:tr('Восстановить пароль'),backup:tr('Код восстановления')};
const buttons={login:tr('Войти'),change:tr('Сохранить пароль'),register:tr('Создать кабинет'),recover:tr('Сохранить пароль и войти'),backup:tr('Получить новый код')};
const help={
 login:tr('Откроется сохранённый прогресс вашего кабинета. Гостевые занятия в него не переносятся.'),
 register:tr('Сохраним занятия из этого гостевого сеанса. После регистрации вы получите одноразовый код на случай, если забудете пароль.'),
 change:tr('После смены пароля остальные устройства выйдут из кабинета. Вы получите новый код восстановления.'),
 backup:tr('Подтвердите пароль, чтобы получить одноразовый код на случай потери доступа. Предыдущий код перестанет действовать.'),
 recover:tr('Введите логин, сохранённый код и новый пароль. Прогресс сохранится. Остальные устройства выйдут из кабинета.')
};
export function Access({mode,login,onCode}:{mode:Mode;login:string|null;onCode:(code:string)=>void}){
 const [busy,wait]=useState(false),[error,set]=useState('');
 const create=mode==='register',recover=mode==='recover',backup=mode==='backup',change=mode==='change';
 const newPassword=change||recover||create;
 return <section className="access">
 <a href={login?'#progress':recover?'#login':'#curriculum'}>← {login?tr('В кабинет'):recover?tr('Ко входу'):tr('К урокам без входа')}</a>
 <h1>{titles[mode]}</h1>
 <p>{help[mode]}</p>
 <form onSubmit={async e=>{
  e.preventDefault();if(busy)return;
  const data=new FormData(e.currentTarget);
  if(newPassword&&data.get('password')!==data.get('repeat')){set(tr('Пароли не совпадают.'));return}
  wait(true);set('');
  try{
   const result=await send<{recoveryCode?:string}>('auth/'+mode,{login:data.get('login'),password:data.get('password'),current:data.get('current'),code:data.get('code')});
   if(result.recoveryCode){window.scrollTo(0,0);onCode(result.recoveryCode);return}
   updated('#progress');
  }catch(err){set((err as Error).message);wait(false)}
 }}>
 {login?<><b>{login}</b><label>{tr("Текущий пароль")}<input name="current" type="password" autoComplete="current-password" required/></label></>:
 <label>{tr("Логин")}<input name="login" autoComplete="username" minLength={3} maxLength={32} autoCapitalize="off" spellCheck={false} required/>{create&&<small>{tr("3–32 символа. Буквы, цифры, точка, дефис или подчёркивание.")}</small>}</label>}
 {recover&&<label>{tr("Код восстановления")}<input name="code" autoComplete="one-time-code" spellCheck={false} maxLength={80} required/></label>}
 {!backup&&<label>{change||recover?tr('Новый пароль'):tr('Пароль')}<input type="password" name="password" autoComplete={newPassword?'new-password':'current-password'} minLength={newPassword?10:1} required/></label>}
 {mode==='login'&&<a className="forgot" href="#recover">{tr("Забыли пароль?")}</a>}
 {newPassword&&<><small>{tr("От 10 символов. Сохраните пароль в менеджере паролей.")}</small><label>{tr("Повторите пароль")}<input type="password" name="repeat" autoComplete="new-password" required/></label></>}
 {error&&<p role="alert">{error}</p>}
 <div className="action-row"><button type="submit" className="button primary" disabled={busy}>{busy?tr('Подождите…'):buttons[mode]}</button>
 {(create||mode==='login')&&<a href={create?'#login':'#register'}>{create?tr('Уже есть кабинет'):tr('Зарегистрироваться')}</a>}</div>
 </form>
 {recover&&<details><summary>{tr("У меня нет кода")}</summary><p>{tr("Если пароль сохранился на другом устройстве, войдите там и выберите «Код восстановления» в личном кабинете. Если доступа нет, попросите администратора курса подтвердить вашу личность и выдать временный код. Он действует 15 минут.")}</p></details>}
 </section>
}
