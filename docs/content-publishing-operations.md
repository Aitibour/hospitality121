# Content publishing operations

## What changed

The cloud editorial job previously exited on every run when its latest committed article could not be found on production. It now retries that deployment for up to 24 hours, then continues source discovery so a stale article route cannot block all later coverage. The deployment step records the article slug and verifies that exact article route after publishing.

Homepage hero selection now includes hotel openings, leadership, sustainability, guest experience, and original credited illustrations as well as technology coverage. New stories in those sections can therefore appear in the hero instead of being skipped for lacking a technology category.

## Publishing a repo content update

`Publish Content Update` runs when a published article or its content image reaches `main`. It runs the repository verification, creates and verifies a Netlify preview, restores the production deploy, then checks the changed article and image on the live domain. It uses the configured `NETLIFY_AUTH_TOKEN` secret and `NETLIFY_SITE_ID` Actions variable.

The Nov 29, 2026 Wyndham Aegean article is dated Nov 30, carries a source link, and links to the Luxury Hospitality, Events, and Hospitality Trends menu sections. Its accompanying SVG is an original Hospitality121 illustration, not a hotel photograph or map to scale.
