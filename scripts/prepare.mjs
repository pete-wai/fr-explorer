import { readFileSync, writeFileSync } from "node:fs";
import { compile } from "./model.mjs";
writeFileSync(
  "src/generated.json",
  JSON.stringify(
    compile(JSON.parse(readFileSync("source/rules.json", "utf8"))),
  ),
);
