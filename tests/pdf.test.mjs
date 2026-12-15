import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import service from '../worker/index.js'

const read = f => readFileSync('rendered/' + f, 'utf8')
const html = read('pdf/index.html')
const library = read('pdf/vendor/pdf-lib.min.js')
const code = read('pdf/engine.js')
const context = vm.createContext({ setTimeout, clearTimeout, Blob, ArrayBuffer, Uint8Array })
vm.runInContext(library, context)
const engine = vm.runInContext(code + '\nPdfEngine', context)

test('PDF tool is reachable through the family page and catalog, with the home CSP', async () => {
  const entry = JSON.parse(read('collection.json')).filter(x => x.url === '/pdf/')
  assert.equal(entry.length, 1)
  const [pdf] = entry
  assert.deepEqual([pdf.kind,pdf.topic,pdf.source,pdf.access],['网站','工具','本站','实用工具'])
  const section = read('family/index.html').split('<h2>家里的小工具</h2>')[1].split('</section>')[0]
  for (const token of ['href="/pdf/"', pdf.name, pdf.desc]) assert(section.includes(token))
  const policy = s => s.match(/<meta (?=[^>]*http-equiv="Content-Security-Policy")[^>]*content="([^"]+)"/)[1]
  assert.equal(policy(html), policy(read('index.html')))
  assert.match(policy(html), /connect-src 'none'/)
  assert.match(html, /<meta (?=[^>]*name="robots")[^>]*content="noindex,nofollow,noarchive"/)
  assert.match(html, /<meta (?=[^>]*name="referrer")[^>]*content="no-referrer"/)
  assert.doesNotMatch(html, /<script(?![^>]* src=)|<style|\sstyle=|\son\w+=|src="(?:https?:|blob:|data:|\/\/)/i)
  assert.equal((html.match(/<details>/g) || []).length, 4)
  assert.doesNotMatch(code + library + read('pdf/tool.js') + read('portal.js'),
    /\beval\s*\(|\bnew Function\s*\(|\bfetch\s*\(|\bsendBeacon\b|\bWebSocket\b|XMLHttpRequest/)
  for (const path of ['/pdf/','/pdf/vendor/pdf-lib.min.js','/pdf/engine.js','/pdf/tool.css','/pdf/tool.js']) {
    const r = await service.fetch(new Request('https://tianliao.me' + path), {})
    assert.equal(r.status, 200)
    assert.equal(await r.text(),read(path === '/pdf/' ? 'pdf/index.html' : path.slice(1)))
  }
})

test('Every combination of orientation, quarter-turns, paper and margins fits without cropping', () => {
  for (const size of ['a4','letter','photo'])
    for (const orientation of ['auto','portrait','landscape'])
      for (const margin of [0,5,12])
        for (const turns of [0,1,2,3]) {
          const item = { width: 2000, height: 1200, turns }
          const {pw,ph,iw,ih,x,y} = engine.layout(item,{size,orientation,margin})
          assert.equal(pw > ph, orientation === 'auto' ? turns % 2 === 0 : orientation === 'landscape')
          assert(Math.abs(iw / ih - (turns % 2 ? .6 : 5 / 3)) < 1e-6)
          assert(Math.abs(Math.min(x,y) - margin * 72 / 25.4) < 1e-6)
          assert(Math.abs(iw + 2*x - pw) < 1e-6 && Math.abs(ih + 2*y - ph) < 1e-6)
        }
})

test('Locally bundled PDF library merges in list order and skips bad inputs', async () => {
  const { PDFDocument } = context.PDFLib
  async function fixture(widths, encrypted = false) {
    const doc = await PDFDocument.create()
    for (const w of widths) doc.addPage().setSize(w,260)
    if (encrypted) doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({}))
    const bytes = await doc.save()
    return engine.pdfInfo(new Blob([bytes]))
  }
  const a = await fixture([220,230]), b = await fixture([340])
  const invalid = await engine.pdfInfo(new Blob(['invalid']))
  const locked = await fixture([150],true)
  assert.equal(locked.error,'设了密码，无法合并')
  assert(invalid.error)
  const result = await engine.generate([b,locked,invalid,a],{},()=>{})
  assert.equal(result.pages,3)
  const reloaded = await PDFDocument.load(await result.blob.arrayBuffer())
  assert.deepEqual(Array.from(reloaded.getPages(),p=>p.getWidth()),[340,220,230])
  assert.equal(await engine.generate([invalid,locked],{},()=>{}),null)
})
