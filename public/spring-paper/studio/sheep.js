// The window and the cutting table choose from the same numbered sheets.
// Keep a pending choice local until the visitor decides what to do with it.
function chooseRam({patterns,current,english,place,replace,cut}){
 const text=(zh,en)=>english?en:zh;
 const picker=document.createElement('dialog');
 picker.id='sheep-picker';
 picker.setAttribute('aria-labelledby','ram-heading');
 const add=(parent,tag,label)=>{
  const el=document.createElement(tag);
  if(label)el.textContent=label;
  parent.append(el);return el
 };
 const key=(parent,label,fn)=>{
  const el=add(parent,'button',label);el.type='button';el.onclick=fn;return el
 };
 const head=add(picker,'header');
 add(head,'h2',text('羊年窗花','Year of the Goat')).id='ram-heading';
 const close=key(head,'×',()=>picker.close());
 close.id='sheep-close';close.setAttribute('aria-label',text('关闭','Close'));
 const levels=add(picker,'div');
 levels.className='ram-levels';levels.setAttribute('role','group');
 levels.setAttribute('aria-label',text('剪纸难度','Cutting difficulty'));
 const grid=add(picker,'div');
 grid.className='ram-options';
 const foot=add(picker,'div');foot.className='ram-actions';
 let active=patterns.find(m=>m.id===current)||patterns[0];
 function done(fn){
  picker.close();
  fn(active.id)
 }
 if(place){
  const apply=key(foot,replace?text('换到窗上','Replace goat'):text('贴到窗上','Place on window'),()=>done(place));
  apply.id='ram-place'
 }
 const go=key(foot,text('跟着剪','Cut this design'),()=>done(cut));
 go.id='ram-cut';
 const save=add(picker,'a');
 save.id='ram-file';save.download='';
 function select(item){
  active=item;
  for(const el of grid.children)el.setAttribute('aria-pressed',+el.dataset.ram===item.id);
  save.href=item.preview;
  save.textContent=text('下载'+item.zh+'纸样','Download '+item.en)+' · SVG'
 }
 function level(item){
  for(const el of levels.children)el.setAttribute('aria-pressed',+el.dataset.tier===item.tier);
  grid.replaceChildren();
  for(const m of patterns.filter(m=>m.tier===item.tier)){
   const choice=key(grid,'',()=>select(m));choice.dataset.ram=m.id;
   const img=add(choice,'img');
   img.alt='';img.src=m.preview;img.width=156;img.height=156;img.draggable=false;
   const caption=add(choice,'span');
   add(caption,'b',text(m.zh,m.en));
   add(caption,'small',m.strokes+text(' 刀',' cuts'))
  }
  select(item)
 }
 [text('入门','Easy'),text('进阶','Medium'),text('精细','Intricate')].forEach((name,i)=>{
  key(levels,name,()=>{
   if(active.tier!==i)level(patterns.find(m=>m.id===current&&m.tier===i)||patterns.find(m=>m.tier===i))
  }).dataset.tier=i
 });
 level(active);
 picker.addEventListener('close',()=>picker.remove(),{once:true});
 picker.addEventListener('click',e=>{
  if(e.target!==picker)return;
  const {left,top,right,bottom}=picker.getBoundingClientRect();
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)picker.close()
 });
 document.body.append(picker);picker.showModal()
}
