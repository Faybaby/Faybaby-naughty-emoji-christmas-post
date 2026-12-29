const useNote=document.createElement('button');
useNote.id='useNote';useNote.textContent='Another wish';
const prankButton=document.createElement('button');
prankButton.textContent='Shuffle prank';
styleBar.append(useNote,prankButton);
useNote.onclick=()=>{
 if(snapshot)writeNote(noteForScene(design,state.role,resultMessageDisplay.textContent));
};
prankButton.onclick=()=>{
 if(!snapshot)return;
 const jokes=templatesFor(ROLES[state.role]).filter(t=>prankScene(t.deck)&&isSelectableDeck(t.deck));
 const jokesByScene=[...sceneNotes].filter(([id])=>prankScene(id)&&isSelectableDeck(id)).flatMap(([,list])=>list.map(localNote));
 const t=chooseAnother([...jokes,...jokesByScene],resultMessageDisplay.textContent);
 pairArtwork(t.deck);writeNote(t);updateBookTools();
};
const replay=document.createElement('button');replay.id='replay';replay.textContent='Replay opening';
btnResultHome.after(replay);
