import { library } from "@handijitcom/config/eslint";

// One entry that builds strings and constants: it runs anywhere (Electron's main process, a page,
// a worker), hence the shared environment, and carries no React.
export default [
  ...library({
    rootDir: import.meta.dirname,
    react: false,
    layers: {
      index: {
        environment: "shared",
        files: ["lib/**/*.ts"],
        zod: "forbid",
      },
    },
  }),
  {
    files: ["scripts/**/*.mjs"],
    rules: { "no-console": "off" },
  },
];
