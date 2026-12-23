// Editorial guidance is deliberately separate from the encoded preset messages.
// Each page solves a different recipient's writing and delivery problem.
const sections={
 crush:[
  ['When you have only just started talking','Choose curiosity over pressure. A small seasonal question gives them room to answer without feeling obligated to respond romantically. Send the card privately rather than in a group chat. If you suggest hot chocolate, make it an invitation they can decline comfortably.'],
  ['When you already know each other well','Reference one real moment: a book you both mentioned, the café you keep walking past, or a joke from your last conversation. Use two emojis that hint at that memory. Keep the actual wish readable even if they skip the clue.'],
  ['If you are sending the first message','Try this structure: a warm holiday greeting, one honest compliment, and an optional question. Check the recipient preview before sharing. A surprise should feel fun, not like a test of whether someone likes you.']
 ],
 bestie:[
  ['For the friend who knows the backstory','Start with something only the two of you would recognize. A terrible group-chat typo, a forgotten umbrella, or the snack you always steal makes a better punch line than a generic roast. Put the clue on the cover and the payoff in the message.'],
  ['For a friend you have not seen in a while','Instead of pretending nothing changed, acknowledge the distance warmly. Mention a memory you are glad you have and one thing you hope to do together next year. If your joke might read as criticism without your voice, add a sincere last sentence.'],
  ['Sending to the group chat','Use a broad joke that includes everyone rather than calling somebody out. If the note is especially personal, send a separate card to that person. The same card link can be opened by several people.']
 ],
 lover:[
  ['Make the wish personal','Look back at an ordinary moment that mattered: a late-night conversation, a shared meal, or a time they made a hard day easier. Give that detail a sentence of its own. A partner will recognize the memory more readily than a list of grand compliments.'],
  ['Choose the tone before adding a surprise','For a tender card, place gratitude first and humor after it. For a playful card, hint at a shared joke with emojis, but avoid hiding the only meaningful part behind a difficult question. They can skip an optional clue and read the wish.'],
  ['For a long-distance Christmas','Name something you miss and something you are looking forward to doing together. If you want to include a real photo, save a PNG as well as the interactive link; the link itself does not carry the uploaded photo.']
 ],
 coworker:[
  ['A card for a teammate','Thank them for an actual contribution, such as catching a small error or explaining a difficult task. Keep any humor on shared work habits rather than performance or private matters. This also works for remote colleagues you only see in calls.'],
  ['A manager, client or new colleague','Use a more neutral holiday greeting if you do not know how they celebrate. A line of genuine appreciation and a wish for a restful break are enough. Avoid a guessing game that depends on inside knowledge.'],
  ['A card for a whole work chat','Remove names and details that only one teammate should see. Preview the card, then paste its complete link in the chat with one short greeting. If work devices block external links, a PNG provides a still-image alternative.']
 ],
 mom:[
  ['Turn a familiar detail into a thank-you','Think about a habit you learned from her, the dish you associate with home, or a thoughtful check-in that made a hard week easier. Start the card with a concrete thank-you rather than a list of general compliments. Let the funny part be a small second beat.'],
  ['If you are spending Christmas apart','Acknowledge that you cannot be there and choose one happy memory you both share. You can add a photo and send a PNG, or share the interactive card for the animated surprise. An uploaded photo is not included in the card link.'],
  ['Make the card easy to open','If she prefers a simple greeting, leave the emoji clue off or remind her she can skip it. Copy the complete link, send it privately, and include a short note explaining that the envelope opens when tapped.']
 ],
 dad:[
  ['Find a joke that belongs to him','A favorite chair, a ritual for making coffee, or the precise way he checks the weather can turn an ordinary holiday wish into something personal. Keep the joke affectionate; you want him to feel seen, not mocked.'],
  ['For a good old-fashioned thank-you','Describe one practical thing he taught you or a way he helped you this year. A short direct note often says more than an elaborate message. For a quiet greeting, the animated opening is plenty: there is no need to add an emoji quiz.'],
  ['If he likes to keep cards','Send the interactive link first so he can open the envelope. Use Save PNG for a still copy he can keep in his photos. Use a card file for an offline interactive copy if he knows how to download and open HTML in a browser.']
 ],
 sibling:[
  ['Joke about a shared memory, not a sore point','The funniest sibling cards often start with a detail that makes sense only to your family: a board-game rivalry, a nickname, or the last slice everyone claimed. Avoid a sensitive memory or teasing about appearance; text cannot carry the same warm tone as your voice.'],
  ['If you share the card with the family','Check whether everyone will understand the joke. A private card can be more specific, while a family-chat greeting should include everyone. The person can skip the clue if they simply want to read the message.'],
  ['Close with something sincere','A short line of affection can make even a mischievous roast feel like a real Christmas wish. Think of something you still count on them for. Then preview the card, edit the signature if needed, and send the complete link.']
 ],
 family:[
  ['One greeting for several generations','Write to everyone instead of addressing only the family members who live nearest you. A shared meal, a familiar holiday tradition, or a wish for more time together makes sense to a wide age range. Avoid an obscure emoji puzzle unless the answer will be obvious to most people.'],
  ['For relatives who live far away','Acknowledge the distance and write one specific thing you miss. If you have a holiday photo, send a saved PNG alongside the animated link; the interactive link excludes the uploaded photo. That gives relatives who prefer a simple image a usable copy.'],
  ['Share it without exposing personal details','A family group can open one complete link on several devices. Anyone who receives a forwarded copy can also open it, so do not include private addresses or other sensitive details. Use a private conversation for messages intended for just one relative.']
 ],
 funny:[
  ['Decide what the joke is before you add effects','Start with an everyday frustration or harmless holiday mishap. The envelope makes a natural setup: give the recipient a clue, then hide the punch line under the foil. A strong short joke does not need a long explanation or a surprise at someone else’s expense.'],
  ['Match the audience','For close friends, use a recognizable shared joke; for coworkers, favor harmless office or holiday humor. A family message works better when it makes sense to several ages. The examples on this page start with friendly humor; the message library below has different audiences.'],
  ['Let the animation do some of the work','Leave room for a visual beat. Preview the message on your own phone or computer before sending it, since a line that sounds funny when spoken may be confusing on a small screen. You can turn an optional clue off or allow the recipient to skip it.']
 ],
 messages:[
  ['How to turn a sample message into your own','Choose an example from the right recipient category. Replace one general detail with a shared memory, a name, or a real plan. Keep the original joke’s rhythm instead of adding three unrelated punch lines. You can start with a sample, then edit it in the card maker before sending.'],
  ['Match the delivery to the message','If you want the recipient to discover the joke, use a scratch-off message or an optional emoji clue. If you want a keepsake with a photo, send a PNG. A card link preserves the opening animation but does not include your uploaded photo.'],
  ['When a funny message is not the right fit','If you are writing to someone who has had a difficult year, a small kind wish may be more appropriate than a roast. Remove any inside joke that could be misread. A holiday greeting should make the recipient feel included, not singled out.']
 ]
};
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderWritingHelp(key,crush=false){
 const blocks=sections[key];if(!blocks)return '';
 return '<section class="'+(crush?'crush-help':'inner-section')+'" aria-labelledby="writing-guide"><h2 id="writing-guide">Make the message feel personal</h2>'+blocks.map(([title,copy])=>'<h3>'+escape(title)+'</h3><p>'+escape(copy)+'</p>').join('')+'<p>Need to check the delivery format? Read the <a href="/guides/sharing-help/">card sharing guide</a> for links, PNG and offline files.</p></section>';
}
module.exports={renderWritingHelp,sections};
