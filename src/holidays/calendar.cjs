'use strict';

// Calendar dates, not the weekday on which offices close. See docs/holidays.md.
// Each row owns the URL, names, alternate title, three illustrated editions,
// context and the three notes a writer can actually select. Keep edition order
// stable so a link from a previous year still shows the original artwork.
const year=2027;
const split=pair=>pair.split('|');
const groups={
 federal:['Federal holidays','联邦假日'], regional:['Regional','地区纪念日'],
 family:['Family & friends','亲友节日'], tradition:['Culture & traditions','文化与传统'],
 faith:['Faith','信仰节日'], community:['Community','社区纪念日']
};
const routes={
 'new-year':'/animated-new-year-cards/',lunar:'/chinese-new-year-cards/',
 christmas:'/christmas-cards/','fourth-of-july':'/fourth-of-july-cards/'
};
const indexPath='/holiday-cards/';
const events=[];
function add(id,date,group,name,lettering,palette,motifs,description,...notes){
 const [en,zh]=split(name);
 events.push({id,date,group,en,zh,lettering,palette,motifs:motifs.split(' '),description:split(description),
  notes:notes.map(split),path:routes[id]||('/'+id+'-cards/'),special:id==='lunar'||id==='christmas'});
}

add('new-year','01-01','federal',"New Year’s Day|元旦",'Happy/New Year','midnight','clock calendar cork',
 'A clean page on January 1. Send a wish for the year ahead, or invite a friend to choose a surprise ending.|1 月 1 日，翻开新的一页。写下新年愿望，或让朋友选一个惊喜结局。',
 'My first wish this year is for more ordinary Tuesdays with you.|新年第一个愿望，就是和你多过几个平凡又快乐的星期二。',
 'Here’s to a fresh page and the courage to write something unexpected.|愿你翻开崭新的一页，勇敢写下意想不到的故事。',
 'To the plans that worked, the ones that didn’t and the stories we got to keep. Happy New Year!|敬如愿以偿的计划，也敬意料之外的故事。新年快乐！');

add('epiphany','01-06','faith','Epiphany|主显节','Three/Kings Day','indigo','starRoad giftsKings crown',
 'Follow the star to Bethlehem. In many Christian homes, Three Kings Day is a time for small gifts and a shared sweet bread.|跟随星光去往伯利恒。在许多基督徒家庭，三王节是互赠小礼物、分享甜面包的日子。',
 'May the light that guided the Magi lead you gently into this year.|愿引领东方贤士的星光，也温柔照亮你的新年。',
 'Thinking of you as we share the gifts of Three Kings Day.|在互赠礼物的三王节，特别想念你。',
 'Save me a slice of rosca and a seat next to you.|记得给我留一块节日甜面包，还有你身边的座位。');

add('mlk-day','01-18','federal','Martin Luther King Jr. Day|马丁·路德·金纪念日','A day of/Service','lagoon','dove bridge books',
 'Honor Dr. King’s work for racial justice with a note to someone taking action in your community.|向身边付诸行动的人写封信，纪念金博士为种族平等所作的努力。',
 'I’ve seen the way you stand up for our neighbors. Thank you for putting justice into practice.|我见过你为邻里挺身而出的样子。谢谢你让公平落到实处。',
 'I’m signing up for the day of service. I’d love to work alongside you.|我报名参加了志愿服务日。希望我们能并肩行动。',
 'Thank you for teaching me to ask whose voices are missing from the room.|谢谢你教我留意，还有谁的声音没被听见。');

add('inauguration-day','2029-01-20','regional','Inauguration Day|总统就职日','Inauguration/Day','slate','capitol oath quill',
 'A presidential oath marks a new term every four years. The federal holiday applies to eligible workers in the Washington, D.C. area.|总统宣誓标志着新任期开始，每四年一次。这个假日仅适用于华盛顿特区一带符合条件的雇员。',
 'As a new term begins, I’m grateful we keep talking and listening to each other.|新任期开始，庆幸我们依然愿意彼此倾听。',
 'Here’s to the neighbors who show up for one another through every change.|致每一次变迁中仍彼此扶持的邻居。',
 'I hope we’ll keep writing to the people who represent us.|愿我们继续提笔，向代表我们的人表达心声。');

add('black-history-month','02','tradition','Black History Month|黑人历史月','Black History/Month','saffron','storyBook quilt microphone',
 'February is a time to study Black history and celebrate living voices. Name the author, neighbor or teacher who shaped your thinking.|二月，回望黑人历史，也倾听今天的声音。写给一位影响过你的作家、邻居或老师。',
 'The book you gave me changed the way I see this town. I’d love to talk about it with you.|你送我的书改变了我对这座小镇的看法。很想跟你聊聊。',
 'Thank you for keeping our family’s stories alive and making space for mine.|谢谢你传承我们家的故事，也给我的故事留出位置。',
 'Your voice belongs in the history we’re making together. I’m glad to hear it.|我们共同书写的历史里，有你的声音真好。');

add('groundhog-day','02-02','tradition','Groundhog Day|土拨鼠日','Hello,/Groundhog!','mist','groundhog shadow crocus',
 'A burrow, a shadow and a very unofficial weather forecast. Offer a friend a little hope for an early spring.|一个地洞，一道影子，一场俏皮的民间天气预报。把盼望早春的好心情送给朋友。',
 'No shadow could scare me back inside if we had lunch plans.|如果约了和你吃午饭，再大的影子也吓不走我。',
 'Six more weeks of winter? That’s six more weekends for cocoa with you.|冬天还要六周？那就再一起喝六个周末的热可可。',
 'I’m rooting for an early spring and a long walk with you.|盼着春天快点到，好和你一起走很远的路。');

add('lunar','02-06','tradition','Chinese New Year|春节','Happy/Lunar New Year','red','goat lantern fortune',
 'Welcome the Year of the Fire Goat with a red paper cutting. Choose a design or fold, cut and unfold one of your own.|剪一张红纸，迎接丁未羊年。选用现成花样，或亲手折、剪、展开。',
 'May every family dinner bring another good story.|愿每次团圆，都有新故事。',
 'Good luck at your door, warm light at your window.|福到门前，灯暖窗边。',
 'May the new year bring you peace and health.|祝新春安康，万事如意。');

add('ramadan','02-08','faith','Ramadan|斋月','Ramadan/Kareem','indigo','fanous moonArch datesBowl',
 'Send a quiet greeting at the start of the month of fasting, prayer and generosity, or invite someone to iftar.|斋戒、祈祷与分享的月份来临。送去平和的问候，或邀请亲友共进开斋饭。',
 'Ramadan Kareem. May the quiet hours of this month bring you peace.|斋月吉庆。愿这个月静谧的时光为你带来安宁。',
 'May your prayers bring comfort and your home be filled with kindness.|愿祈祷给你慰藉，愿家中充满善意。',
 'There’s always a place for you at our iftar table. We’d love to have you.|我们的开斋饭桌上一直有你的位置，盼你来相聚。');

add('mardi-gras','02-09','tradition','Mardi Gras|狂欢节','Mardi/Gras','plum','mask beads kingCake',
 'On Fat Tuesday, the last day of Carnival, send a little of the color and music of a New Orleans parade.|狂欢季的最后一天，把新奥尔良游行的色彩和节奏寄给朋友。',
 'Meet me where the brass band turns the corner. Happy Mardi Gras!|我们在铜管乐队拐弯的街角见。狂欢节快乐！',
 'Here’s to a parade route full of friends who save you a spot.|愿你走到游行队伍的哪一段，都有朋友为你留着位置。',
 'I saved you the biggest slice of king cake. Next year, you bring it!|国王蛋糕里最大的一块留给你，明年就轮到你带啦！');

add('ash-wednesday','02-10','faith','Ash Wednesday|圣灰星期三','A quiet/Beginning','violet','ashCross ashBowl violetBud',
 'At the beginning of Lent, offer a few gentle words about reflection, forgiveness or starting again.|四旬期开始，写几句关于反省、宽恕与重新出发的话。',
 'May the stillness of Ash Wednesday give you room to begin again.|愿圣灰星期三的静谧给你重新开始的空间。',
 'I’ll be holding you in my prayers throughout Lent.|四旬期里，我会一直在祈祷中记念你。',
 'Wishing you a season of grace, patience and small acts of kindness.|愿这段日子充满恩典、耐心和点滴善意。');

add('valentines-day','02-14','family','Valentine’s Day|情人节','Be my/Valentine','rose','loveMail lovebirds heartBox',
 'Send a love letter, a first little hint or a thank-you to the friend who knows you best.|写封情书，暗示一点心意，或感谢那个最懂你的朋友。',
 'I still look for your face first in every crowded room.|在人群里，我第一眼找的总是你。',
 'My favorite part of the day is when I get to tell you about it.|每天最喜欢的时刻，就是跟你说起这一天。',
 'For my forever friend, who knows which chocolates to leave in the box for me.|送给我永远的朋友，只有你知道哪几颗巧克力要留给我。');

add('presidents-day','02-15','federal','Presidents’ Day|总统日','Presidents’/Day','navy','parchment portico bicorne',
 'Washington’s Birthday is the federal name for the third Monday of February. Share a favorite history lesson or a plan for the long weekend.|二月第三个星期一的联邦法定名称是华盛顿诞辰。分享喜欢的历史故事，或约好长周末的行程。',
 'I learned more from our long talks about history than I ever did from a quiz.|和你长谈历史，比做任何测验都让我学得多。',
 'Three days off and a museum we’ve never visited. Want to go?|三天假期，还有一间没去过的博物馆。一起吗？',
 'Wishing you a long weekend with a little time for a good story.|祝你长周末愉快，留点时间读个好故事。');

add('international-womens-day','03-08','community','International Women’s Day|国际妇女节','Celebrating/Women','violet','mimosa megaphone violetRibbon',
 'Recognize a woman’s work by naming something she changed, built or taught you.|写出她改变的一件事、创造的一样东西，或教给你的一个道理。',
 'The first time I spoke up, you made sure the room listened. I’ve never forgotten.|我第一次发言时，是你让大家认真听我说。我一直记得。',
 'I’m celebrating your ideas today and backing them up tomorrow.|今天为你的想法喝彩，明天继续用行动支持你。',
 'You made a path wider for the next person. Thank you.|谢谢你，让后来的人有了更宽的路。');

add('eid-al-fitr','03-10','faith','Eid al-Fitr|开斋节','Eid/Mubarak','lagoon','eidMoon sweetTin eidi',
 'Mark the end of Ramadan with a morning greeting, a sweet treat or a wish for loved ones celebrating far away.|斋月结束，送上一句晨间问候、一盒甜点，或给远方亲人的祝福。',
 'Eid Mubarak! May this morning bring joy to everyone in your home.|开斋节快乐！愿今晨的喜悦来到你家每一个人身边。',
 'I miss the smell of your kitchen on Eid. Save a sweet for me.|想念开斋节那天你厨房里的香气。给我留一块甜点吧。',
 'Though we’re celebrating miles apart, I’m sending you the biggest Eid hug.|即使相隔万里，也想在开斋节给你一个大大的拥抱。');

add('st-patricks-day','03-17','tradition','St. Patrick’s Day|圣帕特里克节','Happy/St. Patrick’s Day','emerald','shamrock rainbow harp',
 'A sprig of shamrock for Irish heritage, a little music and a message of good fortune for a friend.|用一枝三叶草致意爱尔兰文化，送给朋友一段旋律和好运。',
 'Of all my lucky breaks, meeting you is still my favorite.|我遇到过许多幸运，最喜欢的还是遇见你。',
 'May there be a patch of sunshine on every road you take.|愿你经过的每一段路，都有一片阳光。',
 'Wishing you a song you know by heart and friends to sing it with.|愿你有一首熟悉的歌，也有一起唱歌的朋友。');

add('palm-sunday','03-21','faith','Palm Sunday|圣枝主日','Palm/Sunday','sage','palms palmCross gate',
 'Palm branches recall Jesus entering Jerusalem at the beginning of Holy Week. Send a wish for peace.|棕榈枝纪念耶稣进入耶路撒冷，也标志着圣周的开始。寄去一份平安。',
 'May the palms we carry remind us to make a path for peace.|愿手中的棕榈枝提醒我们，为和平让出一条路。',
 'Thinking of you as we begin Holy Week together in spirit.|圣周伊始，虽未相见，心中记念着你。',
 'May your door be open to gentleness and your heart to hope.|愿温柔叩响你的门，愿希望住进你的心。');

add('holi','03-22','faith','Holi|洒红节','Happy/Holi','berry','powders pichkari marigoldRing',
 'Welcome spring with the colors of Holi. Write a joyful note about friendship, renewal or making up after a long silence.|用洒红节的色彩迎接春天，写下友谊、新生，或久别后的和好。',
 'May this Holi bring back all the colors we’ve missed. Happy Holi!|愿这个洒红节带回所有想念的颜色。节日快乐！',
 'I hope I’m close enough to get splashed with color next year.|希望明年离你足够近，能被你染上一身颜色。',
 'It’s been a while. Could we start fresh this spring?|好久不见。我们能在这个春天重新开始吗？');

add('good-friday','03-26','faith','Good Friday|受难日','Good/Friday','violet','hillCross thornRing quietLamp',
 'A day of remembrance for the crucifixion of Jesus. A simple note of prayer or companionship is enough.|这一天纪念耶稣受难。用一句简短的祈祷或陪伴表达心意。',
 'Keeping you close in prayer this Good Friday.|在这个受难日，在祈祷中记念你。',
 'May the love we remember today sustain you in the days ahead.|愿今天所记念的爱，在往后的日子里托住你。',
 'If you’d like someone to sit beside you in the quiet, I’m here.|如果你希望有人安静地坐在身旁，我就在这里。');

add('easter','03-28','faith','Easter|复活节','Happy/Easter','meadow','bunny lily chick',
 'Celebrate the Resurrection with lilies at dawn, or send a spring surprise from a rabbit in a top hat.|用晨光里的百合庆祝耶稣复活，或让礼帽里的兔子捎去春日惊喜。',
 'You could pull a hundred rabbits out of a hat and I’d still pick you. Happy Easter!|就算从礼帽里变出一百只兔子，我也只想和你一起过复活节。',
 'He is risen. May the hope of Easter morning stay with you all year.|基督已复活。愿复活节清晨的盼望伴你一整年。',
 'A tiny chick told me you found the last egg. Did you check behind the daisies?|一只小鸡说你找到了最后一颗彩蛋。雏菊后面也看过了吗？');


add('april-fools-day','04-01','family','April Fools’ Day|愚人节','April/Fools!','saffron','jackBox fish moustache',
 'Keep the joke light. Hide an affectionate punchline under a spring-loaded surprise.|把玩笑开得轻一点，让意外的结尾藏着真心。',
 'I packed you a perfectly ordinary lunch. You might want to open it outside. April Fools!|给你带了份再普通不过的午餐。建议拿到户外再打开。愚人节快乐！',
 'I hired a violinist for you. There’s just one small catch. Happy April Fools’ Day!|我给你请了位小提琴家。它只有一个要求，得把舞台灌满水。愚人节快乐！',
 'The detective has ruled out the mouse. He says the real culprit is right under his nose.|大侦探已经排除了老鼠的嫌疑。他坚信，真凶就在自己眼皮底下。');

add('administrative-professionals-day','04-21','community','Administrative Professionals Day|行政人员日','With/Appreciation','peach','planner pencilCup paperPlane',
 'Thank someone for the scheduling, problem solving and quiet details behind a well-run day.|向总能安排好日程、解决难题、顾及细节的人道谢。',
 'You found time on a calendar that had none. Thank you for making today possible.|你在排满的日程里找到了空档。谢谢你，让今天的相聚成为可能。',
 'When the plan changed three times, you already had a fourth one ready. Thank you.|计划变了三次，你连第四套方案都准备好了。谢谢你。',
 'I notice how much care you put into every detail, and I’m grateful.|你放在细节里的心意，我都看在眼里。谢谢你。');

add('passover','04-21','faith','Passover|逾越节','Happy/Passover','indigo','seder matzah cup',
 'As Passover begins at sundown, send a Seder invitation or a wish for freedom and the telling of family stories.|逾越节从日落开始。邀请亲友参加家宴，或写下关于自由和家族故事的祝福。',
 'Wishing you a meaningful Passover and a table full of good questions.|愿你度过意义深长的逾越节，桌上满是值得探讨的好问题。',
 'I’ll be thinking of your stories when we break the matzah tonight.|今晚掰开无酵饼时，我会想起你讲的故事。',
 'May we carry the memory of freedom with us long after the last cup.|愿最后一杯饮尽许久之后，我们依然铭记自由。');

add('earth-day','04-22','community','Earth Day|地球日','Our one/Earth','lagoon','globe sprout whale',
 'Thank a local steward or make a small plan together for the patch of Earth you share.|感谢守护家园的人，或为我们共同生活的土地做一个小计划。',
 'Of all the corners of this planet, I’m glad I get to share this one with you.|这颗星球那么大，真高兴能和你共享这一角。',
 'Want to plant something together this weekend? I have seeds and two very old gloves.|周末一起种点什么吗？我有种子，还有一双很旧的手套。',
 'Thanks for taking care of the water that connects us all.|谢谢你守护连接我们所有人的水域。');

add('arbor-day','04-30','community','Arbor Day|植树节','Plant a/Tree','sage','oak acorn treeRings',
 'National Arbor Day falls on the last Friday in April. Local planting days vary with the growing season.|美国全国植树节在四月最后一个星期五，各地种植日会随气候变化。',
 'I hope we’re still meeting under this tree when its shade covers the whole bench.|等这树荫盖住整张长椅时，希望我们还在树下见面。',
 'Look what one little acorn can start. Thanks for helping me grow.|看看小小的橡子能长成什么。谢谢你陪我成长。',
 'One more ring in the trunk and one more year of friendship.|树干添一道年轮，我们的友情也多一年。');

add('orthodox-easter','05-02','faith','Orthodox Easter|东正教复活节','Blessed/Pascha','red','redEgg vigil paschaBread',
 'For Orthodox Christians celebrating Pascha, a red egg, a candle and a loaf of Easter bread recall the joy of the Resurrection.|红蛋、烛光与复活节面包，传递东正教信徒庆祝基督复活的喜悦。',
 'Christ is risen! Wishing you and your family a joyful Pascha.|基督复活了！愿你和家人度过喜乐的复活节。',
 'May the light of the vigil bring peace into your home.|愿守夜礼的烛光为你的家带来平安。',
 'I miss sharing Easter bread with you. May we break the next loaf together.|想念和你分享复活节面包的日子。盼着下次一起掰开面包。');

add('teacher-appreciation-day','05-04','community','Teacher Appreciation Day|教师感谢日','Thank you,/Teacher','sage','apple chalkboard schoolhouse',
 'Tell a teacher about a lesson that followed you out of the classroom.|告诉老师，有哪一堂课陪你走出了教室，走进了生活。',
 'You were the first person who thought I could do it. Eventually, I believed you.|你是第一个相信我能做到的人。后来，我也信了。',
 'I used something you taught me today. That still happens all the time.|今天又用到了你教我的东西。这样的日子一直很多。',
 'Thank you for making your classroom a place where it was safe to try again.|谢谢你，让教室成了一个可以安心重试的地方。');

add('cinco-de-mayo','05-05','tradition','Cinco de Mayo|五月五日节','Cinco/de Mayo','saffron','talavera papel guitar',
 'Remember the Mexican victory at the Battle of Puebla in 1862. In the U.S., many communities also celebrate Mexican heritage with music and food.|这一天纪念墨西哥在 1862 年普埃布拉战役中获胜。美国许多社区也用音乐和美食庆祝墨西哥文化。',
 'Thinking of Puebla today and the stories your family brought to our table.|今天想起普埃布拉，也想起你家人带到餐桌上的故事。',
 'The courtyard is ready, the flags are up and your chair is saved. ¡Feliz Cinco de Mayo!|小院准备好了，彩旗挂起来了，给你的座位也留好了。五月五日节快乐！',
 'Wishing you a day filled with the music you grew up hearing.|愿今天响起陪你长大的旋律。');

add('nurses-day','05-06','community','Nurses Day|护士节（美国）','Thank you,/Nurse','lagoon','stethoscope nurseLamp watch',
 'National Nurses Day opens Nurses Week in the U.S. Mention one moment of care that mattered to you.|美国护士周从 5 月 6 日开始。写下一个让你难忘的护理瞬间。',
 'You explained what would happen next, and suddenly I could breathe again. Thank you.|你告诉我接下来会发生什么，那一刻我终于松了口气。谢谢你。',
 'Thank you for bringing a little calm into a very long night.|谢谢你在漫长的夜里带来一份安定。',
 'That extra minute you spent with us meant the world to my family.|你多陪我们的那一分钟，对全家人都意义非凡。');

add('mothers-day','05-09','family','Mother’s Day|母亲节','Happy/Mother’s Day','rose','carnations teacup nest',
 'Write to Mom, a grandmother or someone who raised you. A small memory can say more than a whole bouquet.|写给妈妈、外婆、奶奶，或把你养大的人。一个小小的回忆，有时胜过一整束花。',
 'Mom, I wish I could still run straight from the garden into your arms, flowers and all.|妈妈，好想再像小时候那样，抱着刚摘的花，从花园一路跑进你怀里。',
 'Mom, thanks for loving every breakfast I ever made you. Even the ones the dog got to first.|妈妈，谢谢你每次都夸我做的早餐好吃，连被小狗抢先尝过的那份也不例外。',
 'Thank you for being the person I could always come home to.|谢谢你，让我无论走多远，都有可以回去的家。');

add('armed-forces-day','05-15','community','Armed Forces Day|美军日','With/Gratitude','slate','jet compass chevron',
 'Write to someone currently serving in the U.S. armed forces. A familiar bit of news from home can mean a great deal.|向正在服役的亲友致意。来自家乡的一则小消息，也许就很珍贵。',
 'Thinking of you on Armed Forces Day. The whole neighborhood sends its best.|今天想念你。街坊邻居都托我向你问好。',
 'Wherever duty takes you, I hope this brings a little bit of home along.|无论你在何处履行职责，愿这张卡带去一点家的温暖。',
 'Thank you for your service and for the time you give away from home.|感谢你的付出，也感谢你为此离家的那些时光。');

add('eid-al-adha','05-17','faith','Eid al-Adha|古尔邦节','Eid/al-Adha','emerald','eidTable crescentHills giftBowl',
 'Eid al-Adha is a time of devotion, sacrifice and sharing. Send blessings to family or an invitation to eat together.|古尔邦节承载着虔敬、奉献与分享。为家人送上祝福，或邀亲友一道用餐。',
 'Eid Mubarak. May there always be room at your table for one more guest.|节日吉庆。愿你家的饭桌永远能多添一个位置。',
 'May your prayers be accepted and your journey home be peaceful.|愿你的祈祷蒙应允，归途平安。',
 'The kindness you share so freely comes back to us in so many ways. Blessed Eid.|你慷慨分享的善意，总以许多方式回到我们身边。节日吉庆。');

add('memorial-day','05-31','federal','Memorial Day|阵亡将士纪念日','In/Remembrance','mist','poppies foldedFlag emptyChair',
 'Memorial Day honors those who died in U.S. military service. A name, a memory or an offer of company can help a family feel less alone.|这一天追思在美国军队服役期间牺牲的人。写下一个名字、一段回忆，或告诉家人你愿意陪伴。',
 'I remember that laugh and the way it filled a room. I’m thinking of you today.|我记得那让整个房间都温暖起来的笑声。今天也在惦念着你。',
 'Holding your family close as you remember someone you love and miss.|在你怀念挚爱的人时，我也牵挂着你和家人。',
 'I’ll be here if you want to share a story, take a walk or just sit together.|想讲个故事、走一段路，或只是静静坐着，我都在。');

add('pride','06','community','Pride Month|骄傲月','Happy/Pride','sky','prideRainbow prideKite prideHearts',
 'Celebrate LGBTQ+ people and chosen family in June. A private note of support can matter as much as joining the parade.|六月，为 LGBTQ+ 朋友和自己选择的家人庆祝。私下的一句支持也很珍贵。',
 'I’m so happy I get to know you exactly as you are.|能认识真实的你，我真的很高兴。',
 'Wishing you room to breathe, to grow and to be as loud or quiet as you like.|愿你自由呼吸、自在成长，热烈或安静都由你决定。',
 'To the family we found in each other. Happy Pride!|敬我们彼此选择的家。骄傲月快乐！');

add('flag-day','06-14','community','Flag Day|美国国旗日','Flag/Day','navy','flag foldedStars pinwheel',
 'On June 14, remember the adoption of the U.S. flag in 1777. Share a memory of a school ceremony or a neighborhood tradition.|6 月 14 日纪念美国国旗于 1777 年被采用。分享一次校园仪式或邻里传统的回忆。',
 'Every time I see a flag on a front porch I think of our old street.|每次看见门廊上的国旗，我都会想起从前那条街。',
 'Thinking of the many people and many stories behind those stars.|想起那一颗颗星背后的人与故事。',
 'Here’s to the little traditions that bring our neighbors together.|为让邻里相聚的小传统送上祝福。');

add('juneteenth','06-19','federal','Juneteenth|六月节','Juneteenth/Freedom Day','red','freedomStar sunriseJuneteenth redSoda',
 'On June 19, 1865, enslaved people in Galveston, Texas, received news of freedom. Honor Black freedom, community and the work still ahead.|1865 年 6 月 19 日，得克萨斯州加尔维斯顿的被奴役者听到了自由的消息。纪念黑人争取自由的历程，也关心今天的社区。',
 'Celebrating Black freedom and the generations who carried its promise forward.|向黑人争取自由的历程和一代代接续这份希望的人致意。',
 'May the stories we tell today light the way for the children listening.|愿今天讲述的故事，为正在倾听的孩子照亮前路。',
 'I’m grateful to gather, remember and celebrate Juneteenth with you.|感谢能与你相聚、铭记历史，一同庆祝六月节。');

add('fathers-day','06-20','family','Father’s Day|父亲节','Happy/Father’s Day','slate','sailboat tools kettle',
 'Send a memory to Dad or a father figure. Think of a first lesson, a favorite outing or a joke you’ve started telling yourself.|送给爸爸或像父亲一样照顾你的人。写下最早学会的一件事、一次出游，或一个如今你也会讲的笑话。',
 'Dad, I still remember the first time you let me steer. Thanks for trusting me.|爸爸，我还记得你第一次让我掌舵的样子。谢谢你的信任。',
 'I fixed it myself this time. You’d have been proud of how long I spent reading the instructions.|这次我自己修好了。看我那么认真地读说明书，你一定会很骄傲。',
 'The coffee was good, but what I loved was having you all to myself for an hour.|咖啡很好喝，但我最喜欢的，是能和你单独聊上一小时。');

add('fourth-of-july','07-04','federal','Fourth of July|美国独立日','Happy/4th of July','midnight','fireworks picnic sparkler',
 'Independence Day marks the adoption of the Declaration of Independence in 1776. Send a picnic invitation or share the first fireworks of the night.|独立日纪念 1776 年《独立宣言》的通过。发出野餐邀请，或分享夜空中的第一朵烟花。',
 'When the first firework goes up, I’ll be thinking of our spot by the water.|第一朵烟花升起时，我会想起我们在水边的老位置。',
 'I’ll bring the blanket if you bring the watermelon. Happy Fourth!|我带野餐毯，你带西瓜，好吗？独立日快乐！',
 'Wishing you a sky full of light and a porch full of friends.|愿你的夜空满是光，门廊坐满朋友。');

add('parents-day','07-25','family','Parents’ Day|父母节','To my/Parents','peach','porch familyTree recipe',
 'On the fourth Sunday in July, thank the people who raised you for one ordinary ritual that made you feel safe.|七月第四个星期日，感谢养育你的人。写下一件让你感到安心的日常小事。',
 'Thank you for always leaving the porch light on, long after I learned the way home.|就算我早已认得回家的路，你们依然为我留一盏灯。谢谢你们。',
 'The older I get, the more I recognize how much you gave us.|越长大，越明白你们为我们付出了多少。',
 'I finally got the family recipe right. Come over and see for yourselves!|我终于做出了家里的味道。来尝尝吧！');

add('womens-equality-day','08-26','community','Women’s Equality Day|美国妇女平等日','Women’s/Equality Day','violet','ballotRose sash pen',
 'August 26 marks the certification of the 19th Amendment in 1920. Remember the women who fought for the vote and those who still faced barriers.|8 月 26 日纪念美国宪法第十九修正案在 1920 年正式获认证。致敬为选举权奋斗的女性，也铭记此后仍面对重重阻碍的人。',
 'Thank you for using your voice to make it easier for others to use theirs.|谢谢你勇敢发声，让更多人也能表达自己。',
 'I’m grateful for the women who kept organizing, even when the work went unseen.|感谢那些坚持组织行动的女性，即使她们的努力鲜为人知。',
 'Here’s to another year of writing, speaking and voting together.|愿新的一年，我们一起写作、发言、投票。');


add('labor-day','09-06','federal','Labor Day|美国劳动节','Happy/Labor Day','saffron','workBoot hammer thermos',
 'The first Monday in September honors American workers and the labor movement. Thank a teammate or wish someone a well-earned break.|九月第一个星期一向美国劳动者和劳工运动致意。感谢同伴，或祝辛苦的人好好休息。',
 'I know how much work went into this. I hope you get to put your feet up today.|我知道你为此付出了多少。愿你今天可以好好歇一歇。',
 'You make the hard days easier for everyone on the team. Thank you.|有你在，团队里每个人辛苦的日子都轻松了些。谢谢你。',
 'Here’s to a hot cup of coffee you actually get to finish.|祝你今天能坐下来，慢慢喝完一杯热咖啡。');

add('patriot-day','09-11','community','Patriot Day|九一一纪念日','September/Eleventh','slate','twinLights whiteRose quietSky',
 'Remember the people who died on September 11, 2001. A gentle check-in can mean a great deal to someone for whom this date is difficult.|追思 2001 年 9 月 11 日的逝者。对那些在这一天格外难过的人，轻声问候就很珍贵。',
 'Holding a quiet moment for you and the people you miss today.|今天，静静惦念着你和你想念的人。',
 'I haven’t forgotten. I’m here if you want to talk.|我没有忘记。如果你想说说话，我就在这里。',
 'There’s no need to reply. I just wanted you to know I’m thinking of you.|不用回复。只想让你知道，我在惦记你。');

add('grandparents-day','09-12','family','Grandparents Day|祖父母节','Happy/Grandparents Day','peach','rocker cookies photoAlbum',
 'The Sunday after Labor Day belongs to grandparents and the generations who learned from them. Ask for one more story.|劳动节后的星期日，写给祖辈和受他们影响的家人。再向他们讨一个故事吧。',
 'Will you tell me that story again? I still love the part where you met.|能把那个故事再讲一遍吗？我还是最喜欢你们相遇的那一段。',
 'Nothing has ever tasted quite as good as the first cookie from your oven.|没有什么比得上你烤箱里刚出炉的第一块饼干。',
 'When I open our old albums, I can hear your voice telling me who everyone is.|每次翻开旧相册，都仿佛听见你在给我介绍照片里的每一个人。');

add('mid-autumn-festival','09-15','tradition','Mid-Autumn Festival|中秋节','Mid-Autumn/Festival','midnight','moonRabbit mooncake osmanthus',
 'Under a full moon, send a wish for reunion to family nearby or far away. Share a mooncake, even if only in a drawing.|把团圆的心愿寄给远近的家人。即使隔着千里，也能在画里分一块月饼。',
 'Tonight I’ll look up at the same moon as you. Happy Mid-Autumn Festival!|今晚，我们一起抬头看同一轮月亮。中秋快乐！',
 'I saved you the piece with the whole golden yolk.|那块带着一整颗金黄蛋黄的月饼，留给你。',
 'May the scent of osmanthus bring us back to the same table soon.|愿桂花再香时，我们又能围坐在同一张桌旁。');

add('rosh-hashanah','10-01','faith','Rosh Hashanah|犹太新年','Shanah/Tovah','red','honeyApple shofar pomegranate',
 'Greet the Jewish New Year at sundown with apples dipped in honey and wishes for a good, sweet year.|日落时分，蘸一口蜂蜜苹果，祝亲友迎来美好甜蜜的犹太新年。',
 'Shanah tovah! May the year ahead be as sweet as the first bite of apple and honey.|新年快乐！愿接下来的一年如第一口蜂蜜苹果般甜蜜。',
 'As the shofar sounds, I’m wishing you a year of health and peace.|羊角号响起时，祝你新的一年安康平和。',
 'May good moments be as plentiful as the seeds of a pomegranate.|愿美好的时刻，像石榴籽一样多。');

add('yom-kippur','10-10','faith','Yom Kippur|赎罪日','A day of/Reflection','mist','whiteBook horizonGate prayerLight',
 'The Day of Atonement begins at sundown. Offer a thoughtful wish, a personal apology or support for someone fasting.|赎罪日自日落开始。送去诚挚的问候、真心的歉意，或对禁食者的关怀。',
 'Wishing you a meaningful Yom Kippur and a year of peace.|愿你度过有意义的赎罪日，迎来平安的一年。',
 'I’m sorry for the hurt I caused. I want to do better, and I’m ready to listen.|很抱歉曾让你受伤。我想做得更好，也愿意认真倾听。',
 'May you have an easy fast and time for quiet reflection.|愿你禁食顺利，有一段安静省思的时光。');

add('indigenous-peoples-day','10-11','tradition','Indigenous Peoples’ Day|原住民日','Indigenous/Peoples’ Day','sage','riverCanyon salmon cedar',
 'Honor living Indigenous nations and their sovereignty. Learn the name of the local nation and follow its own guidance on how to take part.|尊重当代原住民族及其主权。了解当地族群的名字，按他们自己的建议参与纪念。',
 'Thank you for the work you do to care for this river and the people who depend on it.|谢谢你为守护这条河流和与它相依的人所做的努力。',
 'I’d love to join you at a public event led by the local community today.|今天很想和你一起参加当地社区主办的公开活动。',
 'I’m grateful for the chance to listen and learn, today and throughout the year.|今天，也在往后的每一天，珍惜倾听和学习的机会。');

add('columbus-day','10-11','federal','Columbus Day|哥伦布日','Columbus/Day','slate','atlas astrolabe seaMap',
 'This federal holiday recalls the 1492 voyage. Many communities observe Indigenous Peoples’ Day instead and reflect on the impact of colonization.|这个联邦假日记述 1492 年的航行。许多社区在这一天纪念原住民日，反思殖民的影响。',
 'I’m glad we can look at a map together and ask whose stories it leaves out.|很高兴我们能一起看地图，也一起追问它遗漏了谁的故事。',
 'Thinking of our family’s many journeys and the histories we’re still learning.|想起家人走过的许多路，也想起我们仍在了解的历史。',
 'I hope this long weekend gives us time to learn more about the place we call home.|愿这个长周末，让我们有时间更深入地认识自己的家园。');

add('diwali','10-28','faith','Diwali|排灯节','Happy/Diwali','plum','diya rangoli toran',
 'Follow a firefly past rows of diyas, trace a peacock in rangoli or hang the last marigold. Send your wish on the day your family celebrates.|跟着萤火虫走过一排排小油灯，用彩粉画一只孔雀，或挂上最后一朵万寿菊。各地过节的日子略有不同，记得按家人的习俗送上祝福。',
 'May each little lamp bring another warm moment into your home. Happy Diwali!|愿每一盏灯为你家添一份温暖。排灯节快乐！',
 'I wish I were there, coloring in the peacock with you and trying to keep my toes out of the rangoli. Happy Diwali!|真想和你一起蹲在门口，给孔雀添上最后一抹颜色，再踮着脚尖绕开彩粉。排灯节快乐！',
 'I miss hanging the garlands with you. Sending light from my home to yours.|想念与你一起挂花环的时光。从我家向你家遥寄一盏光。');

add('halloween','10-31','family','Halloween|万圣夜','Happy/Halloween','plum','jackLantern blackCat hauntedHouse',
 'Put a little mischief in the mailbox. Send a glowing pumpkin, a black cat or a very friendly haunted house.|把小小的恶作剧塞进信箱。寄一盏南瓜灯、一只黑猫，或一栋很友好的鬼屋。',
 'The porch light is on, the pumpkin is grinning and the good candy is hidden just for you.|门廊灯亮了，南瓜咧嘴笑了，最好吃的糖果只留给你。',
 'A black cat crossed my path and asked why you haven’t visited lately.|一只黑猫拦住我的去路，问你最近怎么没来玩。',
 'Come over after dark. The ghosts are making popcorn.|天黑以后来吧，小幽灵们正在做爆米花。');

add('day-of-the-dead','11-01','tradition','Día de los Muertos|亡灵节','Día de los/Muertos','plum','marigoldPath ofrenda panMuerto',
 'On November 1 and 2, many Mexican families remember loved ones with ofrendas, marigolds and favorite foods. Share a memory by name.|11 月 1 日和 2 日，许多墨西哥家庭用纪念祭台、万寿菊和喜爱的食物缅怀亲人。写下一个名字和一段回忆。',
 'I put marigolds by the photograph and remembered how much we all laughed that day.|把万寿菊放在照片旁，又想起那天我们笑得有多开心。',
 'Tonight I’m telling the little ones a story I hope they’ll pass on.|今晚要给孩子们讲一个故事，希望他们也一直讲下去。',
 'The smell of warm bread brought a whole kitchen full of memories back to me.|热面包的香气，把满厨房的记忆都带回来了。');

add('election-day','11-02','community','Election Day|选举日','Election/Day','navy','ballotBox votePin mailbox',
 'State and local election schedules vary. Thank a poll worker or offer a ride, and check your local election office for voting details.|各州与地方的选举安排不同。可以向投票站工作人员道谢，或帮朋友安排出行。投票信息请查当地选举机构。',
 'Thank you for helping our neighbors make their voices heard.|谢谢你，让邻居们的声音有机会被听见。',
 'I’m heading to the polls. Let me know if you’d like a ride.|我要去投票站了。需要搭车的话告诉我。',
 'Thanks for keeping the line moving and greeting every voter with patience.|谢谢你维持秩序，也耐心地接待每一位选民。');

add('veterans-day','11-11','federal','Veterans Day|退伍军人节','Thank you,/Veterans','navy','serviceStar serviceHat homecoming',
 'On November 11, thank a veteran for their service. Make the note personal and leave room for whatever the day means to them.|11 月 11 日向退伍军人致谢。说一件具体的事，也尊重他们各自对这一天的感受。',
 'Thank you for your service. I’m grateful for the example you’ve set for our family.|感谢你的服役，也感谢你为家人树立的榜样。',
 'I’m thinking of you and the people you served alongside today.|今天想起你，也想起与你一起服役的伙伴们。',
 'I’d love to buy you a cup of coffee this week. No speeches, just us.|这周想请你喝杯咖啡。不用致辞，就我们聊聊。');

add('friendsgiving','11','family','Friendsgiving|好友感恩聚餐','Happy/Friendsgiving','saffron','potluck placeCards cocoaMugs',
 'Choose your own date in November. Tell friends when to come over and which dish you’ll have waiting.|十一月选个大家都方便的日子，告诉朋友们几点来，还有哪道菜在等着他们。',
 'I’ve got the big pot and the extra chairs. Bring your appetite and your best story.|大锅和备用椅子都准备好了。带上好胃口和最精彩的故事来吧。',
 'Your name is on the seat next to mine. Happy Friendsgiving!|我旁边的座位写上了你的名字。好友感恩节快乐！',
 'We found family in each other, one crowded table at a time.|在一次次挤满人的餐桌旁，我们成了彼此的家人。');

add('thanksgiving','11-25','federal','Thanksgiving|感恩节','Happy/Thanksgiving','pumpkin','pumpkinPie harvest turkey',
 'On the fourth Thursday in November, tell someone exactly what you’re grateful for. A detail from your last meal together makes a good first line.|十一月第四个星期四，说说为什么感谢一个人。从上次一起吃饭时的一个细节写起吧。',
 'I’m thankful for the way you always make room for one more person and one more slice of pie.|谢谢你，总能为多一个人和多一块派腾出位置。',
 'Of all the good things this year brought me, I’m most grateful for time with you.|今年有那么多好事，最感恩的是能和你一起度过的时光。',
 'I promised a short toast, so here it is. I’m thankful for you.|我答应只说一句祝酒词。谢谢有你。');

add('native-american-heritage-day','11-26','tradition','Native American Heritage Day|美国原住民文化遗产日','Native American/Heritage Day','lagoon','openPages landscape languageSeed',
 'The Friday after Thanksgiving is a time to recognize Native histories and contemporary cultures. Consider a reading or exhibit by a Native creator.|感恩节后的星期五，了解美国原住民族的历史与当代文化。可以从原住民创作者的书或展览开始。',
 'The book you recommended led me to a whole shelf of new voices. Thank you.|你推荐的那本书，让我认识了整整一书架的新声音。谢谢你。',
 'Would you like to visit the community exhibition with me this weekend?|周末愿意和我一起去看社区展览吗？',
 'Thank you for the care you put into teaching the next generation.|谢谢你为教导下一代付出的心力。');

add('christmas-eve','12-24','family','Christmas Eve|平安夜','Christmas/Eve','indigo','stocking snowyWindow bells',
 'The quiet night before Christmas is a good time for a bedtime wish, a note to travelers or a family invitation.|圣诞节前的夜晚，送一句睡前祝福，问候还在旅途中的人，或邀请家人团聚。',
 'One more sleep. I hope there’s a little magic tucked into the toe of your stocking.|再睡一晚。愿你的袜尖里藏着一点魔法。',
 'The light is on in the window. Take your time and get here safely.|窗边的灯亮着呢。路上慢慢来，平安到家。',
 'I can almost hear the bells from our old neighborhood tonight.|今夜，我仿佛又听见老街区的钟声。');

add('hanukkah','12-24','faith','Hanukkah|光明节','Happy/Hanukkah','indigo','hanukkiah dreidel sufganiyot',
 'The eight nights of Hanukkah begin at sundown. Send a first-night greeting or invite someone over for a game of dreidel.|光明节从日落开始，共八个夜晚。送上第一夜的问候，或邀请朋友一起玩陀螺。',
 'As the candles grow brighter each night, may your home grow warmer. Happy Hanukkah!|愿烛光一夜比一夜明亮，家中一夜比一夜温暖。光明节快乐！',
 'The dreidel is ready and I’ve saved you a little pile of gelt.|陀螺已经备好，也给你留了一小堆金币巧克力。',
 'I hope the jelly stays in the doughnut this year. I saved you the first one.|希望今年果酱能乖乖待在甜甜圈里。第一个留给你了。');

add('christmas','12-25','federal','Christmas|圣诞节','Merry/Christmas','emerald','stocking snowyWindow bells',
 'Send an illustrated card in a sealed envelope, or open a set and write a different note to each person.|送出火漆信封里的手绘卡，也可以打开整盒，为每个人写一句不同的祝福。',
 'Merry Christmas from our home to yours.|祝你和家人圣诞快乐。',
 'I’m saving you a spot near the tree.|树旁给你留了位置。',
 'May your Christmas be warm and bright.|愿你的圣诞温暖明亮。');

add('kwanzaa','12-26','tradition','Kwanzaa|宽扎节','Joyous/Kwanzaa','emerald','kinara unityCup harvestBasket',
 'From December 26 to January 1, Kwanzaa celebrates African American culture through seven principles. Begin with Umoja, or unity.|12 月 26 日到 1 月 1 日，宽扎节以七项原则庆祝非裔美国文化。第一项是团结。',
 'May each candle remind us of a promise we can keep to our community.|愿每一支蜡烛都提醒我们，向社区许下一个可以兑现的承诺。',
 'For Umoja, I’m grateful for the way you bring our family together.|在纪念团结的这一天，谢谢你让全家凝聚在一起。',
 'Wishing you a joyful Kwanzaa and a harvest we can all share.|愿你宽扎节快乐，也愿我们共享丰收。');

add('new-years-eve','12-31','family','New Year’s Eve|跨年夜','Until/Midnight','midnight','timeBall toast countdown',
 'Before midnight on December 31, send one favorite memory of the year or an invitation to count down together.|12 月 31 日午夜前，送出一段最难忘的年度回忆，或邀请朋友一起倒数。',
 'When the ball drops tonight, I’ll be remembering the best part of my year. You.|今晚水晶球落下时，我会想起今年最美好的部分。是你。',
 'A toast to all the days we didn’t know would turn into our favorite stories.|敬那些当时平凡、后来却成了最爱故事的日子。',
 'Meet me at ten seconds to midnight. I want to count down with you.|午夜前十秒来找我，想和你一起倒数。');

const aliases={
 'new-year':'january new year 1 jan 元旦','valentines-day':'love valentine galentine couple romance 友情 爱情',
 'mlk-day':'birthday martin luther king jr civil rights service 马丁路德金',
 'presidents-day':'president washington birthday 华盛顿诞辰','fourth-of-july':'july 4 independence day fourth 4th of july USA 国庆',
 'st-patricks-day':'saint patrick shamrock Irish ireland 爱尔兰',
 'lunar':'chinese new year lunar new year spring festival paper cut year of the goat 农历新年 过年 剪纸 羊年',
 'day-of-the-dead':'day of the dead dia de muertos 亡灵节','mardi-gras':'fat tuesday shrove tuesday carnival',
 'pride':'pride lgbtq rainbows','diwali':'deepavali lights','hanukkah':'chanukah hanukah jewish lights',
 'easter':'easter sunday resurrection bunny chick eggs lily 耶稣 彩蛋 小兔 百合 春日',
 'patriot-day':'9/11 september 11 911 remembrance','veterans-day':'veteran armistice',
 'thanksgiving':'gratitude thanks turkey family harvest 感谢','christmas':'christmas xmas santa blind box 盲盒',
 'mothers-day':'mom mum mama 母亲 妈妈','fathers-day':'dad papa 爸爸',
 'eid-al-fitr':'sugar feast islam muslim','eid-al-adha':'sacrifice islam muslim','ramadan':'fasting iftar muslim',
 'mid-autumn-festival':'mooncake festival autumn 中秋 月饼','new-years-eve':'nye countdown ball drop 跨年 倒数'
};
const sunsets=new Set(['passover','rosh-hashanah','yom-kippur','hanukkah']);
const tentative=new Set(['ramadan','eid-al-adha','eid-al-fitr']);
const months='January February March April May June July August September October November December'.split(' ');
function when(item,short=false){
 const values=item.date.split('-').map(Number);
 const y=values.length===3?values.shift():year;
 const [month,day]=values;
 const suffix=sunsets.has(item.id)?[' at sundown','日落起']:tentative.has(item.id)?[' (est.)','前后']:['',''];
 const m=months[month-1],en=(short?m.slice(0,3):m)+(day?' '+day:'')+(item.id==='day-of-the-dead'?'–2':'');
 const cn=month+'月'+(day?day+(item.id==='day-of-the-dead'?'–2':'')+'日':'');
 return short?[en+(y===year?'':' · '+y),(y===year?'':y+'年')+cn]:[en+(day?', ':' ')+y+suffix[0],y+'年'+cn+suffix[1]];
}
for(const event of events){
 event.aliases=aliases[event.id]||'';
 event.month=Number(event.date.replace(/^\d{4}-/,'').split('-')[0]);
}
// Month-long observances start before dated entries. Show future cycles last.
const calendarKey=e=>/^\d{4}-/.test(e.date)?e.date:year+'-'+e.date;
events.sort((a,b)=>calendarKey(a).localeCompare(calendarKey(b)));
const pages=events.filter(e=>!e.special);
module.exports={year,groups,events,pages,indexPath,when,months,tentative,sunsets};
