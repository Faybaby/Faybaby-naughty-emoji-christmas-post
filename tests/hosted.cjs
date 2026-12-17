const fs=require('node:fs');
module.exports=f=>fs.readFileSync(f,'utf8')
 .replace(/<link rel="stylesheet" href="(\/assets\/[^"]+)">/g,(_,asset)=>'<style>'+fs.readFileSync('dist'+asset,'utf8').replaceAll('/art/','art/')+'</style>')
 .replace(/<script defer src="(\/assets\/[^"]+)"><\/script>/g,(_,asset)=>'<script>'+fs.readFileSync('dist'+asset,'utf8')+'</script>');
