import type {MathGrade} from '@/features/maths/types';
import type {TrackId} from '@/features/learningPath/path';
export const ISLANDS:Record<MathGrade,{name:string;tagline:string;grass:number;sea:number}>={
 3:{name:'Discovery Island',tagline:'Little discoveries, big adventures.',grass:0x91c96b,sea:0x8bd8ec},
 4:{name:'Creator Coast',tagline:'Build, test and make new connections.',grass:0x78cbb1,sea:0xa4dbe4},
 5:{name:'Future Frontier',tagline:'Investigate, invent and explore AI.',grass:0x9ac0b1,sea:0xb9c9f4},
};
export const PLACES:{id:TrackId;name:string;short:string;colour:string;x:number;z:number}[]=[
 {id:'maths',name:'Puzzle Plaza',short:'Maths Quest',colour:'#9e4d13',x:-3.6,z:-3.2},
 {id:'tech',name:'Robot Observatory',short:'Future Tech',colour:'#5b399d',x:3.5,z:-3.2},
 {id:'twau',name:'Nature Reserve',short:'Explore TWAU',colour:'#1b6845',x:-3.6,z:3.1},
 {id:'challenges',name:'Mission Workshop',short:'Challenge World',colour:'#a23d28',x:3.5,z:3.1},
];
