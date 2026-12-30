// This data belongs to the deal, never to cardData, telemetry, storage or the URL.
const setAddresses=new WeakMap();
function contactsFor(ids){
  if(!setAddresses.has(ids))setAddresses.set(ids,ids.map(()=>({name:'',email:'',copied:'',draft:''})));
  return setAddresses.get(ids);
}
function recipientListTitle(){
  return deliveryText('Add recipients','填写收件人','宛先を追加','Añadir destinatarios');
}
function setDialog(title){
  const dialog=document.createElement('dialog');
  dialog.className='review-set';
  dialog.setAttribute('aria-labelledby','review-set-title');
  dialog.innerHTML='<form method="dialog"><button type="submit" autofocus>×</button><h2 id="review-set-title"></h2></form><p></p><ol></ol>';
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('form button').setAttribute('aria-label',uiPhrase('Close'));
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  return dialog;
}
function planSet(ids,begin){
  const saved=boxDrafts.get(ids)||[];
  const contacts=contactsFor(ids);
  const dialog=setDialog(recipientListTitle());
  dialog.className+=' plan-set';
  dialog.querySelector('p').textContent=deliveryText(
    'Add a name to each card. Email addresses are optional and stay in this tab.',
    '先把每张卡分给一个人。邮箱可以留空，只有打开或下载邮件草稿时才会用到。',
    'カードごとに名前を入力。任意のアドレスは下書きを開くか保存するときだけ使います。',
    'Asigna cada tarjeta. El correo es opcional y solo se usa al abrir o guardar borradores.');
  const rows=ids.map((id,i)=>{
    const row=document.createElement('li');
    row.innerHTML='<img alt=""><div><input type="text" dir="auto" maxlength="28" autocomplete="off"><input type="email"></div>';
    const name=row.querySelector('input');
    name.placeholder=uiPhrase('Recipient')+' '+(i+1);
    name.setAttribute('aria-label',name.placeholder);
    name.value=saved[i]?.state.recipient??contacts[i].name;
    // An already written greeting may include the name in several places. Edit it on the card.
    if(saved[i]){
      name.readOnly=true;
      name.title=deliveryText('Edit on card','请在贺卡上修改','カード上で編集','Edita en la tarjeta');
      name.placeholder=uiPhrase('Saved');
    }
    const email=addressField(row.querySelector('input[type=email]'),uiPhrase('Email card')+' '+(i+1),contacts[i].email);
    const photo=row.querySelector('img');
    photo.src=covers[saved[i]?.state.coverIndex??id];
    photo.alt=coverNames[saved[i]?.state.coverIndex??id];
    dialog.querySelector('ol').append(row);
    return {name,email};
  });
  const start=document.createElement('button');
  start.type='button';
  start.className='download-set';
  start.textContent=deliveryText('Continue to cards','开始写卡','カードを書く','Continuar');
  start.onclick=()=>{
    for(const {email} of rows){email.oninput();if(!email.reportValidity())return;}
    rows.forEach(({name,email},i)=>{
      contacts[i].name=name.value.trim();
      contacts[i].email=email.value;
    });
    dialog.close();
    begin();
  };
  dialog.append(start);
  dialog.showModal();
}

// Store each unsent .eml as a separate entry. No remote mail or archive service.
// All headers are constant ASCII except the separately validated, single address.
// Use soft line breaks so long card URLs survive mail transport.
function makeSetArchive(entries){
  const encoder=new TextEncoder();
  const parts=[],index=[];
  const u16=n=>[n&255,(n>>>8)&255];
  const u32=n=>[...u16(n),...u16(n>>>16)];
  let cursor=0, length=0;
  for(const {email,url,slot} of entries){
    if(!addressOK(email)||!draftLinkOK(url)||!Number.isInteger(slot)||slot<1||slot>6)throw Error('Invalid draft');
    const safe=url.replaceAll('=','=3D');
    const lines=[];
    for(let pos=0;pos<safe.length;){
      let end=Math.min(pos+72,safe.length);
      while(end<safe.length&&(safe[end-1]==='='||safe[end-2]==='='))end--;
      lines.push(safe.slice(pos,end));
      pos=end;
    }
    const bytes=encoder.encode([
      'X-Unsent: 1','To: '+email,'Subject: Merry Christmas!','MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: quoted-printable',
      '','A Christmas card for you','',lines.join('=\r\n'),'',
    ].join('\r\n'));
    let crc=-1;
    for(const byte of bytes){
      crc^=byte;
      for(let bit=0;bit<8;bit++)crc=(crc>>>1)^(crc&1?0xedb88320:0);
    }
    const name=encoder.encode('card-0'+slot+'.eml');
    const meta=[...u16(20),...u16(0),...u16(0),...u16(0),...u16(33),...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),...u16(0)];
    const header=Uint8Array.from([80,75,3,4,...meta,...name]);
    const record=Uint8Array.from([80,75,1,2,...u16(20),...meta,...u16(0),...u16(0),...u16(0),...u32(0),...u32(cursor),...name]);
    parts.push(header,bytes);
    index.push(record);
    cursor+=header.length+bytes.length;
    length+=record.length;
  }
  const end=Uint8Array.from([80,75,5,6,0,0,0,0,...u16(entries.length),...u16(entries.length),...u32(length),...u32(cursor),0,0]);
  return new Blob([...parts,...index,end],{type:'application/zip'});
}
function offerPrivateFile(blob,filename){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function attachSetDelivery(dialog,drafts,contacts,downloadLinks,nameOf,shareOne,editOne){
  dialog.querySelector('p').textContent=deliveryText('Check each card and address. You send the emails from your mail app.',
    '每人一个独立链接。可逐封打开邮箱发送，也可以下载独立的草稿，本站不会自动发信。',
    '一人につき一つのリンク。メールアプリで送るか、個別に下書きを保存できます。自動送信はありません。',
    'Un enlace por persona. Abre cada correo o guarda borradores. Nada se envía automáticamente.');
  const tools=document.createElement('section');
  tools.className='review-actions';
  tools.innerHTML='<button type="button" class="download-set"></button><button type="button" class="archive-set"></button><small role="status"></small>';
  const download=tools.querySelector('.download-set');
  const canExportLinks=drafts.every(d=>!needsCardFile(d.url));
  download.hidden=!canExportLinks;
  download.textContent=deliveryText('Save all links','保存全部链接','リンクを一括保存','Guardar enlaces');
  download.onclick=downloadLinks;
  const archive=tools.querySelector('.archive-set'),notice=tools.querySelector('small');
  dialog.append(tools);
  const entries=()=>drafts.flatMap((d,i)=>{
    const email=contacts[i].email;
    if(!addressOK(email)||d.applied||needsCardFile(d.url))return [];
    return [{email,url:d.url,slot:i+1}];
  });
  function update(){
    const count=entries().length;
    archive.textContent=deliveryText('Save drafts','下载邮件草稿','下書きを保存','Guardar borradores')+' ('+count+'/'+drafts.length+')';
    archive.disabled=!count;
    let hint=deliveryText('ZIP · Separate .eml drafts for valid addresses.','ZIP 文件内每个有效邮箱对应一封 .eml 草稿。','ZIP · 有効な宛先ごとに .eml を保存。','ZIP · Un .eml por correo válido.');
    if(drafts.some(d=>d.applied||needsCardFile(d.url)))hint+=' '+deliveryText('Share photos and file-only cards separately.','含上传照片或仅限文件的卡请单独分享。','写真とファイル専用のカードは個別に共有してください。','Comparte las fotos y las tarjetas de archivo por separado.');
    if(notice.textContent!==hint)notice.textContent=hint;
  }
  archive.onclick=()=>{
    const items=entries();
    if(!items.length)return;
    if(!confirm(deliveryText('Save these private addresses and card links on this device?','要把这些私人邮箱和贺卡链接下载到此设备吗？','宛先とリンクをこの端末に保存しますか？','¿Guardar direcciones y enlaces privados en este dispositivo?')))return;
    offerPrivateFile(makeSetArchive(items),'christmas-email-drafts.zip');
  };
  for(const [i,d] of drafts.entries()){
    const item=document.createElement('li');
    item.innerHTML='<img alt=""><div><strong dir="auto"></strong><small dir="auto"></small><input type="email"></div><button type="button"></button><section class="set-row-actions"><button type="button" class="copy-one"></button><button type="button" class="email-one"></button></section><output></output>';
    const contact=contacts[i],name=nameOf(d);
    const status=item.querySelector('output');
    const share=item.querySelector('button');
    item.querySelector('img').src=covers[d.state.coverIndex];
    item.querySelector('strong').textContent=name;
    item.querySelector('small').textContent=d.state.message;
    share.textContent=uiPhrase('Share');
    share.setAttribute('aria-label',uiPhrase('Share')+' · '+name);
    share.onclick=()=>{dialog.close();shareOne(i);};
    const edit=document.createElement('button');
    edit.type='button';
    edit.className='edit-one';
    edit.textContent=uiPhrase('Edit');
    edit.setAttribute('aria-label',edit.textContent+' · '+name);
    edit.onclick=()=>{dialog.close();editOne(i);};
    item.querySelector('.set-row-actions').prepend(edit);
    const email=addressField(item.querySelector('input'),uiPhrase('Email card')+' · '+name,contact.email);
    const copy=item.querySelector('.copy-one'),mail=item.querySelector('.email-one');
    const copied=()=>deliveryText('Link copied','链接已复制','コピー済み','Enlace copiado');
    const requested=()=>deliveryText('Finish sending in your mail app.','请在邮箱里确认并发送。','メールアプリで送信してください。','Termina el envío en tu app de correo.');
    const blocked=!!d.applied||needsCardFile(d.url);
    email.hidden=copy.hidden=mail.hidden=blocked;
    if(blocked)status.textContent=uiPhrase(d.applied?'Your photo travels with the PNG only.':'Save the interactive card file and attach it to a message.');
    else if(contact.draft===d.url+'|'+email.value)status.textContent=requested();
    else if(contact.copied===d.url)status.textContent=copied();
    const validate=email.oninput;
    email.oninput=()=>{
      validate();
      contact.email=email.value;
      status.textContent=email.value&&!addressOK(email.value)?email.validationMessage:'';
      update();
    };
    copy.textContent=uiPhrase('Copy link');
    copy.setAttribute('aria-label',copy.textContent+' · '+name);
    mail.textContent=mailAppLabel();
    mail.setAttribute('aria-label',mail.textContent+' · '+name);
    mail.hidden=blocked||!draftURL('',d.url);
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(d.url);
        contact.copied=d.url;
        status.textContent=copied();
      }catch{
        status.textContent=deliveryText('Select and copy this link','请选中并复制链接','選択してコピー','Selecciona y copia');
        const manual=document.createElement('input');
        manual.value=d.url;manual.readOnly=true;
        manual.setAttribute('aria-label',copy.textContent);
        status.append(manual);
        manual.select();
      }
    };
    mail.onclick=()=>{
      if(requestDraft(email,d.url,d.state.occasion,status))contact.draft=d.url+'|'+email.value;
    };
    dialog.querySelector('ol').append(item);
  }
  update();
}
