# Wit.ai API Tester

Test [wit.ai](https://wit.ai/) message API queries in the browser and read the intents, entities and traits.

**Live: https://sharmadhiraj.github.io/wit-ai-api-tester/**

![Wit.ai API Tester](https://raw.githubusercontent.com/sharmadhiraj/wit-ai-api-tester/master/screenshots/screenshot_1.png)

## Use

1. Open the live page, or clone the repo and serve the folder (`npx serve`, ES modules need http, not `file://`).
2. Paste your Server Access Token (wit.ai Settings, App Details). It is saved in your browser's localStorage only.
3. Type a query and press Query.

You get the HTTP status, a table of intents, entities and traits with confidence, the raw JSON, the last 10 queries
and a Copy curl button for the same request.

## Develop

```
npm test
```

No build step. Logic is in `src/wit.js`, the page wiring in `src/app.js`.

## Migrating from 1.x

The token is no longer edited in `main.js`. Enter it in the page. `main.js` is replaced by `src/`, and the page must
be served over http.
