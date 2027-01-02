'use strict';
// Append only. These shared dies are selected by subject, not by the order
// of countries in the picker. Existing numbered cards keep their dies.
const subjects=[
 'dragon','moon','magpies','sakura','hanok','wall','kites','water',
 'maple','baobab','island','oak','dawn','matariki','poppy','sprouts',
 'fanous','ram','sweets','diwali','pigments','skull','pysanky','star',
 'tree','parol','chapel','candle','palms','kinara','fruit','bethlehem',
 'paris','berlin','london','sydney','delhi','fort','windmill','rome',
 'crown','monas','coast','torch','fan','pinata','bunting','mill',
 'book','home','dove','gear','wheat','mimosa','marmot','capitol',
 'nurse','eagle','rainbow','ballot','scales','libertyStar',
 'cottage','moonlight','yams','ship','carnival','gardenEgg','sky',
 'porridge','dumpling','kite','mums','feast','chung','kimono','hina','shrine','hanbok','litBoat','mooncake',
 'trumpets','sederPlate','lincoln',
 'tiantan','wumen','watchtower','oriental','yueyang','bellTower','pavilion',
 'pagoda','miyajima','gwanghwamun','taj','gateway','indiaGate','angkor','petronas','nationalMonument',
 'eiffel','arcParis','cathedral','brandenburg','elizabeth','towerBridge','parthenon',
 'colosseum','rialto','florence','spain','spas',
 'empire','capitolHill','golden','peaceTower','kukulkan','brasilia',
 'giza','fez','petra','frameDubai','zayed','harbour','auckland',
 'ramLotus','ramCrescent','ramDawn','ramPeach','ramBloom','ramMoon','ramStar','ramRuyi','ramPearl','ramPlum','ramSun'
];
// Indexes below 20 select an original Paper Bloom sheet.
const byScene={
 laba:'porridge',dumplings:'dumpling',willow:'kite',hike:'mums',reunion:'feast',chung:'chung',
 furisode:'kimono',dolls:'hina',shrine:'shrine',bowing:'hanbok',obon:'litBoat',cakes:'mooncake',
 magi:'bethlehem',jazz:'trumpets',groundhog:'marmot',march:'lincoln',capitol:'capitol',palms:'palms',
 seder:'sederPlate',apples:'fruit',hanukkah:'hanukkiah',kinara:'kinara',freedom:'libertyStar',service:'eagle',
 sweets:'sweets',lamb:'ram',sabzeh:'sprouts',cairo:'fanous',diriyah:'fort',yams:'yams',
 matariki:'matariki',moscow:'crown',sevilla:'fan',parol:'parol',jakarta:'monas',pysanky:'pysanky',
 lanterns:3,dragon:'dragon',moon:'moon',sakura:'sakura',koi:5,hanok:'hanok',
 kites:'kites',diya:'diwali',colors:'pigments',crescent:'moonlight',lotus:8,calavera:'skull',
 paris:'paris',berlin:'berlin',london:'london',sydney:'sydney',maple:'maple',liberty:'torch',
 rio:'carnival',ireland:'cottage',windmill:'windmill',pinata:'pinata',rome:'rome',delhi:'delhi',
 bunting:'bunting',fireworks:'sky',poppies:'poppy',workers:'gear',harvest:'wheat',dove:'dove',
 candle:'candle',rabbit:'gardenEgg',snow:'tree',peonies:12,church:'chapel',dawn:'dawn',
 magpies:'magpies',water:'water',wall:'wall',book:'book',pinwheel:'mill',women:'mimosa',
 coast:'coast',star:'star',beach:'island',baobab:'baobab',ship:'ship',family:'home'
};
// A previously sent card keeps the earlier plate and its original step count.
const priorScenes={...byScene};
Object.assign(byScene,{
 paris:'eiffel',berlin:'brandenburg',london:'elizabeth',sydney:'harbour',delhi:'indiaGate',
 moscow:'spas',jakarta:'nationalMonument',rome:'colosseum',wall:'watchtower'
});
const occasions={
 epiphany:'bethlehem','mlk-day':'dove','black-history-month':'torch','groundhog-day':'marmot',
 ramadan:'fanous','ash-wednesday':'palms','presidents-day':'capitol',
 'international-womens-day':'mimosa','eid-al-fitr':'sweets','palm-sunday':'palms',
 holi:'pigments','good-friday':'palms','administrative-professionals-day':'book',
 passover:'star','arbor-day':'oak','orthodox-easter':'pysanky','teacher-appreciation-day':'book',
 'cinco-de-mayo':'pinata','nurses-day':'nurse','armed-forces-day':'eagle','eid-al-adha':'ram',
 'memorial-day':'poppy',pride:'rainbow','flag-day':'eagle',juneteenth:'libertyStar',
 'parents-day':'home','womens-equality-day':'scales','labor-day':'gear','patriot-day':'candle',
 'grandparents-day':'home','mid-autumn-festival':'moon','rosh-hashanah':'fruit',
 'yom-kippur':'star','indigenous-peoples-day':'oak','columbus-day':'sailboat',
 friendsgiving:'pumpkinPie','day-of-the-dead':'skull','election-day':'ballot',
 'veterans-day':'poppy','native-american-heritage-day':'oak','christmas-eve':'candle',
 christmas:'tree',kwanzaa:'kinara','new-years-eve':'clock','inauguration-day':'capitol'
};
module.exports={subjects,byScene,priorScenes,occasions};
