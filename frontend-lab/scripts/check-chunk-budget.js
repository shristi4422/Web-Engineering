import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const budgetBytes = 250 * 1024;
const assetsDir = path.resolve("dist", "assets");
const entries = await readdir(assetsDir);
const jsFiles = entries.filter((entry) => entry.endsWith(".js"));

const oversized = [];
for (const file of jsFiles) {
  const filePath = path.join(assetsDir, file);
  const { size } = await stat(filePath);
  if (size > budgetBytes) oversized.push({ file, size });
}

if (oversized.length > 0) {
  for (const item of oversized) {
    console.error(
      `${item.file} is ${(item.size / 1024).toFixed(2)} kB; budget is 250 kB`,
    );
  }
  process.exit(1);
}

console.log(`Chunk budget passed: ${jsFiles.length} JS files are <= 250 kB.`);
