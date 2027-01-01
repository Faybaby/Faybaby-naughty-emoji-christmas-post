'use strict';
// Only these illustrated editions can enter a gallery, draft, draw or preview.
// The original motif position is a link ID. Never renumber it after filtering.
const names={
 clock:["The midnight waltz","午夜华尔兹"],
 calendar:["Leaping into 2027","小羊跃入新年"],
 cork:["A sparkling start","开瓶庆祝"],
 mask:["The balcony ball","阳台舞会"],
 loveMail:["The love express","情书专列"],
 lovebirds:["Love on the wing","燕子传情"],
 heartBox:["One for you, one for me","巧克力分你一半"],
 shamrock:["The Irish jig","三叶草与吉格舞"],
 bunny:["The Easter parade","复活节游行"],
 lily:["Easter sunrise","晨光百合"],
 chick:["The chick band","小鸡乐队"],
 jackBox:["A spring-loaded sardine","弹簧沙丁鱼"],
 fish:["A fish in concert","小鱼演奏会"],
 moustache:["The missing lunch","消失的午餐"],
 globe:["A planet on a string","牵住蓝色星球"],
 carnations:["A bouquet for Mom","康乃馨花束"],
 teacup:["Breakfast for Mom","给妈妈的早餐"],
 nest:["Three hungry beaks","三只小馋鸟"],
 sailboat:["My first turn at the helm","第一次掌舵"],
 fireworks:["Fireworks at dusk","暮色烟花"],
 diya:["A firefly at the door","门口的萤火虫"],
 rangoli:["Rangoli peacock","彩粉孔雀"],
 toran:["The last marigold","最后一朵万寿菊"],
 jackLantern:["A glowing grin","南瓜灯"],
 blackCat:["The pumpkin suit","小猫的南瓜装"],
 hauntedHouse:["The house on the hill","山顶鬼屋"],
 pumpkinPie:["Save a slice","留一块南瓜派"],
 hanukkiah:["Eight nights of light","八夜烛光"]
};
function available(e){
 return e.motifs.flatMap((key,i)=>Object.hasOwn(names,key)?[i]:[]);
}
function asset(e,i){
 if(!Object.hasOwn(names,e.motifs[i]))throw Error('Unpublished holiday cover '+e.id+' #'+(i+1));
 return '/holiday-art/'+e.id+'-'+(i+1)+'.webp';
}
// Use a small proof on shelves. The src remains the canonical, print-size
// asset for editing, downloads, image search and older clients.
function proof(src){
 return src.startsWith('/holiday-art/')&&src.endsWith('.webp')
  ?' srcset="'+src.replace('/holiday-art/','/holiday-thumbs/')+'"':'';
}
module.exports={names,available,asset,proof};
