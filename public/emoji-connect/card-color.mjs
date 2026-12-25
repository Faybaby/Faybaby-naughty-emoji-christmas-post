// Two bounded, non-destructive adjustments; no image uploads or private data.
export const neutralColor=()=>[100,0];
export const validColor=c=>Array.isArray(c)&&c.length===2&&Number.isInteger(c[0])&&c[0]>=0&&c[0]<=180&&Number.isInteger(c[1])&&Math.abs(c[1])<=100;
export const safeColor=c=>validColor(c)?[...c]:neutralColor();
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(x)));
export function dragColor(start,dx,dy,axis){
 return axis==='x'?[start[0],clamp(start[1]+dx*1.1,-100,100)]:[clamp(start[0]-dy*1.35,0,180),start[1]];
}
export function colorMatrix(c){
 const [sat,tone]=safeColor(c),s=sat/100,t=tone/100;
 // Luminance-preserving saturation, then a gentle red/blue white-balance shift.
 // Anchor highlights at white: tinted paper must not become a visible rectangle.
 const weights=[.213,.715,.072],gain=[1-.12*t,1-.025*t,1+.18*t];
 return weights.flatMap((_,i)=>[...weights.map((w,j)=>gain[i]*(w*(1-s)+(i===j?s:0))),0,1-gain[i]]).concat([0,0,0,1,0]).map(x=>Number(x.toFixed(5))).join(' ');
}
export function installColorFilter(doc,id,c){
 const ns='http://www.w3.org/2000/svg';
 let matrix=doc.getElementById(id+'-matrix');
 if(!matrix){
  const svg=doc.createElementNS(ns,'svg');svg.setAttribute('width','0');svg.setAttribute('height','0');
  svg.setAttribute('aria-hidden','true');svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const filter=doc.createElementNS(ns,'filter');filter.id=id;filter.setAttribute('color-interpolation-filters','sRGB');
  matrix=doc.createElementNS(ns,'feColorMatrix');matrix.id=id+'-matrix';matrix.setAttribute('type','matrix');
  filter.append(matrix);svg.append(filter);doc.body.append(svg);
 }
 matrix.setAttribute('values',colorMatrix(c));return 'url(#'+id+')';
}
