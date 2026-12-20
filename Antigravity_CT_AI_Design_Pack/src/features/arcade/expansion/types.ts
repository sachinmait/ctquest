export type Control = {label:string; icon:string; options:string[]; mode:'choice'|'step'|'toggle'|'dial'; initial:number};
export type VisualCard = {label:string; icon?:string; detail?:string; value?:number; control?:number; rotation?:number; state?:'good'|'warn'|'on'|'off';};
export type Visual = {
 title:string; note?:string; type:'cards'|'timeline'|'network'|'grid'|'clock'|'bars'|'tape'|'plot'|'document'|'stage'|'image'|'meter';
 cards:VisualCard[]; scaleMax?:number; columns?:number; rows?:number; matrix?:number[][]; points?:{x:number;y:number;className:string;label:string}[]; line?:number; lineY?:number; clock?:number; marker?:{x:number;y:number;size:number};
};
export type Puzzle = {
 title:string; instruction:string; hint:string; controls:Control[]; solution:number[];
 check:(v:number[])=>boolean; view:(v:number[])=>Visual; feedback:string; success:string;
};
export type ExpansionGame = { id:string; missionId:string; title:string; subtitle:string; icon:string; mechanic:string; levels:[Puzzle,Puzzle,Puzzle]; };
export const pick=(label:string,icon:string,options:string[],initial=-1):Control=>({label,icon,options,mode:'choice',initial});
export const step=(label:string,icon:string,max:number,initial=0):Control=>({label,icon,options:Array.from({length:max+1},(_,i)=>String(i)),mode:'step',initial});
export const dial=(label:string,icon:string,options:string[],initial=0):Control=>({label,icon,options,mode:'dial',initial});
export const toggle=(label:string,icon:string,on='On',off='Off'):Control=>({label,icon,options:[off,on],mode:'toggle',initial:0});
export const initial=(p:Puzzle)=>p.controls.map(c=>c.initial);
export const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
export const exact=(a:number[],b:number[])=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export const card=(label:string,icon?:string,detail?:string,state?:VisualCard['state'],value?:number):VisualCard=>({label,icon,detail,state,value});
export const visual=(type:Visual['type'],title:string,cards:VisualCard[]=[],note?:string):Visual=>({type,title,cards,note});
export function solved(p:Puzzle,v:number[]) {
 return v.length===p.controls.length&&v.every((x,i)=>Number.isInteger(x)&&x>=0&&x<p.controls[i]!.options.length)&&p.check(v);
}
