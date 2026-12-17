import { useEffect, useState } from "react";
export default function ThemeToggle(){
 const [theme,setTheme]=useState(()=>{try{return localStorage.getItem("sentrix_theme")||"dark"}catch{return"dark"}});
 useEffect(()=>{document.documentElement.dataset.sentrixTheme=theme;document.documentElement.style.colorScheme=theme==="light"?"light":"dark";try{localStorage.setItem("sentrix_theme",theme)}catch{}},[theme]);
 return <button type="button" className="sentrix-theme-toggle" onClick={()=>setTheme(v=>v==="dark"?"light":"dark")} aria-label={`Switch to ${theme==="dark"?"light":"dark"} theme`}>{theme==="dark"?"☼":"☾"} <span>{theme==="dark"?"Light":"Dark"}</span></button>;
}
