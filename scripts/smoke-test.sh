#!/bin/sh
# The gate measures the source; this measures the tarball a consumer installs. It packs the built
# package, installs the tarball into an empty project, loads the entry by its published name as
# an ES module and as CommonJS, renders a letterhead through each, and resolves the stylesheet.
# Run it after `npm run build`. The peer (@handijitcom/ui) is not installed: the entry must load
# without it, since only the stylesheet reads its tokens.
set -e

ROOT="$(pwd)"
TARBALL="$ROOT/$(npm pack --silent | tail -n 1)"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"; rm -f "$TARBALL"' EXIT
cd "$WORK"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund --legacy-peer-deps \
  --loglevel=error "$TARBALL"

cat > esm.mjs <<'JS'
import { PAPERS, pageStyle, renderLetterhead } from "@handijitcom/document-theme";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

if (!renderLetterhead({ name: "A & B" }).includes("A &amp; B")) {
  throw new Error("ESM: renderLetterhead is broken");
}
if (!pageStyle("A4").startsWith("@page{size:210mm 297mm") || PAPERS.A5.widthMm !== 148) {
  throw new Error("ESM: pageStyle or PAPERS is broken");
}
const css = createRequire(import.meta.url).resolve("@handijitcom/document-theme/styles.css");
if (!readFileSync(css, "utf8").includes(".hd-letterhead")) {
  throw new Error("ESM: styles.css is broken");
}
console.log("@handijitcom/document-theme: ESM OK");
JS

cat > cjs.cjs <<'JS'
const { DOC_CLASSES, renderFooter } = require("@handijitcom/document-theme");

if (!renderFooter({ name: "A", phone: "0212 <1>" }).includes("0212 &lt;1&gt;")) {
  throw new Error("CJS: renderFooter is broken");
}
if (DOC_CLASSES.table !== "hd-table") {
  throw new Error("CJS: DOC_CLASSES is broken");
}
console.log("@handijitcom/document-theme: CJS OK");
JS

node esm.mjs
node cjs.cjs
