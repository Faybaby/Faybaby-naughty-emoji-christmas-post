// Example numbers are part of existing collection links. Keep their original
// subjects at the front of each list, regardless of the order on the page.
const presets=require('./recipient-wish-presets.json');
const note=(group,label,message,role,icons,to,from)=>({group,label,message,role,icons,to,from});
const mine=(group,label,message,icons)=>note(group,label,message,'self',icons);
const santa=(group,label,message,icons)=>note(group,label,message,'santa',icons);

module.exports=[
 {
  key:'thanks',path:'/christmas-thank-you-cards/',crumb:'Christmas Thank You Cards',nav:'Thank You',
  title:'Free Animated Christmas Thank You Cards',accent:'Thank You Cards',titleTail:' (No Sign-Up) — Send by Text',
  desc:'Make a free animated Christmas thank-you card for a gift, a dinner or a small kindness. Pick a cover and a note, add a personal detail and send it by text.',
  intro:'Send a little thank-you after Christmas. Pick a cover, add the moment you remember and send the card by text.',
  cta:'Make a thank-you card',jump:'Read thank-you notes',
  prints:[
   [53,'Snowy Winter Lodge with skis by the door'],
   [52,'A red car bringing a Christmas tree home through the snow'],
   [47,'Black cat peeking out of a red gift box']
  ],
  library:'Christmas thank-you messages',noun:'note',
  filterHelp:'Start with what they did. When you edit, swap in one detail only the two of you would recognize.',
  groups:['Gifts','Hosting','Helping out','Belated'],
  notes:[
   note(0,'A thoughtful gift','You remembered something I mentioned in passing months ago. That was the best part of opening your gift. Thank you.','family','🎁 💌 ✨','To you','With love'),
   note(1,'Christmas dinner','Thank you for having me over for Christmas dinner. My favorite part was the quiet cup of tea we had after everyone went home.','family','🍽️ 🏡 ☕','To our host','With thanks'),
   note(2,'A teammate who stepped in','Thank you for taking my last shift before Christmas. I made it home in time to put the star on the tree with the kids.','coworker','🌟 🏡 🎄','To my teammate','With gratitude'),
   note(2,'The work behind Christmas','Mom, I saw the extra chair you found, the pie you saved and the way you made everyone feel expected. Thank you for all of it.','mom','🥧 🪑 ❤️'),
   note(0,'Money toward a plan','Your Christmas gift just paid for my train ticket home in February. Thank you for giving us another weekend together.','family','🎟️ 🚂 💛','To you','With love'),
   note(1,'A place to stay','Finding the quilt from our old room on the guest bed made me feel ten years old again. Thank you for making space for me.','family','🏠 🛏️ ❄️','To my hosts','With love'),
   note(3,'A late thank-you','This note took the scenic route. I’ve worn your scarf nearly every day since Christmas, and I’m grateful every time the wind picks up.','bestie','🧣 💨 💌','To my friend','With warm thanks'),
   note(3,'After a busy December','Now that the suitcases are empty, I keep thinking about you waiting at the station that cold night. Thank you for being there.','family','🧳 🚉 🧤','To you','With gratitude')
  ],
  feature:'How to thank someone for a gift',
  context:'Take a pair of knitted mittens. The same gift can inspire three very different notes. Choose the one that sounds like you.',
  salutation:'Thank you',postmark:'Holiday thanks',featureAction:'Use this thank-you',
  lessons:[
   {name:'Keep it short',hint:'Name the gift and tell them where it went. Two sentences will do.',
    draft:note(null,'Short','Thank you for the mittens. They’ve already found a permanent home in my coat pockets.','family','🧤 🧥 💌','To you','With thanks')},
   {name:'Make it warm',hint:'If they made it by hand, tell them you noticed the work.',
    draft:note(null,'Warm','I keep turning the cuffs over to look at the tiny stars you knitted in. Thank you for spending so many evenings on something just for me.','family','🧶 ⭐ 🧤','To you','With love')},
   {name:'Share a joke',hint:'Picture the first time you used the gift. A small mishap makes a good last line.',
    draft:note(null,'Funny','Thank you for the mittens. My fingers are warm, the dog gets longer walks, and the cat has stolen the left one.','bestie','🧤 🐕 🐈','To my friend','With love')}
  ],
  steps:[
   ['Start with the gesture','Choose a gift, a meal or a favor. Open a note with the cover you like.'],
   ['Name the moment','Tap the message to add a detail. Change the name and sign it the way you would on paper.'],
   ['Send it to the giver','Choose Done, preview the card, then use Share to copy the link into a personal text.']
  ],
  faq:[
   ['What can I write if I’ve already said thank you in person?','Give them an update. A photo of the finished puzzle or a line about the soup you made in their new pot tells them what happened after Christmas. Share an image if you add a photo.'],
   ['How do I thank someone for money or a gift card?','Mention what it will help you do. A book for the train, a meal out or a little more in the travel fund is enough. You can leave out the amount.'],
   ['Is it too late to send a Christmas thank-you card in January?','Send it when you can. Open with a short acknowledgment if you like, then spend the rest of the note on the gift or the visit.'],
   ['What if I don’t know the host well?','Use their name, thank them for a specific kindness and close with “With thanks” or “Warm wishes.” A sincere line or two is plenty.'],
   ['Will my photo travel with the animated link?','A photo you add stays on your device. Choose Save PNG or Share image to include it in a still card. The interactive link carries the illustrated design and your message.']
  ],
  related:'Thanking someone in the family?',extra:['Christmas cards for Mom','/christmas-card-for-mom/']
 },
 {
  key:'new-year',path:'/animated-new-year-cards/',crumb:'Animated New Year Cards',nav:'New Year',
  title:'Free Animated New Year Cards',accent:'New Year Cards',titleTail:' (No Sign-Up) — Send by Text',
  desc:'Create a free interactive Happy New Year card with a question, three choices and three surprise endings. Customize animated emoji reactions and wishes, then share by text or WhatsApp.',
  intro:'Give your New Year message an envelope of its own. Hide a wish under gold foil for someone you love.',
  cta:'Make a New Year card',jump:'Browse New Year wishes',
  prints:[
   [61,'A fox on a crescent moon beneath a shooting star on a Winter Wishes cover'],
   [55,'A gold French horn with an evergreen sprig and red ribbon'],
   [46,'Happy Holidays on a striped parcel tied with a gold ribbon']
  ],
  library:'Happy New Year wishes to send',noun:'wish',
  filterHelp:'A shared memory works for a close friend. For a group chat, try a wish everyone can see themselves in.',
  groups:['Friends','Love','Family','Work'],
  notes:[
   note(0,'For your best friend','Happy New Year! More walks that turn into dinner, more last-minute plans and one group photo where nobody is blinking.','bestie','🎉 ✨ 📸','To my best friend','Here’s to us'),
   note(1,'For your partner','Happy New Year. If the next twelve months bring more ordinary mornings with you, I’ll count that as a very good year.','lover','✨ ☕ ❤️','To my love','All my love'),
   note(2,'For the family chat','Happy New Year to the whole family. Here’s to long lunches, second helpings and the stories we’ve all heard before.','family','🎉 🏡 🥂','To the family','With love'),
   note(3,'For a coworker','Happy New Year! I hope the coffee stays hot, the calendars stay roomy and the good projects find us early.','coworker','🎉 ☕ 🗓️','To my teammate','Cheers'),
   mine(1,'A little love for yourself','Dear next-year me, I hope you notice the good days while they’re happening. You don’t have to wait for a big win.','🌙 ✨ 💌'),
   note(0,'When you’ve been out of touch','I found our old photo booth strip while packing away the tree. Happy New Year, old friend. Fancy a catch-up this month?','bestie','📸 🎄 ☕','To an old friend','Warmly'),
   note(2,'Across time zones','Your new year starts before mine. Save me a little bit of midnight and I’ll send it back when the clock gets here.','family','🌏 🕛 💌','To my family','Love from afar'),
   note(3,'For a client or team','Thank you for trusting us with your ideas this year. Wishing you a restful start to January and work you’re proud of in the months ahead.','coworker','🤝 ✨ 🌱','To the team','Warm wishes')
  ],
  feature:'A New Year wish for the right moment',
  context:'When you send it can shape what you say. Choose a moment to see how a wish to a friend can change.',
  salutation:'Happy New Year',postmark:'01 Jan',featureAction:'Use this wish',
  lessons:[
   {name:'Before midnight',hint:'Look back at a moment you would happily repeat. Invite them to do it again.',
    draft:note(null,'New Year’s Eve','Before this year ends, can we agree that getting lost and finding that tiny noodle shop was our best plan? Same time next year?','bestie','🍜 🗺️ ⭐','To my friend','Here’s to more adventures')},
   {name:'At the first chime',hint:'Keep the line under the foil short enough to read between the cheers.',
    draft:note(null,'At midnight','It’s midnight. Of all the people I could be texting, I wanted you to be first. Happy New Year!','bestie','🕛 🥂 ✨','To my friend','Cheers')},
   {name:'A few days into January',hint:'Skip the apology. Suggest something you could put in the calendar today.',
    draft:note(null,'In January','My first good idea of the year is breakfast with you. Are you free on Sunday? Happy New Year!','bestie','☀️ 🥐 ☕','To my friend','See you soon')}
  ],
  steps:[
   ['Choose a question style','Start with a trick question, a no-win question or an easy win. Write your own question and three different answers.'],
   ['Give each answer a surprise','Select an animated reaction and write a different wish for each choice. Preview the three endings before sending.'],
   ['Send on your clock','Finish the card and copy its link. Paste it into a text or WhatsApp when you’re ready to send.']
  ],
  faq:[
   ['Can I schedule a New Year card for midnight?','There’s no automatic scheduling. Make the card ahead of time, keep the complete link in a private draft and send it yourself at midnight in the recipient’s time zone.'],
   ['Can I send it to a WhatsApp group?','Yes. Use a greeting that fits everyone, then paste the full link into the group. Everyone with that link sees the same question and gets a wish depending on their choice. Make separate cards for private wishes.'],
   ['Can I change the year on the card?','This game celebrates 2027. You can edit the wording of your question and wishes. Classic cards have a January 1 postmark.'],
   ['What happens when a friend opens the card?','Your friend chooses one of three answers and unlocks its animated reaction and wish. There is no wrong answer. Classic cards can reveal the wish under gold foil.'],
   ['What can I write after a difficult year?','Offer something small and specific. “I’m glad you’re here. I’d love to take a slow walk together in January.” Leave room for how they actually feel about the year ahead.']
  ],
  related:'Sending a New Year wish in a chat?',extra:['How to send a card on WhatsApp','/animated-christmas-cards-for-whatsapp/']
 },
 {
  key:'self',path:'/christmas-card-for-myself/',crumb:'Christmas Card to Myself',nav:'For Myself',
  title:'Write an Animated Christmas Card to Myself',accent:'to Myself',titleTail:' | Animated Xmas Cards',
  desc:'Write a Christmas card to yourself with a small memory, a kind line or a wish for the year ahead. Keep your note as a PNG or save the interactive card to open later.',
  intro:'Write the little note you wish someone had sent you. Keep it on your device to open on a quiet day.',
  cta:'Write to myself',jump:'Find a first line',
  prints:[
   [152,'A fox sitting on a crescent moon under a shooting star'],
   [153,'A stag standing between snowy pines on a Woodland card'],
   [154,'A green ribbon folded into a Christmas tree beneath a gold star']
  ],
  library:'Christmas messages to myself',noun:'note',
  filterHelp:'Start with the line you need today. You can keep the whole card for yourself.',
  groups:['Rest','Small wins','Next year','Hard days'],
  notes:[
   mine(0,'Rest is allowed',presets.self[0].message.en,'🌙 ☕ ✨'),
   mine(1,'Something I did well','Dear me, I noticed you kept showing up on the days that didn’t look impressive from the outside. I’m glad you did.','💌 🌱 ✨'),
   mine(2,'For a quieter year','Dear me, next year doesn’t need a grand entrance. A warm drink and one good thing to look forward to will do.','🌙 ☕ 💛'),
   mine(3,'When someone is missing','Dear me, you can miss them and still laugh at dinner. Put their song on while you make the pie. Both things belong here.','🎵 🥧 🕯️'),
   mine(0,'One evening off','The dishes can wait until morning. Tonight I get the soft blanket, the last orange and the end of my book.','📖 🍊 🌙'),
   mine(1,'A first time worth keeping','Remember how nervous you were going in alone? You stayed for the whole class. Someone even saved you a seat the next week.','🌱 🪑 ⭐'),
   mine(2,'A promise I can keep','Next December, I hope you still take the long way home when the lights go up. Leave ten minutes for it.','🚶 🎄 ✨'),
   mine(3,'A different kind of Christmas','This Christmas looks different. I can keep the traditions I love, skip one that hurts and make one small plan of my own.','🕯️ 🧣 ❤️')
  ],
  feature:'A letter to myself in three moments',
  context:'Think of a December morning in your kitchen. A date, a sound or an ordinary object can bring the whole year back.',
  salutation:'Dear me',postmark:'For keeps',featureAction:'Start with this line',
  lessons:[
   {name:'What do I want to remember?',hint:'Pick one scene. Write down what you could hear, smell or see before you explain why it mattered.',
    draft:mine(null,'A memory','The radio was playing in the kitchen. There was flour on the dog’s nose. For ten whole minutes, nobody was in a hurry.','📻 🐕 ❄️')},
   {name:'What do I need to hear?',hint:'Borrow the voice you use with your closest friend. Give yourself permission to take one thing off the list.',
    draft:mine(null,'A kindness','The cookies can come from the bakery this year. Sit by the window while your coffee is still hot.','🍪 ☕ 🌤️')},
   {name:'What can wait for next year?',hint:'Leave a question your future self can answer. It can be about something very small.',
    draft:mine(null,'A question','Did you ever learn the tune we hummed while making breakfast? I hope you still sing the wrong words on purpose.','🎶 🍳 🌱')}
  ],
  steps:[
   ['Pick a private moment','Start with one line and add today’s date if you want to remember when you wrote it.'],
   ['Read it as a gift','Tap Done and preview the card. Change any sentence you would never say to a friend.'],
   ['Keep a copy','In Share, choose Save PNG for a still image or Card file for the interactive version. Keep the download somewhere only you use.']
  ],
  faq:[
   ['How do I start a Christmas card to myself?','Try “This December I want to remember…” and finish it with a single scene. The name you give yourself and the way you sign off can be as familiar as you like.'],
   ['Can I keep my note private?','You can save the card without sending it. Keep the file on a private device. Anyone with a copy of the file or the complete card link can read it, so leave out sensitive details.'],
   ['How can I open it next Christmas?','Download the card file and open it in a browser once to check it. Name it for the day you want to revisit it and set a reminder on your own calendar. The site won’t schedule a delivery.'],
   ['What if I add a photo of my year?','Save a PNG if you want to keep your own photo in the picture. The interactive card file and the share link use the original illustration.'],
   ['Do I need a resolution or a happy ending?','No. “This year was hard, and I’m glad I got through it” can be the entire message. A private note can be honest and unfinished.']
  ],
  related:'Want a quieter winter scene?',extra:['Make a card with falling snow','/snowfall-christmas-cards/']
 },
 {
  key:'santa',path:'/letter-to-santa/',crumb:'Letter to Santa',nav:'Dear Santa',
  title:'Write a Free Animated Letter to Santa',accent:'Letter to Santa',titleTail:' | Animated Xmas Cards',
  desc:'Write a free online letter to Santa with a good deed, a wish or a question for the reindeer. Save a keepsake or share this pretend Christmas letter with family.',
  intro:'Tell Santa a story, make a wish or ask about the reindeer. This is a pretend letter to keep or share with family, not a delivery service.',
  cta:'Write a letter to Santa',jump:'See sample letters',
  prints:[
   [155,'Santa in red carrying a small present on a Dear Santa cover'],
   [156,'Reindeer in a knitted scarf and a red nose beneath Jingle Bells lettering'],
   [157,'A smiling gingerbread cookie holding a candy cane']
  ],
  library:'Sample letters to Santa',noun:'letter',
  filterHelp:'Read one together and change a line. A nickname is plenty. Leave out addresses, school names and contact details.',
  groups:['Wishes','Kindness','Silly letters','Questions'],
  notes:[
   santa(0,'Milk and cookies',presets.santa[0].message.en,'🎅 🍪 🥛'),
   santa(1,'A wish for someone else','Dear Santa, I have a wish for someone I love. Could you bring them a small surprise on a day when they least expect it?','🎅 🎁 💛'),
   santa(2,'The dog has a question','Dear Santa, the cookies are ready. The dog keeps asking what time you’re arriving, but he says it’s just for planning purposes.','🎅 🍪 🐶'),
   santa(3,'A reindeer mystery','Dear Santa, when the reindeer fly through a cloud, do they hold their breath? And does it taste like cotton candy?','🦌 ☁️ 🍬'),
   santa(0,'One thing on my list','Dear Santa, I’d love a box of colored pencils. My first picture would be a map of the North Pole with a very big cookie shop.','✏️ 🗺️ 🍪'),
   santa(1,'A good deed','Dear Santa, I taught someone smaller than me to tie their shoes. We made two very wobbly bows and one perfect one.','👟 🎀 ⭐'),
   santa(2,'A note about the snacks','Dear Santa, I counted six cookies before bed. If there are only five when you arrive, please speak to Dad.','🍪 🥛 🤭'),
   santa(3,'For the workshop','Dear Santa, who tests the sleds at the workshop? If there’s a spare seat, I have a warm hat and lots of practice.','🛷 🧣 ❄️')
  ],
  feature:'How to write a letter to Santa',
  context:'Let a child tell the story in their own words while a grown-up types. Start with “Dear Santa” and pick a question together.',
  salutation:'Dear Santa',postmark:'North Pole',featureAction:'Use this letter',
  lessons:[
   {name:'What did you learn?',hint:'Tell Santa about a first try. Add the funny part you remember best.',
    draft:santa(null,'A first try','Dear Santa, I learned to ride my bike this year. I can turn left now, so I don’t have to go all the way around the park to get home.','🚲 🌳 ⭐')},
   {name:'What would you like to do?',hint:'A wish can be a day out, a game or a little more time with someone.',
    draft:santa(null,'A wish','Dear Santa, I wish for a snowy afternoon with Grandma. We’d build a tiny snowman and let him borrow her biggest hat.','☃️ 👒 ❄️')},
   {name:'How will you say goodbye?',hint:'Thank the sleigh team, then finish with a nickname. A little drawing on a saved copy makes it yours.',
    draft:santa(null,'A sign-off','Dear Santa, thank you for working so late. Please give every reindeer a carrot and an extra scratch behind the ears. Love, Little Bean.','🦌 🥕 💌')}
  ],
  steps:[
   ['Choose a cover together','Try Santa, the reindeer or the gingerbread cookie. Open a letter and pick one wish to keep.'],
   ['Add a little story','Change the words on the card. Use a nickname for the signature and ask a grown-up to look it over.'],
   ['Make a family keepsake','Choose Done and Save PNG from Share. A grown-up can print the picture or share the card link with family.']
  ],
  faq:[
   ['Does this letter really go to Santa?','No. The letter is a make-believe Christmas activity for your family. It stays with you unless you decide to share it. Nothing is mailed to the North Pole.'],
   ['Will I receive a reply?','No automatic reply is sent. A grown-up can make a separate card in reply and read it together later.'],
   ['What should we leave out of a letter?','Use a nickname. Skip full names, home and school addresses, phone numbers, email addresses and plans for when the house will be empty. Anyone who gets the full link can read the letter.'],
   ['Can we print it and leave it beside the cookies?','Yes. Choose Save PNG in the sharing options, open the image on your device and use its print command. Keep the card file too if you want to replay the opening.'],
   ['Can a child who can’t write yet join in?','Ask them to tell you one thing they did and one thing they wonder about. Type their exact words, read the letter aloud and let them pick the picture.']
  ],
  related:'Making a card for the whole family?',extra:['Christmas cards for family','/christmas-card-for-family/']
 }
];
