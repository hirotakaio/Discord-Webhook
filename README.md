# Discord Webhook Builder

A visual, browser-based editor for creating Discord webhook messages with Components V2. Built with React, TypeScript, Vite, and plain CSS.

## Features

- Visual component composer with add, remove, and reorder controls.
- Live Discord-style message preview.
- Webhook username and avatar overrides.
- Components V2 payload generation.
- JSON payload view, validation, clipboard copy, and export.
- Send messages directly to a Discord webhook.
- Responsive dark interface for desktop and mobile.
- Webhook URL is held in component state only; it is not saved to local storage or included in exported JSON.

## Requirements

- Node.js 18.0 or newer
- npm

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploy

The project is a static Vite application. Build it with `npm run build` and deploy the generated `dist/` directory to any static hosting provider that supports single-page applications.

## Sending a webhook

Paste a Discord webhook URL into the Webhook URL field, configure your message, then select **Send webhook**. The browser sends the generated JSON directly to Discord. Treat webhook URLs like passwords: anyone who has one can post to that webhook. Do not publish a configured webhook URL or commit it to source control.

The builder generates a Components V2 message payload using message flag `32768`. Discord may reject component combinations or field values that do not satisfy its current API validation rules; always test messages in a private channel first.

## Current scope

The visual editor currently provides container, text display, section, media gallery, separator, and link-button action row blocks. Container children are currently represented by a starter text node in the generated payload; nested container editing and full Discord component-schema coverage can be added in a later iteration.

## License

MIT
