import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'https://vsrcollective.netlify.app'
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
p.setDefaultTimeout(35000)
for(const width of [1440,375]){
await p.setViewportSize({width,height:850})
const r=await p.goto(base+'/admin',{waitUntil:'domcontentloaded'})
assert.equal(r.status(),200)
await p.locator('main[data-ready=true]').waitFor()
await p.getByText('Continue with Google').waitFor()
assert.equal(await p.locator('main input').count(),0)
assert.equal(await p.locator('main button').count(),1)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.waitForFunction(()=>document.querySelector('main img')?.naturalWidth>0)
await p.waitForTimeout(400)
await p.screenshot({path:'google-'+width+'.png',fullPage:true})
console.log(width,'OK')
}
const req=p.request
for(const [path,status] of [['/api/admin/session',405],['/api/admin',403]]){
const res=await req.post(base+path,{headers:{origin:base}})
console.log(path,res.status())
assert.equal(res.status(),status)
}
await p.getByText('Continue with Google').click()
await p.waitForURL('https://accounts.google.com/**',{waitUntil:'commit'})
console.log('Reached Google', (await p.context().cookies(base)).some(c=>c.name==='vsr-google'&&c.httpOnly))
}finally{await b.close()}
