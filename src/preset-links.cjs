function presetHref(key,note,edition){
 const params=new URLSearchParams({preset:key});
 if(note!==undefined)params.set('note',note);
 if(edition)params.set('edition',edition);
 return '/#'+params.toString().replaceAll('&','&amp;');
}
function readPreset(location){
 if(location.hash.startsWith('#card='))return null;
 const params=new URLSearchParams(location.hash.startsWith('#preset=')?location.hash.slice(1):location.search);
 const key=params.get('preset');
 return key?{key,note:params.get('note')||'',edition:params.get('edition')}:null;
}
module.exports={presetHref,readPreset};
