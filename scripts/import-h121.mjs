import fs from 'node:fs/promises'
import {getStore} from '@netlify/blobs'
import {serveBrief} from '../netlify/functions/news-brief.mjs'
import {createHash} from 'node:crypto'
const siteID='e1191728-f1f5-4bde-815d-565f0ec02d59'
const token=process.env.NETLIFY_AUTH_TOKEN
if(!token) throw Error('Missing Netlify connection')
async function api(path){
 const r=await fetch('https://api.netlify.com/api/v1/'+path,{headers:{Authorization:'Bearer '+token}})
 if(!r.ok)throw Error('Netlify returned HTTP '+r.status)
 return r.json()
}
const site=await api('sites/'+siteID)
if(site.custom_domain!=='hospitality121.com')throw Error('Unexpected source domain')
await fs.mkdir('snapshot/news-brief',{recursive:true})
await fs.mkdir('snapshot/.h121',{recursive:true})
const hash=x=>createHash('sha256').update(x).digest('hex')
const save=(file,o)=>fs.writeFile('snapshot/.h121/'+file+'.php','<?php exit; ?>\n'+JSON.stringify(o))
for(const name of ['article-view-sessions','news-briefs','hospitality121-x']){
 const store=getStore({siteID,token,name,consistency:'strong'})
 const {blobs}=await store.list()
 console.log(name,blobs.length)
 if(name==='article-view-sessions'){
  const counts={}
  for(const {key} of blobs){
   const [slug,id]=key.split('/')
   if(/^[a-z0-9-]+$/.test(slug)&&id)(counts[slug]??=[]).push(hash(id))
  }
  await save('baseline',counts)
 }else if(name==='news-briefs'){
  for(const {key:slug} of blobs){
   if(!/^[a-f0-9]{16}$/.test(slug))continue
   const r=await serveBrief(new Request('https://hospitality121.com/news-brief/'+slug),{params:{slug}},()=>store)
   if(!r.ok)throw Error('Brief unavailable')
   await fs.writeFile('snapshot/news-brief/'+slug+'.html',await r.text())
  }
 }else{
  const records={}
  for(const {key} of blobs)if(/^(used\/|buffer\/|health$)/.test(key))records[key]=await store.get(key,{type:'json'})
  await save('x-history',records)
 }
}
try{
 const env=await api('accounts/'+site.account_id+'/env/SOCIAL_AUTOMATION_SECRET?site_id='+siteID)
 const secret=env.values.find(x=>['production','all'].includes(x.context))?.value
 if(secret && !secret.includes('***'))await save('auth',hash(secret))
 else console.log('::warning::Social endpoint credential unavailable')
}catch{console.log('::warning::Social endpoint credential unavailable')}
