import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = path.join(os.tmpdir(), "bd", "pex");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html"));
const seen = new Set();
for (const f of files) {
  const html = fs.readFileSync(path.join(dir, f), "utf8");
  const re = /https:\/\/images\.pexels\.com\/photos\/(\d+)\/[^"'?\s]+/g;
  const ids = [];
  let m;
  while ((m = re.exec(html))) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    ids.push(`${m[1]} ${m[0]}`);
    if (ids.length >= 6) break;
  }
  console.log("\n##", f);
  ids.forEach((x) => console.log(x));
}
console.log("total", seen.size);
