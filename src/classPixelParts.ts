import { PixelCanvas, polygonMask, type PixelInk } from './pixel.js';
import { partColors } from './palette.js';
import type { BodyAnchor, WizardClass } from './types.js';

function ink(color:string):PixelInk {
  const p=partColors(color), tint=(n:number)=>Math.round(n+(255-n)*.4).toString(16).padStart(2,'0');
  return { main:p.main, dark:p.dark, light:('#'+tint(parseInt(p.main.slice(1,3),16))+tint(parseInt(p.main.slice(3,5),16))+tint(parseInt(p.main.slice(5,7),16))).toUpperCase() };
}
export function drawClassPixelCape(c:PixelCanvas,k:WizardClass,i:PixelInk,a:BodyAnchor,accent:string,detail:string):void {
  const x=a.cx,t=a.shoulderY+1,b=Math.min(62,a.bottom+5),l=Math.max(2,a.left-8),r=Math.min(62,a.right+8),trim=ink(accent);
  if(k==='shaman'){
    c.shape(polygonMask([[a.left+2,t],[x,t-4],[a.right-2,t],[r,b-3],[x,b+1],[l,b-3]]),i);
    c.line(l+3,b-5,r-3,b-5,trim.main);
    for(let n=l+4;n<r-3;n+=6)c.plot(Math.floor(n/2),Math.floor((b-3)/2),trim.light);
    c.sprite(['.M.','DMD','.M.'],x,b-8,trim);
  } else if(k==='warlock'){
    c.shape(polygonMask([[a.left+2,t],[x,t-5],[a.right-2,t],[r,b-1],[x+7,b-5],[x,b+1],[x-7,b-5],[l,b-1]]),i);
    c.line(l+4,b-4,x-6,b-8,trim.main);c.line(r-4,b-4,x+6,b-8,i.dark);
    c.sprite(['.L.','DMD','.D.'],x,b-10,trim,1,1);
  } else if(k==='oni'){
    c.shape(polygonMask([[a.left+1,t],[x,t-5],[a.right-1,t],[r,b-3],[x+7,b+1],[x,b-2],[x-7,b+1],[l,b-3]]),i);
    c.line(a.left+6,t+5,x-5,b-4,trim.main);c.line(a.right-6,t+5,x+5,b-4,trim.light);
    c.line(x-9,b-3,x+9,b-3,trim.main);c.sprite(['.M.','MDM','.M.'],x,b-10,trim);
  }
  c.line(a.left+4,t+2,x-2,b-8,ink(detail).dark);
}
export function drawClassPixelHat(c:PixelCanvas,k:WizardClass,i:PixelInk,a:BodyAnchor,accent:string,detail:string):void {
  const x=a.cx,y=a.top+3,h=Math.min(16,Math.max(11,(a.right-a.left)/2+1)),p=Math.max(5,y-19),trim=ink(accent),bone=ink('#E6D0AD');
  if(k==='shaman'){
    c.shape(polygonMask([[x-h,y+2],[x,y-2],[x+h,y+2],[x+h-2,y+6],[x,y+8],[x-h+2,y+6]]),i);
    c.line(x-h+3,y+2,x+h-3,y+2,trim.main);
    c.shape(polygonMask([[x-8,y],[x-13,p+7],[x-10,p],[x-4,y]]),ink('#A8B66A'));
    c.shape(polygonMask([[x-1,y-1],[x-4,p+3],[x,p-2],[x+4,p+4],[x+2,y]]),ink('#C86D45'));
    c.shape(polygonMask([[x+5,y],[x+7,p+7],[x+12,p],[x+10,y+1]]),ink('#789C78'));
    c.sprite(['.M.','DMD','.M.'],x,y+4,bone);
  } else if(k==='warlock'){
    c.shape(polygonMask([[x-h,y+7],[x-h,y-7],[x-7,p+2],[x+1,p],[x+h,y-7],[x+h,y+7],[x,y+1]]),i);
    c.shape(polygonMask([[x-h+3,y],[x-h-4,p+6],[x-h+2,p+1],[x-h+6,y-1]]),bone);
    c.shape(polygonMask([[x+h-3,y],[x+h+4,p+6],[x+h-2,p+1],[x+h-6,y-1]]),bone);
    c.line(x-h+2,y+7,x+h-2,y+7,i.dark);c.sprite(['.L.','DMD','.D.'],x,y+1,trim,1,1);
  } else if(k==='oni'){
    c.shape(polygonMask([[x-h,y+5],[x-h,y-6],[x,p],[x+h,y-6],[x+h,y+5]]),i);
    c.shape(polygonMask([[x-h+3,y+1],[x-h-7,y-10],[x-h-4,y-17],[x-h+7,y+1]]),bone);
    c.shape(polygonMask([[x+h-3,y+1],[x+h+7,y-10],[x+h+4,y-17],[x+h-7,y+1]]),bone);
    c.line(x-h+2,y+4,x+h-2,y+4,trim.main);c.sprite(['.M.','MDM','.M.'],x,p+6,trim);
    c.plot(Math.floor(x/2),Math.floor((y+3)/2),ink(detail).light);
  }
}
export function drawClassPixelFace(c:PixelCanvas,k:WizardClass,a:BodyAnchor,accent:string,detail:string,afterMouth=false):void {
  if(k==='wizard')return;
  const x=a.cx,y=a.eyeY,g=a.eyeGap,trim=ink(accent),paint=ink(detail);
  if(!afterMouth){
    if(k==='shaman'){
      c.line(x-g-4,y+3,x-g-6,y+7,paint.main);c.line(x+g+4,y+3,x+g+6,y+7,paint.main);
      c.sprite(['.M.','DMD','.M.'],x,y-7,trim);
    }else if(k==='warlock'){
      c.sprite(['.M.','DMD','.M.'],x,y-8,trim);
      c.plot(Math.floor((x-g-4)/2),Math.floor((y+5)/2),paint.main);c.plot(Math.floor((x+g+4)/2),Math.floor((y+5)/2),paint.main);
    }else{
      c.line(x-g-5,y-1,x-g-5,y+5,paint.main);c.line(x+g+5,y-1,x+g+5,y+5,paint.main);
      c.line(x-2,y-8,x,y-10,trim.main);c.line(x,y-10,x+2,y-8,trim.main);
    }
    return;
  }
  if(k==='oni'){
    const bone=ink('#FFF0D8');
    c.sprite(['.L.','LM.'],x-5,a.mouthY+2,bone,1,1);
    c.sprite(['.L.','.ML'],x+5,a.mouthY+2,bone,1,1);
  }
}
