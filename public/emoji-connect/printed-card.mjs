import {safeColor,installColorFilter} from './card-color.mjs';
import {allCards,viewerCards,artUrl,isAcceptedEmoji} from './catalog.mjs';
const copy={
 en:{heading:'A little surprise from somewhere in the world',wish:'Merry Christmas! May something wonderful find you today.',missing:'This illustration is unavailable. Your emoji message is still here.',art:'Christmas card illustration'},
 zh:{heading:'来自世界某个角落的小惊喜',wish:'圣诞快乐！愿今天有好事找到你。',missing:'这张插画暂时无法显示，收到的表情仍然保留。',art:'圣诞贺卡插画'},
 ja:{heading:'世界のどこかから小さなサプライズ',wish:'メリークリスマス！今日、素敵なことがありますように。',missing:'イラストを表示できません。受け取った絵文字はここにあります。',art:'クリスマスカードのイラスト'},
 es:{heading:'Una pequeña sorpresa desde algún rincón del mundo',wish:'¡Feliz Navidad! Que hoy te encuentre algo maravilloso.',missing:'La ilustración no está disponible. Tu mensaje de emojis sigue aquí.',art:'Ilustración de tarjeta navideña'}
};
export function postCardModel(message,language){
 const id=Number(message?.value),valid=Number.isInteger(id)&&allCards.includes(id);
 const icons=Array.isArray(message?.em)?message.em.filter(x=>typeof x==='string'&&isAcceptedEmoji(x)).slice(0,48):[];
 const wish=Array.isArray(message?.wish)?message.wish.filter(x=>typeof x==='string'&&isAcceptedEmoji(x)).slice(0,16):[];
 const text=copy[String(language||'en').slice(0,2)]||copy.en;
 return {id,kind:valid&&viewerCards.includes(id)?'interactive':valid?'print':'missing',src:valid?artUrl(id):null,icons,wish,text,color:safeColor(message?.color),stamp:Number.isInteger(message?.stamp)&&message.stamp>=0&&message.stamp<18?message.stamp:0};
}
export function printedCard(model,doc=document){
 const make=(tag,cl,txt)=>{const e=doc.createElement(tag);if(cl)e.className=cl;if(txt)e.textContent=txt;return e};
 const article=make('article','post-print-fallback'),paper=make('div','post-print-paper');
 const heading=make('h2','',model.text.heading);
 paper.append(heading);
 const stamp=make('img','post-print-stamp');stamp.src=artUrl(17+model.stamp);stamp.alt='';stamp.width=42;stamp.height=56;stamp.style.cssText='float:right;object-fit:contain;margin:4px 0 8px 12px';paper.append(stamp);
 const missing=make('p','post-print-missing',model.text.missing);missing.hidden=!!model.src;
 if(model.src){
  const img=make('img','post-print-art');img.alt=model.text.art;img.addEventListener('error',()=>{img.hidden=true;missing.hidden=false});img.src=model.src;if(model.color[0]!==100||model.color[1]!==0)img.style.filter=installColorFilter(doc,'post-received-color',model.color);paper.append(img);
 }
 paper.append(missing);
 if(model.icons.length)paper.append(make('p','post-print-emoji',model.icons.join(' ')));
 paper.append(make('p','post-print-wish',model.wish.length?model.wish.join(' '):model.text.wish),make('small','post-print-sig','— Emoji Post 💌'));
 article.append(paper);return article;
}
