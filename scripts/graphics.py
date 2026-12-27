from storage import file_key
"""Generate vector line art and deterministic topic thumbnails without client scripting."""
from pathlib import Path
from math import sin
from hashlib import sha256
colors={'healthcare':('#2950a2','#e3eefe'),'ai':('#4846b5','#e9e8ff'),'decisions':('#175f7b','#deeff8'),'health':('#0a746a','#dcf2ed'),'society':('#825224','#f9eddd'),'learning':('#226737','#e4f1de')}
def svg(content,w=192,h=128):
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="none">{content}</svg>'
def terrain(compact=False):
 """A river cut through a contour plot. The skyline is an illustration, not a map."""
 scene=['''<defs>
 <linearGradient id="sky" x2=".2" y2="1"><stop stop-color="#ace1ee" stop-opacity=".2"/><stop offset=".65" stop-color="#b6dfe2" stop-opacity=".4"/><stop offset="1" stop-color="#e2f4ef" stop-opacity=".15"/></linearGradient>
 <linearGradient id="sun" x2=".4" y2="1"><stop stop-color="#fdd684"/><stop offset="1" stop-color="#f48a52"/></linearGradient>
 <linearGradient id="water" x2=".8" y2=".4"><stop stop-color="#649ed9"/><stop offset=".56" stop-color="#b3dfe3"/><stop offset="1" stop-color="#63b6b2"/></linearGradient>
 <linearGradient id="hills" x2=".87" y2=".6"><stop stop-color="#c6d3ff"/><stop offset=".49" stop-color="#86a9ee"/><stop offset="1" stop-color="#315ecb"/></linearGradient>
 <linearGradient id="bank" x2=".75" y2=".45"><stop stop-color="#9abaf6"/><stop offset=".55" stop-color="#305cc6"/><stop offset="1" stop-color="#14377b"/></linearGradient>
 <linearGradient id="pine"><stop stop-color="#128289"/><stop offset="1" stop-color="#19435f"/></linearGradient>
 <linearGradient id="ink"><stop stop-color="#345ce4"/><stop offset=".48" stop-color="#2f54cb"/><stop offset="1" stop-color="#088283"/></linearGradient>
 <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.15" fill="#7999c7" opacity=".46"/></pattern>
 <pattern id="lit" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M1 0v2" stroke="#d5eafa"/></pattern>
 <linearGradient id="fade"><stop/><stop offset=".13" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1"/></linearGradient>
 <mask id="sides"><rect width="720" height="376" fill="url(#fade)"/></mask></defs>
 <g mask="url(#sides)">
 <path fill="url(#sky)" d="M166 206Q230 98 329 100C435 101 419 32 533 35Q657 38 680 205Z"/>
 <path fill="url(#grid)" d="M0 230L92 118L182 82L266 89L317 45L446 46L535 23L619 44L695 91V244H0Z"/>
 <circle cx="536" cy="122" r="70" fill="url(#sun)"/>
 <g stroke="white" stroke-linecap="round" opacity=".84"><path d="M442 105h60m30 33h105m-53-8h81m-200-17h26" stroke-width="3"/><path d="M514 66h107m-93 7h52m-141 45h35"/></g>
 <path d="M3 205Q79 149 118 170T209 142Q248 114 298 146T391 140Q437 123 493 165T598 147Q679 75 722 134V239H3Z" fill="#bbdce5"/>
 <path d="M6 227Q124 134 225 197T374 160Q431 117 517 178Q550 197 587 169Q671 114 720 149V229H0Z" fill="#8bc2c9"/>
 <g fill="#45889d"><path d="M272 225V177h12v-16h9v-10h14v21h8v-12h12v6h7v-18h21v36h23v-46h11v10h11v19h12v-24h6v-8h13v31h6v-10h11v19h6v-19h9v66Z"/></g>
 <path d="M304 220V181h10v-35h14v14h8v-35h4v-6h6l2-32 2 32h6v7h4v55h7v-28h12v43h8v-37h5v-9h8l4-36 3 36h10v46h8v-16h14v38Z" fill="#1d617e"/>
 <path d="M337 129h16v68h-16zm32 27h8v36h-8zm26-1h11v39h-11z" fill="url(#lit)"/>
 <path d="M256 216Q333 196 421 210T718 202L720 232H265Z" fill="#247481"/>
 <path d="M119 222Q420 204 720 222V296Q407 350 185 289Z" fill="url(#water)"/>
 <path d="M463 221h127m-64 7h58m-105 8h81m-34 11h78m-103 5h53m-49 8h77m-47 9h52m-36 14h17" stroke="#fff0bb" stroke-width="3"/>
 <path d="M342 235h88m-45 8h68m-42 18h61m140-22h84m-37-11h45m-325 61h104m-40-8h32m68 35h65m-133-19h91m38-41h20m-278 14h120m-63-3h94" stroke="#fff" stroke-width="2" opacity=".8"/>
 <g stroke="#164c70">
 <path d="M370 203Q438 182 479 145Q553 208 627 145Q673 187 720 193" stroke-width="2.5"/>
 <path d="M479 136v88m148-88v88" stroke-width="6"/>
 <path d="M365 199h355" stroke-width="5"/>''']
 for x in range(391,716,16 if compact else 9):
  if x<479:y=145+(479-x)*.6
  elif x>627:y=145+(x-627)*.54
  else:y=176-31*((x-553)/74)**2
  scene.append(f'<path d="M{x} {round(y)}V201"/>')
 scene.append('''</g>
 <path d="M467 225h25m122 0h25" stroke="#245c7c" stroke-width="5"/>
 <path d="M652 213Q675 164 720 174V270Q670 262 588 257Q624 239 705 233Q647 220 612 223Z" fill="#348e90"/>
 <path d="M720 224Q640 273 580 277Q631 282 548 294Q478 305 458 320Q591 333 720 295Z" fill="url(#pine)"/>
 <path d="M0 265C147 274 133 133 241 133S384 288 522 257Q425 287 271 292T0 265Z" fill="url(#hills)"/>
 ''')
 # Each isoline has the same smooth cubic joins with only the control points varying.
 for j in range(0,33,3 if compact else 1):
  d=f'M0 {248+j}C119 {264+j} {145+j} {133+j*4} {241+j*2} {133+j*4}S{399+j} {285+j} {522-j*3} {257+j*2}'
  scene.append(f'<path d="{d}" stroke="#e8f5ff" stroke-width="1" opacity=".69"/>')
 scene.append('''<path d="M0 274C122 330 196 196 301 198S466 312 535 308Q459 359 224 306Q118 326 0 274Z" fill="url(#bank)"/>''')
 for j in range(0,19,2 if compact else 1):
  scene.append(f'<path d="M0 {274+j}C131 {326+j} {199+j*3} {198+j*6} {301+j*2} {198+j*6}S441 334 540 308" stroke="#aedaff" stroke-width="1" opacity=".65"/>')
 scene.append('''<path d="M0 258C114 273 160 115 240 110S373 271 516 243" stroke="url(#ink)" stroke-width="2.75"/>''')
 for x,y in [(118,207),(240,110),(398,220)]:
  scene.append(f'<path d="M{x} {y-39}V{302+x%23}" stroke="#3d70c7" stroke-dasharray="2 5"/><circle cx="{x}" cy="{y}" r="13" fill="#425de3" opacity=".22"/><circle cx="{x}" cy="{y}" r="6" fill="#284ebe" stroke="white" stroke-width="2.5"/>')
 scene.append('''<path d="M309 79q10-2 16 6 2-11 14-15m-65 20q7-1 12 5 3-8 11-10m57-27q6-1 10 5 2-8 11-9" stroke="#327994" stroke-width="2.4" stroke-linecap="round"/>
 <path d="M85 338h230m-107 7h151m132-4h142" stroke="#6397bd" opacity=".46"/>
 </g>''')
 return svg(''.join(scene),720,376)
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
 (d/'river.svg').write_text(terrain(compact=True))
 for i,x in R.items():(d/'thumbs'/(file_key(i)+'.svg')).write_text(thumb(x['field'],i))
 for i in colors:(d/'thumbs'/(file_key(i)+'.svg')).write_text(thumb(i,i))

