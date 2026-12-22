import {GameIcon} from '@/features/arcade/GameIcon';
import {CONCEPT_EXAMPLES} from './examples';
const operators=new Set(['→','↑','↓','←','+','−','×','÷','=','<','>','≤','≥','≠','before','or','turn','mirror','clockwise','anticlockwise','quarter-turn','turn right','flip left-right','horizontal flip']);
const colourNames:Record<string,string>={R:'red',B:'blue',Y:'yellow',G:'green'};
const iconSymbols:Record<string,string>={'arrow-up':'↑','arrow-right':'→','arrow-down':'↓','arrow-left':'←'};
function Diagram({token}:{token:string}){
 const [kind,...parts]=token.slice(1).split(':');
 const value=parts.join(':');
 switch(kind){
 case'frac':{const [n,d]=value.split('/').map(Number);return <span className="example-diagram example-frac"><span role="img" aria-label={n+' of '+d+' equal parts shaded'} className="example-frac-bar">{Array.from({length:d!},(_,i)=><i className={i<n!?'filled':''} key={i}/>)}</span><span>{value}</span></span>;}
 case'beads':return <span className="example-diagram example-beads" role="img" aria-label={Array.from(value).map(c=>colourNames[c]??c).join(', ')}>{Array.from(value).map((c,i)=><i data-colour={c} key={i} title={colourNames[c]}>{c}</i>)}</span>;
 case'bar':{const [label,v,max]=parts;return <span className="example-diagram example-bar"><span>{label}: {v}</span><span className="example-bar-track" role="img" aria-label={label+': '+v+' on a scale from 0 to '+max}><i style={{width:(Number(v)/Number(max)*100)+'%'}}/></span></span>;}
 case'binary':return <span className="example-diagram example-binary" role="img" aria-label={'Binary: '+Array.from(value).join(', ')}>{Array.from(value).map((v,i)=><i data-on={v==='1'} key={i}>{v}</i>)}</span>;
 case'pixels':{const rows=value.split('/');return <span className="example-diagram example-pixels" role="img" aria-label={'Pixel rows: '+rows.join(', ')} style={{gridTemplateColumns:`repeat(${rows[0]!.length}, 15px)`}}>{rows.join('').split('').map((v,i)=><i className={v==='1'?'filled':''} key={i}/>)}</span>;}
 case'array':{const [r,c]=value.split('x').map(Number);return <span className="example-diagram example-array"><span role="img" className="example-array-dots" aria-label={r+' rows of '+c+' dots'} style={{gridTemplateColumns:`repeat(${c}, 11px)`}}>{Array.from({length:r!*c!},(_,i)=><i key={i}/>)}</span><span>{r} × {c}</span></span>;}
 case'tower':return <span className="example-diagram example-tower"><span role="img" aria-label={value+' cubes stacked vertically'}>{Array.from({length:Number(value)},(_,i)=><GameIcon name="cube" size={19} key={i}/>)}</span><span>{value} cubes</span></span>;
 case'top':return <span className="example-diagram"><span className="example-top" aria-hidden="true"/><span>1 visible top</span></span>;
 case'net':return <span className="example-diagram example-net" role="img" aria-label="Six square faces in a cross-shaped cube net">{[[2,1],[1,2],[2,2],[3,2],[4,2],[2,3]].map(([col,row],i)=><i key={i} style={{gridColumn:col,gridRow:row}}/>)}</span>;
 case'mirror':{const mid=Math.floor(value.length/2);return <span className="example-diagram example-mirror"><span className="example-mirror-grid" role="img" aria-label={'Symmetrical row, mirror line through the middle: '+Array.from(value).map(v=>v==='1'?'filled':'empty').join(', ')}>{Array.from(value).map((v,i)=><i className={(v==='1'?'filled ':'')+(i===mid?'axis':'')} key={i}/>)}</span><span>Mirror line</span></span>;}
 case'triangle-side':return <span className="example-chip"><span className="example-turned"><GameIcon name="triangle" size={23}/></span><span>{value}</span></span>;
 case'rect':return <span className="example-chip"><span className="example-rectangle" aria-hidden="true"/><span>{value}</span></span>;
 default:return <span className="example-chip">{kind&&Object.hasOwn(iconSymbols,kind)?<span className="example-arrow" aria-hidden="true">{iconSymbols[kind]}</span>:<GameIcon name={kind??'help'} size={22}/>}<span>{value}</span></span>;
 }
}
function ExampleToken({token}:{token:string}){
 if(token.startsWith('@'))return <Diagram token={token}/>;
 if(operators.has(token)||/^[+−×÷]\d/.test(token))return <span className="example-operator">{token}</span>;
 return <span className="example-chip">{token}</span>;
}
export function ConceptExample({id}:{id:string}){
 const rows=CONCEPT_EXAMPLES[id];if(!rows?.length)return null;
 return <div className="concept-example" role="group" aria-label="Worked example">
  <span className="example-label">Example</span>
  <div className="example-groups">{rows.map((group,i)=><div className="example-group" key={i}>{group.map((token,j)=><ExampleToken token={token} key={j}/>)}</div>)}</div>
 </div>;
}
