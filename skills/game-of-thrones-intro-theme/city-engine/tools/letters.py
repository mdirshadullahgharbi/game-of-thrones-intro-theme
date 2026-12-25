"""big letters at the end of the film: text -> outlines for open.js. Used by city.py"""
import json,sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
def run(font,text):
    f=TTFont(font);h=hb.Font(hb.Face(hb.Blob.from_file_path(str(font))));b=hb.Buffer();b.add_str(text);b.guess_segment_properties();hb.shape(h,b);gs=f.getGlyphSet();o=[];x=0
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        n=f.getGlyphName(i.codepoint)
        if n=='.notdef':sys.exit(f'{font.name} has no letters for "{text}"')
        pen=DecomposingRecordingPen(gs);gs[n].draw(pen);o.append({'cmd':[[c,[list(q) if q else q for q in a]] for c,a in pen.value],'x':x+p.x_offset,'y':p.y_offset});x+=p.x_advance
    return {'upm':f['head'].unitsPerEm,'w':x,'g':o}
def make(CITY,C,fonts):json.dump({k:run(fonts/f,t) for k,(t,f) in C['title'].items()},open(CITY/'glyphs.json','w'))
