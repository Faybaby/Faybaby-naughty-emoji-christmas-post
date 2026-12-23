// Static, practical help for the existing interactive demos and guides.
const help={
 hub:[
  ['Choose what you want to do','Start with the blind-box guide if you have never opened a card. It explains the surprise cover and the difference between drawing a random card and choosing a greeting for someone. If you already have a link from a friend, open the entire link in your browser; there is no account to create.'],
  ['Give the recipient a choice','The emoji and foil effects are optional. A recipient can guess a clue or skip to the wish rather than having to solve a puzzle. Talking Letter is another optional way to enjoy the greeting; it does not replace the written message.'],
  ['Pick the right way to deliver it','The sharing guide compares the interactive link, still PNG and downloadable card file. Use an interactive link when the animation matters. Use a PNG for a photo or a simple keepsake. Try a sample before sending a personalized message so you know what the recipient will see.']
 ],
 box:[
  ['Random draw or a card for someone?','Draw a Card is for the surprise: you do not have to choose a person or a cover in advance. Make a card is for a more deliberate greeting. The postcard rack lets you start from an illustrated recipient-specific sample and make it yours; look for Use this card. On a phone, swipe across the rack to browse.'],
  ['Keep the opening and the message separate','The opening animation is the presentation. The message is still editable before you send. Read the preview, check the recipient and signature, and use the edit control if you need to make a correction. When you receive somebody else’s card, Send Back creates your own new greeting rather than changing theirs.'],
  ['If the opening feels slow','Tap the visible Skip control if you only want to read the message. If the chat app preview does not animate, open the full card link in a browser with JavaScript enabled. The video on this guide is a recording, so opening it does not draw a new card.']
 ],
 emoji:[
  ['How to design a fair clue','Use a small row of emojis that describe one situation. For example, a desk, coffee and a wrapped present might suggest a holiday note to a coworker. Add one correct meaning and two distinct alternatives in the editor. Avoid two answers that describe the same story. The clue should not require private facts the recipient cannot know.'],
  ['Try the practice round before sharing','Practice cards on this page use preset questions, not your friend’s greeting. Notice how the context changes the meaning of an icon. Check that your real card’s three choices make sense together and preview the greeting. A wrong guess can be retried.'],
  ['When a clue is not needed','Leave it off for a simple greeting or a recipient who finds emoji difficult to read. When the sender adds one, the recipient can choose Read the card rather than guess. The hidden message is still part of the complete share link; a clue is a playful reveal, not a password.']
 ],
 voice:[
  ['Match a style to the message','Try Tiny Voice for a playful note, Secret Whisper for a quiet delivery, or Elf Courier for a lively holiday greeting. Play it once before sharing. A short line with natural punctuation makes a custom reading easier to understand than one long sentence.'],
  ['Why the voice may differ across devices','The built-in readings and custom messages do not necessarily use the same audio source. Custom messages depend on the browser and the device’s speech voices, so pronunciation or voice quality can change. The written wish remains available even when someone cannot hear the audio.'],
  ['If no sound plays','Check the device volume and try tapping the visible Play control. Some browsers require a user interaction before playing sound. If you opened an in-app preview, try opening the complete link in a regular browser. Share voice card makes an interactive link; it is not a downloadable recording.']
 ],
 sharing:[
  ['A practical test before you send','Copy the full link and open a new browser tab, or use the recipient preview in the maker. Check that the chosen cover, wish and signature are right. If you intentionally enabled foil or a clue, check the reveal. Opening the link should not require the recipient to create an account.'],
  ['Which format should you use?','If you want an animation or an optional puzzle, send the interactive link. If you need the photo to appear on the card, use Save PNG or Share image. If you want a standalone interactive copy, use Save card file and make sure the recipient can download and open an HTML file. A screenshot or PNG cannot retain the animation.'],
  ['If a link was cut off or forwarded','The part after the hash character contains the card data. Do not shorten or manually edit it unless your messaging service preserves the entire link. If it was cut off, return to the maker and copy a fresh link. The message is encoded, not encrypted, and anyone who gets a complete copy can read it.']
 ]
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderGuideHelp(key){
 return '<section class="guide-practical" aria-labelledby="practical-help"><h2 id="practical-help">'+(key==='hub'?'Which guide should I start with?':'Practical tips before you send')+'</h2>'+help[key].map(([h,p])=>'<h3>'+esc(h)+'</h3><p>'+esc(p)+'</p>').join('')+'</section>';
}
module.exports={renderGuideHelp};
