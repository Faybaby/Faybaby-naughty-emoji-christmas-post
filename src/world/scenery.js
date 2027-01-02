// Panoramas sit behind the card, like a page torn from a travel album.
// Each 2 by 3 sheet contains six wide landscapes. The dominant detail is
// left of the binding, so the selected card doesn't hide the subject.
const landscapes={};
for(const [sheet,names] of Object.entries({
 east:'courtyard riverlights regatta harvestMoon fuji palace',
 seasons:'evergreen bethlehem manor skyline pumpkin eggs',
 keepsakes:'roses emerald stars bouquet sailboats sardines',
 celebrations:'lamps crescent marigolds carnival holi menorah',
 solstice:'maples willow sakura milkyway mountain splash',
 'civic-views':'poppies sunrise forest books beach marble',
 community:'vigil olive pride kinara workers picnic',
 nations:'seine fiesta orange chuseok clock fort'
}))names.split(' ').forEach((k,i)=>landscapes[k]={sheet,column:i%2,row:Math.floor(i/2)});
const sceneSettings={
 laba:'courtyard',dumplings:'courtyard',willow:'willow',hike:'mountain',reunion:'palace',chung:'riverlights',
 furisode:'fuji',dolls:'sakura',shrine:'mountain',bowing:'courtyard',obon:'milkyway',cakes:'harvestMoon',
 magi:'bethlehem',jazz:'skyline',groundhog:'sunrise',march:'marble',capitol:'marble',palms:'olive',
 seder:'menorah',apples:'menorah',hanukkah:'menorah',kinara:'kinara',freedom:'sunrise',service:'poppies',
 sweets:'crescent',lamb:'crescent',sabzeh:'forest',cairo:'crescent',diriyah:'sunrise',yams:'forest',
 matariki:'milkyway',moscow:'skyline',sevilla:'olive',parol:'bethlehem',jakarta:'skyline',pysanky:'eggs',
 lanterns:'riverlights',dragon:'regatta',moon:'harvestMoon',sakura:'fuji',koi:'sakura',hanok:'chuseok',
 kites:'sunrise',diya:'lamps',colors:'holi',crescent:'crescent',lotus:'sunrise',calavera:'marigolds',
 paris:'seine',berlin:'skyline',london:'skyline',sydney:'beach',maple:'maples',liberty:'stars',
 rio:'carnival',ireland:'emerald',windmill:'orange',pinata:'fiesta',rome:'olive',delhi:'fort',
 bunting:'picnic',fireworks:'skyline',poppies:'poppies',workers:'workers',harvest:'pumpkin',dove:'sunrise',
 candle:'vigil',rabbit:'eggs',snow:'evergreen',peonies:'bouquet',church:'bethlehem',dawn:'sunrise',
 magpies:'milkyway',water:'splash',wall:'palace',book:'books',pinwheel:'picnic',women:'bouquet',
 coast:'olive',star:'menorah',beach:'beach',baobab:'sunrise',ship:'sailboats',family:'picnic'
};
const byFestival={
 'new-year':'clock','new-years-day':'clock','new-years-eve':'skyline',lunar:'palace','spring-festival':'palace',
 'mardi-gras':'carnival','valentines-day':'roses','st-patricks-day':'emerald',easter:'eggs',
 'april-fools-day':'sardines','earth-day':'forest','mothers-day':'bouquet','fathers-day':'sailboats',
 'fourth-of-july':'stars',diwali:'lamps',halloween:'manor',thanksgiving:'pumpkin',hanukkah:'menorah',
 christmas:'evergreen','christmas-eve':'bethlehem','qixi-festival':'milkyway','520-day':'roses','white-day':'roses',
 'tanabata':'milkyway','teachers-day':'books','arbor-day':'forest',pride:'pride','flag-day':'stars',
 'veterans-day':'poppies','memorial-day':'poppies','patriot-day':'vigil','armed-forces-day':'stars',
 'labor-day':'workers','indigenous-peoples-day':'forest','native-american-heritage-day':'forest',
 'election-day':'marble','womens-equality-day':'marble','international-womens-day':'bouquet',
 'greenery-day':'forest','vernal-equinox-day':'sakura','autumnal-equinox-day':'mountain','chuseok':'chuseok',
 'mountain-day':'fuji','respect-for-the-aged-day':'mountain','lantern-festival':'riverlights','marine-day':'sailboats',
 'canadian-thanksgiving':'maples',carnival:'carnival','ash-wednesday':'vigil','good-friday':'vigil'
};
function scenery(item,key=scene(item)){
 const id=item.native||item.id;
 if(item.country==='JP'&&id==='new-year')return 'fuji';
 if(item.country==='KR'&&key==='hanok'&&id!=='chuseok')return 'sunrise';
 if(Object.hasOwn(byFestival,id))return byFestival[id];
 if(/tree-|forest|ecology/.test(id))return 'forest';
 if(/independence|national-day|republic-day/.test(id)&&key==='bunting')return 'skyline';
 return sceneSettings[key]
}
function backdrop(node,item,key){
 const name=scenery(item,key),{sheet,column,row}=landscapes[name];
 node.dataset.landscape=name;
 node.style.setProperty('--panorama','url("/postage/world/'+sheet+'.webp")');
 node.style.setProperty('--pan-x',(2+96*column)+'%');
 node.style.setProperty('--pan-y',(1+49*row)+'%')
}
function postmark(link,item,plate=designs(item)[0]){
 link.dataset.stamp=plate.id;
 link.style.setProperty('--stamp','url("'+plate.preview+'")');
 link.style.setProperty('--stamp-ink',paperColors[plate.color]||paperColors[0])
}
