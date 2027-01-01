> Step 29 cloud update. Production uses Next.js and Gemini. Earlier static hosting and loopback instructions apply to previous releases or development. [Current deployment guide](VERCEL_AI_DEPLOYMENT.md)

# Petition assistant

The initial implementation used deterministic extraction, example similarity and bilingual templates. The optional Next.js Pages API now exposes three bounded tasks to a loopback Next server. With static export or no model configured, the browser runs local rules.

1. Extraction treats speech as data and accepts only known fields backed by verbatim spans. The original transcript remains available while the resident edits proposed facts. The local classifier and rules retain multiple categories.
2. Retrieval uses district, town, jurisdiction, issue and an explicit ownership confirmation. The client renders the sourced recipient separately. Only verified, dated records within their review window are available. The [Singampunari district listing](https://sivaganga.nic.in/department/town-panchayat/) confirms the Executive Officer. Its postal address remains unknown. The [Madurai directory](https://madurai.nic.in/public-utility/melur-municipality/) independently identifies Melur as a municipality. The two suggested Melur web pages were unavailable during this check. A citizen can save an incomplete draft where a postal route is unavailable.
3. Composition sends confirmed facts, the original transcript and the retrieved recipient to the selected model. The application supplies the address blocks, reference, subject, requests and closing. Review makes a separate inference with the candidate text and source facts. A failed review, extra numeric fact, missing category or missing confirmed duration leads to deterministic prose. Citizen approval is required after review. Unsupported allegations expressed in words can still evade machine checks.
4. PDF creation draws the visual lines using the browser's shaping engine. It embeds subset Tamil and Latin fonts and writes a corresponding invisible text layer with Unicode ActualText. The document is parsed before download. Native print remains available.

No cloud provider is selected by default. The server fixes the provider host, limits request size and calls per minute, uses timeouts, and retries malformed output or transient failures once. Quota errors immediately select fallback. Prompts restrict outputs to the stage's purpose and the provider adapter validates their shape. Personal inputs stay in tab memory unless the resident chooses to save a draft or grants model consent. Browser speech services have their own privacy behavior.

Gemini Flash-Lite is a configurable lightweight option. The locally installed Qwen3.5 4B model was used for live testing without cloud charges. Ollama supports a schema-constrained local alternative. Host access is restricted to the loopback interface. A shared or public inference service would need a separate authorization, privacy and quota design.

