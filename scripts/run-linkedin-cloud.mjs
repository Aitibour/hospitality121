import fs from 'node:fs/promises'
import { runBufferSlot } from './lib/buffer-publisher.mjs'
import { bufferClient } from './lib/buffer-client.mjs'
import { githubSocialStore } from './lib/github-social-store.mjs'

const now = new Date()
const client = bufferClient({ apiKey: process.env.BUFFER_API_KEY, channelId: '6ae6ae09e29c69a1711eac29', organizationId: '6ae6adb11bfb2511a898d37a', accountId: 'urn:li:organization:116020434', service: 'linkedin' })
const receipt = { checkedAt: now.toISOString(), provider: 'buffer', runtime: 'GitHub Actions', timeZone: 'America/Vancouver', hours: [9, 13] }
try {
  // runBufferSlot checks the clock before verifying identity and checking duplicates.
  Object.assign(receipt, await runBufferSlot({
    now, platform: 'linkedin', client, store: githubSocialStore({ token: process.env.GITHUB_TOKEN }),
  }))
} catch (error) {
  receipt.status = 'failed'
  receipt.error = error.message
  process.exitCode = 1
} finally {
  await fs.mkdir('reports/deployments', { recursive: true })
  await fs.writeFile('reports/deployments/linkedin-cloud-run.json', JSON.stringify(receipt, null, 2))
  console.log(JSON.stringify(receipt))
}
