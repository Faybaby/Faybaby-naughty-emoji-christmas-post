'use strict';
// Public file names and stable IDs for the original Spring Festival cards.
const slugs='butterfly plum rabbit lantern happiness koi hearts snow lotus wings goat fu peony window'.split(' ');
const names=['Spring butterfly','Plum blossom','Jade rabbit','Red lantern','Double happiness','Lucky koi','Joined hearts','Snowflake','Lotus flower','Butterfly dance','Year of the Goat','Good fortune','Peony blossom','Window flower'];
const cn='春蝶 梅花 玉兔 红灯笼 双喜 锦鲤 同心 瑞雪 莲花 蝶舞 瑞羊 福字 牡丹 窗花'.split(' ');
// Match the guided workshop and the printable sheets in the same stable order.
const levels=['Easy','Medium','Intricate'];
const levelsZh=['入门','进阶','精细'];
const difficulties=[0,0,0,1,2,2,0,2,1,1,1,1,2,1];
const folds=slugs.map((_,i)=>[1,6,7,8,9,12,13].includes(i)?4:2);
module.exports={slugs,names,cn,levels,levelsZh,difficulties,folds};
