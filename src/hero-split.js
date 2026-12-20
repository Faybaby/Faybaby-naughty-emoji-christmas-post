// Runs before either hero is painted. Preview URLs never enroll.
(()=>{
 const root=document.getElementById('screen-hero');
 const forced=new URLSearchParams(location.search).get('hero');
 let arm;
 try{arm=localStorage.getItem('xmas-hero-v1')}catch{}
 if(forced==='box'||forced==='single')arm=forced;
 if(arm!=='box'&&arm!=='single')arm=Math.random()<.5?'box':'single';
 root.dataset.arm=arm;
 root.toggleAttribute('data-boxes',arm==='box');
})();
