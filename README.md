# KATTAPAI — AI fashion store

A responsive fashion storefront with a locally persisted cart, catalog search and category filters, size selection, product details and a personal shopping assistant. Prices are sample Indian rupee prices; product images are illustrative external Unsplash images and should be replaced with your own licensed catalog imagery before publication.

## Tech stack
HTML, CSS, native JavaScript, Node.js, Vercel Functions, OpenRouter. No third-party npm dependencies. The lightweight MVP deliberately doesn't use Next.js or Tailwind, so you can understand the entire project and deploy it without installing frontend packages.

## Run locally (Windows / VS Code)
1. Extract this archive and open the `kattapai` folder in VS Code.
2. Install Node.js 22 or later from https://nodejs.org/.
3. Create an OpenRouter API key at https://openrouter.ai/keys. Never send your key to a chat or put it in public JavaScript.
4. Open the VS Code terminal and run `Copy-Item .env.example .env.local` in PowerShell (macOS/Linux: `cp .env.example .env.local`).
5. Open .env.local and paste your own key after OPENROUTER_API_KEY=. The default model is openrouter/free; free models have quotas and availability limits.
6. Run `npm run dev`.
7. Open http://localhost:3000. Browse the products, choose a size, add to bag, and use AI Stylist.

If the AI is unavailable, check your API key, quota, model and internet connection. No AI responses are simulated: the route makes a real server-side HTTPS request only once configured. The cart works even without the API key.

## Deploy via Vercel
1. With the terminal open inside the project folder (the folder containing package.json and vercel.json), run:
   - git init
   - git add .
   - git commit -m "Initial KATTAPAI fashion store"
   - git branch -M main
2. Create an empty PRIVATE GitHub repository named `kattapai` at https://github.com/new.
3. Replace YOUR_USERNAME and YOUR_REPO below, then run:
   - git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   - git push -u origin main
4. Open https://vercel.com/new, import your repository, and choose the Other framework preset if necessary. The project's vercel.json already specifies the public directory and API function.
5. Add these environment variables in the Vercel import screen:
   - OPENROUTER_API_KEY = your actual secret key (mark it sensitive/secret)
   - OPENROUTER_MODEL = openrouter/free (optional)
6. Set the Vercel project name to `kattapai` if available. Click Deploy. Open the domain Vercel actually provides and test AI Stylist.
7. If you added or changed environment variables after deployment, redeploy from the Vercel dashboard.

Alternative: from this directory use `npx vercel` to sign in and create/preview a project, configure the key and optional model with Vercel's Environment Variables settings, then run `npx vercel --prod`. Never paste the key in any Git command or source code.

## Architecture
Browser public/app.js -> POST /api/stylist -> api/stylist.mjs -> OpenRouter chat completions -> validated product IDs -> clickable catalog recommendations. Catalog is shared between backend and frontend. The API key is read exclusively from the server environment.

## Demo prompts
- Suggest a casual college outfit under ₹2,000.
- Find smart casual clothes for an interview.
- Recommend a women's weekend outfit with a bag under ₹3,500.
- I wear size M and prefer neutral colors. What fits my budget?

## Tests
Run `npm test`. Tests cover catalog validity, input validation, missing-key handling, upstream rate-limit handling and filtering invalid recommendation IDs using a mocked API response. Local HTTP static and missing-key route smoke tests were performed. Live AI requires your own key and external connectivity; actual Vercel deployment and a visual browser test remain to be completed.

## Production checklist
This is an MVP: it has a sample catalog and demo checkout; no user authentication, database, payments, inventory, real orders or shipping. Add all of those before accepting purchases. The AI endpoint is public: before deploying for broad public use, add authentication or durable server-side rate limiting, configure an OpenRouter key spending limit/free model, and implement abuse monitoring. Model recommendations can still contain mistakes; the client renders prices from the catalog and never executes model text or HTML. Replace illustrative photos with owned/licensed product photos and review accessibility and brand name before launching commercially.

Documentation:
- https://openrouter.ai/docs/quickstart
- https://openrouter.ai/openrouter/free
- https://vercel.com/docs/functions/runtimes/node-js
- https://vercel.com/docs/environment-variables
