<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The chat backend is the server route `src/routes/api/chat.ts`, not a Supabase Edge Function: this stack does not run edge functions.
- The system prompt (`src/lib/chat-prompt.server.ts`) and the knowledge base (`src/lib/knowledge-base.server.ts`, constant `KNOWLEDGE_BASE`) are server-only; never import them from components or send them to the browser. Why: the user requires them hidden from frontend code.
- The system prompt text is the user's verbatim wording; change it only when the user asks.
- Request limits for the chat live in `src/lib/chat-validation.ts` and are enforced on the server with HTTP 400; the client imports the same constants. Tests: `src/test/chat-validation.test.ts`.
- `/api/chat` streams newline-delimited JSON (`{"delta"}` / `{"error"}`), adapted from the gateway's Responses events.
- The hourly usage limit of `/api/chat` is an in-memory counter per IP in `src/lib/rate-limit.server.ts`, checked after validation and answered with HTTP 429. Why: the user accepted the in-memory tradeoff and declined Lovable Cloud for it. Tests: `src/test/rate-limit.test.ts`.
- The conversation summary is the server route `src/routes/api/summary.ts`, with instructions in `src/lib/summary-prompt.server.ts` (server-only). It receives only the conversation, never the knowledge base, uses the same limits as the chat (`validateSummaryRequest` in `src/lib/chat-validation.ts`) and the same hourly counter: each summary counts as one message. Tests: `src/test/summary.test.ts`.
