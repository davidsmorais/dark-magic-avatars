import type { ReactElement } from 'react';
import { starPath } from './parts.js';
import type { BodyAnchor, PartColors, WizardClass } from './types.js';

const line = (stroke: string, width = 1.5) => ({ fill:'none', stroke, strokeWidth:width, strokeLinecap:'round' as const, strokeLinejoin:'round' as const });
const edge = (stroke: string, width = 1.6) => ({ stroke, strokeWidth:width, strokeLinecap:'round' as const, strokeLinejoin:'round' as const });
const diamond = (x:number,y:number,r:number) => `M${x} ${y-r} L${x+r} ${y} L${x} ${y+r} L${x-r} ${y} Z`;
const clamp = (v:number,min:number,max:number) => Math.min(max,Math.max(min,v));

export function renderClassCape(kind:WizardClass,c:PartColors,accent:string,detail:string,a:BodyAnchor):ReactElement|null {
  if(kind==='wizard') return null;
  const x=a.cx, top=a.shoulderY+1, hem=Math.min(62,a.bottom+5), left=clamp(a.left-8,2,62), right=clamp(a.right+8,2,62);
  if(kind==='shaman') return <g>
    <path d={`M${a.left+2} ${top} Q${x} ${top-5} ${a.right-2} ${top} L${right} ${hem-3} L${x} ${hem+1} L${left} ${hem-3} Z`} fill={c.main} {...edge(c.dark,2)}/>
    <path d={`M${a.left+5} ${top+3} Q${x-10} ${top+16} ${x-5} ${hem-5}`} {...line(c.light??c.main,1.6)} opacity=".75"/>
    <path d={`M${a.right-5} ${top+3} Q${x+10} ${top+16} ${x+5} ${hem-5}`} {...line(c.dark,1.5)}/>
    <path d={`M${left+2} ${hem-4} Q${x} ${hem+3} ${right-2} ${hem-4}`} {...line(accent,2)}/>
    {[-12,-8,-4,0,4,8,12].map((n,i)=><circle key={n} cx={x+n} cy={hem-(i%2?1:3)} r="1.25" fill={i%2?detail:accent}/>)}
    <path d={starPath(x,hem-8,3.2)} fill={accent} {...edge(c.dark,1)}/>
  </g>;
  if(kind==='warlock') return <g>
    <path d={`M${a.left+2} ${top} Q${x} ${top-8} ${a.right-2} ${top} L${right} ${hem-1} L${x+8} ${hem-5} L${x} ${hem+1} L${x-8} ${hem-5} L${left} ${hem-1} Z`} fill={c.main} {...edge(c.dark,2)}/>
    <path d={`M${a.left+6} ${top+3} Q${x-13} ${top+17} ${x-8} ${hem-5}`} {...line(c.light??c.main,1.7)} opacity=".6"/>
    <path d={`M${a.right-6} ${top+3} Q${x+13} ${top+17} ${x+8} ${hem-5}`} {...line(c.dark,2)}/>
    <path d={starPath(x,hem-9,4)} fill={accent} {...edge(c.dark,1)}/>
    <path d={`M${x} ${hem-13} V${hem-5} M${x-4} ${hem-9} H${x+4}`} {...line(detail,1)}/>
  </g>;
  return <g>
    <path d={`M${a.left+1} ${top} Q${x} ${top-7} ${a.right-1} ${top} L${right} ${hem-3} L${x+7} ${hem+1} L${x} ${hem-2} L${x-7} ${hem+1} L${left} ${hem-3} Z`} fill={c.main} {...edge(c.dark,2)}/>
    <path d={`M${a.left+6} ${top+4} L${x-5} ${hem-4} L${x} ${hem-2}`} {...line(accent,2)}/>
    <path d={`M${a.right-6} ${top+4} L${x+5} ${hem-4} L${x} ${hem-2}`} {...line(detail,2)}/>
    <path d={`M${x-10} ${hem-3} H${x+10}`} {...line(accent,2.4)}/>
    <path d={starPath(x,hem-10,3.3)} fill={accent} {...edge(c.dark,1)}/>
  </g>;
}

export function renderClassTorso(kind:WizardClass,accent:string,detail:string,a:BodyAnchor):ReactElement|null {
  if(kind==='wizard') return null;
  const x=a.cx,y=Math.min(50,a.mouthY+4);
  if(kind==='shaman') return <g>
    <path d={`M${x-9} ${y-4} Q${x-4} ${y+6} ${x} ${y+6} Q${x+4} ${y+6} ${x+9} ${y-4}`} {...line(accent,1.8)}/>
    {[-6,-3,0,3,6].map((n,i)=><circle key={n} cx={x+n} cy={y+2+i%2} r="1.2" fill={i%2?detail:accent}/>)}
    <path d={diamond(x,y+7,2.7)} fill={detail} {...edge(accent,.8)}/>
  </g>;
  if(kind==='warlock') return <g>
    <path d={`M${x-8} ${y-4} L${x} ${y+4} L${x+8} ${y-4}`} {...line(accent,2)}/>
    <path d={`M${x} ${y+1} L${x+4} ${y+7} L${x} ${y+12} L${x-4} ${y+7} Z`} fill="#281638" {...edge(accent,1.2)}/>
    <path d={starPath(x,y+7,2.1)} fill={detail}/>
  </g>;
  return <g>
    <path d={`M${x-10} ${y-5} L${x-2} ${y+4} L${x+5} ${y+10}`} {...line(detail,3)}/>
    <path d={`M${x+10} ${y-5} L${x+2} ${y+4} L${x-5} ${y+10}`} {...line('#F7E5CB',2.2)}/>
    <path d={`M${x-10} ${y+4} Q${x} ${y+7} ${x+10} ${y+4}`} {...line(accent,2.6)}/>
    <path d={starPath(x,y+5,2.2)} fill={accent}/>
  </g>;
}

export function renderClassFace(kind:WizardClass,accent:string,detail:string,a:BodyAnchor):ReactElement|null {
  if(kind==='wizard') return null;
  const x=a.cx,y=a.eyeY,g=a.eyeGap,l=x-g-4,r=x+g+4;
  if(kind==='shaman') return <g>
    <path d={`M${l} ${y+2} l-2 4 M${l+3} ${y+3} l-1.5 3.5 M${r} ${y+2} l2 4 M${r-3} ${y+3} l1.5 3.5`} {...line(detail,1.2)}/>
    <path d={diamond(x,y-6,2)} fill={accent}/>
  </g>;
  if(kind==='warlock') return <g>
    <path d={`M${x-2} ${y-7} L${x} ${y-10} L${x+2} ${y-7} L${x} ${y-4} Z`} fill={accent}/>
    <path d={`M${l-1} ${y+4} l-2 2 M${r+1} ${y+4} l2 2`} {...line(detail,1.1)}/>
  </g>;
  return <g>
    <path d={`M${l-1} ${y-2} l-1 5 M${r+1} ${y-2} l1 5`} {...line(detail,1.5)}/>
    <path d={`M${x-1.5} ${y-7} l1.5 -2 l1.5 2`} {...line(accent,1.5)}/>
  </g>;
}

export function renderClassFaceAfterMouth(kind:WizardClass,a:BodyAnchor):ReactElement|null {
  if(kind!=='oni') return null;
  const x=a.cx,y=a.mouthY;
  return <g>
    <path d={`M${x-5} ${y-1} Q${x-5} ${y+4} ${x-2.5} ${y+5} L${x-3} ${y+1} Z`} fill="#FFF0D8" {...edge('#6B2833',.8)}/>
    <path d={`M${x+5} ${y-1} Q${x+5} ${y+4} ${x+2.5} ${y+5} L${x+3} ${y+1} Z`} fill="#FFF0D8" {...edge('#6B2833',.8)}/>
  </g>;
}

export function renderClassHat(kind:WizardClass,c:PartColors,accent:string,detail:string,a:BodyAnchor):ReactElement|null {
  if(kind==='wizard') return null;
  const x=a.cx,y=a.top+3,h=Math.min(16,Math.max(11,(a.right-a.left)/2+1)),p=Math.max(5,y-19);
  if(kind==='shaman') return <g>
    <path d={`M${x-h} ${y+2} Q${x} ${y-3} ${x+h} ${y+2} L${x+h-2} ${y+6} Q${x} ${y+9} ${x-h+2} ${y+6} Z`} fill={c.main} {...edge(c.dark,1.8)}/>
    <path d={`M${x-h+3} ${y+2} Q${x} ${y+5} ${x+h-3} ${y+2}`} {...line(accent,2)}/>
    <path d={`M${x-8} ${y} Q${x-15} ${p+8} ${x-11} ${p} Q${x-4} ${p+7} ${x-5} ${y} Z`} fill="#A8B66A" {...edge(c.dark,1.2)}/>
    <path d={`M${x-1} ${y-1} Q${x-5} ${p+2} ${x} ${p-2} Q${x+6} ${p+4} ${x+2} ${y} Z`} fill="#C86D45" {...edge(c.dark,1.2)}/>
    <path d={`M${x+5} ${y} Q${x+5} ${p+7} ${x+12} ${p} Q${x+16} ${p+9} ${x+9} ${y+1} Z`} fill="#789C78" {...edge(c.dark,1.2)}/>
    <path d={diamond(x,y+4,2)} fill={detail}/>
    <circle cx={x-12} cy={y+5} r="1.5" fill={accent}/><circle cx={x+12} cy={y+5} r="1.5" fill={accent}/>
  </g>;
  if(kind==='warlock') return <g>
    <path d={`M${x-h} ${y+7} C${x-h-1} ${y-8} ${x-7} ${p+2} ${x+1} ${p} C${x+11} ${p+1} ${x+h+1} ${y-7} ${x+h} ${y+7} Q${x} ${y+1} ${x-h} ${y+7} Z`} fill={c.main} {...edge(c.dark,2)}/>
    <path d={`M${x-h+3} ${y+1} Q${x-h-5} ${p+6} ${x-h+2} ${p+1} Q${x-h+4} ${p+9} ${x-h+7} ${y-2} Z`} fill="#D7C6EB" {...edge(c.dark,1.2)}/>
    <path d={`M${x+h-3} ${y+1} Q${x+h+5} ${p+6} ${x+h-2} ${p+1} Q${x+h-4} ${p+9} ${x+h-7} ${y-2} Z`} fill="#D7C6EB" {...edge(c.dark,1.2)}/>
    <path d={starPath(x,y+1,2.6)} fill={accent}/>
    <path d={`M${x-h} ${y+7} Q${x} ${y+3} ${x+h} ${y+7}`} {...line(c.dark,2.4)}/>
  </g>;
  return <g>
    <path d={`M${x-h} ${y+5} Q${x-h-1} ${y-9} ${x} ${p} Q${x+h+1} ${y-9} ${x+h} ${y+5} Z`} fill={c.main} {...edge(c.dark,2)}/>
    <path d={`M${x-h+3} ${y+1} Q${x-h-8} ${y-10} ${x-h-5} ${y-17} Q${x-h+4} ${y-10} ${x-h+7} ${y+1} Z`} fill="#E6D0AD" {...edge(c.dark,1.5)}/>
    <path d={`M${x+h-3} ${y+1} Q${x+h+8} ${y-10} ${x+h+5} ${y-17} Q${x+h-4} ${y-10} ${x+h-7} ${y+1} Z`} fill="#E6D0AD" {...edge(c.dark,1.5)}/>
    <path d={diamond(x,p+6,4)} fill={accent} {...edge(c.dark,1)}/>
    <path d={`M${x-h+4} ${y+3} L${x+h-4} ${y+3}`} {...line(detail,1.2)}/>
  </g>;
}
