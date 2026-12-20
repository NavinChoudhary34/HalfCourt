import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createHash} from 'node:crypto'
import {readFile,unlink} from 'node:fs/promises'
const email=randomUUID()+'@example.invalid'
const base=process.env.TEST_URL||'http://127.0.0.1:3000'
async function post(selected,address=email){
 const response=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test Player',email:address,selected})})
 const {message}=await response.json()
 console.log(response.status,message)
 return {status:response.status,message}
}
const home=await fetch(base)
assert.equal(home.status,200)
assert.match(await home.text(),/ELEVATE/)
assert.equal((await post([9])).status,400)
assert.equal((await post([0],'invalid')).status,400)
assert.match((await post([0,1,1])).message,/Local preview/)
assert.match((await post([1,0],email.toUpperCase())).message,/already/)
for(const i of [0,1]){
 const path='.local/'+createHash('sha256').update(email+':'+i).digest('hex')+'.json'
 const preview=JSON.parse(await readFile(path,'utf8'))
 assert.equal(preview.to,email)
 assert.match(preview.text,/Test Player/)
 assert.match(preview.text,/January 12, 2027/)
 await unlink(path)
}
console.log('Preview checks passed')


