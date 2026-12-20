export type StudioId='3.1'|'3.2'|'3.3'|'3.4'|'4.1'|'4.2'|'4.3'|'4.4';
export type StudioSpec={id:StudioId;grade:3|4;title:string;description:string;icon:string;prompt:string;mentor:string;offline:string;initial:number[];max:number[]};
const spec=(id:StudioId,title:string,description:string,icon:string,prompt:string,mentor:string,offline:string,initial:number[],max:number[]):StudioSpec=>({id,grade:id.startsWith('3')?3:4,title,description,icon,prompt,mentor,offline,initial,max});
export const STUDIO_SPECS:StudioSpec[]=[
 spec('3.1','Garden Trail Maker','Design a robot’s route.','route','Choose a place to visit. Add arrows to guide your robot there.','Can you find a second route? Test your commands in order.','Draw a floor grid on paper. Ask a partner to follow your arrows with eyes open.',[2,...Array(12).fill(4)],[2,...Array(12).fill(4)]),
 spec('3.2','Pattern Atelier','Create a repeating textile.','flower','Choose four shapes. Repeat your design along the cloth.','Which four shapes make your repeating unit?','Draw a border on paper or arrange safe craft shapes in the same pattern.',[0,1,2,1,0],[5,5,5,5,2]),
 spec('3.3','Invent a Smart Gadget','Design and test a sensor rule.','lightbulb','Pick a sensor, a rule and an action. Try both sensor states.','What happens when the input changes? Your device follows your rule.','Sketch the gadget on paper. Label its input, rule and output.',[0,0,0],[2,1,2]),
 spec('3.4','Kindness Comic Studio','Make a three-panel digital safety story.','heart','Choose a pretend situation, a safe response and an ending.','What could the character do before sharing? Who could help?','Tell your story to a trusted adult or draw three comic panels.',[0,0,0],[2,2,2]),
 spec('4.1','Loop Theatre','Program a mini stage show.','music','Choose four moves, set the repeats and add a rainy-day move.','How many moves will the loop make? Compare dry and rainy weather.','Act out the dry-weather loop with a partner. Write its shorter instruction.',[0,1,2,3,1,4],[5,5,5,5,3,5]),
 spec('4.2','Pixel Postcard Studio','Draw a binary picture.','grid','Paint an 8 by 8 picture. Look at the 0s and 1s that describe it.','Can someone remake your picture using only the row codes?','Copy the row codes onto paper and ask a partner to decode the picture.',Array(64).fill(0),Array(64).fill(1)),
 spec('4.3','Example Lab','Choose training examples and test a tiny model.','flask','Pick sample cards for two fictional plant groups. Test the model on new cards.','Try fewer or more varied examples. Notice which predictions change.','Draw different examples on cards. Ask a partner to guess the plant group from the examples.',Array(8).fill(0),Array(8).fill(1)),
 spec('4.4','Digital Detective Poster','Build a Stop, Look, Ask poster.','search','Choose a fictional rumour, a source to check and a helpful next step.','What does your source actually say? Is another check needed?','Explain your poster to a trusted adult. Compare your evidence with the original source.',[0,0,0],[2,2,2]),
];
export const getStudio=(id:string|undefined)=>STUDIO_SPECS.find(s=>s.id===id);
export type StudioDraft={values:number[];saved:boolean};
export type StudioDrafts=Partial<Record<StudioId,StudioDraft>>;
export function validStudioValues(spec:StudioSpec,raw:unknown):raw is number[]{
 if(!Array.isArray(raw)||raw.length!==spec.max.length||!raw.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=spec.max[i]!))return false;
 if(spec.id==='3.1'){const arrows=raw.slice(1);const end=arrows.indexOf(4);if(end!==-1&&arrows.slice(end).some(n=>n!==4))return false;}
 return true;
}
export function sanitizeStudioDrafts(raw:unknown):StudioDrafts{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out:StudioDrafts={};
 for(const s of STUDIO_SPECS){
  const item=Object.prototype.hasOwnProperty.call(raw,s.id)?(raw as Record<string,unknown>)[s.id]:undefined;
  if(!item||typeof item!=='object'||Array.isArray(item))continue;
  const record=item as Record<string,unknown>;
  if(validStudioValues(s,record.values))out[s.id]={values:[...record.values],saved:record.saved===true};
 }
 return out;
}
