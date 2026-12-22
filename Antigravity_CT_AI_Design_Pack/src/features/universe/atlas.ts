import grade3 from '@/assets/atlas/world-3.glb?url';
import grade4 from '@/assets/atlas/world-4.glb?url';
import grade5 from '@/assets/atlas/world-5.glb?url';
import poster3 from '@/assets/atlas/poster-3.jpg';
import poster4 from '@/assets/atlas/poster-4.jpg';
import poster5 from '@/assets/atlas/poster-5.jpg';
import markers from '@/assets/atlas/poster-markers.json';
import type {MathGrade} from '@/features/maths/types';
export const ATLAS_MODELS:Record<MathGrade,string>={3:grade3,4:grade4,5:grade5};
export const ATLAS_ANCHORS=[[-5.7,3.8,-4.1],[5.7,3.9,-4.1],[-5.7,2.25,4.1],[5.7,3.45,4.1]] as const;
export const ATLAS_WATER={
 3:{deep:'#3da8c2',shallow:'#a8e5d5'},
 4:{deep:'#4299be',shallow:'#a8e9e7'},
 5:{deep:'#658bc7',shallow:'#c1e3e5'},
} as const;

export const ATLAS_POSTERS:Record<MathGrade,string>={3:poster3,4:poster4,5:poster5};
export const ATLAS_POSTER_MARKERS:Record<MathGrade,number[][]>=markers;
