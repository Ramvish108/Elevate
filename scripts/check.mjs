import { readFileSync, existsSync } from "fs";
const pkg = JSON.parse(readFileSync("package.json"));
const [a, b] = process.versions.node.split(".").map(Number);
console.log(a > 20 || (a === 20 && b >= 9) ? "OK      Node" : "UPDATE  Node 20.9+ needed", process.version);
for (const d of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))
  console.log(existsSync(`node_modules/${d}/package.json`) ? "OK     " : "MISSING", d);
const shop = readFileSync("content/shops/elevate-menswear.json", "utf8");
for (const m of new Set(shop.match(/YOUR_[A-Z_]+/g))) console.log("TO FILL", m);
console.log(existsSync(".env.local") ? "OK      .env.local" : "NOTE    no .env.local, so template drafts are used");
