import {isStandardEmoji} from './emoji-unicode.mjs';
// A local, ordered multilingual emoji grammar; no network, language detection,
// invented narrative or arbitrary text transport. Longer phrases beat words.
const entries=[];
const add=(words,...icons)=>{for(const word of words.split('|'))if(word)entries.push({word:word.toLowerCase(),icons})};
add('非黑即白|black and white thinking|black or white|todo o nada|白か黒か|schwarz weiß denken','⚫','↔️','⚪','🚫','🌈');
add('我想你|我好想你|i miss you|te extraño|会いたい|보고 싶어|tu me manques|ich vermisse dich','🙋','🥺','👉');
add('我爱你|i love you|te quiero|te amo|愛してる|사랑해|je t’aime|ich liebe dich','🙋','❤️','👉');
add('你好吗|how are you|cómo estás|お元気ですか|잘 지내|comment ça va|wie geht es dir','👉','😊','❓');
add('早上好|good morning|buenos días|おはよう|좋은 아침|bonjour|guten morgen','☀️','👋');
add('晚安|good night|buenas noches|おやすみ|잘 자|bonne nuit|gute nacht','🌙','😴');
add('圣诞快乐|merry christmas|feliz navidad|メリークリスマス|메리 크리스마스|joyeux noël|frohe weihnachten','🎄','😊');
add('祝你|祝您|祝愿你|祝福你|wish you|wishing you|te deseo|les deseo|あなたに願う|je te souhaite|ich wünsche dir','🙏','👉');
add('祝愿|祝福|祝|best wishes|blessings|bendiciones|祝福|bénédictions|segen','🙏','💖');
add('幸福|happiness|felicidad|幸せ|행복|bonheur|glück','😊','💖');
add('平安|平安无事|peace|paz|平和|평화|paix|frieden','🕊️');
add('万事如意|心想事成|梦想成真|dreams come true|que tus sueños se cumplan|夢が叶う','💭','✨','✅');
add('好运|good luck|buena suerte|幸運|행운|bonne chance|viel glück','🍀');
add('新年快乐|happy new year|feliz año nuevo|あけましておめでとう|새해 복 많이|bonne année|frohes neues jahr','🎉','🆕','😊');
add('生日快乐|happy birthday|feliz cumpleaños|お誕生日おめでとう|생일 축하|joyeux anniversaire|alles gute zum geburtstag','🎂','🎉');
add('谢谢|感谢|thank you|thanks|gracias|ありがとう|감사합니다|merci|danke','🙏','❤️');
add('对不起|抱歉|sorry|lo siento|ごめん|미안해|désolé|entschuldigung','😔','🙏');
add('不想|不要|不愿|do not want|don’t want|don\'t want|no quiero|ほしくない|싫어|je ne veux pas|ich will nicht','🚫','💭');
add('不喜欢|不爱|dislike|do not like|don’t like|don\'t like|no me gusta|嫌い|싫어해|je n’aime pas|mag nicht','🚫','❤️');
add('没有|不是|不能|不要|不|没|never|not|no|cannot|can\'t|nunca|sin|ない|ません|아니|ne pas|nicht|kein','🚫');
add('但是|但|不过|然而|可是|but|however|pero|しかし|でも|하지만|mais|aber','⚖️');
add('因为|由于|because|porque|なぜなら|ので|왜냐하면|parce que|weil','⬅️');
add('所以|因此|therefore|so|por eso|だから|그래서|donc|deshalb','➡️');
add('或者|还是|or|o bien|または|또는|ou|oder','↔️');
add('如果|假如|if|si|もし|만약|wenn','❔','➡️');
add('也|而且|和|与|及|also|and|además|そして|그리고|et|und','➕');
add('今天|今日|today|hoy|今日|오늘|aujourd’hui|heute','📅');
add('明天|明日|tomorrow|mañana|明日|내일|demain|morgen','📅','➡️');
add('昨天|昨日|yesterday|ayer|昨日|어제|hier|gestern','⬅️','📅');
add('现在|此刻|now|ahora|今|지금|maintenant|jetzt','⏰');
add('早晨|早上|morning|la mañana|朝|아침|matin|morgens','☀️');
add('晚上|夜晚|tonight|night|noche|夜|밤|nuit|abend','🌙');
add('以前|过去|before|past|antes|以前|옛날|avant|früher','⬅️');
add('以后|未来|later|future|después|未来|미래|plus tard|später','➡️');
add('永远|forever|siempre|永遠|영원히|toujours|für immer','♾️');
add('每一天|每天|every day|cada día|毎日|매일|chaque jour|jeden tag','📅','🔁');
add('我们|咱们|we|us|nosotros|私たち|우리|nous|wir','👥');
add('我|本人|i|me|yo|私|僕|나|저|je|moi|ich','🙋');
add('你们|you all|ustedes|皆さん|여러분','👉','👥');
add('你|您|you|tú|usted|あなた|君|너|vous|tu|du','👉');
add('他|她|他们|she|he|they|él|ella|彼女|彼|그녀|il|elle|sie|er','🧑');
add('一起|together|juntos|一緒|같이|ensemble|zusammen','🤝');
add('和朋友一起|和朋友|with friends|con amigos|友達と一緒|친구와','🤝','👫');
add('和家人一起|和家人|with family|con la familia|家族と一緒','🤝','👨‍👩‍👧‍👦');
add('朋友|闺蜜|好友|friend|friends|bestie|amigo|amiga|友達|친구|ami|amie|freund','👫');
add('家人|家庭|family|familia|家族|가족|famille|familie','👨‍👩‍👧‍👦');
add('妈妈|母亲|mom|mum|mother|mamá|madre|母|お母さん|엄마|maman|mutter','👩');
add('爸爸|父亲|dad|father|papá|padre|父|お父さん|아빠|papa|vater','👨');
add('孩子|小孩|child|kid|niño|niña|子供|子ども|아이|enfant|kind','🧒');
add('爷爷|外公|祖父|grandpa|abuelo|おじいさん|할아버지|grand-père|opa','👴');
add('奶奶|外婆|祖母|grandma|abuela|おばあさん|할머니|grand-mère|oma','👵');
add('想要|想|希望|愿望|愿|want|hope|wish|would like|quiero|espero|deseo|欲しい|願う|したい|원해|싶어|je veux|j’espère|möchte|wünsche','💭');
add('喜欢|爱|like|love|me gusta|amor|好き|愛|좋아|aime|liebe|mag','❤️');
add('想念|怀念|miss|extrañar|恋しい|그리워|manquer|vermissen','🥺');
add('看见|看到|看看|看|see|look|watch|ver|mirar|見る|見た|보다|voir|sehen','👀');
add('听见|听|listen|hear|escuchar|oír|聞く|듣다|écouter|hören','👂');
add('说话|聊天|说|告诉|talk|say|tell|chat|hablar|decir|話す|言う|말하다|parler|dire|sagen','🗣️');
add('写信|写下|写|write|escribir|書く|쓰다|écrire|schreiben','✍️');
add('寄信|送信|发送|寄给|send|enviar|送る|보내다|envoyer|senden','💌','➡️');
add('收到|接到|receive|recibir|受け取る|받다|recevoir|bekommen','📬');
add('买|购买|buy|purchase|comprar|買う|사다|acheter|kaufen','🛒');
add('送礼物|礼物|gift|present|regalo|プレゼント|선물|cadeau|geschenk','🎁');
add('去|前往|go|going|head to|ir|行く|가다|aller|gehen','➡️');
add('来|过来|come|venir|来る|오다|venir|kommen','⬅️');
add('走路|散步|walk|caminar|散歩|歩く|걷다|marcher|spazieren','🚶');
add('跑步|奔跑|run|correr|走る|달리다|courir|laufen','🏃');
add('吃饭|吃|eat|comer|食べる|먹다|manger|essen','🍽️');
add('喝|drink|beber|飲む|마시다|boire|trinken','🥤');
add('睡觉|睡眠|sleep|dormir|寝る|眠る|자다|dormir|schlafen','😴');
add('做梦|梦想|dream|sueño|夢|꿈|rêve|traum','💭','✨');
add('玩|游戏|play|game|jugar|遊ぶ|게임|jouer|spielen','🎮');
add('工作|上班|work|trabajo|仕事|일|travail|arbeit','💼');
add('学习|读书|study|read|estudiar|本を読む|勉強|공부|étudier|lernen','📚');
add('等|等待|wait|esperar|待つ|기다리다|attendre|warten','⏳');
add('帮助|帮忙|help|ayudar|助ける|돕다|aider|helfen','🤝');
add('拥抱|抱抱|hug|abrazo|ハグ|抱きしめる|안아|câlin|umarmen','🤗');
add('亲亲|亲吻|kiss|beso|キス|뽀뽀|bisou|kuss','😘');
add('旅行|旅游|vacation|travel|viaje|旅行|여행|voyage|reise','🧳');
add('家|回家|home|hogar|家|집|maison|zuhause','🏠');
add('学校|school|escuela|学校|학교|école|schule','🏫');
add('医院|hospital|病院|병원|hôpital|krankenhaus','🏥');
add('海边|海滩|beach|playa|海辺|ビーチ|해변|plage|strand','🏖️');
add('大海|海洋|sea|ocean|mar|海|바다|mer|meer','🌊');
add('雪|snow|nieve|雪|눈|neige|schnee','❄️');
add('下雨|雨|rain|lluvia|雨|비|pluie|regen','🌧️');
add('晴天|太阳|sunny|sun|sol|晴れ|太陽|태양|soleil|sonne','☀️');
add('山|mountain|montaña|山|산|montagne|berg','🏔️');
add('圣诞|christmas|navidad|クリスマス|크리스마스|noël|weihnachten','🎄');
add('圣诞老人|santa claus|santa|papá noel|サンタ|산타|père noël|weihnachtsmann','🎅');
add('小熊|泰迪熊|teddy bear|oso de peluche|くまのぬいぐるみ|곰 인형|ours en peluche|teddybär','🧸');
add('小狗|狗狗|狗|puppy|dog|perro|犬|강아지|chien|hund','🐶');
add('小猫|猫咪|猫|kitten|cat|gato|猫|고양이|chat|katze','🐱');
add('薯条|fries|patatas fritas|ポテト|감자튀김|frites|pommes','🍟');
add('鳄鱼|crocodile|cocodrilo|ワニ|악어','🐊');
add('面包脑袋|bread head|cabeza de pan|パン頭','🍞','🧠');
add('手机|phone|móvil|スマホ|휴대폰|téléphone|handy','📱');
add('游戏机|game console|consola|ゲーム機|게임기','🎮');
add('蛋糕|cake|pastel|ケーキ|케이크|gâteau|kuchen','🍰');
add('咖啡|coffee|café|コーヒー|커피|kaffee','☕');
add('巧克力|chocolate|チョコ|초콜릿|chocolat|schokolade','🍫');
add('晚餐|大餐|dinner|feast|cena|ディナー|저녁 식사|dîner|abendessen','🍽️');
add('钱|money|dinero|お金|돈|argent|geld','💰');
add('书|book|libro|本|책|livre|buch','📚');
add('车|汽车|car|coche|車|자동차|voiture|auto','🚗');
add('开心|快乐|高兴|happy|joy|feliz|嬉しい|행복|heureux|glücklich','😊');
add('难过|伤心|sad|unhappy|triste|悲しい|슬퍼|triste|traurig','😢');
add('生气|愤怒|angry|mad|enojado|怒る|화나|fâché|wütend','😠','💢');
add('孤单|孤独|lonely|solo|寂しい|외로워|seul|einsam','🥺');
add('惊喜|惊讶|surprised|surprise|sorpresa|驚き|놀라|surpris|überrascht','😲');
add('害怕|担心|scared|afraid|worry|miedo|怖い|걱정|peur|angst','😟');
add('困|睡意|犯困|瞌睡|想睡觉|sleepy|drowsy|眠い|졸려|졸리|졸린|졸려요|졸립니다','😴');
add('累|疲劳|疲惫|tired|exhausted|cansado|cansada|疲れた|疲れている|피곤|피곤해|fatigué|fatiguée|müde','😩');
add('饿|餓|饥饿|hungry|hambriento|hambrienta|お腹が空く|お腹すいた|배고파|faim|hungrig','🍽️','😋');
add('渴|口渴|thirsty|sediento|sedienta|喉が渇く|목말라|soif|durstig','🥤');
add('冷|寒冷|cold|frío|fría|寒い|추워|froid|kalt','🥶');
add('热|熱|炎热|hot|calor|暑い|더워|chaud|heiß','🥵');
add('疼|痛|痛苦|hurt|pain|duele|痛い|아파|douleur|schmerz','🤕');
add('饱|饱了|full|lleno|llena|お腹いっぱい|배불러','🍽️','✅');
add('想睡|要睡|go to sleep|go to bed|acostarse|寝たい|자고 싶어','🛌','😴');
add('hungry yet|tienes hambre|tu as faim|hast du hunger','👉','🍽️','❓');
add('tienes sueño|as-tu sommeil|tu as sommeil','👉','😴');
add('tengo sueño|j’ai sommeil|j’ai sommeil|ich bin schläfrig','🙋','😴');
add('no tienes sueño|tu n’as pas sommeil|tu n’as pas sommeil','👉','🚫','😴');
add('眠くない|眠くありません|졸리지 않아|안 졸려|not sleepy','🚫','😴');
add('졸린가요|졸리니|졸려요','😴');
add('疲れていない|疲れてない|안 피곤해|not tired','🚫','😩');
add('estás cansado|estás cansada|bist du müde|es-tu fatigué|es-tu fatiguée','👉','😩');
add('tengo hambre|j’ai faim|j’ai faim|ich habe hunger','🙋','🍽️');

add('好笑|哈哈|lol|funny|jaja|笑|ㅋㅋ|drôle|lustig','😂');
add('健康|health|salud|健康|건강|santé|gesundheit','💪');
add('平安|和平|peace|paz|平和|평화|paix|frieden','🕊️');
add('太|非常|特别|很|really|very|so much|muy|とても|정말|très|sehr','❗');
add('高高大大|高大|tall|alto|背が高い|키가 큰|grand|groß','📏','⬆️');
add('大|big|large|grande|大きい|크다|grand|groß','⬆️');
add('小|small|little|pequeño|小さい|작다|petit|klein','⬇️');
add('红色|红|red|rojo|赤|빨강|rouge|rot','🔴');
add('绿色|绿|green|verde|緑|초록|vert|grün','🟢');
add('蓝色|蓝|blue|azul|青|파랑|bleu|blau','🔵');
add('黑色|黑|black|negro|黒|검정|noir|schwarz','⚫');
add('白色|白|white|blanco|白|하양|blanc|weiß','⚪');
add('仿佛|好像|似乎|seems|as if|parece|ような|것 같다|semble|scheint','🤔');
add('词语|单词|词|word|palabra|言葉|단어|mot|wort','📝');
add('对|正确|right|correct|sí|正しい|맞아|vrai|richtig','✅');
add('错|错误|wrong|incorrect|mal|間違い|틀려|faux|falsch','❌');
add('你好|嗨|hello|hi|hey|hola|こんにちは|안녕|salut|hallo','👋');
add('再见|拜拜|bye|goodbye|adiós|さよなら|안녕히|au revoir|tschüss','👋');
add('一|one|uno|一つ|하나|un|eins','1️⃣');add('两|二|two|dos|二つ|둘|deux|zwei','2️⃣');
// Abstract language: retain concepts, modifiers, relations and judgments
// instead of inventing a concrete Christmas scene.
add('设计|设计方案|design|designing|diseño|デザイン|설계|gestaltung|conception','🎨','📏');
add('基本|基础|fundamental|basics|basic|base|básico|基礎|基本|기본|grundlage','🔹','🔑');
add('原则|原理|principle|principles|principio|原則|原理|원칙|principe|prinzip','📖','✅');
add('理论|theory|theories|teoría|理論|이론|théorie|theorie','💭','📖');
add('概念|concept|concepts|concepto|概念|개념|concept|begriff','💭','📝');
add('知识|knowledge|conocimiento|知識|지식|connaissance|wissen','🧠','📚');
add('思考|思维|think|thinking|pensar|思考|考える|생각|penser|denken','🧠','💭');
add('逻辑|logic|logical|lógica|論理|논리|logique|logik','🧠','➡️');
add('方法|方式|method|approach|método|方法|방식|méthode|methode','📖','➡️');
add('理解|懂|understand|comprehend|entender|理解|わかる|이해|comprendre|verstehen','🧠','✅');
add('表达|express|expression|expresar|表現|표현|exprimer|ausdrücken','💬','➡️');
add('分析|analysis|analyze|analizar|分析|분석|analyse|analysieren','🧠','📏');
add('比较|对比|compare|comparison|comparar|比較|비교|comparer|vergleichen','⚖️','↔️');
add('优化|改进|improve|optimize|mejorar|改善|改善する|개선|améliorer|verbessern','✅','⬆️');
add('改变|修改|change|modify|cambiar|変える|변경|changer|ändern','🔁');
add('问题|question|problem|pregunta|problema|問題|質問|문제|problème|frage','❓');
add('答案|回答|answer|reply|respuesta|答え|回答|답변|réponse|antwort','💬','✅');
add('建议|advice|suggestion|consejo|提案|조언|conseil|rat','💬','💡'.replace('💡','✨'));
add('选择|select|choose|choice|elegir|選ぶ|選択|선택|choisir|wählen','👉','✅');
add('确认|确定|confirm|sure|confirmar|確認|확인|confirmer|bestätigen','✅');
add('不确定|uncertain|not sure|unsure|no estoy seguro|不確か|불확실|incertain|unsicher','❔','🤔');
add('可能|也许|maybe|perhaps|possible|quizás|posible|かもしれない|아마|peut-être|vielleicht','🤔','❔');
add('一定|必须|必需|must|required|debe|必ず|必要|반드시|doit|muss','❗','✅');
add('需要|need|necesito|必要|필요|besoin|brauche','🙏');
add('应该|should|debería|べき|해야|devrait|sollte','👉','✅');
add('可以|能够|can|able|puede|できる|할 수|peut|kann','✅');
add('为什么|why|por qué|なぜ|왜|pourquoi|warum','❓','🤔');
add('怎么样|怎么|如何|how|cómo|どう|어떻게|comment|wie','❓','➡️');
add('是什么|什么|what|qué|何|무엇|quoi|was','❓');
add('谁|who|quién|誰|누구|qui|wer','❓','🧑');
add('哪里|哪儿|where|dónde|どこ|어디|où|wo','❓','🏠');
add('什么时候|when|cuándo|いつ|언제|quand|wann','❓','⏰');
add('多少|how many|how much|cuánto|いくつ|얼마|combien|wie viel','❓','📏');
add('每个|每一|each|every|cada|各|매|chaque|jeder','🔁','1️⃣');
add('所有|全部|全都|all|everything|todos|全て|모두|tout|alles','💯');
add('没有任何|none|nothing|nada|何もない|아무것도|rien|nichts','0️⃣','🚫');
add('更多|more|más|もっと|더|plus|mehr','➕','⬆️');
add('更少|less|menos|少なく|덜|moins|weniger','➖','⬇️');
add('很多|大量|many|much|muchos|たくさん|많이|beaucoup|viel','⬆️','➕');
add('一点|少量|a little|a bit|un poco|少し|조금|un peu|ein bisschen','⬇️','🔹');
add('最大|最高|largest|highest|máximo|最大|최대|maximum|größte','⬆️','💯');
add('不同|different|difference|diferente|違う|다르다|différent|anders','↔️','🚫');
add('相同|一样|same|equal|igual|同じ|같다|même|gleich','↔️','✅');
add('之前|先前|earlier|previous|previously|antes|以前|이전|auparavant|vorher','⬅️','⏰');
add('之后|随后|接着|after|next|then|después|その後|그 다음|ensuite|danach','➡️','⏰');
add('第一|first|primero|最初|첫 번째|premier|erste','1️⃣');
add('第二|second|segundo|二番目|두 번째|deuxième|zweite','2️⃣');
add('最后|finally|last|finalmente|最後|마지막|enfin|zuletzt','➡️','✅');
add('建立|构建|制作|make|create|build|crear|作る|만들다|créer|bauen','🛠️'.replace('🛠️','✍️'),'➕');
add('删掉|删除|移除|delete|remove|eliminar|削除|삭제|supprimer|löschen','❌','➖');
add('增加|添加|add|increase|añadir|追加|추가|ajouter|hinzufügen','➕');
add('减少|降低|reduce|decrease|reducir|減らす|줄이다|réduire|reduzieren','➖','⬇️');
add('准确|精确|exact|accurate|preciso|正確|정확|précis|genau','📏','✅');
add('错误|不准确|inaccurate|incorrect|inexacto|不正確|부정확|inexact|ungenau','📏','❌');
add('简单|easy|simple|fácil|簡単|간단|simple|einfach','🔹','✅');
add('复杂|complex|complicated|complejo|複雑|복잡|complexe|komplex','🧠','↔️');
add('困难|difficult|difícil|難しい|어렵다|difficile|schwierig','🧠','💪');
add('真相|事实|真实|truth|fact|real|verdad|事実|사실|vérité|wahrheit','✅','👀');
add('假装|虚假|fake|pretend|falso|偽物|가짜|faux|falsch','❌','👀');
add('重要|important|importante|重要|중요|important|wichtig','❗','⭐');
add('名字|名称|name|nombre|名前|이름|nom|name','📝');
add('文字|文本|text|words|texto|文字|텍스트|texte|text','📝','💬');
add('语言|language|idioma|言語|언어|langue|sprache','💬','🌈');
add('翻译|转译|translate|translation|traducir|翻訳|번역|traduire|übersetzen','💬','🔁');
add('表情|emoji|emojis|絵文字|이모지','😀');
add('意思|含义|meaning|significado|意味|뜻|sens|bedeutung','💬','🧠');
add('字数|词数|word count|character count|número de palabras|文字数|글자 수','📝','📏');
add('匹配|配对|match|matching|emparejar|マッチ|매칭|correspondance|passen','🤝','✅');
add('不匹配|对不上|mismatch|does not match|no coincide|一致しない|맞지 않아','↔️','❌');
add('发送|寄出|send|sent|enviar|送信|보내기|envoyer|senden','💌','➡️');
add('陌生人|stranger|unknown person|desconocido|知らない人|낯선 사람|inconnu|fremder','🧑','❔');
add('认识|见面|meet|conocer|会う|만나다|rencontrer|treffen','🤝');
add('我知道|i know|lo sé|知っている|알아|je sais|ich weiß','🙋','🧠','✅');
add('记得|remember|recordar|覚える|기억|souvenir|erinnern','🧠','✅');
add('忘记|forget|olvidar|忘れる|잊다|oublier|vergessen','🧠','❌');
add('开心地|happily|felizmente|楽しく|즐겁게','😊');
add('慢慢|缓慢|slowly|lento|ゆっくり|천천히|lentement|langsam','⏳');
add('快点|迅速|quickly|fast|rápido|早く|빨리|vite|schnell','⚡');
add('大约|大概|approximately|about|aproximadamente|約|약|environ|ungefähr','📏','❔');
add('公式|formula|fórmula|公式|공식|formule|formel','📝','➡️','✅');
add('不好|not good|bad|malo|良くない|안 좋아|mauvais|schlecht','🚫','✅');
add('好|good|bien|良い|좋아|bon|gut','✅');
add('未知|unknown|desconocido|未知|알 수 없음|inconnu|unbekannt','❔');
add('保留|保住|keep|retain|preserve|guardar|維持|유지|garder|behalten','🔒'.replace('🔒','📦'),'✅');
add('都要|全部需要|need all|todo necesario|全て必要','💯','🙏');
add('抽象|abstract|abstracto|抽象|추상|abstrait|abstrakt','💭','🔹');
add('具体|concrete|specific|concreto|具体|구체적|concret|konkret','👉','📏');
add('整理|组织|organize|ordenar|整理|정리|organiser|organisieren','📦','✅');
add('细节|detail|details|detalle|詳細|세부|détail|detail','🔹','👀');
add('精确|精细|precise|detailed|preciso|精密|정밀|précis|präzise','📏','✅');

add('我的臭袜子呢|我臭袜子呢|我的臭袜子在哪里|where is my smelly sock|where are my smelly socks|dónde está mi calcetín apestoso|くさい靴下はどこ','🙋','🧦','💨','❓');
add('臭袜子|臭襪子|smelly sock|stinky sock|smelly socks|stinky socks|calcetín apestoso|くさい靴下|냄새 나는 양말','🧦','💨');
add('袜子|襪子|sock|socks|calcetín|calcetines|靴下|양말|chaussette|socke','🧦');
add('臭味|臭|臭臭|发臭|stink|stinky|smelly|bad smell|apestoso|くさい|냄새|puant|stinken','💨','🤢');
add('香味|香|好香|fragrant|smells good|fragancia|いい匂い|향기','🌸','👃');
add('洗袜子|洗衣服|do laundry|wash socks|lavar ropa|洗濯|빨래','🧦','🧼','🫧');
add('洗澡|洗一洗|清洗|wash|clean|bath|shower|lavar|baño|お風呂|洗う|씻다','🧼','🫧');
add('脏|髒|dirty|sucio|汚い|더러워','🦠','🤢');
add('干净|乾淨|clean|limpio|きれい|깨끗','🫧','✨');
add('在哪里|在哪儿|在哪|哪儿去了|去哪里了|where is|where are|dónde está|どこに|어디에','❓','📍');
add('你在哪|你在哪里|where are you|dónde estás|どこにいる|어디야','👉','📍','❓');
add('你呢|and you|what about you|y tú|あなたは|너는','👉','❓');
add('在吗|在不在|are you there|estás ahí|いる|있어','👉','❓');
add('找不到|不见了|丢了|lost|missing|can’t find|perdido|なくした|없어졌어','🔍','❌');
add('找|寻找|搜索|look for|search|find|buscar|探す|찾다','🔍');
add('谁的|whose|de quién|誰の|누구의','❓','🧑');
add('你的|your|your own|tu|あなたの|너의','👉');
add('我的|my|mine|mi|私の|내','🙋');
add('爸爸的|dad’s|father’s|de papá|お父さんの|아빠의','👨');
add('味道|气味|smell|scent|odor|olor|匂い|냄새','👃');
add('眼睛|eye|eyes|ojos|目|눈','👀');
add('鼻子|nose|nariz|鼻|코','👃');
add('嘴巴|嘴|mouth|boca|口|입','👄');
add('脚|足|feet|foot|pie|足|발','🦶');
add('拖鞋|鞋子|鞋|slippers|shoes|zapatillas|靴|신발','👟');
add('麦当劳|mcdonald’s|mcdonalds|mcdonald’s|マクドナルド|맥도날드','🍔','🍟');
add('海鸥|海鷗|seagull|gaviota|カモメ|갈매기','🐦','🌊');
add('驯鹿|馴鹿|reindeer|reno|トナカイ|순록','🦌');
add('圣诞树|聖誕樹|christmas tree|árbol de navidad|クリスマスツリー','🎄');
add('骨头|骨頭|bone|hueso|骨|뼈','🦴');
add('胡萝卜|carrot|zanahoria|にんじん|당근','🥕');
add('驯鹿雪橇|雪橇|sleigh|sled|trineo|そり','🛷');
add('臭死了|太臭了|好臭|so stinky|it stinks|qué asco|くさすぎる','🤢','💨','‼️');
add('好吃|美味|delicious|yummy|rico|美味しい|맛있어','😋','🍽️');
add('难吃|不好吃|tastes bad|rico no|まずい|맛없어','🤢','🍽️');
add('可爱|cute|adorable|lindo|かわいい|귀여워','🥰');
add('太可爱|so cute|muy lindo|かわいすぎる','🥰','💕');
add('好玩|有趣|fun|interesting|divertido|楽しい|재밌어','😄','✨');
add('没意思|无聊|boring|aburrido|つまらない|지루해','😑');
add('笑死|哈哈哈|笑死我了|lmao|hahaha|jajaja|爆笑|ㅋㅋㅋ','🤣');
add('你是谁|who are you|quién eres|誰ですか|누구세요','👉','❓','🧑');
add('叫什么|名字是什么|what is your name|cómo te llamas|名前は|이름이 뭐야','👉','📝','❓');
add('什么味道|what smell|qué olor|何の匂い','👃','❓');
add('能不能|可不可以|can you|could you|puedes|できますか|할 수 있어','❓','👉');
add('为什么呢|为啥|why though|por qué|なぜ|왜','🤔','❓');
add('一起玩|play together|jugar juntos|一緒に遊ぼう|같이 놀자','🤝','🎮');
add('送我|give me|dame|くれる|줘','🎁','➡️','🙋');
add('送你|for you|give you|para ti|あげる|줄게','🎁','➡️','👉');
add('钱|钞票|money|cash|dinero|お金','💵');
add('抱一下|抱抱|hug me|abrázame|ハグして|안아줘','🤗');
add('亲爱的|dear|darling|querido|大切な|자기야','💖');
add('不行|不可以|不准|not allowed|no way|no se puede|だめ|안 돼','🚫','❌');
add('别走|不要走|don’t go|no te vayas|行かないで|가지 마','🚫','🚶','🥺');
add('我来了|i’m here|i am here|aquí estoy|来たよ|왔어','🙋','📍');
add('我不知道|不知道|i don’t know|no sé|わからない|모르겠어','🤷','❓');
add('原来如此|明白了|got it|i see|entiendo|なるほど|알겠어','💡','✅');
add('真棒|太棒了|great|awesome|genial|すごい|대박','👍','🎉');
const numberIcons=['0️⃣','1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣'];
export const grammarAllowed=[...new Set([...entries.flatMap(e=>e.icons),...numberIcons,'❓','❗','‼️','⁉️','➡️','➖','💬','🔹','✨','🌈'])];
const latin=c=>!!c&&/[\p{Script=Latin}\p{N}]/u.test(c);
const neutral=/^(?:[\s,，、。.;；:："'“”‘’！？!?()（）\-–]+|(?:的|地|得|了|吗|呢|吧|啊|个|一位|只|把|被|着|过|是|在|有|跟|和|给|为|从|到|之|就|都|这个|那个|的确|将|与|中|边)+|(?:は|が|を|に|で|と|の|も|へ|です|ます|だ|よ|ね)+|(?:은|는|이|가|을|를|에|의|도|요)+|(?:a|an|the|to|at|of|in|on|is|are|am|was|were|be|for|with|my|your|some|this|that|it|as|de|el|la|los|las|un|una|en|con|por|para|es|está|y|le|les|des|du|une|au|à|dans|avec|sur|der|die|das|ein|eine|zum|zu|mit|von)\b)+$/iu;

const chineseQuestionMap=Object.fromEntries([
 ['是不是','是'],['要不要','想要'],['有没有','有'],['有沒有','有'],['能不能','能'],['可不可以','可以'],['会不会','会'],['會不會','会'],
 ['愿不愿意','愿意'],['願不願意','愿意'],['喜不喜欢','喜欢'],['喜不喜歡','喜欢'],['开不开心','开心'],['開不開心','开心'],
 ['高不高兴','高兴'],['高不高興','高兴'],['想不想要','想要'],['吃没吃','吃'],['吃沒吃','吃'],
 ['睡没睡','睡觉'],['睡沒睡','睡觉'],['去没去','去'],['来没来','来'],['來沒來','来'],
 ['吃了没','吃'],['吃饭了没','吃饭'],['吃飯了沒','吃饭'],['睡了没','睡觉'],['睡了沒','睡觉']
]);
// Construct valid positive-negative questions from known lexical units. This
// recognizes A不A and A不AB without confusing a genuine negative statement.
for(const {word} of entries){
 if(!/^\p{Script=Han}{1,4}$/u.test(word)||/[不没沒无無]/u.test(word))continue;
 chineseQuestionMap[word+'不'+word]=word;
 if(word.length>1)chineseQuestionMap[word[0]+'不'+word]=word;
}
const chineseQuestions=Object.keys(chineseQuestionMap).sort((a,b)=>b.length-a.length);
function normalizeChinese(clause){
 let question=false;
 for(const form of chineseQuestions)if(clause.includes(form)){
  clause=clause.split(form).join(chineseQuestionMap[form]);question=true;
 }
 if(/[呢吗嗎么麼][\s]*$/u.test(clause))question=true;
 return {text:clause,question};
}
function normalizeJapanese(clause){
 let question=/(?:ですか|ますか|ませんか|かな|でしょうか|だろうか|か)[\s]*$/u.test(clause);
 if(question)clause=clause.replace(/(?:でしょうか|だろうか|ですか|ますか|かな|か)[\s]*$/u,'');
 // ませんか is an actual negative polite form, keep its negation.
 else if(/ませんか$/u.test(clause))clause=clause.replace(/か$/u,'');
 return {text:clause,question};
}
function normalizeKorean(clause){
 const question=/(?:습니까|나요|까요|니|가요)[\s]*$/u.test(clause);
 if(question)clause=clause.replace(/(?:습니까|나요|까요|니|가요)[\s]*$/u,'');
 return {text:clause,question};
}
function normalizeLatin(clause){
 let question=/^\s*(?:am|is|are|was|were|do|does|did|have|has|had|can|could|would|will|should|don[’']t|doesn[’']t|isn[’']t|aren[’']t|can[’']t|won[’']t)\s+(?:i|you|he|she|we|they|it)\b/iu.test(clause)
  ||/^\s*(?:tienes|estás|eres|puedes|quieres|sabes|has|hay)\b/iu.test(clause)
  ||/^\s*(?:est-ce que|as-tu|es-tu|avez-vous|êtes-vous|bist du|hast du|magst du|kannst du|willst du)\b/iu.test(clause)
  ||/^\s*¿/u.test(clause);
 if(question){
  // Do/does/did are question auxiliaries, not negations or additional actions.
  clause=clause.replace(/^\s*(?:don[’']t|doesn[’']t|isn[’']t|aren[’']t|can[’']t|won[’']t)\s+(i|you|he|she|we|they|it)\b/iu,'$1 not');
  clause=clause.replace(/^\s*(?:do|does|did)\s+(?=(?:i|you|he|she|we|they|it)\b)/iu,'');
  clause=clause.replace(/\s+or not\s*$/iu,'');
 }
 return {text:clause,question};
}
export function normalizeQuestionSyntax(text){
 // Each clause is handled separately. Explicit punctuation is preserved;
 // inferred questions get a single question marker at the end of the clause.
 const chunks=text.split(/([,，、;；。.!！?？\n]+)/u);
 return chunks.map((clause,i)=>{
  if(i%2===1||!clause.trim())return clause;
  const result=/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(clause)?normalizeJapanese(clause):
    /\p{Script=Hangul}/u.test(clause)?normalizeKorean(clause):
    /\p{Script=Han}/u.test(clause)?normalizeChinese(clause):normalizeLatin(clause);
  const explicit=/[?？]/u.test(chunks[i+1]||'');
  return result.text+(result.question&&!explicit?'❓':'');
 }).join('');
}

export function translateGrammar(input,allowed,extra=[]){
 const raw=String(input??'').normalize('NFC').slice(0,400).trim();
 const text=normalizeQuestionSyntax(raw);
 if(!text)return {icons:[],matched:false,unknown:[]};
 const lower=text.toLowerCase(),found=[];
 for(const {word,icons} of [...entries,...extra]){
  for(let i=lower.indexOf(word);i!==-1;i=lower.indexOf(word,i+word.length)){
   const end=i+word.length;
   if((latin(word[0])&&latin(lower[i-1]))||(latin(word.at(-1))&&latin(lower[end])))continue;
   found.push({start:i,end,icons});
  }
 }
 for(const m of lower.matchAll(/[0-9]+|[!?！？]+/gu)){
  const v=m[0];let icons=/^[0-9]+$/.test(v)?[...v].map(n=>numberIcons[+n]):/[?!？！]/u.test(v)&&/[?？]/u.test(v)&&/[!！]/u.test(v)?['⁉️']:/[?？]/u.test(v)?['❓']:v.length>1?['‼️']:['❗'];
  found.push({start:m.index,end:m.index+v.length,icons});
 }
 if(typeof Intl.Segmenter==='function')for(const s of new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text))if((allowed.includes(s.segment)||isStandardEmoji(s.segment))&&/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(s.segment))found.push({start:s.index,end:s.index+s.segment.length,icons:[s.segment]});
 found.sort((a,b)=>a.start-b.start||b.end-a.end);
 const icons=[],unknown=[];let pos=0;
 const gap=(a,b)=>{const value=text.slice(a,b).trim();if(!value)return;const pieces=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'word'}).segment(value)].filter(x=>x.isWordLike).map(x=>x.segment):value.split(/\s+/u);for(const piece of pieces){if(piece&&!neutral.test(piece)){unknown.push(piece);icons.push('❓')}}};
 for(const m of found){if(m.start<pos)continue;gap(pos,m.start);icons.push(...m.icons);pos=m.end}
 gap(pos,text.length);
 const ordered=icons.filter((icon,i)=>icon!=='❓'||icons[i-1]!=='❓'||unknown.length>0);
 return {icons:ordered.slice(0,48),matched:!unknown.length&&ordered.length<=48,unknown,clipped:ordered.length>48};
}
