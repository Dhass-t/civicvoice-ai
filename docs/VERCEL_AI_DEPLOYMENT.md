# Vercel AI deployment

The production build now uses Next.js on Vercel. The same-origin `/api/petition/` endpoint runs as a Vercel Function. The public assistant works with the laptop off. The browser handles speech, the function handles Gemini calls, and the browser creates the PDF. Supported speech voices and recognition still depend on each visitor's browser.

## Key and configuration

Create a Google AI Studio project and API key using the [official setup guide](https://ai.google.dev/gemini-api/docs/get-started). Choose an unbilled project if its current model quota is sufficient. In Vercel project settings, add these **Production** environment variables:

```text
LLM_PROVIDER=gemini
LLM_ENABLED=true
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_API_KEY=<private key>
```

Before enabling Gemini, open the project's Firewall, create a rate limiting rule matching POST requests with path starting with /api/petition, group by IP, select a fixed window of 60 seconds and six requests, and choose HTTP 429. Publish and verify the rule. Hobby includes one such rule. [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

The key stays in Vercel's server environment. Do not use a `NEXT_PUBLIC_` prefix. Confirm that the model and free quota are available to the specific project in [AI Studio rate limits](https://ai.google.dev/gemini-api/docs/rate-limits). Quotas can change. The model is listed in the [official model catalog](https://ai.google.dev/gemini-api/docs/models). The server limits each generation to 1,600 output tokens and 22 seconds. It retries invalid or transient responses once and falls back on quota exhaustion.

## Build and deployment

Set the Vercel project framework preset to **Next.js** and remove any project-level output directory override of `out`. Use `npm ci` and `npm run build`. Redeploy from a verified commit with `vercel deploy --prod` after release authorization. The repository's static release package still uses `CIVICVOICE_STATIC_EXPORT=1` for offline testing. The hosted production build omits that variable.

Visit `https://<domain>/api/petition/`. The JSON reports `configured` as `gemini` only when AI is enabled and the server key exists. This is a configuration check. Check the network responses for three successful model stages to verify live availability. It never returns the key. In a signed-out browser, open `/assistant/`, consent to cloud processing, enter fictional complaint details, and complete extraction, recipient review, drafting, independent review and PDF download. The status must name `gemini` after a successful model stage. Check the downloaded PDF with a parser and inspect the Tamil text. A status of `deterministic` indicates a fallback. No live Gemini call has been made during this local milestone.

Monitor request and token use in Vercel Functions logs and [Google AI Studio rate limits](https://ai.google.dev/gemini-api/docs/rate-limits). The endpoint counts successful response tokens in the page. The application also limits each IP to six requests per minute per instance. The Vercel rule provides enforcement across instances. Existing installations can optionally use UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for shared counters. A Gemini 429 switches to fallback. For an unavailable key, confirm `LLM_ENABLED` and the Production environment scope, then redeploy. For a failed model response, inspect sanitized status and Vercel function timing. For unsupported speech, continue through the text form. For missing PDF downloads, confirm font assets under `/pdf-fonts/` and browser download permissions.

The app does not store complaint files on the function filesystem. The citizen must explicitly consent before cloud calls. Drafting and review omit the applicant's name, address, phone and PIN. The service redacts recognized personal fields, email and phone patterns. Free text can still include identifiers. Use fictional complaints for the demo. See [Gemini pricing and free tier conditions](https://ai.google.dev/gemini-api/docs/pricing).
