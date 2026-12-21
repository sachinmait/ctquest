import type {Model} from '@/features/expedition/models';
export type Control={label:string;options:string[];icon:string};
export type Tile={label:string;value:string;icon:string;good?:boolean;amount?:number;max?:number};
export type Result={passed:boolean;message:string;tiles:Tile[];detail:string};
export type Level={title:string;goal:string;controls:Control[];initial:number[];example:number[];hint:string;run:(v:number[])=>Result;scene:string;context?:string;model?:Model};
export type Adventure={id:string;grade:3|4|5;chapter:number;chapterTitle:string;title:string;description:string;skill:string;icon:string;colour:string;offline:string;levels:Level[];creative?:boolean;challenge?:boolean;tech?:boolean};
export const control=(label:string,options:string[],icon='gear'):Control=>({label,options,icon});
export const nums=(label:string,min:number,max:number,unit='',icon='number')=>control(label,Array.from({length:max-min+1},(_,i)=>String(min+i)+unit),icon);
export const tile=(label:string,value:string,icon:string,good?:boolean,amount?:number,max?:number):Tile=>({label,value,icon,good,amount,max});
export const result=(passed:boolean,message:string,tiles:Tile[],detail:string):Result=>({passed,message,tiles,detail});
export function level(title:string,goal:string,controls:Control[],example:number[],hint:string,scene:string,run:(v:number[])=>Result,initial?:number[],context?:string):Level{
 return {title,goal,controls,example,hint,scene,run,initial:initial??controls.map(()=>0),context};
}
export function value(v:number[],i:number){return v[i]??0;}
export const variants=['Discover','Practice','Challenge'] as const;
