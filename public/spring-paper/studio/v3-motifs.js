// Tangential, radial coordinates on a single folded quarter of paper.
window.foldSpecial=(()=>{
 const blade=(d,degrees=45,sign=1)=>{
  const a=degrees*Math.PI/180,s=Math.sin(a),c=Math.cos(a),n=v=>Math.round(v*10)/10;
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,r)=>n(300+r*s+x*c*sign)+' '+n(300-r*c+x*s*sign));
 };
 const cut=(name,en,d)=>({name,en,d});
 const full=(n,en,p)=>cut(n,en,blade(p));
 const twins=(a,b,en,p)=>[cut(a,'Left '+en,blade(p,45,-1)),cut(b,'Right '+en,blade(p))];
 const tip='C16 258 54 243 38 191';
 const silk='C29 215 33 179 12 147 C-6 121 36 88 0 29';
 const outer='M0 251 C25 221 39 179 0 130 C-39 179 -25 221 0 251Z';
 const lotus={
   outline:blade('M0 286 '+tip,0)
    +' '+blade('C-30 207 -17 232 0 253 C17 232 30 207 38 191',22.5)
    +' '+blade('C-54 243 -16 258 0 286 '+tip)
    +' '+blade('C-30 207 -17 232 0 253 C17 232 30 207 38 191',67.5)
    +' '+blade('C-54 243 -16 258 0 286',90),
   cuts:[
    full('莲心','Lotus heart','M0 24 C-12 39 -25 70 0 111 C25 70 12 39 0 24Z'),
    cut('瓣尖','Upper petal',blade('M0 251 '+silk,0)),
    cut('对瓣','Side petal',blade('M0 251 '+silk,90,-1)),
    full('莲瓣','Lotus petal',outer),
    cut('新叶','Young leaf',blade('M0 78 C-14 111 -38 178 0 228 Q23 195 20 142 Q9 164 9 184 Q-7 161 4 135 Q14 106 0 78Z',22.5)),
    cut('荷叶','Lotus leaf',blade('M0 78 C-14 111 -38 178 0 228 Q23 195 20 142 Q9 164 9 184 Q-7 161 4 135 Q14 106 0 78Z',67.5,-1))
   ]
 };
 const butterflies={
  outline:blade('M-123 123 Q-137 159 -142 188 Q-171 222 -134 237 Q-111 268 -74 245 Q-41 230 -25 208 Q-16 198 -22 221 Q-33 254 -52 257 C-85 261 -65 289 -47 277 C-35 268 -19 250 -13 224 Q0 244 13 224 C19 250 35 268 47 277 C65 289 85 261 52 257 Q33 254 22 221 Q16 198 25 208 Q41 230 74 245 Q111 268 134 237 Q171 222 142 188 Q137 159 123 123'),
  cuts:[
    full('蝶心','Heart','M-2 26 C-9 34 -34 54 -22 71 Q-15 82 0 69 Q15 82 22 71 C34 54 9 34 2 26 Q0 23 -2 26Z'),
    ...twins('左凤眼','右凤眼','eyespot','M26 174 C72 231 120 247 131 210 C138 181 100 172 73 185 Q70 188 74 188 C107 179 106 214 93 211 C85 192 61 184 26 174Z'),
    ...twins('上蝶羽','下蝶羽','wing','M22 159 C33 124 79 107 108 139 Q123 156 124 165 Q82 153 54 156 Q62 145 85 145 Q66 130 22 159 Z'),
    ...twins('春风','花信','breeze','M13 13 Q25 30 34 45 Q44 76 27 87 C16 94 29 112 59 106 Q84 98 107 107')
  ]
 };
 return [lotus,butterflies];
})();
