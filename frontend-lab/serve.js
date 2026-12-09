import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createGzip } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, "dist");
const port = Number(process.env.PORT || 4000);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
  let filePath = path.resolve(dist, `.${pathname}`);

  if (!filePath.startsWith(dist) || !existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = path.join(dist, "index.html");
  }

  const extension = path.extname(filePath).toLowerCase();
  const isAsset = pathname.startsWith("/assets/");
  const isHtml = extension === ".html";

  response.setHeader("Content-Type", mimeTypes[extension] || "application/octet-stream");
  response.setHeader(
    "Cache-Control",
    isAsset
      ? "public, max-age=31536000, immutable"
      : isHtml
        ? "no-cache"
        : "public, max-age=3600",
  );

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const gzip = request.headers["accept-encoding"]?.includes("gzip");
  if (gzip && [".js", ".css", ".html", ".json", ".svg"].includes(extension)) {
    response.setHeader("Content-Encoding", "gzip");
  }

  const stream = createReadStream(filePath).on("error", () => {
      response.statusCode = 404;
      response.end("Not found");
    });

  if (gzip && [".js", ".css", ".html", ".json", ".svg"].includes(extension)) {
    stream.pipe(createGzip()).pipe(response);
  } else {
    stream.pipe(response);
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`frontend-lab: http://127.0.0.1:${port}`);
});
