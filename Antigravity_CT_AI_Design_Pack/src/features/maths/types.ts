import type {Challenge,Skill as Competency} from './engine';
export type MathGrade=3|4|5;
export type ThinkingSkill='Steps'|'Space'|'Test'|'Groups'|'Patterns'|'Rules'|'Systems'|'Safety'|'Evidence'|'Planning'|'Codes'|'Data';
export type MathGame={id:string;grade:MathGrade;chapter:number;title:string;competency:Competency;skill:ThinkingSkill;discover:string;takeaway:string;connection:string;question:string;answers:[string,string,string];levels:Challenge[]};
export const CHAPTERS:Record<MathGrade,string[]>={
 3:["What's in a Name?","Toy Joy","Double Century","Vacation with My Nani Maa","Fun with Shapes","House of Hundreds – I","Raksha Bandhan","Fair Share","House of Hundreds – II","Fun at Class Party!","Filling and Lifting","Give and Take","Time Goes On","The Surajkund Fair"],
 4:["Shapes Around Us","Hide and Seek","Patterns Around Us","Thousands Around Us","Sharing and Measuring","Measuring Length","The Cleanest Village","Weigh It, Pour It","Equal Groups","Elephants, Tigers, and Leopards","Fun with Symmetry","Ticking Clocks and Turning Calendar","The Transport Museum","Data Handling"],
 5:["We the Travellers – I","Fractions","Angles as Turns","We the Travellers – II","Far and Near","The Dairy Farm","Shapes and Patterns","Weight and Capacity","Coconut Farm","Symmetrical Designs","Grandmother's Quilt","Racing Seconds","Animal Jumps","Maps and Locations","Data Through Pictures"]
};
export const COMPETENCIES:Competency[]=['Abstraction','Pattern recognition','Decomposition','Algorithmic thinking'];
export function game(grade:MathGrade,chapter:number,part:'a'|'b',title:string,comp:number,skill:ThinkingSkill,discover:string,takeaway:string,connection:string,question:string,answers:[string,string,string],levels:Challenge[]):MathGame{
 if(levels.length!==3)throw Error(title+' needs three challenges');
 const competency=COMPETENCIES[comp];if(!competency||!CHAPTERS[grade][chapter-1])throw Error(title+' has invalid mapping');
 return {id:'math-'+grade+'-'+chapter+'-'+part,grade,chapter,title,competency,skill,discover,takeaway,connection,question,answers,levels};
}
