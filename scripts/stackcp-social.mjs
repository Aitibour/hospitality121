import {bufferClient} from './lib/buffer-client.mjs'
import {runBufferSlot} from './lib/buffer-publisher.mjs'
import {githubSocialStore} from './lib/github-social-store.mjs'
import fs from 'node:fs/promises'
const enabled=process.env.ENABLE_X==='true' && process.env.GITHUB_EVENT_NAME==='schedule'
const organizationId='6ae6adb11bfb2511a898d37a', accountId='2053714931216781312'
const apiKey=process.env.BUFFER_API_KEY
const report={enabled,production:enabled,provider:'buffer',timeZone:'America/Vancouver',hours:[9,13],checkedAt:new Date().toISOString()}
try{
 const r=await fetch('https://api.buffer.com',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({query:'query($input:ChannelsInput!){channels(input:$input){id service serviceId}}',variables:{input:{organizationId}}}),signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('Buffer HTTP '+r.status)
 const channels=(await r.json()).data?.channels?.filter(x=>x.service==='twitter'&&x.serviceId===accountId)
 if(channels?.length!==1)throw Error('Expected exactly one Hospitality121 X channel')
 const client=bufferClient({apiKey,channelId:channels[0].id,organizationId,accountId})
 const channel=await client.verify()
 report.channel=channel.name
 report.serviceId=channel.serviceId
 report.recentPosts=(await client.recent()).length
 report.health={status:'verified'}
 if(enabled){
  const store=githubSocialStore({token:process.env.GITHUB_TOKEN,filename:'reports/social-publications/cloud-x-state.json'})
  const result=await runBufferSlot({store,client})
  report.health={status:result.status,postUrl:result.postUrl,replyUrl:result.replyUrl}
 }
 console.log('X channel verified; scheduled worker enabled:',enabled)
}catch(error){
 report.health={status:'needs_attention'}
 console.error(error.message)
 process.exitCode=1
}finally{
 await fs.writeFile('status.php','<?php exit; ?>\n'+JSON.stringify(report))
}
