import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { compile, types, classes } from "./model.mjs";
const doc = JSON.parse(readFileSync("source/rules.json")),
  db = compile(doc);
const reference = JSON.parse(readFileSync("scripts/provider-reference.json"));
for (const type of types)
  for (const cls of classes) {
    const key = type + cls,
      rows = db.profiles[key].map((i) => db.records[i]);
    test(
      key + " matches upstream provider rule IDs and resolved forces",
      () => {
        const actual = rows
          .filter((r) => r.content.affects.includes("Providers"))
          .map((r) => [r.id, r.content.force ?? "unspecified"])
          .sort();
        assert.equal(
          createHash("sha256").update(JSON.stringify(actual)).digest("hex"),
          reference[key],
        );
      },
    );
    test(key + " resolves all affected parties once per ID", () => {
      assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
      const expected = [];
      for (const section of Object.values(doc.FRR))
        for (const [scope, bucket] of Object.entries(section.data))
          for (const [key, rules] of Object.entries(bucket)) {
            if (scope !== "all" && scope !== type.toLowerCase()) continue;
            const decl = [
              section.info.subsets?.[key],
              section.info[scope]?.subsets?.[key],
            ].filter(Boolean);
            if (!decl.some((d) => d.applicability.types.includes(type)))
              continue;
            for (const [id, r] of Object.entries(rules)) {
              if (
                r.varies_by_class?.[cls.toLowerCase()]?.applicable ??
                decl.some((d) => d.applicability.classes.includes(cls))
              )
                expected.push(id);
            }
          }
      assert.deepEqual(rows.map((r) => r.id).sort(), expected.sort());
      assert.equal(
        rows.find((r) => r.id === "CDS-CSO-AVR").content.force,
        cls === "A" ? "SHOULD" : "MUST",
      );
    });
  }
test("missing force and class exclusions remain explicit", () => {
  const sample = structuredClone(doc);
  const rule = sample.FRR.CDS.data.all.CSO["CDS-CSO-AVR"];
  delete rule.varies_by_class.a.force;
  rule.varies_by_class.b.applicable = false;
  const result = compile(sample);
  assert.equal(
    result.profiles["20xA"]
      .map((i) => result.records[i])
      .find((r) => r.id === "CDS-CSO-AVR").content.force,
    undefined,
  );
  assert.equal(
    result.profiles["20xB"]
      .map((i) => result.records[i])
      .some((r) => r.id === "CDS-CSO-AVR"),
    false,
  );
});
