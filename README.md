# Lychy

The Lychy website uses React, TypeScript, Vite and Motion. It prerenders the landing page at build time, hydrates it in the browser and loads interactive graphics and dialogs on demand.

## Local development

Use Node 22.13+ LTS or 24 LTS. Run `npm ci` followed by `npm run dev`. Vite serves the frontend on http://localhost:3000. The Vercel chatbot function needs a configured full-stack environment. If it is unavailable the website shows FAQs and direct contact.

Run `npm run build` followed by `npm run preview` to inspect the production frontend on http://localhost:4173.

## Verification

```sh
npm run typecheck
npm run lint
npm run test:api
npm run build
npm test
npm run perf
```

The Playwright suite uses installed Chrome and starts two isolated servers on 127.0.0.1 ports 4173 and 3001. Close any local preview on those ports first. These tests expect a production frontend built without contact credentials, plus a separate development build that supplies a dummy Web3Forms identifier. The suite intercepts delivery and assistant requests. Run Lighthouse separately. The performance script starts its own preview and uses the installed Windows Chrome path by default. Set CHROME_PATH for other installations.

## Deployment configuration

Connect the Vite project root to Vercel. The build command is `npm run build` and the static output directory is `dist`. The server handler is `api/chat.ts`. Set the following variables in the appropriate hosting environments before building. See [.env.example](.env.example).

- The form uses Web3Forms. Configure `VITE_WEB3FORMS_ACCESS_KEY` or its existing alias `VITE_WEB3FORMS_KEY`. Without an identifier the visitor can open a draft in their own email app.
- The assistant requires server-only `GEMINI_API_KEY`, `GEMINI_MODEL`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. The endpoint limits requests to eight per minute per platform IP and stops generation if the limiter fails. Never place a Gemini or Redis secret in a frontend variable. Rotate any key that was previously deployed in client JavaScript.

## Artwork

The original mark is `components/assets/logos/newlychy.png`. Its byte-identical public copy serves as both the logo and favicon. Run `node scripts/orb-poster.mjs` after shader changes to render the responsive stills with Chrome and WebGL 2. Run `npm run images` to rebuild project previews and the sharing image.

## Project notes

- [Audit and preservation checklist](docs/AUDIT.md)
- [Design system, research and ten interactions](docs/DESIGN-SYSTEM.md)
- [Verification](docs/PERFORMANCE.md)
- [Release notes](docs/RELEASE-NOTES.md)
