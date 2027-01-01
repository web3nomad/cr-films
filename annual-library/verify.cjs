const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const pw=require(process.env.PLAYWRIGHT_PATH||'playwright')
;(async()=>{
const b=await pw.chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1366,height:880}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))errors.push(r.url())})
const open=async m=>{await p.click('[data-tab='+m+']'); return p.locator('article').count()}
await p.goto(pathToFileURL(resolve(process.argv[2])).href)
assert.equal(await open('roll'),249)
const decode=async()=>p.evaluate(async()=>{
 const a=[...document.querySelectorAll('article img')]
 for(let i=0;i<a.length;i+=10)await Promise.all(a.slice(i,i+10).map(x=>{x.loading='eager';return x.decode()}))
 return a.length
})
assert.equal(await decode(),249)
await p.screenshot({path:'/tmp/annual-catalog-desk.jpg'})
assert.equal(await open('other'),19);await decode()
await open("book")
for(const [v,n,m] of [['06',25,13],['07',28,24],['08',42,11],['09',41,13],['10',41,13]]){
 await p.selectOption('#version',v)
 assert.equal(await open('book'),n);assert.equal(await open('extras'),m)
 console.log(v,n,m,await open('pairs'))
}
await open('roll');await p.selectOption('#scene','11')
assert.equal(await p.locator('article').count(),15)
const id=await p.locator('article').first().getAttribute('data-id')
await p.locator('article textarea').first().fill('侧面保留')
await p.locator('article .flags button').first().click()
await p.locator('article [data-pin]').nth(0).click()
await p.locator('article [data-pin]').nth(1).click()
await p.click('#pin');assert.equal(await p.locator('article').count(),2)
await p.locator('article .photo').first().click()
await p.locator('#stage img').evaluate(i=>i.decode())
await p.click('#zoom');await p.keyboard.press('ArrowRight')
await p.fill('#edit textarea','第二张');await p.keyboard.press('Escape')
assert.equal(await open('notes'),2);await p.reload();assert.equal(await p.locator('article').count(),2)
await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}}))
await p.click('#copy')
const copied=await p.evaluate(()=>window.copied);assert.ok(copied.includes(id)&&copied.includes('侧面保留')&&copied.includes('第二张'))
await p.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error()})
await p.click('#copy');assert.equal(await p.inputValue('#fallback textarea'),copied);await p.keyboard.press('Escape')
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#backup')])
const p2=await b.newPage();await p2.goto(p.url());await p2.setInputFiles('#file',await dl.path());await p2.waitForSelector('article')
assert.equal(await p2.locator('article').count(),2)
await p2.locator('article textarea').first().fill('新意见')
await p2.setInputFiles('#file',await dl.path());await p2.waitForFunction(()=>document.querySelector('#notice').textContent.includes('保留本地 2'))
assert.equal(await p2.locator('article textarea').first().inputValue(),'新意见')
assert.equal(await open('cast'),667)
assert.equal(await decode(),667)
for(const [id,expected] of [['99','H-99'],['214','H-214'],['1018','R37-01']]){
 await p.fill('#query',id)
 assert.equal(await p.locator('article').count(),1)
 assert.equal(await p.locator('article').getAttribute('data-id'),expected)
}
for(const v of ['01','02','03','04','05','05B','06','07','08','09','10']){
 await open('book');await p.selectOption('#version',v)
 const n=await p.locator('article').count()
 const alt=await open('extras')
 const pairs=await open('pairs')
 console.log('timeline',v,n,alt,pairs/2)
 assert.equal(pairs,2*({'06':16,'07':10,'08':16,'09':6,'10':11}[v]||0))
}
await open('roll')
await p.fill('#query','11-03');assert.equal(await p.locator('article').count(),1)
await p.fill('#query','')
await p.selectOption('#filter','喜欢');assert.equal(await p.locator('article').count(),1)
await open('notes')
await p.click('#intro summary')
await p.fill('#intro textarea','这一年 10\n＋04 Nina 校稿　窗光\n保留\n10B 美国 · 认路　空间')
await p.click('#intro button');assert.equal(await p.locator('article').count(),4)
assert.ok((await p.locator('article textarea').evaluateAll(ts=>ts.map(t=>t.value))).includes('〔10〕窗光\n保留'))
await open('roll')
for(const k of await p.evaluate(()=>ids.filter(k=>E[k].cell>=0))){
 await p.evaluate(k=>openFrame(k),k)
 await p.locator('#stage img').evaluate(i=>i.decode())
 await p.waitForFunction(()=>document.querySelector("#stage img").style.width!=="")
 console.log(k,await p.evaluate(()=>[document.querySelector("#stage img").width,document.querySelector("#stage figure").offsetWidth]))
 assert.ok(await p.evaluate(()=>Math.abs(document.querySelector('#stage img').width/document.querySelector('#stage figure').offsetWidth-3)<.04))
 await p.keyboard.press('Escape')
}

await p.setViewportSize({width:390,height:844})
await open('roll');await p.screenshot({path:'/tmp/annual-catalog-phone.jpg'})
for(const m of ['roll','book','extras','notes','other','pairs','cast']){
 await open(m);assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)
}
assert.deepEqual(errors,[])
console.log('All checks passed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
