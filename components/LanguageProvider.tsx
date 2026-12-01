'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import type {Lang} from '../lib/catalog';
const C = createContext<{lang:Lang,setLang:(l:Lang)=>void}>({lang:'tr',setLang:()=>{}});
export function LanguageProvider({children}:{children:ReactNode}) {
 const [lang,setLangState]=useState<Lang>('tr');
 useEffect(()=>{const v=window.localStorage.getItem('ctb-language');if(v==='tr'||v==='en'||v==='ru')setLangState(v);},[]);
 const setLang=(l:Lang)=>{setLangState(l);if(typeof window!=='undefined')window.localStorage.setItem('ctb-language',l);};
 return <C.Provider value={{lang,setLang}}>{children}</C.Provider>;
}
export const useLanguage=()=>useContext(C);
