import { useState } from "react";
import { Button, NativeSelect, SegmentedControl } from "@mantine/core";
import {
  Box,
  ChevronRight,
  ChevronsUpDown,
  CornerDownRight,
  GitCompareArrows,
  Layers3,
  ListTree,
  PanelRightOpen,
} from "lucide-react";
import {
  classes,
  compare,
  db,
  profile,
  themes,
  types,
  type Rule,
} from "./data";
import Assembly, { type Shelf, type Part } from "./Assembly";
import "./atlas.css";
type Query = Record<string, string>;
const unit = (n: number, word: string) => n + " " + word + (n === 1 ? "" : "s");
const profileKeys = types.flatMap((t) => classes.map((c) => t + " " + c));
function distinct<T>(values: T[]) {
  return [...new Set(values)];
}
const jump = (view: string, q: Query) =>
  "#" + view + "?" + new URLSearchParams(q);
export default function Atlas({
  q,
  change,
}: {
  q: Query;
  change: (v: Query) => void;
}) {
  const type = types.includes(q.type) ? q.type : "20x",
    cls = classes.includes(q.cls) ? q.cls : "A";
  const key = type + " " + cls,
    against =
      profileKeys.includes(q.against) && q.against !== key ? q.against : "";
  const [otherType, otherCls] = (against || key).split(" ");
  const left = profile(type, cls),
    right = against ? profile(otherType, otherCls) : [],
    diff = compare(left, right);
  const byId = new Map(diff.map((d) => [d.id, d])),
    all = diff.map((d) => (d.l ?? d.r)!);
  const sections = distinct(all.map((r) => r.section)),
    section = sections.includes(q.section)
      ? q.section
      : sections.includes("CDS")
        ? "CDS"
        : sections[0];
  const within = all.filter((r) => r.section === section),
    subsets = distinct(within.map((r) => r.subset));
  const subset = subsets.includes(q.subset) ? q.subset : subsets[0],
    family = within.filter((r) => r.subset === subset);
  const rule =
    family.find((r) => r.id === q.id) ??
    family.find((r) => r.id === "CDS-CSO-AVR") ??
    family[0];
  const depth = q.depth === "section" ? 0 : q.depth === "subset" ? 1 : 2,
    sectionInfo = db.rulesets[section];
  const [openTree, setOpenTree] = useState(false);
  function choose(k: number, id: string) {
    if (k === 0) change({ section: id, subset: "", id: "", depth: "section" });
    else if (k === 1) change({ section, subset: id, id: "", depth: "subset" });
    else change({ section, subset, id, depth: "rule" });
    setOpenTree(false);
  }
  function state(rows: Rule[]) {
    if (!against) return undefined;
    const groups = distinct(rows.map((r) => byId.get(r.id)!.group));
    return groups.length === 1
      ? groups[0]
      : groups.some((g) => g !== "Identical")
        ? "Changed"
        : "Identical";
  }
  const sectionParts = sections.map((k) => {
    const r = all.filter((x) => x.section === k);
    return {
      key: k,
      label: k,
      name: db.rulesets[k].name,
      count: r.length,
      state: state(r),
    };
  });
  const subsetParts = subsets.map((k) => {
    const r = within.filter((x) => x.subset === k);
    return {
      key: k,
      label: k,
      name: r[0].subsetName,
      count: r.length,
      state: state(r),
    };
  });
  const ruleParts = family.map((r) => ({
    key: r.id,
    label: r.id.split("-").at(-1)!,
    name: r.content.name,
    force: r.content.force ?? "Unspecified",
    count: 1,
    state: state([r]),
  }));
  const shelves: Shelf[] = [
    { title: "Rulesets", parts: sectionParts, selected: section },
    { title: "Subsets", parts: subsetParts, selected: subset },
    { title: "Rules", parts: ruleParts, selected: rule.id },
  ];
  const detailName = [
      sectionInfo.name,
      family[0].subsetName,
      rule.content.name,
    ][depth],
    detailCode = [section, subset, rule.id][depth];
  const next = depth === 0 ? subsetParts : ruleParts,
    chosen = byId.get(rule.id)!;
  function ruleText(r: Rule | undefined) {
    return (
      r?.content.statement ??
      (r ? "No statement supplied for this profile." : "Outside this profile.")
    );
  }
  const selectedProfile = chosen.l
    ? { type, cls }
    : { type: otherType, cls: otherCls };
  const force = rule.content.force ?? "Unspecified";
  return (
    <div className="atlas">
      <div className="atlas-bar">
        <div className="atlas-title">
          <Box size={22} />
          <h1>Rule atlas</h1>
        </div>
        <div className="profile-tools">
          <SegmentedControl
            color="#23624e"
            size="xs"
            aria-label="Certification type"
            value={type}
            data={types}
            onChange={(v) => change({ type: v })}
          />
          <span className="class-label">Class</span>
          <SegmentedControl
            color="#23624e"
            size="xs"
            aria-label="Assurance class"
            value={cls}
            data={classes}
            onChange={(v) => change({ cls: v })}
          />
        </div>
        <label className="compare-control">
          <GitCompareArrows size={17} />
          <span>Compare</span>
          <select
            aria-label="Compare with profile"
            value={against}
            onChange={(e) => change({ against: e.target.value })}
          >
            <option value="">Off</option>
            {profileKeys
              .filter((v) => v !== key)
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </label>
      </div>
      <div className="workbench">
        <aside className={"atlas-index" + (openTree ? " opened" : "")}>
          <button
            className="tree-opener"
            aria-expanded={openTree}
            onClick={() => setOpenTree(!openTree)}
          >
            <ListTree size={17} /> Ruleset index <ChevronsUpDown size={15} />
          </button>
          <div className="index-body">
            <div className="index-head">
              <ListTree size={17} />
              <h2>Ruleset index</h2>
            </div>
            {Object.entries(themes).map(([t, name]) => {
              const items = sectionParts.filter(
                (v) => db.rulesets[v.key].theme === t,
              );
              if (!items.length) return null;
              return (
                <div className="index-theme" key={t}>
                  <h3>{name}</h3>
                  {items.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => choose(0, p.key)}
                      aria-pressed={section === p.key}
                      title={p.name}
                    >
                      <b>{p.key}</b>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </aside>
        <section className="atlas-stage" aria-label="Interactive model">
          <div className="stage-head">
            <div className="stage-path">
              <span>
                {type} Class {cls}
              </span>
              <ChevronRight size={12} />
              {section}
              <ChevronRight size={12} />
              {subset}
            </div>
            <h2>{sectionInfo.name}</h2>
          </div>
          <Assembly shelves={shelves} onPick={choose} />
          <div className="stage-bottom">
            <button
              className="inspect-jump"
              onClick={() => {
                const el = document.getElementById("selection-inspector");
                el?.focus();
                el?.scrollIntoView({ block: "start" });
              }}
            >
              Inspect {detailName} <ChevronRight size={14} />
            </button>
            <div className="stage-counts">
              <b>{unit(sections.length, "ruleset")}</b>
              <span>/</span>
              {unit(subsets.length, "subset")} in {section}
              <span>/</span>
              {unit(family.length, "rule")} in {subset}
            </div>
            <div className="map-legend">
              <span>
                <i className="selected" />
                Selected
              </span>
              {against ? (
                <>
                  <span>
                    <i className="changed" />
                    Changed
                  </span>
                  <span>
                    <i className="exclusive" />
                    One profile only
                  </span>
                </>
              ) : (
                <span>
                  <i />
                  Applicable
                </span>
              )}
            </div>
          </div>
        </section>
        <aside
          id="selection-inspector"
          tabIndex={-1}
          className="inspector"
          aria-label="Selection inspector"
        >
          <div className="inspect-head">
            <PanelRightOpen size={16} />
            <h2>Inspector</h2>
          </div>
          <div className="inspect-content" key={detailCode}>
            <div className="kind-id">
              <span>{["Ruleset", "Subset", "Rule"][depth]}</span>
              <code>{detailCode}</code>
            </div>
            <h3>{detailName}</h3>
            {depth < 2 ? (
              <>
                <p>
                  {depth === 0 ? sectionInfo.purpose : family[0].description}
                </p>
                {depth === 0 && sectionInfo.status !== "stable" && (
                  <p>Source status: {sectionInfo.status}</p>
                )}
                <h4>{depth === 0 ? "Subsets" : "Rules"}</h4>
                <div className="child-list">
                  {next.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => choose(depth + 1, p.key)}
                    >
                      <CornerDownRight size={13} />
                      <span>{p.name}</span>
                      <ChevronRight size={13} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="rule-force">
                  <i />
                  {force}
                </div>
                <p className="exact-rule">{ruleText(rule)}</p>
                {against && (
                  <div className="compare-note">
                    <h4>
                      {key} / {against}
                    </h4>
                    <b>
                      {chosen.group === "Left only"
                        ? key + " only"
                        : chosen.group === "Right only"
                          ? against + " only"
                          : chosen.group}
                    </b>
                    <p>
                      {key}:{" "}
                      {chosen.l?.content.force ??
                        (chosen.l ? "Unspecified" : "Outside profile")}
                      <br />
                      {against}:{" "}
                      {chosen.r?.content.force ??
                        (chosen.r ? "Unspecified" : "Outside profile")}
                    </p>
                    {chosen.l && chosen.r && chosen.group === "Changed" && (
                      <details>
                        <summary>Read the second profile</summary>
                        <p>{ruleText(chosen.r)}</p>
                        <a
                          href={jump("rule", {
                            type: otherType,
                            cls: otherCls,
                            id: rule.id,
                          })}
                        >
                          Full {against} rule
                        </a>
                      </details>
                    )}
                  </div>
                )}
                <dl className="inspect-meta">
                  <div>
                    <dt>Affected parties</dt>
                    <dd>{rule.content.affects.join(", ")}</dd>
                  </div>
                  <div>
                    <dt>Certification paths</dt>
                    <dd>{rule.paths.join(", ") || "None for this type"}</dd>
                  </div>
                </dl>
                <Button
                  component="a"
                  color="dark"
                  fullWidth
                  href={jump("rule", { ...selectedProfile, id: rule.id })}
                >
                  Open full rule
                </Button>
              </>
            )}
            <div className="inspect-pick">
              <NativeSelect
                label={
                  depth === 0
                    ? "Select ruleset"
                    : depth === 1
                      ? "Select subset"
                      : "Select rule"
                }
                value={[section, subset, rule.id][depth]}
                onChange={(e) => choose(depth, e.currentTarget.value)}
                data={shelves[depth].parts.map((p: Part) => ({
                  label: p.name,
                  value: p.key,
                }))}
              />
            </div>
          </div>
        </aside>
      </div>
      <div className="atlas-foot">
        <span>
          <Layers3 size={14} />
          {db.version} working draft
        </span>
        <span>Unofficial guide to the FedRAMP Consolidated Rules for 2026</span>
      </div>
    </div>
  );
}
