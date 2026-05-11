# AI SDK Web Extension

Browser extension side panel built with WXT, React, TypeScript, pnpm, and the AI SDK UI packages.

## Development

```bash
pnpm install
pnpm --filter @ai-sdk/web-ext dev
pnpm --filter @ai-sdk/web-ext build
pnpm --filter @ai-sdk/web-ext compile
```

## Current Flow

1. The side panel asks the background worker to extract the active tab.
2. The background worker requests a page snapshot from the content script.
3. The background worker converts the page HTML to Markdown.
4. The side panel passes the Markdown as request body context to a local AI chat endpoint.

The default local endpoint is:

```text
http://127.0.0.1:4317/api/chat
```

That endpoint should implement the AI SDK chat protocol so the side panel can reuse `useChat` from `@ai-sdk/react` and `DefaultChatTransport` from `ai`.

## HTML to Markdown

`markdown-it` parses Markdown and renders HTML; it does not convert arbitrary HTML into Markdown. The extension therefore uses:

- `turndown` for HTML -> Markdown.
- `markdown-it` for Markdown parsing/rendering utilities when the UI needs a rendered preview or validation.

## Local App Communication Recommendation

Prefer a local HTTP streaming API for chat:

- The browser extension can call `http://127.0.0.1:<port>/api/chat`.
- The UI can use AI SDK React hooks directly.
- Streaming, abort, retry, and message state stay aligned with the SDK.
- The native app only needs to expose a small localhost server and handle CORS for the extension origin.

Native Messaging is still useful for privileged operations such as starting the local server, reading local files, or checking app health. A small `runtime.connectNative` wrapper is included in `utils/native-client.ts` for that bridge, but chat traffic should stay on HTTP/SSE unless there is a hard requirement that forbids a localhost port.

## Proposed Local Chat Contract

Request body:

```json
{
  "messages": [],
  "page": {
    "title": "Page title",
    "url": "https://example.com",
    "markdown": "# Extracted page content"
  }
}
```

Response:

Use an AI SDK compatible streaming response from the local app. On the local app side, implement the route with `streamText` / `toUIMessageStreamResponse` or the equivalent API for the current SDK version.
