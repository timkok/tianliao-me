"""Render the two local brand drawings with Pillow at build time.

Only our closed absolute paths and x translations are allowed. Refuse new
shapes instead of silently producing stale app icons or share cards.
"""
from pathlib import Path
from xml.etree import ElementTree as ET
import re
from PIL import Image, ImageDraw


def contours(d):
    tokens = iter(re.findall(r'[A-Za-z]|-?[0-9.]+', d))
    def number():
        return float(next(tokens))
    def pair():
        return number(), number()
    points = []
    for cmd in tokens:
        if cmd == 'Z':
            yield points
            points = []
        elif cmd in 'ML':
            points.append(pair())
        elif cmd == 'H':
            points.append((number(), points[-1][1]))
        elif cmd == 'V':
            points.append((points[-1][0], number()))
        elif cmd in ('Q', 'C'):
            control = [points[-1], pair(), pair()]
            if cmd == 'C':
                control.append(pair())
            for i in range(1, 49):
                t = i / 48
                level = control
                while len(level) > 1:
                    level = [tuple(a*(1-t)+b*t for a,b in zip(p,q))
                             for p,q in zip(level,level[1:])]
                points.append(level[0])
        else:
            raise ValueError('Unsupported brand path '+cmd)
    if points:
        raise ValueError('Open brand path')


def render(svg):
    root = ET.parse(svg).getroot()
    scale = 16
    im = Image.new('RGBA',tuple(int(root.get(k))*scale for k in ('width','height')))
    draw = ImageDraw.Draw(im)
    def paint(node, dx=0, ink=None):
        tag = node.tag.split('}')[-1]
        ink = node.get('fill',ink)
        if 'transform' in node.attrib:
            match = re.fullmatch(r'translate\((\d+) 0\)',node.get('transform'))
            if not match:
                raise ValueError('Unsupported brand transform')
            dx += int(match[1])
        if tag in ('svg','g'):
            for child in node:
                paint(child,dx,ink)
        elif tag == 'rect':
            draw.rounded_rectangle((0,0,im.width-1,im.height-1),scale*int(node.get('rx')),fill=ink)
        elif tag == 'circle':
            x,y,r = (scale*float(node.get(k)) for k in ('cx','cy','r'))
            draw.ellipse((x-r,y-r,x+r,y+r),fill=ink)
        elif tag == 'path':
            for points in contours(node.get('d')):
                draw.polygon([((x+dx)*scale,y*scale) for x,y in points],fill=ink)
        elif tag != 'title':
            raise ValueError('Unsupported brand element '+tag)
    paint(root)
    return im


def icons(out: Path):
    folder = out/'v3'/'brand'
    badge = render(folder/'tl.svg')
    for size in (32,180,192,512):
        badge.resize((size,size),Image.Resampling.LANCZOS).save(folder/f'tl-{size}.png')
    badge.save(folder/'favicon.ico',sizes=[(n,n) for n in (16,32,48,64,256)])
    render(folder/'mark.svg').resize((792,400),Image.Resampling.LANCZOS).save(folder/'share-mark.png')
