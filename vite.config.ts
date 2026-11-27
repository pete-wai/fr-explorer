import { defineConfig } from "vite";
export default defineConfig({
  base: "/fr-explorer/",
  build: {
    outDir: "docs",
    rolldownOptions: {
      onwarn(warning, warn) {
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes("use client")
        )
          return;
        warn(warning);
      },
    },
  },
});
