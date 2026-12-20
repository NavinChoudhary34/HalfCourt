import {PrismaClient} from '@prisma/client'
import {Resend} from 'resend'
import {z} from 'zod'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {sessions,start} from '../../data'

let db: PrismaClient
const schema=z.object({
 name:z.string().trim().min(1).max(80).regex(/^[^<>\r\n]+$/),
 email:z.string().trim().toLowerCase().email().max(254),
 selected:z.array(z.number().int().min(0).max(sessions.length-1)).min(1).max(sessions.length)
})
const reply=(message:string,status=200)=>Response.json({message},{status})
export async function POST(req:Request){
 if(Date.now()>=start)return reply('Registration is closed.',410)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return reply('Expected JSON.',415)
 const data=schema.safeParse(await req.json().catch(()=>null))
 if(!data.success)return reply('Check your name, email and webinar selection.',400)
 const {name,email,selected}=data.data
 const preview=process.env.NODE_ENV==='development'&&!process.env.DATABASE_URL
 const {RESEND_API_KEY:key,EMAIL_FROM:from}=process.env
 if(!preview&&!process.env.DATABASE_URL)return reply('Registration is temporarily unavailable.',503)
 if(!preview) db??=new PrismaClient()
 const testRecipient=process.env.RESEND_TEST_EMAIL?.trim().toLowerCase()
 const testOnly=Boolean(testRecipient)||from?.toLowerCase().includes('@resend.dev')
 const allowed=!testOnly||email===testRecipient
 const mail=!preview&&key&&from&&allowed?new Resend(key):null
 let count=0,failed=false
 try{
 for(const index of new Set(selected)){
 const {title:session,time,minutes}=sessions[index]
 const signup=preview?null:await db.signup.upsert({
 where:{email_session:{email,session}},create:{email,name,session},update:{email}
 })
 if(signup?.sent)continue
 const message={
 from:from||'Halfcourt preview',to:email,subject:'Halfcourt waitlist — '+session,
 text:['HALFCOURT','Hi '+(signup?.name??name)+',','You’re on the waitlist for '+session+' with Coach Marcus Reed.',
 'January 12, 2027 · '+time+' IST · '+minutes+' minutes · Live online',
 'Your seat is pending. We’ll email access details if a spot opens.'].join('\n\n')
 }
 if(!signup){
 await mkdir('.local',{recursive:true})
 const id=createHash('sha256').update(email+':'+index).digest('hex')
 try{await writeFile('.local/'+id+'.json',JSON.stringify(message,null,2),{flag:'wx'})}
 catch(e){if((e as NodeJS.ErrnoException).code==='EEXIST')continue;throw e}
 }else if(mail){
 try{
 const result=await mail.emails.send(message,{idempotencyKey:signup.id})
 if(result.error){failed=true;continue}
 await db.signup.update({where:{id:signup.id},data:{sent:true}})
 }catch{failed=true}
 }
 count++
 }
 }catch{return reply('Could not save all selections. Please retry.',503)}
 if(!preview&&!mail)return reply('Your selected webinars are on your waitlist. No confirmation email was sent.')
 return reply(failed?'Saved. Some confirmations failed. Submit again to retry delivery.':
 !count?'You were already registered for the selected sessions.':
 preview?'Local preview saved. No email was sent.':'Check your inbox for a confirmation for each new webinar.')
}
