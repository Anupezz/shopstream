# ShopStream — Dynamic JavaScript DOM Logic & RESTful API Client

A product browser built with **vanilla JavaScript (ES6+ modules)** that fetches live data from the
[FakeStore API](https://fakestoreapi.com) using `async/await`.

## Features

- **Async/await REST calls** (`js/api.js`) with request timeout, automatic retry + exponential backoff
- **Real-time search**, **category tabs** and **sorting** (price, rating, name) — DOM updates with no page reload
- **localStorage state**: cart items and user preferences (search, category, sort) survive refreshes;
  API responses are cached for 10 minutes and used as an offline fallback
- **Robust error handling**: user-friendly error banner with a Retry button, offline notice, loading **skeleton** cards
- Accessible markup (ARIA live regions, labels), responsive layout, XSS-safe rendering of API data

## Project structure

```
index.html
css/styles.css
js/
  api.js     # fetch layer: timeout, retry, caching
  state.js   # app state + localStorage persistence (cart, prefs)
  ui.js      # pure DOM rendering helpers
  app.js     # entry point: events, filtering, sorting, orchestration
```

## Run locally

ES modules need an HTTP server (they don't load from `file://`):

```bash
npx serve .          # or: python -m http.server 8000
```

or use the VS Code **Live Server** extension.

## Deploy (GitHub Pages)

Push to GitHub → **Settings → Pages → Deploy from branch → `main` / root**.
Your public link will be `https://<username>.github.io/<repo>/`.

## Tech

HTML5 · CSS3 (Grid, custom properties) · JavaScript ES6+ (modules, async/await, Fetch + AbortController, localStorage)
