// Addresses only live in the current dialog or in memory for an open set.
// Keep mail headers separate from the greeting, recipient name and card payload.
function deliveryText(en,zh,ja,es) {
  const lang=typeof activeLanguage==='string'?activeLanguage:'en';
  return ({zh,ja,es})[lang.slice(0,2)]||en;
}
function addressOK(value) {
  if(!value||value.length>254||/[\s,;:<>\\?#&%]/.test(value))return false;
  const parts=value.split('@');
  return parts.length===2&&parts[0].length<=64&&/^[\w'+-]+(?:\.[\w'+-]+)*$/.test(parts[0])&&
    parts[1].includes('.')&&parts[1].split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}
function addressField(field,label,value='') {
  field.type='email';
  field.inputMode='email';
  field.maxLength=254;
  field.autocomplete='off';
  field.spellcheck=false;
  field.autocapitalize='off';
  field.dir='ltr';
  field.value=value;
  field.placeholder=deliveryText('Email (optional)','邮箱（可选）','メール（任意）','Email (opcional)');
  field.setAttribute('aria-label',label);
  field.oninput=()=>{
    field.setCustomValidity(field.value&&!addressOK(field.value)?
      deliveryText('Enter one email address.','请输入一个完整的邮箱地址。','メールアドレスを1件入力してください。','Escribe una dirección de correo.'): '');
  };
  return field;
}
function draftLinkOK(url){
  return typeof url==='string'&&/^https?:\/\/[!-~]+$/.test(url);
}
function draftURL(email,url,occasion){
  if(!draftLinkOK(url)||(email&&!addressOK(email)))return '';
  const subject=occasion==='new-year'?'Happy New Year!':occasion==='thanks'||occasion==='thank-you'?'Thank you!':occasion?'A card for you':'Merry Christmas!';
  const href='mailto:'+encodeURIComponent(email).replace('%40','@')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(url);
  return href.length<=2000?href:'';
}
function requestDraft(input,url,occasion,notice){
  input.oninput();
  if(!input.reportValidity())return false;
  const href=draftURL(input.value,url,occasion);
  if(!href){
    notice.textContent=deliveryText('Copy the link into your email instead.','链接较长，请复制后粘贴到邮件。','リンクをメールに貼り付けてください。','Copia el enlace en el correo.');
    return false;
  }
  const action=document.createElement('a');
  action.href=href;
  action.click();
  notice.textContent=deliveryText('Finish sending in your mail app.','请在邮箱里确认并发送。','メールアプリで送信してください。','Termina el envío en tu app de correo.');
  return true;
}
function mailAppLabel(){
  return deliveryText('Open email app','打开邮箱','メールを開く','Abrir correo');
}
