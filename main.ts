// news-image-20261127: the entry image is the entry.png beside this file
// (a JPEG, revised from the rank-1 example image the user sent), and this
// program copies it to $MAKEFUN_OUTPUT_DIR/entry.png. Node 22, stdlib only.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const bytes = readFileSync(join(here, "entry.png"));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), bytes);
console.log(`Wrote entry.png (${bytes.length} bytes)`);
