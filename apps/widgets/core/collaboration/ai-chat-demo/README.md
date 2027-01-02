# widgets-ai-chat-demo

AI Chat Demo widget remote that streams mock assistant replies from `@chat-service/chat-service` and renders them with `@widget-kit/chat`.
It includes conversation history, message actions, markdown and code blocks, attachments with preview, and streaming stop and retry states.

## Documentation

See [docs/index.md](./docs/index.md) for the full list of documents and summaries.

## Run

```sh
npx nx run local-backend:serve
npx nx run local-widget-host:serve
npx nx run showcase:local
npx nx run local-widget-host:serve-widgets
npx nx run design-system:storybook
```
