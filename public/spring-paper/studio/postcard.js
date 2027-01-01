(() => {
  const W=1200, H=1500;
  const serif="Georgia, 'Times New Roman', 'Songti SC', 'Noto Serif CJK SC', STSong, SimSun, serif";
  const red='#a92c20', gold='#af7732', pale='#d6ab6b', ink='#67291d';
  const papers=new Map();
  function dot(g,x,y,r,color) {
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function draw(g,d,color,w=0) {
    if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(d))}
    else {g.fillStyle=color;g.fill(new Path2D(d))}
  }
  function blossom(g,x,y,size,color,angle=0){
    g.save();g.translate(x,y);g.scale(size/25,size/25);g.rotate(angle);
    for(let p=0;p<5;p++){
      draw(g,'M0 3 C-25 -18 -6 -30 0 -23 C7 -30 25 -18 0 3Z',color);
      g.rotate(Math.PI*2/5);
    }
    for(let p=0;p<5;p++){
      draw(g,'M0 0 V-10','#ffedbf',1.2);
      dot(g,0,-10,1.95,'#ffedbf');g.rotate(Math.PI*2/5);
    }
    dot(g,0,0,4,'#ffedbf');g.restore();
  }
  function paperBase(g){
    let seed=82371;
    function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
    const cream=g.createRadialGradient(600,620,110,600,730,980);
    cream.addColorStop(0,'#fffcf4');cream.addColorStop(.7,'#fff6e4');cream.addColorStop(1,'#f3dfbc');
    g.fillStyle=cream;g.fillRect(0,0,W,H);
    const image=g.getImageData(0,0,W,H), px=image.data;
    for(let i=0;i<px.length;i+=4){
      let n=(rand()+rand()-1.25)*10;
      px[i]+=n;px[i+1]+=n;px[i+2]+=n;
    }
    g.putImageData(image,0,0);
    g.save();g.lineCap='round';
    for(let i=0;i<11500;i++){
      const x=rand()*W,y=rand()*H,dx=(rand()-.5)*45,dy=(rand()-.5)*34;
      g.strokeStyle=i%3?'rgba(143,83,24,0.058)':'rgba(255,255,255,.55)';
      g.lineWidth=.4+rand()*1.5;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.5+rand()*4,y+dy*.6,x+dx,y+dy);g.stroke();
    }
    for(let i=0;i<750;i++){
      let x=rand()*W,y=rand()*H,s=.5+rand()**4*4.4;
      g.fillStyle='rgba(189,125,32,'+(.08+rand()*.39)+')';
      g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s*.9);g.lineTo(x+s,y+s*.35);g.lineTo(x+s*.2,y+s*.63);g.fill();
    }
    g.restore();
    const metal=g.createLinearGradient(0,0,W,H);
    ['#b4833e','#e0b872','#b88340','#d4a661','#ac7935'].forEach((v,i)=>metal.addColorStop(i/4,v));
    for(const sx of [-1,1]) for(const sy of [-1,1]){
      g.save();g.translate(sx<0?W:0,sy<0?H:0);g.scale(sx,sy);
      draw(g,'M600 37 H37 V750',metal,3);
      draw(g,'M600 51 H162 L154 59 H142 V106 H106 V142 H59 V154 L51 162 V750',metal,1.7);
      draw(g,'M175 51 H106 V78 H132 V51 H51 V132 H78 V106 H51 V175',metal,3);
      draw(g,'M142 67 H154 V86 H119 V119 H86 V154 H67 V142',metal,2.6);
      draw(g,'M96 100 H67 V87 H82 V67 H100 V96',metal,2.3);
      blossom(g,83,83,19,red,.35);
      draw(g,'M45 198 L51 183 L57 198 L51 213 Z M198 45 L183 51 L198 57 L213 51Z',gold);
      g.restore();
    }
    for(const sx of [-1,1]){
      g.save();g.translate(sx<0?W:0,0);g.scale(sx,1);
      // Two flowering plum twigs, gold ink and vermilion.
      draw(g,'M54 364 Q109 265 162 236 C191 214 222 231 268 193 Q245 222 214 224 Q172 230 156 249 Q114 281 54 364Z',gold);
      draw(g,'M117 277 Q134 227 185 183 Q134 238 130 270Z M188 228 Q190 195 225 166 Q194 200 194 226Z M101 299 Q142 269 201 279 Q141 278 95 309Z',gold);
      draw(g,'M224 214 Q245 188 265 218 Q243 219 224 214Z M156 213 Q159 186 145 182 Q133 196 156 213Z M165 278 Q186 286 186 303 Q163 300 165 278Z M206 189 Q218 192 235 182 Q213 173 206 189Z',pale);
      blossom(g,168,236,31,'#c95136',.15);
      blossom(g,220,222,19,'#b73425',.6);
      blossom(g,140,276,14,'#df8250',.2);
      blossom(g,208,183,12,'#c65036',.6);
      blossom(g,264,195,11,'#cd5735',.2);
      blossom(g,190,278,9,'#ce5333',.6);
      // Wisps of cloud, kept well outside the cutout.
      g.save();g.translate(36,275);g.scale(.53,.625);
      draw(g,'M62 756 H121 C145 756 145 729 129 729 C118 729 118 740 123 740 M78 772 H141 C189 772 190 714 150 714 C149 678 99 678 102 713 C79 713 79 741 102 741 M117 712 C117 702 136 697 135 716 M123 787 H174 M181 787 H198',pale,3.1);
      draw(g,'M70 798 H134 M84 665 H122 M131 665 H144',pale,1.6);
      g.restore();
      draw(g,'M73 1232 Q94 1329 218 1404 Q86 1331 73 1232 Z M94 1298 Q126 1302 141 1301 Q133 1310 94 1298 Z M148 1351 Q145 1326 154 1319 Q163 1336 148 1351 Z',gold);
      blossom(g,118,1319,25,'#ca482f',.2);blossom(g,91,1284,12,'#cc613a',.9);
      blossom(g,169,1369,15,'#cd623e',.2);
      g.restore();
    }
  }
  function center(g,text,y,size,width,color,style='normal'){
    g.font=style+' '+size+'px '+serif;g.fillStyle=color;g.fillText(text,600,y,width);
  }
  function flourish(g,x,y,width,s){
    g.save();g.translate(x,y);g.scale(s,1);
    draw(g,'M0 0 L8 -6 L16 0 L8 6 Z',gold);
    draw(g,'M20 0 L'+width+' 0',gold,1.8);
    dot(g,width+7,0,2.45,gold);g.restore();
  }
  function salutation(g,en,info) {
    const season=paperSeasons[paperThemeFor(info)];
    if(season!==paperSeasons.spring){
      const color=season===paperSeasons.easter?'#385b4d':red;
      center(g,season.year,107,36,310,color,'bold');
      center(g,season.greeting[+en],190,72,850,color,'bold');return;
    }
    for(const s of [-1,1]) flourish(g,600+s*83,106,100,s);
    center(g,'2 0 2 7',107,36,148,'#996523','bold');
    if(en) center(g,'Happy New Year',190,72,595,red,'bold');
    else {
      g.font='bold 92px '+serif;g.fillStyle=red;
      [...'新年快乐'].forEach((v,i)=>g.fillText(v,600+(i-1.5)*135,186));
    }
  }
  function fit(g,text,edition) {
    // Balance the lines. Prefer whole Latin words and avoid stranded punctuation.
    const units=typeof Intl!=='undefined' && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),item=>item.segment)
      : Array.from(text);
    const latin=/[a-zA-Z0-9]/,closes=/[\s。！？、，：；）」”’》】…?!,.;:)]/,opens=/[（「“‘《【(]/;
    for(let size=47;size>=(edition?19:25);size-=2){
      g.font=size+'px '+serif;
      const widths=units.map(ch=>g.measureText(ch).width);
      const full=widths.reduce((sum,w)=>sum+w,0);
      const limit=840, count=Math.max(1,Math.ceil(full/limit));
      if(edition?count*size*1.38>470:count>3)continue;
      const lines=[];let i=0;
      for(let n=count;n>0&&i<units.length;n--){
        const goal=widths.slice(i).reduce((a,b)=>a+b,0)/n;
        let end=i,w=0,cost=Infinity;
        for(let j=i;j<units.length;j++){
          w+=widths[j];if(w>limit)break;
          let score=Math.abs(w-goal),here=units[j],next=units[j+1]||'';
          if(closes.test(next)||opens.test(here))score+=limit;
          if(latin.test(here)&&latin.test(next))score+=200;
          if(score<cost||n===1){end=j+1;cost=score}
        }
        if(end===i)break;
        lines.push(units.slice(i,end).join('').trim());i=end;
      }
      if(i===units.length)return {lines,size};
    }
    if(!edition)return {lines:[text],size:26};
    // A very long unbroken word can defeat the balanced wrap. Keep all the
    // graphemes visible rather than compressing the whole note to one row.
    g.font='19px '+serif;
    const lines=[''];
    for(const ch of units){
      const row=lines.length-1;
      if(g.measureText(lines[row]+ch).width>840)lines.push(ch);
      else lines[row]+=ch
    }
    return {lines,size:19};
  }
  function tidy(value,n){
    return String(value||'').slice(0,n).replace(/[\ud800-\udbff]$/,'').replace(/\s+/g,' ').trim();
  }
  window.paintStationery=function(canvas,info={}){
    canvas.width=W;canvas.height=H;
    const g=canvas.getContext('2d'),key=paperThemeFor(info);
    const theme=paperSeasons[key].edition?'holiday':key;
    if(!papers.has(theme)){
      if(theme==='spring')paperBase(g);
      else{
        const easter=theme==='easter',gradient=g.createLinearGradient(0,0,W,H);
        gradient.addColorStop(0,easter?'#fffcf3':'#fffaf0');gradient.addColorStop(1,easter?'#e6eddb':'#f5dfb7');
        g.fillStyle=gradient;g.fillRect(0,0,W,H);
        g.strokeStyle=easter?'#769582':'#ae8645';g.lineWidth=3;g.strokeRect(35,35,W-70,H-70);
        g.lineWidth=1.5;g.strokeRect(51,51,W-102,H-102);
        for(const [x,y] of [[92,92],[W-92,92],[92,H-92],[W-92,H-92]]){
          if(easter){blossom(g,x,y,23,'#d98971',.3);blossom(g,x+24*(x<W/2?1:-1),y+31*(y<H/2?1:-1),12,'#8266a2',.4)}
          else{g.save();g.translate(x,y);draw(g,'M0 -28 L7 -7 L28 0 L7 7 L0 28 L-7 7 L-28 0 L-7 -7Z',gold);g.restore()}
        }
      }
      papers.set(theme,g.getImageData(0,0,W,H));
    }else g.putImageData(papers.get(theme),0,0);
    return canvas;
  };
  window.paintPostcard=function(canvas,art,info={}){
    const edition=paperSeasons[paperThemeFor(info)].edition;
    const en=!!info.en,to=tidy(info.to,edition?42:16),from=tidy(info.from,edition?42:16),msg=tidy(info.msg,edition?450:64);
    window.paintStationery(canvas,info);
    const g=canvas.getContext('2d');
    g.save();g.textAlign='center';g.textBaseline='middle';
    salutation(g,en,info);
    const body=msg?fit(g,msg,edition):{lines:[],size:0};
    const height=body.lines.length*body.size*1.38;
    const space=height+(to?74:0)+(from?68:0);
    const side=edition?Math.min(958,1118-space-(to?0:38)):Math.min(940,1072-space*.9-(to?0:38));
    const top=edition?237:254+(940-side)*.12;
    canvas.dataset.artBox=[(W-side)/2,top,side].join(',');
    g.save();g.shadowColor='rgba(88,37,4,.24)';g.shadowOffsetX=5;g.shadowOffsetY=11;g.shadowBlur=12;
    g.imageSmoothingQuality='high';
    g.drawImage(art,(W-side)/2,top,side,side);
    g.restore();
    let y=(top+side+1410-space)*.5;
    if(to){
      const label=(en?'To ':'致　')+to;
      center(g,label,y+29,36,690,red,'bold');
      const half=Math.min(690,g.measureText(label).width)*.5;
      for(const s of [-1,1])flourish(g,600+s*(half+26),y+30,60,s);
      y+=74;
    }else if(space){
      for(const s of [-1,1])flourish(g,600+s*27,y-23,125,s);
      blossom(g,600,y-23,16,red,.3);
    }
    const leading=body.size*1.38;
    body.lines.forEach(line=>{
      center(g,line,y+leading/2,body.size,840,ink);
      y+=leading;
    });
    if(from) center(g,en?'From '+from:from+'　敬贺',y+44,33,720,red);
    if(info.seal===1){if(paperThemeFor(info)==='spring')window.paperSeal?.(g,1070,1065);else{g.strokeStyle=paperThemeFor(info)==='easter'?'#769582':'#b18242';g.lineWidth=5;g.beginPath();g.arc(1070,1065,42,0,Math.PI*2);g.stroke();g.fillStyle=g.strokeStyle;g.font='bold 36px '+serif;g.fillText(paperThemeFor(info)==='easter'?'✿':'★',1070,1067)}}
    g.restore();
    return canvas;
  };
})();
