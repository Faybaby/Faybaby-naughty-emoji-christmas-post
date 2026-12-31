"""Regenerate outlined title artwork if the card lettering changes (fontTools)."""
from pathlib import Path
import json
import subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform

root = Path(__file__).resolve().parents[1]
command = 'console.log(JSON.stringify(require("./src/holidays/calendar.cjs").pages.map(x=>x.lettering.split("/")[1])))'
titles = json.loads(subprocess.check_output(["node", "-e", command], cwd=root))
typeface = TTFont(root / "src/fonts/great-vibes.ttf")
glyphs = typeface.getGlyphSet()
mapping = typeface.getBestCmap()


def outline(title):
    pen = SVGPathPen(glyphs, ntos=lambda value: str(round(value)))
    bounds = BoundsPen(glyphs)
    x = 0
    for char in title:
        glyph = glyphs[mapping[ord(char)]]
        offset = Transform(1, 0, 0, -1, x, 0)
        for target in (pen, bounds):
            glyph.draw(TransformPen(target, offset))
        x += glyph.width
    return [list(map(round, bounds.bounds)), pen.getCommands()]


art = {key: outline(key) for key in sorted(set(titles))}
(root / "src/holidays/titles.json").write_text(json.dumps(art, ensure_ascii=False, indent=1) + "\n")

