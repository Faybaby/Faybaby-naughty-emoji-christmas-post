import {wishAllowed,MAX_EMOJI} from './wish.mjs';
import {unicodeGroups,unicodeForms,isStandardEmoji} from './emoji-unicode.mjs';
export {MAX_EMOJI};
const humanBases=['🧑','👩','👨','👧','👦','👵','👴'];
const tones=['🏻','🏼','🏽','🏾','🏿'];
export const humanAvatars=['🧑🏽','👩🏻','👨🏿','👧🏾','👦🏻','👵🏼','👴🏽'];
export const animals=[...humanBases,...humanBases.flatMap(h=>tones.map(t=>h+t)),'🐱','🐰','🐶','🦊','🐻','🐼','🐹','🦌','🎅','🎄','🧦','🍟','🐦'];
const regions=new Set('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' '));
const regionFlag=code=>regions.has(code)?String.fromCodePoint(...[...code].map(c=>0x1F1E6+c.charCodeAt(0)-65)):'🏳️';
export {regionFlag};
export const flags=['','🏳️',...[...regions].map(regionFlag)];
const holiday=['🎄','🎅','🎁','❄️','☃️','🦌','🧦','🔔','⭐','🕯️','🛷','🍪'];
const love=['❤️','💛','💚','💙','💜','💌','✨','🌟','🥰','🤗','💖','🫶'];
export const groupIcons=['🎄','❤️',...unicodeGroups.map(g=>g[0])];
export const groups=[holiday,love,...unicodeGroups.map(g=>g[1])];
export const cards=[127,131,134,115,108,114];
export const allCards=[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,151,152,153,154,155,156,157,158,159,160];
// Build regenerates this from src/covers.json; keep allCards for older letters.
export const viewerCards=[43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,66,67,68,69,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,145,151,152,153,154,155,156,157,158,159,160];
export const selectableCards=[43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,66,108,109,110,111,112,113,114,115,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,145,151,152,153,154,155,156,157,158,159,160];
export const artUrl=id=>"/art/"+String(id).padStart(2,"0")+".webp";
export const allowed=new Set([...groups.flat(),...unicodeForms,...wishAllowed]);
export const isAcceptedEmoji=value=>allowed.has(value)||isStandardEmoji(value);
export function nativeEmoji(text){
 const clean=String(text??'').trim();if(!clean)return [];
 const segments=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(clean)].map(x=>x.segment):Array.from(clean);
 const parts=segments.filter(p=>!/^\s+$/u.test(p));
 return parts.length&&parts.every(isAcceptedEmoji)?parts:null;
}
export const cities=[['New York',40.71,-74.01],['London',51.51,-0.13],['Toronto',43.65,-79.38],['Vancouver',49.28,-123.12],['Los Angeles',34.05,-118.24],['Tokyo',35.68,139.69],['Shanghai',31.23,121.47],['Beijing',39.90,116.41],['Sydney',-33.87,151.21],['Paris',48.86,2.35],['Madrid',40.42,-3.70],['Singapore',1.35,103.82],['Berlin',52.52,13.41],['Mexico City',19.43,-99.13],['São Paulo',-23.55,-46.63],['Mumbai',19.08,72.88],['Seoul',37.57,126.98],['Cape Town',-33.92,18.42],['Hong Kong',22.32,114.17],['Changsha',28.23,112.94]];

