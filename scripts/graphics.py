from storage import file_key
"""Generate vector line art and deterministic topic thumbnails without client scripting."""
from pathlib import Path
from math import sin,cos,exp
from hashlib import sha256
colors={'healthcare':('#2950a2','#e3eefe'),'ai':('#4846b5','#e9e8ff'),'decisions':('#175f7b','#deeff8'),'health':('#0a746a','#dcf2ed'),'society':('#825224','#f9eddd'),'learning':('#226737','#e4f1de')}
def svg(content,w=192,h=128):
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="none">{content}</svg>'
def terrain():
 def point(x,t):
  a=x/720
  return 255+46*t-157*exp(-((a-.645+.19*t)/.132)**2)*(.99-.32*t)-44*exp(-((a-.885+.068*t)/.073)**2)-66*exp(-((a-.236-.18*t)/.146)**2)*(.8+.42*t)+20*sin(a*17-5*t)+22*cos(9*a-3*t)
 def curve(q):
  return 'M'+' '.join('%.1f,%.1f'%(x,y) for x,y in q)
 lines=['''<defs>
 <linearGradient id="ink"><stop stop-color="#4165d2" stop-opacity="0"/><stop offset=".18" stop-color="#476fec"/><stop offset=".46" stop-color="#2445c0"/><stop offset=".72" stop-color="#187e95"/><stop offset=".93" stop-color="#28a991"/><stop offset="1" stop-color="#30a692" stop-opacity="0"/></linearGradient>
 <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#76bcb3" stop-opacity=".24"/><stop offset="1" stop-color="#9ad4ce" stop-opacity="0"/></linearGradient>
 <radialGradient id="edge"><stop offset=".64" stop-color="#fff"/><stop offset="1"/></radialGradient>
 <pattern id="sky" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="8.5" cy="8.5" r=".85" fill="#5b81bd" opacity=".5"/></pattern>
 <mask id="dust"><ellipse cx="360" cy="190" rx="359" ry="185" fill="url(#edge)"/></mask>
 </defs>
 <path d="M266 203Q299 145 344 177T454 144Q503 119 520 136T601 132Q641 114 662 136T720 144V256H243Z" fill="url(#mist)"/>
 <path d="M365 200Q418 183 483 168T573 175Q618 165 640 151T720 166V277H360Z" fill="url(#mist)"/>
 <rect width="720" height="380" fill="url(#sky)" mask="url(#dust)"/>
 <circle cx="570" cy="106" r="41" fill="#f3aa68" opacity=".9"/>
 <path d="M561 120h84m-78 6h51m-85-41h29m-16 5h36" stroke="#fff" opacity=".84" stroke-width="2"/>
 <path d="M318 84q9 0 15 8 2-10 15-14m-65 28q7-1 12 5 3-8 11-10m54-35q6-1 9 5 2-7 10-8" stroke="#326982" stroke-width="1.9" stroke-linecap="round"/>
 <g stroke="url(#ink)">''']
 def row(t):return curve((x,point(x,t))for x in range(0,721,6))
 for j in range(51):
  t=j/50
  lines.append(f'<path opacity="{.87-.44*t:.2f}" stroke-width="{1.45 if j%10==0 else .92}" d="{row(t)}"/>')
 lines.append('</g><g stroke="#4a90be" stroke-width=".7" mask="url(#dust)">')
 for x in range(18,720,10):
  d=curve((x-60*t,point(x-60*t,t))for t in [j/25 for j in range(26)])
  lines.append(f'<path opacity=".33" d="{d}"/>')
 lines.append('</g>')
 for x,col in [(185,'#325ae3'),(456,'#2749bb'),(625,'#097568')]:
  y=round(point(x,0),1)
  lines.append(f'<path d="M{x} {y-37}V{326-(x%43)}" stroke="{col}" stroke-dasharray="2 5" opacity=".65"/><circle cx="{x}" cy="{y}" r="13" fill="{col}" opacity=".135"/><circle cx="{x}" cy="{y}" r="5.4" fill="{col}" stroke="#fff" stroke-width="2.3"/>')
 lines.append('<path d="M101 338h339m26 0h103m-250 7h100" stroke="#74a3b8" opacity=".28"/>')
 return svg(''.join(lines),720,376)
def thumb(topic,i):
 c,b=colors[topic];s=int(sha256(i.encode()).hexdigest()[:5],16);v=s%5
 line=['<rect width="192" height="128" fill="'+b+'"/>',f'<g stroke="{c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">']
 if topic=='healthcare':
  line+=['<path d="M55 24h69l17 17v63H55z M124 24v18h17M70 44h36M70 55h27M69 90h54"/><path d="M37 76h40l7-10 10 15 13-27 8 17h40" stroke-width="3"/>']
 elif topic=='ai':
  for j in range(3):
   for k in range(4):line.append(f'<path opacity=".51" d="M39 {34+j*30}L96 {19+k*30} 153 {34+(j+1+v)%3*30}"/>')
  for a,n in enumerate([3,4,3]):
   for j in range(n):line.append(f'<circle cx="{39+a*57}" cy="{64-(n-1)*15+j*30}" r="{4 if a==1 else 6}" fill="{b if j!=v%n else c}"/>')
 elif topic=='decisions':
  line.append('<path d="M29 98H162M35 27V98M40 89Q87 85 112 56T159 24" stroke-width="3"/>')
  for j in range(6):
   h=12+j*7+(s>>j)%12;line.append(f'<path d="M{50+j*19} 98v-{h}" stroke-width="10" opacity=".43"/>')
  line.append(f'<circle cx="112" cy="56" r="7" fill="{c}" stroke="{b}"/>')
 elif topic=='health':
  for j in range(2):
   line.append('<path d="M'+' '.join(f'{30+x},{64+30*sin(x/19+v+3.14159*j):.1f}' for x in range(0,133,3))+'" stroke-width="3.4"/>')
  for x in range(0,132,7):
   dy=30*sin(x/19+v);line.append(f'<path opacity=".56" d="M{x+30} {64-dy:.1f}V{64+dy:.1f}"/>')
 elif topic=='society':
  line.append('<circle cx="96" cy="64" r="45"/><ellipse cx="96" cy="64" rx="22" ry="45"/><path d="M51 64h90M60 37Q97 58 132 37M60 91Q97 70 132 91"/>')
  line.append(f'<path d="M25 94Q53 {100+v*3} 137 48T151 64"/><circle cx="119" cy="59" r="5" fill="{c}"/>')
 else:
  line.append('<path d="M39 90Q70 80 96 96Q122 80 153 90V38Q122 31 96 45Q70 31 39 38ZM96 45V96M30 48V100Q73 91 96 106Q119 91 162 100V48M54 52l26 3M54 63l26 3M54 74l26 3"/><path d="M111 74l11-17 6 10 7-12 7 19z" fill="'+c+'" opacity=".7"/>')
 if i not in colors:
  line.append(f'<path d="M0 118h192" stroke-width="20" opacity=".06"/><path d="M0 116h192" opacity=".2"/>')
 line.append('</g>')
 return svg(''.join(line))
def build(out,R):
 d=out/'v3';(d/'thumbs').mkdir(exist_ok=True,parents=True)
 (d/'ridge.svg').write_text(terrain())
 for i,x in R.items():(d/'thumbs'/(file_key(i)+'.svg')).write_text(thumb(x['field'],i))
 for i in colors:(d/'thumbs'/(file_key(i)+'.svg')).write_text(thumb(i,i))

