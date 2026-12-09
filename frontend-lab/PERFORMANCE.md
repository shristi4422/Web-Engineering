# Web Performance Report

## Measurement method

- Branch: `assignment-1.6`
- Baseline: production build from Vite preview, `http://127.0.0.1:4173`
- After: `serve.js` at `http://127.0.0.1:4000`
- Lighthouse preset: Performance, headless Chrome
- Runs: 3 in each state; table values are medians

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| Performance score | 77 | 82 | +5 |
| FCP | 2.110 s | 2.623 s | +0.513 s |
| LCP | 4.653 s | 3.517 s | -1.136 s |
| TBT | 230.931 ms | 248.176 ms | +17.245 ms |
| CLS | 0.000 | 0.000 | 0 |
| JS transferred | 94.47 kB | 96.66 kB | +2.19 kB |
| Image transferred | 202.85 kB | 59.20 kB | -143.64 kB |

The target of a Performance score of 90 was not reached in this local environment. The measured median improved by 5 points and LCP improved by 1.14 s. Remaining main-thread cost comes mainly from the framework vendor chunk and route bootstrap. The local environment and Lighthouse variance prevent a reliable claim of a 90+ score.

## Lighthouse reports

- [Baseline HTML](./lighthouse/before.html)
- [Baseline JSON run 1](./lighthouse/before-1.json)
- [Baseline JSON run 2](./lighthouse/before-2.json)
- [Baseline JSON run 3](./lighthouse/before-3.json)
- [After HTML](./lighthouse/after.html)
- [After JSON run 1](./lighthouse/after-1.json)
- [After JSON run 2](./lighthouse/after-2.json)
- [After JSON run 3](./lighthouse/after-3.json)

## Change log

| Change | Why | Measured effect |
|---|---|---|
| Added an initial 2000 px Unsplash Home image | Created a baseline image-transfer case | Baseline image transfer median: 202.85 kB |
| Replaced it with local 480, 800, and 1200 px WebP variants plus `srcset` and `sizes` | Sends the closest appropriate modern image and removes a third-party connection | After image transfer median: 59.20 kB |
| Added explicit `width`, `height`, `fetchPriority="high"`, and `decoding="async"` | Prevents hero CLS and gives LCP priority | CLS remained 0.000 |
| Added a hero `<link rel="preload">` | Starts the critical image request earlier | LCP median improved from 4.653 s to 3.517 s |
| Reserved a `min-h-96` users loading area and replaced text with skeleton cards | Prevents loading-content layout shifts | CLS remained 0.000 |
| Confirmed route splitting and added hover preloading for Users | Keeps noncritical route code out of first paint | Existing route chunks remain separate |
| Removed the React Query devtools dependency from production code | Removes unused development-only JavaScript | Dependency removed; final build used 11 JS files |
| Added `web-vitals` logging for LCP, INP, and CLS | Enables real-browsing metric logging | Metrics are written to the browser console |
| Added cache headers and gzip output in `serve.js` | Matches production cache and transfer behavior for local preview | Verified HTML and hashed asset headers |

## Cache implementation

Run the local cache server:

```bash
npm run serve
```

Verified headers:

| URL | Result |
|---|---|
| `http://127.0.0.1:4000/` | `Cache-Control: no-cache` |
| `http://127.0.0.1:4000/assets/index-*.js` | `Cache-Control: public, max-age=31536000, immutable` |

Relevant verification was run with `curl.exe -I`.

## Deployment header table

| Resource | Header | Purpose |
|---|---|---|
| `index.html` | `Cache-Control: no-cache` | Revalidate the entry document before using it |
| `/assets/*.<hash>.js`, `.css`, `.woff2` | `public, max-age=31536000, immutable` | A hash means changed content has a new URL |
| `/hero-480.webp`, `/hero-800.webp`, `/hero-1200.webp` | `public, max-age=2592000, stale-while-revalidate=86400` | Cache stable optimized images while permitting refresh |
| `/api/*` JSON | `no-store` for private data, or short `max-age` plus `ETag` for public data | Protect privacy or allow controlled revalidation |

For Nginx, set the hashed-assets location explicitly and set `no-cache` for `index.html`. Cloudflare or CloudFront should cache these locations at the edge using the same headers, and deploys that change `index.html` or origin assets should invalidate the HTML and CDN cache (or use a full deployment purge). Service workers are a separate app-level offline/cache strategy: they can provide precaching and stale-while-revalidate behavior, but hashed asset headers remain the first and simplest cache layer.

## Remaining Lighthouse opportunities

- **Reduce the React/vendor bundle:** the largest chunk is 248.47 kB raw. It was intentionally retained because it contains the core React, React DOM, and router runtime. A framework migration or removing routing/query features would be needed to significantly reduce it.
- **Reduce TBT:** TBT remained 248.176 ms. Route and application code is already split; further changes should wait for React Profiler evidence rather than adding speculative memoization.
- **Improve FCP:** the SPA bootstrap and synchronous application shell are the remaining first-paint cost. This can be addressed with a smaller bootstrap, server rendering, or a static initial shell, but those changes exceed this assignment's existing architecture.

## Short answers

- **What blocks rendering?** Render-blocking CSS and parser-blocking synchronous scripts. Module scripts defer execution; the critical chain is shorter when fewer and smaller resources are needed.
- **`no-cache` vs `no-store`:** `no-cache` permits storage but requires revalidation before reuse. `no-store` prevents the response from being stored.
- **Why pair hashed filenames with `immutable`?** Changing file content changes the hash in the URL, so old cached responses cannot be confused with a new deployment. The browser can retain the immutable URL for a year.
- **What causes CLS and how is it fixed?** Elements such as images or loading UI shift when they appear without reserved dimensions. Explicit image dimensions/aspect ratios and stable skeleton/minimum heights reserve space.
