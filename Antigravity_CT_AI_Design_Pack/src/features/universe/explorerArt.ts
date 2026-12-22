import m3 from '@/assets/explorer/maths-3.jpg';
import m4 from '@/assets/explorer/maths-4.jpg';
import m5 from '@/assets/explorer/maths-5.jpg';
import t3 from '@/assets/explorer/tech-3.jpg';
import t4 from '@/assets/explorer/tech-4.jpg';
import t5 from '@/assets/explorer/tech-5.jpg';
import n3 from '@/assets/explorer/twau-3.jpg';
import n4 from '@/assets/explorer/twau-4.jpg';
import n5 from '@/assets/explorer/twau-5.jpg';
import c3 from '@/assets/explorer/challenges-3.jpg';
import c4 from '@/assets/explorer/challenges-4.jpg';
import c5 from '@/assets/explorer/challenges-5.jpg';
import type {TrackId} from '@/features/learningPath/path';
import type {MathGrade} from '@/features/maths/types';
export const TRACK_ART:Record<MathGrade,Record<TrackId,string>>={
 3:{maths:m3,tech:t3,twau:n3,challenges:c3},
 4:{maths:m4,tech:t4,twau:n4,challenges:c4},
 5:{maths:m5,tech:t5,twau:n5,challenges:c5},
};
