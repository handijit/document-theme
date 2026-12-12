import { copyFileSync, mkdirSync } from "node:fs";

import typescript from "@rollup/plugin-typescript";
import { dts } from "rollup-plugin-dts";

const input = "./lib/index.ts";

// TypeScript alone downlevels to the tsconfig target; no Babel anywhere.
const ts = () =>
  typescript({ tsconfig: "./tsconfig.json", noEmitOnError: true });

// The stylesheet ships as written: it holds no values, only ui's token names, so there is
// nothing to compile. The consumer loads it after @handijitcom/ui/tokens.css.
const copyStylesheet = () => ({
  name: "copy-stylesheet",
  writeBundle() {
    mkdirSync("./build", { recursive: true });
    copyFileSync("./lib/styles.css", "./build/styles.css");
  },
});

export default [
  {
    input,
    output: [
      { file: "./build/index.mjs", format: "es", sourcemap: true },
      {
        file: "./build/index.cjs",
        format: "cjs",
        exports: "named",
        sourcemap: true,
      },
    ],
    plugins: [ts(), copyStylesheet()],
  },
  {
    // One bundled declaration, written twice: TypeScript reads the format of a declaration file
    // from its extension, so the ESM entry needs a .d.mts next to the .d.ts.
    input,
    output: [
      { file: "./build/index.d.ts", format: "es" },
      { file: "./build/index.d.mts", format: "es" },
    ],
    plugins: [dts({ tsconfig: "./tsconfig.json" })],
  },
];
