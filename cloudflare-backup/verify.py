"""Read-only page checks and synthetic API flow against the isolated backup. No live-site data."""
import concurrent.futures, hashlib,json,time,uuid,urllib.request,urllib.error,pathlib,xml.etree.ElementTree as ET
base='https://animatedxmascards-backup.leilinfan.workers.dev'
def fetch(path,body=None,origin=base):
 req=urllib.request.Request(base+path,data=None if body is None else json.dumps(body).encode(),
   headers={'User-Agent':'curl/8.0',**({'Content-Type':'application/json','Origin':origin} if body is not None else {})})
 try:
  with urllib.request.urlopen(req,timeout=30) as r:return r.status,r.headers,r.read()
 except urllib.error.HTTPError as e:return e.code,e.headers,e.read()
def post(action,b,expected=200,origin=base):
 code,h,raw=fetch('/api/emoji/'+action,b,origin)
 assert code==expected,(action,code,raw[:500])
 return json.loads(raw)
def uid():return str(uuid.uuid4())
def page(path):
 code,h,b=fetch(path)
 assert code==200,(path,code)
 assert 'noindex' in h.get('X-Robots-Tag',''),path
 file=pathlib.Path('dist'+path+('index.html' if path.endswith('/') else ''))
 if file.exists():assert hashlib.sha256(b).digest()==hashlib.sha256(file.read_bytes()).digest(),path
 return path,code
assert fetch('/health')[0]==200
assert json.loads(fetch('/health')[2])['ok']
print('Live D1 health OK',flush=True)
robots=fetch('/robots.txt');assert b'Disallow: /' in robots[2]
sitemap=ET.parse('dist/sitemap.xml');paths=[x.text.removeprefix('https://animatedxmascards.com') for x in sitemap.findall('.//{*}url/{*}loc')]
paths=list(dict.fromkeys(paths+['/c/','/new-year-card/','/share/rabbit/','/spring-paper/studio/','/card-source.txt','/emoji-connect/']))
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
 for result in ex.map(page,paths):print(*result,flush=True)
print('All page and legacy entry bytes match',len(paths),flush=True)
assert fetch('/there-is-no-such-card-qqq/')[0]==404
assert fetch('/api/emoji/country',{},'https://animatedxmascards.com')[0]==403
a,b=uid(),uid()
def join(d,h):return post('join',{'device':d,'animal':h,'flag':''})['token']
ta=tb=None
try:
 ta=join(a,'🧑');tb=join(b,'👩')
 pa=post('poll',{'token':ta});pb=post('poll',{'token':tb})
 assert pa['state']==pb['state']=='matched'
 assert post('send',{'token':ta,'kind':'emoji','value':['private text']},400)
 sent=post('send',{'token':ta,'kind':'emoji','value':['🎄','💌','✨']})['letter']
 pb=post('poll',{'token':tb});assert any(e.get('id')==sent['id'] and e.get('value')==['🎄','💌','✨'] for e in pb['events'])
 post('open',{'token':tb,'id':sent['id']})
 assert any(e.get('type')=='open' and e.get('id')==sent['id'] for e in post('poll',{'token':ta})['events'])
 print('Live stranger matching, emoji transmission, opening receipt, text rejected',flush=True)
finally:
 for t in (ta,tb):
  if t:post('leave',{'token':t})
def mail(action,d,**kw):return post('mail_'+action,{'device':d,**kw})
a,b,c=uid(),uid(),uid()
s=mail('send',a,request=uid(),art=127,emoji=['🎄','✨'])
mid=s['letters'][0]['id'];assert not mail('claim',a)['found']
assert mail('claim',b)['found']
assert not mail('list',c)['letters']
o=mail('open',b,id=mid);assert o['letters'][0]['emoji']==['🎄','✨']
mail('reply',b,id=mid,art=127,emoji=['💌'])
r=mail('open',a,id=mid);assert r['letters'][0]['replyEmoji']==['💌']
print('Live independent mailbox send, claim, sealed open, reply, receive; unrelated browser excluded',flush=True)
