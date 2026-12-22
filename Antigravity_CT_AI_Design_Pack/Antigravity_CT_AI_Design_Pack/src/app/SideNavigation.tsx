import { useRef,useState,type RefObject } from 'react';
import { Compass, Route, Globe, FolderHeart, Award, Palette, Settings, Calculator, Bot, Rocket, BookOpen, PanelLeftClose, PanelLeftOpen, Menu, X } from 'lucide-react';
import { Link,useLocation } from 'react-router-dom';
import {learningPathHref} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';

type Item={label:string;short:string;to:string;icon:typeof Compass;section:string;matches:(p:string)=>boolean};
function links(grade:MathGrade,route:string):Item[]{
 const path=(p:string)=>(url:string)=>url===p||url.startsWith(p+'/');
 return [
  {label:'Play',short:'Play',to:'/',icon:Compass,section:'main',matches:p=>p==='/'},
  {label:'Learning path',short:'Path',to:learningPathHref(grade,route),icon:Route,section:'main',matches:path('/learning-path')},
  {label:'Maths Quest',short:'Maths',to:'/learning-path?grade='+grade+'&world=maths',icon:Calculator,section:'worlds',matches:path('/maths')},
  {label:'Future Tech',short:'Tech',to:'/learning-path?grade='+grade+'&world=tech',icon:Bot,section:'worlds',matches:p=>path('/grade')(p)||path('/play')(p)||p.startsWith('/future-tech/')||p.startsWith('/explore/tech-5-')||path('/mission')(p)},
  {label:'Explore',short:'Explore',to:'/learning-path?grade='+grade+'&world=twau',icon:Globe,section:'worlds',matches:p=>path('/explore')(p)&&!p.startsWith('/explore/challenge')&&!p.startsWith('/explore/tech-5-')},
  {label:'Challenge World',short:'Challenge',to:'/learning-path?grade='+grade+'&world=challenges',icon:Rocket,section:'worlds',matches:p=>p.startsWith('/explore/challenge')},
  {label:'Make Lab',short:'Make Lab',to:'/studio',icon:Palette,section:'worlds',matches:path('/studio')},
  {label:'Subjects',short:'Subjects',to:'/subjects?grade='+grade,icon:BookOpen,section:'more',matches:path('/subjects')},
  {label:'My work',short:'My work',to:'/portfolio',icon:FolderHeart,section:'more',matches:path('/portfolio')},
  {label:'My collection',short:'Collection',to:'/collection',icon:Award,section:'more',matches:path('/collection')},
  {label:'Settings',short:'Settings',to:'/settings',icon:Settings,section:'more',matches:path('/settings')},
 ];
}
function NavigationLinks({grade,compact=false,onNavigate,quick=false}:{grade:MathGrade;compact?:boolean;onNavigate?:()=>void;quick?:boolean}){
 const {pathname,search}=useLocation();
 const items=links(grade,pathname+search).filter(item=>!quick||['Play','Learning path','Explore','Make Lab','My work'].includes(item.label));
 return <ul className={quick?'nav-list':'side-nav-list'}>{items.map(item=>{
  const Icon=item.icon;
  const world=new URLSearchParams(search).get('world');
  const active=pathname==='/learning-path'?(quick||!world?item.label==='Learning path':item.section==='worlds'&&item.to.endsWith('&world='+world)):item.matches(pathname);
  return <li key={item.label} data-section={item.section}><Link to={item.to} onClick={onNavigate} className={quick?'nav-link':'side-nav-link'} aria-current={active?'page':undefined} aria-label={item.label} title={compact?item.label:undefined}><Icon size={quick?18:22} aria-hidden="true"/><span>{compact||quick?item.short:item.label}</span></Link></li>;
 })}</ul>;
}
export function DesktopNavigation({grade,expanded,onToggle}:{grade:MathGrade;expanded:boolean;onToggle:()=>void}){
 return <aside className="quest-sidebar no-print" id="quest-sidebar" data-expanded={expanded}>
  <div className="side-nav-inner"><button type="button" className="side-toggle" aria-controls="desktop-nav-links" aria-expanded={expanded} aria-label={expanded?'Collapse side menu':'Expand side menu'} onClick={onToggle}>{expanded?<PanelLeftClose size={24}/>:<PanelLeftOpen size={24}/>}<span>{expanded?'Collapse':'Menu'}</span></button>
   <nav id="desktop-nav-links" aria-label="Primary navigation"><NavigationLinks grade={grade} compact={!expanded}/></nav>
  </div>
 </aside>;
}
export function MobileNavigation({grade,dialogRef}:{grade:MathGrade;dialogRef:RefObject<HTMLDialogElement|null>}){
 const [open,setOpen]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null);
 const closeButton=useRef<HTMLButtonElement>(null);
 const show=()=>{dialogRef.current?.showModal();setOpen(true);closeButton.current?.focus();};
 const close=()=>dialogRef.current?.close();
 return <>
  <button ref={trigger} type="button" className="mobile-menu-toggle" aria-label="Open side menu" aria-controls="mobile-side-menu" aria-expanded={open} onClick={show}><Menu size={25} aria-hidden="true"/></button>
  <dialog ref={dialogRef} id="mobile-side-menu" className="mobile-side-menu no-print" aria-label="Side menu" onClose={()=>{setOpen(false);trigger.current?.focus();}}>
   <div className="mobile-menu-heading"><strong>CT Quest</strong><button type="button" ref={closeButton} className="side-toggle" onClick={close} aria-label="Close side menu"><X size={25} aria-hidden="true"/></button></div>
   <nav aria-label="All sections"><NavigationLinks grade={grade} onNavigate={close}/></nav>
  </dialog>
 </>;
}
export function QuickNavigation({grade}:{grade:MathGrade}){
 return <nav className="quest-quick-nav" aria-label="Primary navigation"><NavigationLinks grade={grade} quick/></nav>;
}
