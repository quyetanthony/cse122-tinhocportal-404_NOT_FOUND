/**
 * Internal HTML link checker across all HTML pages & JS files (core + modules)
 * Run via: npm run lint:links  (or node tests/check-links.js)
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function collectJsFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJsFiles(full));
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

const files = [
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort().map((f) => path.join(ROOT, f)),
  ...collectJsFiles(path.join(ROOT, "js")).sort(),
];

let broken = 0;
for (const fp of files) {
  if (!fs.existsSync(fp)) continue;
  const txt = fs.readFileSync(fp, "utf8");
  const matches = [
    ...txt.matchAll(/(?:href[:=]\s*|:\s*|replace\(\s*|location\.href\s*=\s*)"([a-zA-Z0-9._-]+\.html)(?:[?#][^"]*)?"/g),
  ];
  for (const m of matches) {
    const target = m[1];
    if (!fs.existsSync(path.join(ROOT, target))) {
      console.error(`BROKEN LINK: ${target} in ${path.relative(ROOT, fp)}`);
      broken++;
    }
  }
}

if (broken > 0) {
  console.error(`Found ${broken} broken HTML link(s).`);
  process.exit(1);
}
console.log(`Link check passed: 0 broken links across ${files.length} files.`);
