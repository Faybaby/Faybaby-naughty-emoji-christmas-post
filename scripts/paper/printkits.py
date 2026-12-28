"""Vector print sheets used by the companion Node generator. Coordinates in pt."""
import json
import re
import sys
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

D = 180 * mm
RED = "#B9271A"
DARK = "#4F241D"
BODY = "#523933"
GOLD = "#A06924"
BLUE = "#255978"
LIGHT = "#DBAD6D"

def path(c, d):
    # The JavaScript entry point normalizes all models to absolute SVG commands.
    parts = re.findall(r'[A-Za-z]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)', d)
    p = c.beginPath()
    i = 0
    while i < len(parts):
        cmd = parts[i]
        n = {'M': 2, 'L': 2, 'Q': 4, 'C': 6, 'Z': 0}[cmd]
        pts = [float(x) for x in parts[i+1:i+1+n]]
        i += n + 1
        if cmd == 'M':
            x,y = pts
            p.moveTo(x,y)
        elif cmd == 'L':
            x,y = pts
            p.lineTo(x,y)
        elif cmd == 'Q':
            a,b,u,v = pts
            p.curveTo((x+2*a)/3,(y+2*b)/3,(2*a+u)/3,(2*b+v)/3,u,v)
            x,y = u,v
        elif cmd == 'C':
            p.curveTo(*pts)
            x,y = pts[-2:]
        elif cmd == 'Z':
            p.close()
    return p

def page(m, paper, label, dest):
    w,h = paper
    x0 = (w-D)/2
    dx = h-letter[1]
    top = 97 + dx*.4
    end = top+D
    c = canvas.Canvas(str(dest), pagesize=paper, invariant=True, pageCompression=True)
    c.setTitle(m['title'] + ' | Chinese Paper Cutting Template ('+label+')')
    c.setAuthor('Paper Bloom')
    c.setSubject('Chinese paper cutting. Print at 100% on '+label+' paper. Fold on dashes. Cut on solid red lines.')
    c.setCreator('Paper Bloom Print Studio')
    c.setLineJoin(1)
    c.setLineCap(1)

    def text(x, y, line, font='Helvetica', size=10.5, color=BODY, maxwidth=None, right=False):
        assert maxwidth is None or stringWidth(line, font, size)<maxwidth, (line, stringWidth(line,font,size),maxwidth)
        c.setFont(font,size)
        c.setFillColor(HexColor(color))
        (c.drawRightString if right else c.drawString)(x+x0,h-y,line)

    def rule(x1,y1,x2,y2,color=LIGHT,width=.6,dash=None):
        c.saveState()
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(width)
        if dash: c.setDash(dash, 0)
        c.line(x0+x1,h-y1,x0+x2,h-y2)
        c.restoreState()

    def art(x,y,size):
        c.saveState()
        c.translate(x0+x,h-y)
        c.scale(size/600,-size/600)
        c.setFillColor(HexColor(RED))
        c.drawPath(path(c,m['expanded']), fill=1,stroke=0,fillMode=0)
        c.setFillColor(HexColor('#FFDA85'))
        for d in m['gold']: c.drawPath(path(c,d), fill=1,stroke=0,fillMode=0)
        c.restoreState()

    # Title, a thumbnail of the real folded-and-cut result and a registration ruler.
    header = top-63
    text(0,header,'P A P E R   B L O O M     /     C H I N E S E   P A P E R   C U T T I N G', 'Helvetica-Bold', 8.5, RED)
    text(0,header+30,m['title'],'Times-Bold',29,DARK,maxwidth=D-180)
    text(0,header+47,f'{label}   /   Print at 100% on thin paper.   /   {m["n"]} layers', 'Helvetica',10.5,BODY,maxwidth=D-180)
    rule(D-158,header+25,D-86,header+25,GOLD,.85)
    for tick in range(5):
        tall=5 if tick in (0,4) else 2.5
        rule(D-158+18*tick,header+25-tall,D-158+18*tick,header+25+tall,GOLD,.85)
    text(D-149,header+42,'1 in / 25.4 mm','Helvetica',9.5,GOLD)
    art(D-65,header-10,65)

    # Shade only the paper that stays. A folded crease is never a cut edge.
    c.saveState()
    c.translate(x0,h-top)
    c.scale(D/600,-D/600)
    c.setFillColor(HexColor('#FBE5DD'))
    c.drawPath(path(c,m['panel']+' '+ ' '.join(m['cuts'])),fill=1,stroke=0,fillMode=0)
    c.setFillColor(HexColor('#D5A752'))
    for d in m['gold']:
        c.drawPath(path(c,d),fill=1,stroke=0,fillMode=0)
    c.setStrokeColor(HexColor(RED))
    c.setLineWidth(1.05)
    for d in m['cuts']+[m['outline']]:
        c.drawPath(path(c,d),stroke=1,fill=0)
    c.restoreState()
    rule(D/2,top,D/2,end,BLUE,.75,[4,3])
    if m['n']==4: rule(0,top+D/2,D,top+D/2,BLUE,.75,[4,3])
    c.setLineWidth(.6)
    c.setStrokeColor(HexColor('#6A625E'))
    c.rect(x0,h-end,D,D)
    for x,side in [(0,-1),(D,1)]:
        for y,sgn in [(top,-1),(end,1)]:
            rule(x+side*2,y,x+side*8,y,'#545151',.5)
            rule(x,y+sgn*2,x,y+sgn*8,'#545151',.5)

    legend=end+19+dx*.2
    rule(0,legend-3,21,legend-3,BLUE,.9,[4,3])
    text(28,legend,'Fold back','Helvetica-Bold',10,BLUE)
    rule(106,legend-3,127,legend-3,RED,1.2)
    text(134,legend,'Cut','Helvetica-Bold',10,RED)
    c.setFillColor(HexColor('#FBE5DD'))
    c.rect(x0+183,h-legend-1,20,10,fill=1,stroke=0)
    text(210,legend,'Keep','Helvetica-Bold',10,DARK)
    text(D,legend,'Trim square   /   180 mm  (7.09 in)','Helvetica',10,BODY,right=True)
    rule(0,legend+12,D,legend+12)
    base=legend+33+dx*.16
    steps=[
      ('Trim',['Cut out the square','along its thin gray','border. Keep the','design facing you.']),
      ('Fold',['Tuck the left half','behind the right.']+(['Fold the bottom','half behind the top.'] if m['n']==4 else ['Press the dashed','crease flat.'])),
      ('Cut',['Follow the solid red','lines through all','layers. Cut inside','shapes first.']),
      ('Open',['Open one layer at','a time. '+('Trace the' if m['gold'] else 'Flatten it')]+(['gold Fu with a','metallic pen.'] if m['gold'] else ['and turn the clean','side toward you.']))
    ]
    for k,(title,lines) in enumerate(steps):
        x=k*(D+10)/4
        text(x,base,'0'+str(k+1),'Helvetica-Bold',10,RED)
        text(x+19,base,title,'Times-Bold',15,DARK)
        for l,line in enumerate(lines):
            text(x,base+16+l*12.6,line,size=10.5,maxwidth=(D+10)/4-8)
    safety=base+76+dx*.18
    rule(0,safety-10,D,safety-10)
    text(0,safety+5,'Adults should supervise children and make all enclosed cuts.','Helvetica-Bold',10.5,RED,maxwidth=D)
    host='animatedxmascards.com/chinese-paper-cutting/templates/'
    text(0,safety+21,'More patterns at '+host,'Helvetica',9.3,BODY,maxwidth=D-60)
    c.linkURL('https://'+host,(x0,h-safety-25,x0+stringWidth('More patterns at '+host,'Helvetica',9.3),h-safety-12),relative=0,thickness=0)
    text(D,safety+21,'Nº  '+str(m['index']+1).zfill(2),'Helvetica-Bold',9.3,GOLD,right=True)
    assert safety+21 < h-25
    c.showPage()
    c.save()

if __name__=='__main__':
    dest=Path(sys.argv[1])
    for model in json.load(sys.stdin):
        for size,page_size,name in [('a4',A4,'A4'),('letter',letter,'US Letter')]:
            page(model,page_size,name,dest/f"{model['key']}-{size}.pdf")
