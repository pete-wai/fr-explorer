export const types = ["20x", "Rev5"];
export const classes = ["A", "B", "C", "D"];
export function compile(doc) {
  const rulesets = {},
    records = [],
    indices = new Map(),
    profiles = {},
    ids = new Set();
  for (const [key, { info, data }] of Object.entries(doc.FRR)) {
    rulesets[key] = {
      name: info.name,
      purpose: info.purpose,
      theme: info.tag,
      status: info.status,
    };
    for (const [scope, subsets] of Object.entries(data)) {
      for (const [subset, rules] of Object.entries(subsets)) {
        const declarations = [
          info.subsets?.[subset],
          info[scope]?.subsets?.[subset],
        ].filter(Boolean);
        if (!declarations.length) throw Error("Missing subset: " + subset);
        for (const [id, rule] of Object.entries(rules)) {
          if (ids.has(id)) throw Error("Duplicate " + id);
          ids.add(id);
          const { varies_by_class, terms, updated, controls, ...base } = rule;
          for (const type of types) {
            const framework = type.toLowerCase();
            if (scope !== "all" && scope !== framework) continue;
            const eligible = declarations.filter((d) =>
              d.applicability.types.includes(type),
            );
            if (!eligible.length) continue;
            for (const cls of classes) {
              const variant = varies_by_class?.[cls.toLowerCase()] ?? {};
              if (!(
                variant.applicable ??
                eligible.some((d) => d.applicability.classes.includes(cls))
              ))
                continue;
              const { applicable, rev5_controls_list, artifacts, ...content } =
                { ...base, ...variant };
              const entry = {
                id,
                section: key,
                subset,
                subsetName: eligible.at(-1).name,
                description: eligible.at(-1).description,
                paths: [
                  ...new Set(eligible.flatMap((d) => d.applicability.paths)),
                ].filter((p) => type === "Rev5" || p !== "Agency"),
                content,
                artifacts: artifacts
                  ? [...(artifacts.all ?? []), ...(artifacts[framework] ?? [])]
                  : doc.info.default_artifacts.FRR,
                effective: info[framework]?.effective ?? info.effective ?? null,
              };
              const serialized = JSON.stringify(entry);
              if (!indices.has(serialized)) {
                indices.set(serialized, records.length);
                records.push(entry);
              }
              (profiles[type + cls] ??= []).push(indices.get(serialized));
            }
          }
        }
      }
    }
  }
  const definitions = Object.fromEntries(
    Object.values(doc.FRD.data)
      .flatMap((d) => Object.values(d))
      .map((d) => [d.term, d.definition]),
  );
  const controlIds = Object.values(doc.CTL).flatMap(Object.keys);
  return {
    version: doc.info.version,
    rulesets,
    records,
    profiles,
    definitions,
    total: ids.size,
    controls: controlIds.filter((id) => id.split("-").length === 2).length,
    enhancements: controlIds.filter((id) => id.split("-").length > 2).length,
    indicators: Object.values(doc.KSI).reduce(
      (n, group) => n + Object.keys(group.indicators).length,
      0,
    ),
  };
}
