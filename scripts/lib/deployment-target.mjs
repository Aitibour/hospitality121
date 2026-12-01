// Keep this aligned with the linked Netlify project in .netlify/state.json.
const CURRENT_SITE_ID = '7b971775-1cad-43b5-9172-701405749ba8'

export function deploymentSiteId(env = process.env) {
  const siteId = (env.NETLIFY_SITE_ID || CURRENT_SITE_ID).trim()
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(siteId)) {
    throw new Error('NETLIFY_SITE_ID must be the Netlify Project ID, not a team name or URL')
  }
  return siteId
}
