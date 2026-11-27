import compiled from "./generated.json";
export const source =
  "https://github.com/FedRAMP/rules/blob/96477d78443d0bda1ee1731fa1ef7179e6b84e07/fedramp-consolidated-rules.json";
export type Rule = {
  id: string;
  section: string;
  subset: string;
  subsetName: string;
  description: string;
  paths: string[];
  artifacts: string[];
  effective: Record<string, unknown> | null;
  content: {
    name: string;
    statement?: string;
    force?: string;
    affects: string[];
    [key: string]: unknown;
  };
};
type Section = { name: string; purpose: string; theme: string; status: string };
export const db = compiled as unknown as {
  version: string;
  total: number;
  profiles: Record<string, number[]>;
  records: Rule[];
  rulesets: Record<string, Section>;
  definitions: Record<string, string>;
  controls: number;
  enhancements: number;
  indicators: number;
};
export const types = ["20x", "Rev5"],
  classes = ["A", "B", "C", "D"];
export const forces = [
  "MUST",
  "MUST NOT",
  "SHOULD",
  "SHOULD NOT",
  "MAY",
  "Unspecified",
];
export const themes: Record<string, string> = {
  core: "Certification",
  boundary: "Service boundary",
  assurance: "Ongoing assurance",
  materials: "Documentation",
  gov: "Agency use",
  recognition: "Recognition",
};
export const parties = [
  "All parties",
  ...Array.from(new Set(db.records.flatMap((r) => r.content.affects))).sort(),
];
export function profile(
  type: string,
  cls: string,
  party = "All parties",
  path = "All paths",
) {
  return (db.profiles[type + cls] ?? [])
    .map((i) => db.records[i])
    .filter(
      (r) =>
        (party === "All parties" ||
          r.content.affects.includes(party) ||
          r.content.affects.includes("Everyone")) &&
        (path === "All paths" || r.paths.includes(path)),
    );
}
export function signature(r: Rule) {
  return JSON.stringify([r.content, r.effective, r.artifacts]);
}
export function compare(a: Rule[], b: Rule[]) {
  const left = new Map(a.map((r) => [r.id, r])),
    right = new Map(b.map((r) => [r.id, r]));
  return [...new Set([...left.keys(), ...right.keys()])].map((id) => {
    const l = left.get(id),
      r = right.get(id);
    return {
      id,
      l,
      r,
      group: !l
        ? "Right only"
        : !r
          ? "Left only"
          : signature(l) === signature(r)
            ? "Identical"
            : "Changed",
    };
  });
}
export const steps = [
  "Certification type",
  "Assurance class",
  "Rule coverage",
  "Rule force",
  "Effective dates",
];
