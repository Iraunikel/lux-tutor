import {useState} from 'react';
import {send} from './api';
import './access.css';

export type Mode='login'|'register'|'change';
function updated(hash:string){
 try{localStorage.setItem('lux-session',String(Date.now()))}catch{}
 location.replace(hash);location.reload();
}
export function SignOut(){
 const [error,set]=useState('');
 return <><button className="link" onClick={async()=>{try{await send('auth/logout',{});updated('#curriculum')}catch{set('Обновите страницу и повторите выход.')}}}>Выйти</button>
 {error&&<span role="alert">{error}</span>}</>
}
export function Access({mode,login}:{mode:Mode;login:string|null}){
 const [busy,wait]=useState(false),[error,set]=useState('');
 const create=mode==='register',change=mode==='change';
 const title=change?'Сменить пароль':create?'Регистрация':'Вход';
 return <section className="access">
 <a href={change?'#progress':'#curriculum'}>← {change?'В кабинет':'К урокам без входа'}</a>
 <h1>{title}</h1>
 <p>{change?'После смены пароля остальные устройства выйдут из кабинета.':create?'Сохраним в новом кабинете занятия из текущего гостевого сеанса. Электронная почта не нужна.':'Откроется сохранённый прогресс вашего кабинета. Гостевые занятия в него не переносятся.'}</p>
 <form onSubmit={async e=>{
  e.preventDefault();if(busy)return;
  const data=new FormData(e.currentTarget);
  if(mode!=='login'&&data.get('password')!==data.get('repeat')){set('Пароли не совпадают.');return}
  wait(true);set('');
  try{
   await send('auth/'+mode,{login:data.get('login'),password:data.get('password'),current:data.get('current')});
   updated('#progress');
  }catch(err){set((err as Error).message);wait(false)}
 }}>
 {change?<><b>{login}</b><label>Текущий пароль<input name="current" type="password" autoComplete="current-password" required/></label></>:
 <label>Логин<input name="login" autoComplete="username" minLength={3} maxLength={32} autoCapitalize="off" spellCheck={false} required/>{create&&<small>3–32 символа. Буквы, цифры, точка, дефис или подчёркивание.</small>}</label>}
 <label>{change?'Новый пароль':'Пароль'}<input type="password" name="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?1:10} required/></label>
 {mode!=='login'&&<><small>От 10 символов. Сохраните пароль в менеджере паролей. Восстановления по почте нет.</small><label>Повторите пароль<input type="password" name="repeat" autoComplete="new-password" required/></label></>}
 {error&&<p role="alert">{error}</p>}
 <div className="action-row"><button type="submit" className="button primary" disabled={busy}>{busy?'Подождите…':change?'Сохранить пароль':create?'Создать кабинет':'Войти'}</button>
 {!change&&<a href={create?'#login':'#register'}>{create?'Уже есть кабинет':'Зарегистрироваться'}</a>}</div>
 </form></section>
}
