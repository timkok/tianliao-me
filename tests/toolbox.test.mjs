import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import site from '../worker/index.js'

const read=file=>fs.readFileSync('rendered/'+file,'utf8')
const get=path=>site.fetch(new Request('https://tianliao.me/'+path),{})
const fresh=['photo','time','text','work/sample-size','tools']
const tools=[...fresh,'pdf','swim','benefits','energy']
const policy=s=>s.match(/<meta (?=[^>]*http-equiv="Content-Security-Policy")[^>]*content="([^"]+)"/)[1]
test('Utility routes, privacy policy, safety note and deployable assets',async()=>{
  for(const tool of tools){
    const html=read(tool+'/index.html')
    const response=await get(tool+'/')
    assert.equal(response.status,200,tool)
    assert.equal(await response.text(),html)
    assert.equal(policy(html),policy(read('index.html')))
    assert.match(html,/noindex,nofollow,noarchive/)
    assert.match(html,/no-referrer/)
    assert.match(html,/请勿在公用电脑上处理含个人信息的文件|Avoid processing files with personal information on public computers/)
    assert.doesNotMatch(html,/<script(?![^>]* src=)|<style|\sstyle=|\son\w+=|src="(?:https?:|blob:|data:|\/\/)/i)
    for(const [_,url] of html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css|svg|png))(?:\?[^"]*)?"/g)){
      const name=url.slice(1)
      const asset=await get(name)
      assert.equal(asset.status,200,url)
      assert.deepEqual(Buffer.from(await asset.arrayBuffer()),fs.readFileSync('rendered'+url))
      if(name.endsWith('.js'))assert.doesNotMatch(read(name),/\beval\s*\(|\bnew Function\s*\(|\bfetch\s*\(|sendBeacon|WebSocket|XMLHttpRequest/)
    }
  }
  assert.ok(read('photo/page.js').includes('createImageBitmap'))
  assert(!read('text/index.html').includes('opencc-1.4.2.js'))
  const file='text/vendor/opencc-1.4.2.js'
  assert.equal(await (await get(file)).text(),read(file))
  assert.doesNotMatch(read(file),/\beval\s*\(|\bnew Function\s*\(|\bfetch\s*\(|sendBeacon|WebSocket|XMLHttpRequest/)
  const cc=vm.runInNewContext(read(file)+';OpenCC')
  assert.equal(cc.Converter({from:'cn',to:'twp'})('软件和鼠标'),'軟體和滑鼠')
  assert.equal(cc.Converter({from:'twp',to:'cn'})('軟體和滑鼠'),'软件和鼠标')
})
test('Toolbox, family, work and catalog all link to the correct routes',()=>{
  const rows=JSON.parse(read('collection.json'))
  for(const path of fresh){
    const entries=rows.filter(r=>r.url==='/'+path+'/')
    assert.equal(entries.length,1)
    const {kind,topic,access,source,checked}=entries[0]
    assert.deepEqual([kind,topic,source,access,checked],['网站','工具','本站','实用工具','2026-12-13'])
  }
  for(const path of tools.filter(p=>p!=='tools'))assert(read('tools/index.html').includes('href="/'+path+'/"'))
  for(const prefix of ['','family/'])assert(read(prefix+'index.html').includes('href="/tools/"'))
  for(const prefix of ['work/','work/projects/'])assert(read(prefix+'index.html').includes('href="/work/sample-size/"'))
  const note=read('work/index.html').match(/<aside class="v-note">([^<]*employer[^<]*)<\/aside>/)[1]
  assert(read('work/sample-size/index.html').includes(note))
})
test('HKO conversion samples and birthday rules',()=>{
  const C=vm.runInNewContext(read('time/calendar.js')+';Calendar')
  for(const [day,result] of Object.entries({
    '2024-02-09':'癸卯腊月三十','2024-02-10':'甲辰正月初一','2024-12-31':'甲辰腊月初一',
    '2025-01-01':'甲辰腊月初二','2025-01-29':'乙巳正月初一','2025-07-24':'乙巳六月三十',
    '2025-07-25':'乙巳闰六月初一','2025-08-22':'乙巳闰六月廿九','2025-08-23':'乙巳七月初一',
    '2026-02-16':'乙巳腊月廿九','2026-02-17':'丙午正月初一','2027-02-06':'丁未正月初一'
  })){
    const l=C.lunar(day)
    assert.equal(l.stem+l.name,result,day)
  }
  const birth=rule=>C.birthdays('2025-01-01',{mon:6,d:1,rule})
  assert.equal(birth('strict')[0].dates[0].date,'2025-07-25')
  assert.equal(birth('strict')[1].dates.length,0)
  assert.equal(birth('fallback')[0].dates.length,1)
  assert.equal(birth('fallback')[1].dates[0].date,'2026-07-14')
  assert.equal(C.birthdays('2026-12-14',{mon:1,d:1,rule:'normal'})[1].dates[0].remaining,54)
})
test('Time zones, minute-level overlap and DST gap and fold',()=>{
  const C=vm.runInNewContext(read('time/calendar.js')+';Calendar')
  const d=C.nextChange(Date.parse('2026-12-13'))
  assert.deepEqual([d.day,d.from,d.to],['2027-03-14',13,12])
  const plan=day=>C.buildPlan(day,['08:05','22:00','08:00','21:45'])
  assert.equal(plan('2027-03-14').slots.length,23)
  const fall=plan('2027-11-07')
  assert.equal(fall.slots.length,25)
  assert.equal(fall.slots.filter(s=>s.us.hm==='01:00').length,2)
  const winter=plan('2026-12-13')
  assert.equal(winter.slots[8].match.length,40)
  assert.equal(winter.slots[20].cn.day,'2026-12-14')
})
test('Two-sample normal power matches statsmodels 0.15.0 incl. allocation and direction',()=>{
  const P=vm.runInNewContext(read('work/sample-size/power.js')+';Power')
  for(const [e,alpha,power,r,tails,a,b] of [
    [P.h(.2,.25),.05,.8,1,2,1092,1092],[P.h(.1,.12),.05,.9,2,2,3851,7701],
    [P.h(.5,.55),.025,.9,1,1,2095,2095],[P.h(.4,.32),.01,.8,.5,2,1258,629],
    [5/10,.05,.8,1,2,63,63],[3/12,.05,.9,2,1,206,412],[4/15,.01,.9,1.5,2,349,524],
    [P.h(.25,.3),.05,.8,1.5,1,821,1231]
  ]){
    const n=P.counts(P.need(alpha,power,tails),e,r)
    assert.deepEqual([n.a,n.b,n.total],[a,b,a+b])
  }
  const h=P.fixed(P.need(.05,.8,2),500,500)
  assert(Math.abs(P.invert(.2,1,h)-.275201767)<1e-8)
})
