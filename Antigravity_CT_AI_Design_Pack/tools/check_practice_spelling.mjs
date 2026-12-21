import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative,extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const ignored=new Set(['node_modules','dist','test-results','playwright-report','.git','.vite','release','__pycache__']);
const textExtensions=new Set(['.md','.txt','.ts','.tsx','.js','.mjs','.json','.html','.css','.yml','.yaml','.py','.csv','.svg','.webmanifest']);
const spelling=/\bpracti[s](?:e[ds]?|ing)\b/i;
const results=[];
let inspected=0;
async function scan(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=resolve(dir,entry.name);
  if(ignored.has(entry.name)||entry.isSymbolicLink())continue;
  if(entry.isDirectory()){await scan(path);continue;}
  if(!entry.isFile()||!textExtensions.has(extname(entry.name)))continue;
  const content=await readFile(path,'utf8');inspected++;
  content.split(/\r?\n/).forEach((line,i)=>{if(spelling.test(line))results.push(relative(root,path)+':'+(i+1));});
 }
}
await scan(root);
if(results.length){console.error('Use Practice, Practices, Practiced and Practicing:',results.join('\n'));process.exitCode=1;}
else console.log('PASS: '+inspected+' text files checked; product Practice spelling is consistent.');
