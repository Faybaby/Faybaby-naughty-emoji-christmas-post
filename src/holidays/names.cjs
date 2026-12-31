'use strict';
// Used by the cover picker, saved cards and accessible descriptions. Keep keys
// independent of album order. A motif name is also its drawing function.
const labels=`
clock The midnight waltz|午夜华尔兹
calendar Leaping into 2027|小羊跃入新年
cork A sparkling start|开瓶庆祝
starRoad Follow the star|跟着星光
giftsKings Three gifts|三份礼物
crown The golden crown|金色王冠
dove Dove of peace|和平鸽
bridge Across the bridge|携手过桥
books Read together|一起读书
capitol The Capitol dome|国会穹顶
oath The oath|就职誓言
quill In ink|羽毛笔
storyBook Living stories|鲜活的故事
quilt The story quilt|故事拼布
microphone Voices on air|听见声音
groundhog A curious visitor|探出头来
shadow Six more weeks|影子游戏
crocus Signs of spring|春日番红花
fanous Lantern at dusk|暮色提灯
moonArch Moonlit arch|月下拱门
datesBowl Breaking the fast|开斋椰枣
mask The balcony ball|阳台舞会
beads Parade beads|游行彩珠
kingCake King cake|国王蛋糕
ashCross From dust|圣灰十字
ashBowl Ash and palm|灰与棕枝
violetBud A quiet beginning|含苞待放
loveMail The love express|情书专列
lovebirds Love on the wing|燕子传情
heartBox One for you, one for me|巧克力分你一半
parchment A letter from history|历史卷轴
portico The White House|白宫廊柱
bicorne A historic hat|双角帽
mimosa Golden mimosa|金合欢
megaphone Speak up|放大声音
violetRibbon Violet ribbon|紫色丝带
eidMoon Eid moon|开斋新月
sweetTin A tin of sweets|甜点礼盒
eidi Eidi envelope|开斋红包
shamrock The Irish jig|三叶草与吉格舞
rainbow A pot of gold|彩虹金罐
harp Celtic harp|凯尔特竖琴
palms Palm branches|棕榈枝
palmCross Woven cross|编织十字架
gate Through the gate|进入城门
powders Clouds of color|飞舞的彩粉
pichkari A playful splash|彩色水枪
marigoldRing A ring of marigolds|万寿菊花环
hillCross The hill at dusk|黄昏山丘
thornRing Crown of thorns|荆棘冠
quietLamp In quiet prayer|静默祈祷
bunny The Easter parade|复活节游行
lily Easter sunrise|晨光百合
chick The chick band|小鸡乐队
jackBox A spring-loaded sardine|弹簧沙丁鱼
fish A fish in concert|小鱼演奏会
moustache The missing lunch|消失的午餐
planner A full calendar|满满日程
pencilCup A tidy desk|笔筒花束
paperPlane A note in flight|纸飞机
seder Seder plate|逾越节餐盘
matzah Unleavened bread|无酵饼
cup Cup of blessing|祝福之杯
globe A planet on a string|牵住蓝色星球
sprout New growth|一株新芽
whale Ocean song|海洋之歌
oak A growing oak|橡树生长
acorn Little acorn|小橡果
treeRings Rings of time|岁月年轮
redEgg The red egg|红彩蛋
vigil The vigil|守夜烛光
paschaBread Pascha bread|复活节面包
apple An apple for you|送你一颗苹果
chalkboard Chalk and stars|黑板与星星
schoolhouse The school bell|校园钟声
talavera Talavera pottery|彩绘陶盘
papel Papel picado|彩旗飘扬
guitar A song for Puebla|献给普埃布拉的歌
stethoscope Listen with care|倾听心跳
nurseLamp Lamp of care|守护之灯
watch On the hour|值班表
carnations A bouquet for Mom|康乃馨花束
teacup Breakfast for Mom|给妈妈的早餐
nest Three hungry beaks|三只小馋鸟
jet Flyover|编队飞行
compass True north|指向北方
chevron In uniform|军装肩章
eidTable Around the table|欢聚一桌
crescentHills Hills at dusk|月下山丘
giftBowl A bowl to share|分享果篮
poppies Remembrance poppies|纪念虞美人
foldedFlag A flag in tribute|致敬之旗
emptyChair A place remembered|那把空椅
prideRainbow In full color|完整的彩虹
prideKite Flying proudly|彩虹风筝
prideHearts Love in every color|多彩的爱
flag Stars and stripes|星条旗
foldedStars A starry rosette|星形徽花
pinwheel A summer breeze|夏日风车
freedomStar Star of freedom|自由之星
sunriseJuneteenth A new horizon|崭新地平线
redSoda Raise a red soda|红汽水
sailboat My first turn at the helm|第一次掌舵
tools Made together|一起动手
kettle Coffee with Dad|和爸爸喝咖啡
fireworks Fireworks at dusk|暮色烟花
picnic Summer picnic|夏日野餐
sparkler A spark in the night|手持烟花
porch The porch light|门廊灯光
familyTree Our family tree|家庭树
recipe A family recipe|家传食谱
ballotRose A rose for the vote|选票与玫瑰
sash Votes for women|平权绶带
pen A signature|落笔签名
workBoot At the end of a shift|下班的工靴
hammer Built by hand|劳动之锤
thermos Time for a break|休息一刻
twinLights Tribute in light|双塔光束
whiteRose A single rose|白玫瑰
quietSky A quiet skyline|静谧天际线
rocker A favorite chair|老摇椅
cookies Warm cookies|烤饼干
photoAlbum Pictures from home|家庭相册
moonRabbit Rabbit in the moon|玉兔望月
mooncake A shared mooncake|月饼团圆
osmanthus Sweet osmanthus|桂花飘香
honeyApple Apples and honey|苹果蘸蜜
shofar The shofar|羊角号
pomegranate Many seeds|石榴多籽
whiteBook Book of life|生命之书
horizonGate Closing gates|合拢的门
prayerLight A light of reflection|静思烛光
riverCanyon A river through rock|峡谷长河
salmon The salmon return|鲑鱼洄游
cedar Evergreen cedar|长青雪松
atlas Across the Atlantic|大西洋航线
astrolabe By the stars|航海星盘
seaMap A map at sea|航海图
diya A firefly at the door|门口的萤火虫
rangoli Rangoli peacock|彩粉孔雀
toran The last marigold|最后一朵万寿菊
jackLantern A glowing grin|南瓜灯
blackCat The pumpkin suit|小猫的南瓜装
hauntedHouse The house on the hill|山顶鬼屋
marigoldPath Path of marigolds|万寿菊小径
ofrenda An ofrenda|纪念祭台
panMuerto Pan de muerto|亡灵节面包
ballotBox Cast a ballot|投下选票
votePin I voted|投票徽章
mailbox Vote by mail|邮寄投票
serviceStar In appreciation|荣誉之星
serviceHat A service cap|军帽
homecoming Welcome home|欢迎回家
potluck A dish to share|一锅好菜
placeCards A seat for you|留给你的位子
cocoaMugs Cocoa for two|两杯热可可
pumpkinPie Save a slice|留一块南瓜派
harvest The harvest basket|丰收果篮
turkey The Thanksgiving turkey|感恩节火鸡
openPages Stories passed on|代代相传
landscape Hills at dawn|晨光山野
languageSeed Living languages|语言的种子
stocking By the fire|炉边长袜
snowyWindow The night before|飘雪窗前
bells Silver bells|平安铃声
hanukkiah Eight nights of light|八夜烛光
dreidel Spin the dreidel|转动陀螺
sufganiyot Jelly doughnuts|果酱甜甜圈
kinara Seven candles|七枝烛台
unityCup Unity cup|团结杯
harvestBasket Fruits of the harvest|丰收玉米
timeBall The ball drops|倒数落球
toast A midnight toast|午夜举杯
countdown The final seconds|最后倒数
`.trim().split('\n');
module.exports=Object.fromEntries(labels.map(label=>{
 const i=label.indexOf(' ');
 return [label.slice(0,i),label.slice(i+1).split('|')];
}));
