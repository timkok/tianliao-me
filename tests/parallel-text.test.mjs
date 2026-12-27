import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {JSDOM} from 'jsdom'

const glossary=JSON.parse(read('design/reading-en.json','utf8'))
const open=slug=>new JSDOM(read('rendered/read/'+slug+'/index.html','utf8')).window.document
const clean=s=>s.trim().replace(/\s+/g,' ')

test('Reviewed translations are page-local, with source links and uncertainty intact',()=>{
  const doc=open('can-search-recover-earlier-findings')
  const root=doc.querySelector('main')
  assert.equal(root.querySelectorAll('.tl-parallel input[type=checkbox]').length,1)
  const pairs=root.querySelectorAll('.tl-passage[data-source-text]')
  assert.ok(pairs.length>=7)
  for(const pair of pairs){
    const [source,english]=pair.children
    assert.equal(source.lang,'zh-CN')
    assert.equal(english.lang,'en')
    assert.equal(glossary[clean(source.textContent)],english.textContent)
  }
  assert.match(root.querySelector('.tl-gap [lang="en"]').textContent,/13\/20, 19\/20/)
  assert.ok(root.querySelector('.tl-gap strong').textContent.includes('出处待补'))
  assert.ok(root.querySelector('a[href^="https://doi.org/"]'))
  assert.ok(!read('rendered/v3/lexicon.js','utf8').includes('the six recoveries and the one miss'))
})

test('The imported partial heading is repaired without renumbering the second section',()=>{
  const doc=open('the-one-person-research-institute')
  for(const selector of ['#note-part-2','.tl-outline a[href="#note-part-2"]']){
    assert.equal(doc.querySelector(selector+' [lang="zh-CN"]').textContent,'重连检查')
    assert.equal(doc.querySelector(selector+' [lang="en"]').textContent,'Reconnection checks')
  }
  const result=doc.querySelector('#note-part-2+p')
  assert.match(result.querySelector('[lang=zh-CN]').textContent,/22 次均返回 ok/)
  assert.match(result.querySelector('[lang=en]').textContent,/All 22 checks/)
  assert.ok(doc.querySelector('.tl-summary.tl-repeated-title'))
})

test('Ready-to-send bilingual examples stay in their original language',()=>{
  const doc=open('summer-inquiry-checklist')
  const prompts=doc.querySelectorAll('p[data-source-text][lang]')
  assert.deepEqual([...prompts].map(p=>p.lang),['zh-CN','en'])
  assert.match(prompts[0].textContent,/2027/)
  assert.ok(!prompts[0].querySelector('.tl-passage'))
})

test('All five illustrated briefs offer the parallel reading switch before their outline and chart',()=>{
  for(const slug of [
    'can-search-recover-earlier-findings',
    'when-is-ai-good-enough',
    'the-economics-of-personal-cognitive-load',
    'united-states-higher-education-return-on-investment',
    'from-actual-risk-to-perceived-risk'
  ]){
    const doc=open(slug)
    const summary=doc.querySelector('.tl-summary')
    assert.equal(summary.lang,'en')
    assert.ok(summary.textContent.trim().length>=30)
    assert.doesNotMatch(summary.textContent,/Research brief in Chinese\./)
    assert.ok(doc.querySelector('.tl-summary + .tl-parallel + .tl-outline + #evidence'),slug)
    assert.ok(doc.querySelector('.tl-outline a[href="#evidence"]'))
    assert.ok(doc.querySelector('#evidence button[data-figure]'))
  }
})

test('English notes include unmatched records and do not infer a denominator for reported checks',()=>{
  const text=slug=>open(slug).querySelector('main').textContent
  assert.match(text('harmonizing-historical-codes'),/no match or more than one possible match/)
  for(const [slug,count] of [
    ['global-demography-and-economic-power-2050',31],
    ['household-economic-optimization',35],
    ['household-quality-of-life-united-states-and-china',45]
  ]){
    const content=clean(text(slug))
    assert.match(content,new RegExp(count+' (?:analytical )?checks passed'))
    assert.ok(!content.includes('All '+count+' '))
  }
})
