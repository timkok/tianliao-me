"""Draw the five-year US flows using the same cells as the interactive chart."""
import json
from PIL import Image, ImageDraw, ImageFont

def draw(folder):
    data = json.loads((folder/'data.js').read_text().split('=',1)[1].rstrip(';\n'))
    cells = [[0]*5 for _ in range(5)]
    for year, group, victim, relation, count in data['us']:
        cells[group][victim] += count
    scale = 400/sum(map(sum,cells))
    def positions(rows):
        top, result = 128, []
        for row in rows:
            result.append(top)
            top += sum(row)*scale + 16
        return result
    left, right = positions(cells), positions(zip(*cells))
    im = Image.new('RGB',(1200,630),'#102e40')
    pen = ImageDraw.Draw(im,'RGBA')
    font = ImageFont.truetype('DejaVuSans-Bold.ttf',39)
    pen.text((62,36),'THE DENOMINATOR MATTERS',font=font)
    pen.text((1138,45),'US   /   2021–25',font=font.font_variant(size=25),anchor='ra',fill='#92d6cd')
    for i,row in enumerate(cells):
        for j,n in enumerate(row):
            if not n:
                continue
            h = n*scale
            curve = [(68+1064*t, left[i]+(right[j]-left[i])*t*t*(3-2*t)) for t in (k/200 for k in range(201))]
            color = ['#77b9dc','#ed9369','#53c6b0','#b998ed','#ffd575'][i]
            pen.polygon(curve+[(x,y+h) for x,y in reversed(curve)],fill=color+('e0' if i==j else '99'))
            left[i] += h
            right[j] += h
    im.save(folder/'cover.png')
