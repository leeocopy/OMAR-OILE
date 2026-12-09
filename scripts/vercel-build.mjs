import { cpSync, rmSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const src = join(root, "site");
const out = join(root, "public");

if (!existsSync(src)) {
  console.error("Missing site/ directory");
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
console.log("Copied site/ → public/");
