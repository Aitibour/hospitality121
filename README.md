# Hospitality121

Hospitality media site built with Next.js and Tailwind CSS. GitHub Actions exports the static site and deploys it over SSH to the dedicated `hospitality121` directory on StackCP. The StackCP PHP handler in `stackcp/h121.php` serves the live article endpoints and contact and resource forms.

## Local checks

Run `npm ci`, then `npm run verify`. The PHP integration test runs in the StackCP deployment workflow with `bash stackcp/test.sh`.

## Contact and resource enquiries

Both forms POST to `/h121-form`. The PHP handler validates the submission and saves it as a private file in `.h121/enquiries` on StackCP before attempting an email notification to `contact@hospitality121.com`. The deployment's Apache rules block public access to `.h121`. A successful response confirms server storage; it does not prove that the notification reached the mailbox. Review saved enquiries over SSH or StackCP's file manager, and delete them within the stated retention period.

## Publishing

The article generation workflows commit published content to the repository. Each push to `main` triggers a new StackCP deployment. The homepage hero reads `/h121-api/daily-hero`; article views use `/h121-api/article-views`.

The separate editorial draft workflows require `GROQ_API_KEY` and `UNSPLASH_ACCESS_KEY` in GitHub Actions secrets. New AI generated articles require human fact, image rights, and SEO review before publication.
