# KATTAPAI — Vision Stylist 2.0

This upgrade preserves the existing KATTAPAI store, product catalog, search, filters, size selection, browser-persisted cart and demo checkout. The AI stylist supports text chat and optional photo analysis using the OpenAI Responses API. OpenRouter is an optional text-only fallback. No npm dependencies.

## Local setup (Windows PowerShell)

1. Open the extracted project folder containing package.json in VS Code. Install Node.js 22+.
2. Create an OpenAI API key at https://platform.openai.com/api-keys and set up API billing at https://platform.openai.com/settings/organization/billing/overview. ChatGPT subscriptions do not include API credits.
3. Run `Copy-Item .env.example .env.local` (only if .env.local does not already exist).
4. Edit .env.local, never .env.example. Set OPENAI_API_KEY to the real key. OPENAI_MODEL defaults to gpt-4o-mini (vision-capable); it can be changed to a compatible model. For optional text fallback configure OPENROUTER_API_KEY and OPENROUTER_MODEL.
5. Run `npm run dev`. Open http://localhost:3000.
6. Open AI Stylist, add a JPG/PNG/WebP photo, confirm the consent checkbox, and ask for a look. The browser prepares a compressed JPEG (maximum 1440 pixels on longest edge), then uploads it only when sent. Try "Recommend an outfit under ₹2,000 for college." Inspect the actual clickable product cards.

## Update the existing GitHub + Vercel project

Do not create a new Git repository or force push. If you already have the existing repository cloned, pull its latest main first, then copy the updated archive contents INTO that existing project folder (not a nested folder). Keep .git and your own .env.local intact. Do not copy the ZIP into Git. Review `git status` and `git diff`.

Run:
```
git add .gitignore .env.example README.md package.json vercel.json dev.mjs api public test
git diff --cached --stat
git commit -m "Add KATTAPAI vision stylist"
git push origin main
```

Before pushing, confirm `git ls-files .env.local` prints nothing and .env.example has empty keys. Never commit a key.

In your existing Vercel project, go to Settings > Environment Variables and add:
- OPENAI_API_KEY: actual secret key (Secret, Production)
- OPENAI_MODEL: gpt-4o-mini (optional config)
- OPENROUTER_API_KEY: optional secret for text fallback only; retain existing server-side variable if configured
- OPENROUTER_MODEL: openrouter/free (optional config)
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN: optional shared rate limiter (see below).

Redeploy after adding variables. Test with a non-sensitive photo. The API key is only read server-side. Live model calls require billing, provider availability and your API key. 

## Privacy and limits

The frontend accepts JPG, PNG and WebP files up to 10 MB. Canvas resizing converts to JPEG and strips original metadata. The server checks request size, JPEG signature, frame dimensions and encoded size (max 1.8 MB JPEG), rejects remote URLs, requires explicit photo consent, and does not store photos or log the original photo. Responses API requests use store:false; this does not guarantee the provider has zero retention. OpenAI processes photos according to its API data policies; see https://developers.openai.com/api/docs/guides/your-data. Text and prior text chat context may go to OpenRouter if text fallback is enabled. Photos are never forwarded to that provider. Model advice is limited to visible styling, color and clothing; users should provide exact size and preferences rather than relying on inferred measurements.

The built-in rate limit is 3 photo and 10 text requests per minute per client per server instance. It is NOT a distributed limit across Vercel's instances. For public paid usage, configure an Upstash Redis database with REST URL/token. Both environment variables enable atomic Redis counters with expiry, shared across instances, and the endpoint fails closed if Redis fails. Configure Vercel Firewall protection, authentication if appropriate, and provider spending/usage controls before broad deployment. No rate limiter by itself prevents all abuse. 

## Tests

`npm test` covers request validation, consent, image signature, input size, origin validation, configuration, OpenAI vision request structure, store:false, product ID filtering, text-only fallback, rate limiting, Redis failure and model refusal handling using mock providers. Actual provider calls and Vercel deployment must be tested after configuring secrets.

The project remains a demonstration shop with illustrative product photos and no real checkout, authentication, inventory or database. Replace images with owned/licensed product images and add real store systems before accepting payments.

Docs: https://developers.openai.com/api/docs/guides/images-vision
https://developers.openai.com/api/docs/guides/structured-outputs
https://vercel.com/docs/functions/limitations
