# Auto-blog publishing workflow

## Lifecycle

`.github/workflows/auto-blog.yml` runs daily at 07:00 UTC. A manual run is available from GitHub Actions and is restricted to the default `main` branch. It generates at most one bilingual article per UTC day, selects a topic lane, and links the article to the matching main-menu section.

The workflow checks title and keyword duplication, writing rules, hospitality relevance, source alignment in a separate model pass, required metadata, image uniqueness and attribution, repository content rules, tests, and a production build. Only after these checks pass does it commit the article and image to `main`. The same job then deploys a Netlify preview, verifies it, publishes production, and checks the live article and image URLs.

This is fully automated; it does not open a human review step. Failed checks stop before the commit. A green run with no new article can mean the daily quota was reached, no recent eligible RSS source was found, or no candidate passed the checks. See the run log for the exact status.

## Required GitHub configuration

- Actions secrets: `GROQ_API_KEY`, `UNSPLASH_ACCESS_KEY`, and `NETLIFY_AUTH_TOKEN`.
- Actions variable: `NETLIFY_SITE_ID`.
- The workflow token needs contents write permission to commit the generated article to `main`.
- The main branch must allow the GitHub Actions identity to push. If branch protection rejects the push, the workflow fails before deployment.

## Confirming publication

1. Open **Actions → Auto Blog Publish** and inspect the latest run.
2. For a publication run, check the `Verified blog article and image live` log line and the `auto-blog-publication-receipts` artifact.
3. Open the article URL shown in the log and confirm it appears in `/blog`.
4. If no article was created, the run log distinguishes quota, no eligible sources, and quality rejection. If deployment failed after the main-branch commit, fix the Netlify configuration and rerun the workflow so it rebuilds and republishes the committed article.

Automated source alignment uses the available RSS title and excerpt. It is a source-bounded model check, not independent human reporting or confirmation. Readers can contact the editorial team with corrections.
