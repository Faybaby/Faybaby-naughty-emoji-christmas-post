const en={stamp:'NORTH POLE · AIR MAIL',hello:'Say hello to the world',intro:'Meet one stranger at a time. Swap emoji and Christmas cards, sealed with wax.',animal:'Choose your little messenger',flag:'Your flag (optional)',find:'Find a match →',privacy:'No account, no names, no GPS. Your approximate region flag is detected automatically; you can hide it. Only preset emoji and cards. Sometimes an explicitly labeled automatic character appears. Leave whenever you like.',friend:'Create a card for a friend →',waiting:'Looking for a match…',waitingHint:'Waiting for another real visitor.',cancel:'Cancel',save:'Save',leave:'Leave',tip:'Tap a wax seal to open a letter.',send:'Send',cards:'Cards',hint:'Choose emoji, then seal your message.',leaveText:'End this conversation? You will not be able to reopen it.',reply:'Reply',stranger:'Your new friend',ended:'Your match has left.',error:'Connection unavailable. Please try again.',noFlag:'No flag',opened:'Opened',sealed:'Sealed',sent:'Sent'};
const zh={stamp:'北极邮局 · 航空信件',hello:'向世界打个招呼',intro:'随机连接一位陌生人，用火漆信封互寄表情和圣诞贺卡。',animal:'选择你的小小邮差',flag:'你的旗帜（可选）',find:'开启全球连线 →',privacy:'无需账号，不公开姓名，不使用 GPS。自动识别大致地区旗帜，可隐藏。仅限预设表情与卡片，偶尔会遇到明确标注的自动回信角色，随时可离开。',friend:'给好友制作贺卡 →',waiting:'正在寻找伙伴…',waitingHint:'等待另一位真实访客。',cancel:'取消',save:'保存',leave:'离开',tip:'点击火漆，揭开信件。',send:'寄出',cards:'贺卡',hint:'挑选表情，然后封装寄出。',leaveText:'结束这次连线？之后无法恢复。',reply:'回信',stranger:'你的新朋友',ended:'对方已经离开。',error:'连接暂不可用，请重试。',noFlag:'不选择旗帜',opened:'已拆封',sealed:'未拆封',sent:'已寄出'};
const ja={stamp:'北極郵便局 · AIR MAIL',hello:'世界にこんにちは',intro:'一人の相手とつながり、絵文字とクリスマスカードを封蝋で届けよう。',animal:'小さな配達員を選ぶ',flag:'国旗（任意）',find:'相手を探す →',privacy:'登録・名前・GPSは不要。地域の旗は自動判定され、非表示にできます。絵文字と定型カードのみ。自動キャラクターが現れることがあります。いつでも退出できます。',friend:'友達にカードを作る →',waiting:'相手を探しています…',waitingHint:'他の利用者を待っています。',cancel:'キャンセル',save:'保存',leave:'退出',tip:'封蝋をタップして手紙を開けます。',send:'送る',cards:'カード',hint:'絵文字を選び、封をして送ろう。',leaveText:'この会話を終了しますか？復元できません。',reply:'返信',stranger:'新しい友達',ended:'相手が退出しました。',error:'接続できません。再試行してください。',noFlag:'国旗なし',opened:'開封済み',sealed:'未開封',sent:'送信済み'};
const es={stamp:'POLO NORTE · CORREO AÉREO',hello:'Saluda al mundo',intro:'Conoce a una persona a la vez. Intercambia emojis y tarjetas navideñas selladas con cera.',animal:'Elige tu mensajero',flag:'Tu bandera (opcional)',find:'Buscar a alguien →',privacy:'Sin cuenta, nombres ni GPS. La región aproximada se detecta automáticamente; puedes ocultarla. Solo emojis y tarjetas predefinidas. A veces aparece un personaje automático identificado. Puedes salir cuando quieras.',friend:'Crea una tarjeta para un amigo →',waiting:'Buscando a alguien…',waitingHint:'Esperando a otro visitante real.',cancel:'Cancelar',save:'Guardar',leave:'Salir',tip:'Toca el sello para abrir una carta.',send:'Enviar',cards:'Tarjetas',hint:'Elige emojis y sella tu mensaje.',leaveText:'¿Terminar esta conversación? No podrás recuperarla.',reply:'Responder',stranger:'Tu nuevo amigo',ended:'La otra persona se ha ido.',error:'Conexión no disponible. Inténtalo de nuevo.',noFlag:'Sin bandera',opened:'Abierto',sealed:'Sellado',sent:'Enviado'};
export const labels={en,zh,ja,es};

Object.assign(en,{practiceNow:'Meet a holiday helper (automatic)',fallbackHint:'You might meet Santa, a mischievous reindeer, the neighbor’s dog, or even Dad’s smelly sock!',autoLabel:'Automatic character',practiceTip:'This is a playful automated character, not a real visitor. Open its wax-sealed letters!',realMatch:'Find real people'});
Object.assign(zh,{practiceNow:'立即见节日伙伴（自动回信）',fallbackHint:'你可能遇见圣诞老人、调皮的驯鹿、邻居家的狗狗，甚至爸爸的臭袜子！',autoLabel:'自动回信伙伴',practiceTip:'这是自动回信的节日角色，不是真人。一起拆开火漆信件！',realMatch:'匹配真人'});
Object.assign(ja,{practiceNow:'自動のホリデー仲間に会う',fallbackHint:'サンタさんやいたずら好きのトナカイ、隣の犬、パパのくさい靴下に出会うかも！',autoLabel:'自動キャラクター',practiceTip:'本物の利用者ではなく、自動のキャラクターです。封蝋を開けよう！',realMatch:'人を探す'});
Object.assign(es,{practiceNow:'Conoce a un personaje automático',fallbackHint:'¡Puedes encontrarte con Papá Noel, un reno travieso, el perro del vecino o hasta el calcetín apestoso de papá!',autoLabel:'Personaje automático',practiceTip:'Es un personaje automático, no una persona real. ¡Abre sus cartas!',realMatch:'Buscar personas'});

Object.assign(en,{wishTool:'✨ Words → Emoji',wishTitle:'A Christmas wish in Emoji',santaOpening:'Oh, my dear child 🤗! Christmas wishes belong in Christmas emoji language 🎁🎅. So your Christmas wish is 👉',wishLabel:'Write your wish in any language',wishPrivacy:'Your words stay on this device. Only Emoji you choose to send will leave it.',convertWish:'Convert to Emoji',applyWish:'Use these Emoji',wishReview:'Review the suggestion and edit the emojis before sending.',wishPartial:'Some details are not recognized. Add the missing objects with the emoji picker.'});
Object.assign(zh,{wishTool:'✨ 文字转 Emoji',wishTitle:'用圣诞语许愿',santaOpening:'哦我亲爱的好孩子🤗，圣诞节要用圣诞语表达圣诞愿望🎁🎅，所以你的圣诞愿望是👉',wishLabel:'用任意语言写下你的愿望',wishPrivacy:'输入文字只留在当前设备。你确认寄出的只有 Emoji。',convertWish:'转成 Emoji',applyWish:'使用这些表情',wishReview:'检查转换结果，寄出前可以编辑表情。',wishPartial:'部分愿望细节未识别，请通过表情盘补充具体内容。'});
Object.assign(ja,{wishTool:'✨ 文字から絵文字',wishTitle:'絵文字でクリスマスの願いを',santaOpening:'大切な子よ🤗、クリスマスの願いは絵文字でサンタに伝えよう🎁🎅。君の願いは👉',wishLabel:'どの言語でも願いを入力',wishPrivacy:'文字は端末に留まり、選んだ絵文字だけが送られます。',convertWish:'絵文字に変換',applyWish:'絵文字を使う',wishReview:'送る前に絵文字を確認・編集できます。',wishPartial:'認識できない詳細があります。絵文字を追加してください。'});
Object.assign(es,{wishTool:'✨ Texto → Emoji',wishTitle:'Un deseo navideño en emojis',santaOpening:'¡Oh, mi querido pequeño! 🤗 Esta Navidad cuenta tu deseo en emojis a Papá Noel 🎁🎅. Tu deseo es 👉',wishLabel:'Escribe tu deseo en cualquier idioma',wishPrivacy:'El texto permanece en tu dispositivo. Solo se envían los emojis elegidos.',convertWish:'Convertir a emojis',applyWish:'Usar estos emojis',wishReview:'Revisa y edita los emojis antes de enviarlos.',wishPartial:'Algunos detalles no se reconocieron. Añade los emojis que faltan.'});

Object.assign(en,{animal:'Choose your avatar',selectedRole:'Your avatar:',humanLabel:'Real visitor'});
Object.assign(zh,{animal:'选择你的头像',selectedRole:'你的头像：',humanLabel:'真人访客'});
Object.assign(ja,{animal:'アバターを選ぶ',selectedRole:'あなたのアバター：',humanLabel:'実際の利用者'});
Object.assign(es,{animal:'Elige tu avatar',selectedRole:'Tu avatar:',humanLabel:'Persona real'});

Object.assign(en,{wishExample:'A Jellycat teddy bear, dinner with family, a snowy vacation…'});Object.assign(zh,{wishExample:'Jellycat 小熊、和家人团聚、去雪地旅行……'});Object.assign(ja,{wishExample:'ジェリーキャットのぬいぐるみ、家族とのディナー、雪の旅行…'});Object.assign(es,{wishExample:'Un osito Jellycat, una cena familiar, vacaciones en la nieve…'});

Object.assign(en,{openEnvelope:'Tap to open this sealed letter',humanOpened:'✓ Opened',autoOpened:'✦ Auto-opened'});
Object.assign(zh,{openEnvelope:'点击拆开火漆信封',humanOpened:'✓ 对方已拆封',autoOpened:'✦ 自动拆封'});
Object.assign(ja,{openEnvelope:'封蝋を開ける',humanOpened:'✓ 開封済み',autoOpened:'✦ 自動開封'});
Object.assign(es,{openEnvelope:'Toca para abrir la carta sellada',humanOpened:'✓ Abierto',autoOpened:'✦ Apertura auto.'});

Object.assign(en,{unknownRegion:'Region unknown',browserRegion:'Browser region',hideFlag:'Hide flag',showFlag:'Show flag',flagHidden:'Flag hidden'});
Object.assign(zh,{unknownRegion:'未知地区',browserRegion:'浏览器地区',hideFlag:'隐藏旗帜',showFlag:'显示旗帜',flagHidden:'旗帜已隐藏'});
Object.assign(ja,{unknownRegion:'地域不明',browserRegion:'ブラウザーの地域',hideFlag:'旗を非表示',showFlag:'旗を表示',flagHidden:'旗は非表示'});
Object.assign(es,{unknownRegion:'Región desconocida',browserRegion:'Región del navegador',hideFlag:'Ocultar bandera',showFlag:'Mostrar bandera',flagHidden:'Bandera oculta'});

Object.assign(en,{typeMessage:'Type any language…',messageReview:'Review the emoji, then send.',wishPartial:'Some words have no close emoji. Review the ❓ marks and add emojis.'});
Object.assign(zh,{typeMessage:'输入任意语言…',messageReview:'确认表情，再寄出。',wishPartial:'部分词没有准确表情，请检查 ❓ 并补充。'});
Object.assign(ja,{typeMessage:'好きな言語で入力…',messageReview:'絵文字を確認して送信。',wishPartial:'一部の単語に近い絵文字がありません。❓を確認してください。'});
Object.assign(es,{typeMessage:'Escribe en cualquier idioma…',messageReview:'Revisa los emojis antes de enviarlos.',wishPartial:'Algunas palabras no tienen un emoji cercano. Revisa los ❓.'});

Object.assign(en,{messageTooLong:'Too many emojis for one letter. Shorten the message or translate smaller parts.',wishPartial:'Some words have no close emoji. Each ❓ marks an unrecognized word or phrase.'});
Object.assign(zh,{messageTooLong:'一封信最多 48 个表情，请把原文分成短句再转换。',wishPartial:'每个 ❓ 对应一个未识别的词组，可手动补充。'});
Object.assign(ja,{messageTooLong:'一通は48絵文字まで。文章を短く分けてください。',wishPartial:'❓は認識できなかった語句です。'});
Object.assign(es,{messageTooLong:'La carta admite hasta 48 emojis. Divide el texto en partes.',wishPartial:'Cada ❓ representa una palabra o frase que no se pudo reconocer.'});

Object.assign(en,{moreEmoji:'More emoji ↓'});Object.assign(zh,{moreEmoji:'更多表情 ↓'});Object.assign(ja,{moreEmoji:'もっと表示 ↓'});Object.assign(es,{moreEmoji:'Más emojis ↓'});

Object.assign(en,{replaceEmoji:'Choose an emoji to replace the selection, or delete it.'});Object.assign(zh,{replaceEmoji:'选择下方表情替换，或点撤销删除选中表情。'});Object.assign(ja,{replaceEmoji:'下の絵文字で置き換えるか、削除してください。'});Object.assign(es,{replaceEmoji:'Elige un emoji para sustituir el seleccionado o elimínalo.'});

Object.assign(en,{autoRevealed:'↪ Auto-revealed',tapCard:'Tap to open card'});
Object.assign(zh,{autoRevealed:'↪ 自动展开',tapCard:'点击打开贺卡'});
Object.assign(ja,{autoRevealed:'↪ 自動で表示',tapCard:'カードを開く'});
Object.assign(es,{autoRevealed:'↪ Revelado auto.',tapCard:'Abrir tarjeta'});

Object.assign(en,{yourCard:'Your card',findAndSend:'Find a match & send →',handoffPrivacy:'Only this artwork and emoji will be sent.',handoffFailed:'Card not sent. Your original card is still in the maker.'});
Object.assign(zh,{yourCard:'你刚制作的贺卡',findAndSend:'匹配并寄出贺卡 →',handoffPrivacy:'只寄出插画和 Emoji。私人文字及照片保留在原处。',handoffFailed:'未寄出，原贺卡仍保留在制作页。'});
Object.assign(ja,{yourCard:'あなたのカード',findAndSend:'相手を探して送る →',handoffPrivacy:'イラストと絵文字だけを送ります。',handoffFailed:'未送信です。元のカードは作成ページに残っています。'});
Object.assign(es,{yourCard:'Tu tarjeta',findAndSend:'Buscar y enviar →',handoffPrivacy:'Solo se enviarán esta ilustración y sus emojis.',handoffFailed:'No se envió. Tu tarjeta original sigue en el editor.'});

Object.assign(en,{retryCard:'Retry sending your card'});Object.assign(zh,{retryCard:'重试寄出贺卡'});Object.assign(ja,{retryCard:'カード送信を再試行'});Object.assign(es,{retryCard:'Reintentar envío'});

Object.assign(en,{backToCard:'Back to my card'});Object.assign(zh,{backToCard:'返回我的贺卡'});Object.assign(ja,{backToCard:'カードに戻る'});Object.assign(es,{backToCard:'Volver a mi tarjeta'});

Object.assign(en,{downloadChat:'Download conversation as images',safetyTitle:'Chat safety',safetyInfo:'Blocking ends this chat and prevents this browser from matching with that visitor for 30 days.',blockVisitor:'Block & leave',reportReason:'Report reason',reportHarassment:'Harassment',reportSexual:'Inappropriate content',reportSpam:'Spam',reportOther:'Other',reportInfo:'Only the selected reason and anonymous safety identifiers are sent, not your chat transcript.',reportVisitor:'Report & block',reportDone:'Report received. Visitor blocked.',blockDone:'Visitor blocked.',safetyFailed:'Could not complete the action. Try again or leave.',slowDown:'A little slower, please. Wait a moment before sending.'});
Object.assign(zh,{downloadChat:'下载聊天记录图片',safetyTitle:'连线安全',safetyInfo:'屏蔽会结束这次连线，并在此浏览器中30天内避免再次匹配对方。',blockVisitor:'屏蔽并离开',reportReason:'举报原因',reportHarassment:'骚扰或辱骂',reportSexual:'不当内容',reportSpam:'刷屏或垃圾信息',reportOther:'其他',reportInfo:'仅提交所选原因和匿名安全标识，不上传聊天记录。',reportVisitor:'举报并屏蔽',reportDone:'举报已收到，对方已屏蔽。',blockDone:'已屏蔽对方。',safetyFailed:'操作未成功，请重试或离开。',slowDown:'慢一点哦，稍等片刻再寄信。'});
Object.assign(ja,{downloadChat:'会話を画像でダウンロード',safetyTitle:'チャットの安全',safetyInfo:'ブロックすると会話が終了し、このブラウザで30日間相手との再マッチングを防ぎます。',blockVisitor:'ブロックして退出',reportReason:'通報理由',reportHarassment:'嫌がらせ',reportSexual:'不適切な内容',reportSpam:'スパム',reportOther:'その他',reportInfo:'選んだ理由と匿名の安全識別子のみ送信され、会話の記録は送信されません。',reportVisitor:'通報してブロック',reportDone:'通報を受け付け、相手をブロックしました。',blockDone:'相手をブロックしました。',safetyFailed:'操作できませんでした。再試行するか退出してください。',slowDown:'少し待ってから送ってください。'});
Object.assign(es,{downloadChat:'Descargar conversación como imágenes',safetyTitle:'Seguridad del chat',safetyInfo:'El bloqueo termina el chat y evita volver a conectar con esa persona en este navegador durante 30 días.',blockVisitor:'Bloquear y salir',reportReason:'Motivo del informe',reportHarassment:'Acoso',reportSexual:'Contenido inapropiado',reportSpam:'Spam',reportOther:'Otro',reportInfo:'Solo se envían el motivo y los identificadores anónimos de seguridad, no la conversación.',reportVisitor:'Denunciar y bloquear',reportDone:'Informe recibido. Persona bloqueada.',blockDone:'Persona bloqueada.',safetyFailed:'No se pudo completar. Inténtalo de nuevo o sal.',slowDown:'Un poco más despacio. Espera un momento antes de enviar.'});
