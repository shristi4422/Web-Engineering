# Build Analysis

## Before / After

| Build | File count | Total JS (kB) | Total gzip (kB) | Largest JS chunk |
|---|---:|---:|---:|---|
| Before (baseline) | 1 JS file | 303.20 | 95.24 | `index-DLJ67NvX.js` |
| After (lazy routes + manual chunks) | 11 JS files | 301.19 | 100.00 | `react-vendor-DT68yRJT.js` at 248.47 kB raw / 78.84 kB gzip |

The baseline build also emitted one 12.19 kB CSS file. The after build emitted one 12.27 kB CSS file.

## Chunk Map

| Chunk | Contents |
|---|---|
| `react-vendor-*.js` | React, React DOM, React Router |
| `query-*.js` | TanStack Query and query core |
| `index-*.js` | Application shell, layout, router setup, and main bootstrap code |
| `Home-*.js` | `/` route |
| `Users-*.js` | `/users` route |
| `UserDetail-*.js` | `/users/:id` route |
| `Login-*.js` | `/login` route |
| `NotFound-*.js` | Catch-all route |
| `useUsers-*.js` | Shared user hooks used by lazy user routes |
| `HomeDetails-*.js` | Component loaded after pressing "Show build details" |
| `rolldown-runtime-*.js` | Bundler runtime |

## Treemap

The visualizer was emitted at `dist/stats.html` and is shown below.

![Treemap of the production bundle](./screenshots/treemap.png)

The visualizer shows the vendor chunk as the largest block, followed by the query chunk and the application shell.

## Top 3 Offenders

| Module or chunk | Approximate size | Action |
|---|---:|---|
| React/React DOM vendor code (`react-vendor-*.js`) | 248.47 kB raw / 78.84 kB gzip | Accept, but keep it isolated and cacheable. If the application later uses less router functionality or framework features, replace or trim those dependencies rather than splitting React itself. |
| TanStack Query code (`query-*.js`) | 43.49 kB raw / 13.22 kB gzip | Accept for applications that need caching, mutations, and retries. Remove React Query Devtools from production code or keep it explicitly development-only if the package increases the application chunk further. |
| `Users-*.js` and user route code | 5.46 kB raw / 2.37 kB gzip | Accept and retain route-based lazy loading. Lazy-load heavier user-editing or chart components only if they are later added. |

## Webpack Mapping

The equivalent Webpack split is represented below as an explanation only:

```js
module.exports = {
  entry: './src/main.jsx',
  output: {
    filename: '[name].[contenthash].js',
    clean: true,
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
    },
  },
  module: {
    rules: [
      { test: /\.jsx?$/, use: 'babel-loader' },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    ],
  },
};
```

Webpack route chunks would be created with dynamic `import()` calls, while `splitChunks.chunks: 'all'` would extract shared and vendor code. React route shells correspond to entry/runtime output, and route chunks correspond to the dynamic imports.

## Cache Note

Vite adds content hashes to emitted filenames. A deployment can use `Cache-Control: immutable` for these hashed assets because changing file contents produces a new filename. The HTML should be revalidated so it always points to the current hashed assets. This is related to the cache and performance concepts in Topic 1.6.

## Short Answers

- **Why does Vite dev start faster than Webpack?** Vite serves source modules over native browser ESM and uses on-demand transforms plus HMR. Webpack normally creates a dependency bundle before or during startup.
- **What tree-shaking needs from code:** ES modules. Static `import` and `export` declarations allow the bundler to determine and remove unused exports.
- **Why vendor chunks help caching:** Vendor modules change less often than application routes, so a stable hashed vendor filename remains in browser cache when application code changes.
- **Rolldown compatibility:** This installed Vite uses Rolldown. Its object-form `manualChunks` option was rejected, so the configuration uses the supported function form with `manualChunks(id)`.

## Network Verification

Navigating to `/users` was verified in the browser: the `Users-*.js` and `useUsers-*.js` chunks were requested on navigation, along with the route/shared code. The screenshot is saved at [screenshots/users-navigation.png](./screenshots/users-navigation.png).

## Chunk Budget

The bonus CI-style script is available through:

```bash
npm run build:budget
```

It fails if any emitted JavaScript chunk exceeds 250 kB. The final build passed with 11 JavaScript files, all below the budget.
