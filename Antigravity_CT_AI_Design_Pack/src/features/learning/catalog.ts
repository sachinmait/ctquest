import {CONTENT} from './content';
import {TECH_GAMES} from '@/features/futuretech/content';
import {EXPEDITIONS} from '@/features/expedition/content';
import {MATH_GAMES,howTo} from '@/features/maths/catalog';
export const SUBJECTS={CT:'Computational thinking & AI',TWAU:'The World Around Us',Maths:'Mathematics',Art:'Art & design',Language:'Language',Digital:'Digital citizenship'} as const;
export type Subject=keyof typeof SUBJECTS;
export const SKILLS=['Steps','Space','Test','Groups','Patterns','Rules','Systems','Safety','Evidence','Planning','Codes','Data'] as const;
export type Skill=typeof SKILLS[number];
export type Lesson={id:string;subjects:Subject[];skill:Skill;discover:string;how:string;takeaway:string;connection:string;question:string;choices:string[];correct:number;grade:3|4|5};
export const LESSONS:Lesson[]=CONTENT.split('\n').map((line)=>{
 const [id,subjects,skill,discover,how,takeaway,connection,question,correct,wrong1,wrong2]=line.split('|');
 if(!id||!subjects||!skill||!discover||!how||!takeaway||!connection||!question||!correct||!wrong1||!wrong2||line.split('|').length!==11)throw new Error('Invalid learning content: '+id);
 const offset=Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 const choices=[wrong1,wrong2];choices.splice(offset,0,correct);
 const grade=id.startsWith('G4')||id.startsWith('4-')||id.startsWith('studio-4')||['lab-inventor','lab-wonder'].includes(id)?4:3;
 return {id,subjects:subjects.split(',') as Subject[],skill:skill as Skill,discover,how,takeaway,connection,question,choices,correct:offset,grade};
});
for(const g of MATH_GAMES){
 const offset=Array.from(g.id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 const choices=g.answers.slice(1);choices.splice(offset,0,g.answers[0]);
 LESSONS.push({id:g.id,grade:g.grade,subjects:['Maths','CT'],skill:g.skill,discover:g.discover,how:howTo(g.levels[0]!)+' '+g.levels[0]!.goal,takeaway:g.takeaway,connection:g.connection,question:g.question,choices,correct:offset});
}
for(const g of [...EXPEDITIONS,...TECH_GAMES]){
 const offset=Array.from(g.id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 const choices=g.lesson.answers.slice(1);choices.splice(offset,0,g.lesson.answers[0]);
 LESSONS.push({id:g.id,grade:g.grade,subjects:g.lesson.subjects,skill:g.lesson.skill,discover:g.lesson.discover,how:g.lesson.how,takeaway:g.lesson.takeaway,connection:g.offline,question:g.lesson.question,choices,correct:offset});
}
export const getLesson=(id:string)=>LESSONS.find(l=>l.id===id);
export type LearningAnswers=Record<string,number>;
export function sanitizeLearningAnswers(raw:unknown):LearningAnswers{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out:LearningAnswers={};
 for(const l of LESSONS){
  const val=Object.prototype.hasOwnProperty.call(raw,l.id)?(raw as Record<string,unknown>)[l.id]:undefined;
  if(typeof val==='number'&&Number.isInteger(val)&&val>=0&&val<l.choices.length)out[l.id]=val;
 }
 return out;
}
