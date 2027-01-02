// Original, full-bleed sheets of 3 × 4 square illustrations. Addresses are
// permanent: a received link must keep its cover even if the front changes.
const sheets={
 gatherings:'sweets lamb sabzeh cairo diriyah yams matariki moscow sevilla parol jakarta pysanky',
 festivals:'lanterns dragon moon sakura koi hanok kites diya colors crescent lotus calavera',
 places:'paris berlin london sydney maple liberty rio ireland windmill pinata rome delhi',
 scenes:'bunting fireworks poppies workers harvest dove candle rabbit snow peonies church dawn',
 traditions:'magpies water wall book pinwheel women coast star beach baobab ship family'
};
const artwork={};
for(const [sheet,keys] of Object.entries(sheets)){
 keys.split(' ').forEach((key,i)=>artwork[key]={sheet,column:i%3,row:Math.floor(i/3)})
}
const motifs={
 'sham-el-nessim':'dawn',novruz:'sabzeh',nowruz:'sabzeh','pancake-day':'family',
 'nooruz-holiday':'sabzeh','international-nowruz-day':'sabzeh','eid-al-fitr':'sweets','eid-al-adha':'lamb',
 'orthodox-easter':'pysanky','orthodox-easter-monday':'pysanky','russia-day':'bunting',
 'lantern-festival':'lanterns','laba-festival':'lanterns','dragon-boat-festival':'dragon',
 'mid-autumn-festival':'moon','tet-trung-thu':'moon',tet:'lanterns','dongzhi-festival':'family',
 'double-ninth-festival':'family','qingming-festival':'poppies','chuseok':'hanok',seollal:'hanok',
 'qixi-festival':'magpies',tanabata:'magpies','white-day':'peonies','520-day':'magpies',
 'dia-de-los-muertos':'calavera','cinco-de-mayo':'pinata','las-posadas':'pinata',
 'canadian-thanksgiving':'harvest','festa-junina':'bunting','canada-day':'maple',
 'national-day-of-spain':'sevilla','songkran-festival':'water',
 'holi':'colors','tet-holiday':'lanterns','st-georges-day':'london','burns-night':'book',
 'german-unity-day':'berlin','fall-of-the-berlin-wall':'berlin','bastille-day':'paris',
 'australia-day':'sydney','anzac-day':'poppies','kings-day':'windmill',
 'labor-day':'workers','bonfire-night':'fireworks','civil-rights-day':'dove',
 'international-womens-day':'women','obon':'candle','fete-de-la-musique':'paris',
 'shichi-go-san':'sakura',hinamatsuri:'sakura','national-foundation-day':'dawn',
 'saint-lucia-day':'candle','st-davids-day':'dawn',
 'teachers-day':'book','saint-brigids-day':'ireland','saint-stephens-day':'church',
 'ashura':'candle','good-friday':'candle','saint-patricks-day':'ireland',
 'hong-kong-sar-establishment-day':'fireworks','macao-sar-establishment-day':'fireworks',
 lunar:'lanterns','new-year':'fireworks','lunar-new-year':'lanterns','spring-festival':'lanterns','chinese-new-years-eve':'lanterns',
 'diwali':'diya','maha-shivaratri':'diya','makar-sankranti':'kites','vesak-day':'lotus',
 'passover':'star','hanukkah':'star','rosh-hashanah':'star','yom-kippur':'star','sukkot':'star',
 'national-day-for-truth-and-reconciliation':'poppies','international-mother-language-day':'book',
 'mothers-day':'peonies','fathers-day':'family','valentines-day':'peonies',
 'new-years-eve':'fireworks','new-years-day':'fireworks','matariki':'matariki'
};
const placeScenes={
 CN:'wall',DE:'berlin',GB:'london',FR:'paris',MX:'pinata',AU:'sydney',CA:'maple',IE:'ireland',IN:'delhi',
 NL:'windmill',IT:'rome',JP:'sakura',KR:'hanok',GR:'coast',US:'liberty'
};
function theme(id,country){
 const test=pattern=>pattern.test(id);
 if(country==='IE'&&id==='saint-patricks-day')return 'ireland';
 if(country==='PH'&&id==='christmas-eve')return 'parol';
 if(country==='EG'&&id==='ramadan')return 'cairo';
 if(country==='ID'&&['independence-day','pancasila-day'].includes(id))return 'jakarta';
 if(country==='SA'&&['national-day','founding-day'].includes(id))return 'diriyah';
 if(country==='GH'&&id==='farmers-day')return 'yams';
 if(country==='RU'&&['orthodox-christmas-day','new-years-eve'].includes(id))return 'moscow';
 if(country==='JP'&&id==='childrens-day')return 'koi';
 if(country==='JP'&&id==='marine-day')return 'ship';
 if(country==='BR'&&id==='carnival')return 'rio';
 if(motifs[id])return motifs[id];
 if(test(/martyr|memorial|assassination|victims|mourning|commemoration|remember|remembrance|genocide|armistice|death|fallen|veterans|assault|battle|all-souls|mourning|martyrdom|honor|struggle|rebellion|uprising|war-|resistance/))return 'poppies';
 if(test(/peace|reconciliation|human-rights|unity|defender|equality|emancipation|defense|liberation|military|army|armed-forces|abolition|freedom|police|victory|indigenous|repentance|solidarity/))return 'dove';
 if(test(/international-workers|labor-day|workers|solidarity-day/))return 'workers';
 if(test(/ramadan|eid-al|islamic|muslim|arafah|ghadir|quran|prophet|isra-and|jumu|laylat|shaban|mawlid|sultan/))return 'crescent';
 if(test(/vesak|buddh|visakh|makha|asarnha|full-moon|poya-day|dalai|lent-day/))return 'lotus';
 if(test(/pongal|thanksgiving|harvest|farm|plough|agr|peasants|mid-autumn|midsummer/))return 'harvest';
 if(test(/navami|navratri|ganesh|krishna|onam|dussehra|puja|pooja|govardhan|dasami|dashain|tihar|janmashtami|dassain|shiva|dussera|ugadi|lohri/))return 'diya';
 if(test(/purim|pesach|shavuot|simchat-torah/))return 'star';
 if(test(/christmas|saint-nicholas|st-nicholas|sinterklaas|boxing-day|december/))return 'snow';
 if(test(/good-friday|holy|immaculate|assumption|dormition|lords|our-lady|mary|all-saints|baptist|sacred-heart|cross|prayer|virgin/))return 'candle';
 if(test(/easter|pascha/))return 'rabbit';
 if(test(/epiphany|pentecost|ascension|sunday|ash-wednesday|christian|orthodox|gospel|saint-|reformation|catholic|trinity|corpus-christi|annunciation|church|chapel|pope/))return 'church';
 if(test(/women|woman|motherhood/))return 'women';
 if(test(/family|parents|aged|grandmother|grandfather|father|seniors|thankful|raksha|bhai-duj|reunion/))return 'family';
 if(test(/culture|cultural|alphabet|language|teacher|books|students|education|democracy|constitution|law-day|reform|literacy|hangul|election/))return 'book';
 if(test(/child|youth|sports/))return 'pinwheel';
 if(test(/carnival|festival|parade|music/))return 'bunting';
 if(test(/marine|sail|fisher|navy|coast|discovery/))return 'ship';
 if(test(/love|friend|namorados|flower|bride|sweet/))return 'peonies';
 if(test(/year|national-day|independence|foundation|republic-day|statehood|reunification|flag-day|founding|proclamation|australia-day|territory|coronation|birthday-of-his-majesty|kings-birthday/)){
  if(placeScenes[country])return placeScenes[country];
  if(test(/national|independence|republic|foundation|statehood|territory/)){
   if(/^(KE|TZ|SN|MW|BW|ZA|ZW|ZM|MG|MZ|NA|GH|NG|BJ|TG|SL|ML|BF|CM|CI|UG|AO|RW|SZ|CD)$/.test(country))return 'baobab';
   if(/^(JM|TT|GD|MV|BS|CY|LC|AG|MH|FJ|KN|MU|PW|NR|WS|VU|KI|TV|TO|SB|BN|SC|BB|PG|DM|PH|SR|CV|HT|DO)$/.test(country))return 'beach'
  }
  return 'fireworks'
 }
 if(test(/spring|nature|greenery|equinox|solstice|environment|mountain|autumn|summer|winter|nowruz/))return 'dawn';
 if(country==='JP')return 'sakura';
 if(country==='KR')return 'hanok';
 if(test(/africa/))return 'baobab';
 if(test(/birthday|bank-holiday|anniversary|royal|declaration|revolution|national|day-of-the-republic/))return 'bunting';
 return 'dawn'
}
function scene(item){return theme(item.id,item.country)}
function category(item){
 const key=scene(item);
 if(/mothers|fathers|valentine|qixi|friendship|childrens|parents|520-day/.test(item.id))return 'family';
 if(/christmas|easter|diwali|eid-al|ramadan|holi|buddha|orthodox/.test(item.id)||['candle','church','crescent','star','lotus','diya','sweets','lamb','pysanky'].includes(key))return 'faith';
 if(['book','dove','workers','poppies','women'].includes(key))return 'community';
 if(/independence|national-day|republic|constitution|bastille|unity-day|australia-day|canada-day/.test(item.id))return 'national';
 return 'tradition'
}
function illustration(key){
 const node=document.createElement('span'),{sheet,column,row}=artwork[key];
 node.className='world-paint';
 node.setAttribute('aria-hidden','true');
 node.style.setProperty('--world-sheet','url("/postage/world/'+sheet+'.webp")');
 node.style.setProperty('--world-col',column);
 node.style.setProperty('--world-row',row);
 return node
}
function cover(item,title,key=scene(item)){
 const card=document.createElement('span');
 card.className='world-cover';card.dataset.scene=key;
 const label=document.createElement('span');
 label.className='world-type';
 const name=document.createElement('strong');
 name.textContent=title;
 const units=/[\u3400-\u9fff]/.test(title)?title.length*2.6:title.length;
 if(units>28)name.className='wc-smaller';
 if(units>45)name.className='wc-smallest';
 const mark=document.createElement('small');
 mark.textContent=item.country+'   ✦   '+item.mmdd.slice(0,2)+' / '+item.mmdd.slice(2);
 label.append(mark,name);card.append(illustration(key),label);
 return card
}
