// This is the Netlify site ID embedded in the live Hospitality121 deployment.
const CURRENT_SITE_ID = 'e1191728-f1f5-4bde-815d-565f0ec02d59'

export function deploymentSiteId(env = process.env) {
  const siteId = (env.NETLIFY_SITE_ID || CURRENT_SITE_ID).trim()
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(siteId)) {
    throw new Error('NETLIFY_SITE_ID must be the Netlify Project ID, not a team name or URL')
  }
  return siteId
}
