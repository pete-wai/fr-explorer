import { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  Anchor,
  Breadcrumbs,
  Button,
  Drawer,
  MantineProvider,
  NativeSelect,
  SegmentedControl,
  Stepper,
  Table,
  TextInput,
  createTheme,
} from "@mantine/core";
import { ArrowUpRight, ExternalLink, ListFilter, Search } from "lucide-react";
import "@mantine/core/styles/baseline.css";
import "@mantine/core/styles/default-css-variables.css";
import "@mantine/core/styles/global.css";
import "@mantine/core/styles/UnstyledButton.css";
import "@mantine/core/styles/VisuallyHidden.css";
import "@mantine/core/styles/Loader.css";
import "@mantine/core/styles/ScrollArea.css";
import "@mantine/core/styles/Paper.css";
import "@mantine/core/styles/Overlay.css";
import "@mantine/core/styles/ModalBase.css";
import "@mantine/core/styles/CloseButton.css";
import "@mantine/core/styles/Drawer.css";
import "@mantine/core/styles/Text.css";
import "@mantine/core/styles/Anchor.css";
import "@mantine/core/styles/Input.css";
import "@mantine/core/styles/InlineInput.css";
import "@mantine/core/styles/Button.css";
import "@mantine/core/styles/Breadcrumbs.css";
import "@mantine/core/styles/Accordion.css";
import "@mantine/core/styles/Table.css";
import "@mantine/core/styles/SegmentedControl.css";
import "@mantine/core/styles/Stepper.css";
import "@mantine/core/styles/FloatingIndicator.css";
import "./style.css";
import {
  classes,
  compare,
  db,
  forces,
  parties,
  profile,
  source,
  steps,
  themes,
  types,
  type Rule,
} from "./data";
const Scene = lazy(() => import("./Scene"));
type Query = Record<string, string>;
function href(view: string, q: Query = {}) {
  return (
    "#" + view + (Object.keys(q).length ? "?" + new URLSearchParams(q) : "")
  );
}
function read() {
  const [v, s] = location.hash.slice(1).split("?");
  return {
    view: ["walkthrough", "explore", "compare", "rule"].includes(v)
      ? v
      : "home",
    q: Object.fromEntries(new URLSearchParams(s)),
  };
}
function Link({
  view,
  q = {},
  children,
  className,
}: {
  view: string;
  q?: Query;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a href={href(view, q)} className={className}>
      {children}
    </a>
  );
}
function Action({
  view,
  q,
  children,
}: {
  view: string;
  q?: Query;
  children: React.ReactNode;
}) {
  return (
    <Button component="a" href={href(view, q)} color="indigo" radius="md">
      {children}
    </Button>
  );
}
function Choice({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="choice">
      <span>{label}</span>
      <SegmentedControl
        aria-label={label}
        value={value}
        data={values}
        onChange={onChange}
      />
    </div>
  );
}
const valid = (v: string, options: string[]) =>
  options.includes(v) ? v : options[0];
function Force({ r }: { r: Rule }) {
  return (
    <span
      className={"force " + (r.content.force?.startsWith("MUST") ? "must" : "")}
    >
      {r.content.force ?? "Unspecified"}
    </span>
  );
}
function Visual({
  value,
  options = classes,
  title = "Assurance classes",
  onPick,
}: {
  value: string;
  options?: string[];
  title?: string;
  onPick: (value: string) => void;
}) {
  const [available, setAvailable] = useState(true);
  return (
    <div className="visual">
      <div className="visual-heading">{title}</div>
      <Suspense fallback={null}>
        <Scene
          count={options.length}
          level={options.indexOf(value)}
          onUnavailable={() => setAvailable(false)}
          onPick={(i) => onPick(options[i])}
        />
      </Suspense>
      {!available && (
        <p className="fallback">
          Use the {title.toLowerCase()} buttons below to explore the layers.
        </p>
      )}
      <div className="model-foot">
        {available && <span>Drag to rotate</span>}
        <div className="legend">
          {options.map((v, i) => (
            <button
              key={v}
              aria-label={"Select " + (options === classes ? "Class " : "") + v}
              aria-pressed={v === value}
              onClick={() => onPick(v)}
            >
              <i
                style={{
                  background: ["#65b8a9", "#62b3df", "#a095dc", "#dcc0fa"][i],
                }}
              />
              {v}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
const cards = [
  {
    view: "walkthrough",
    title: "Guided walkthrough",
    desc: "Follow a rule from certification type to its effective dates.",
  },
  {
    view: "explore",
    title: "Class explorer",
    desc: "Browse the themes, rulesets, and subsets that apply to a class.",
  },
  {
    view: "compare",
    title: "Compare profiles",
    desc: "See which obligations change across types or classes.",
  },
];
function Home() {
  const [cls, setCls] = useState("A");
  return (
    <>
      <div className="hero">
        <div className="hero-copy">
          <h1>
            Explore the
            <br />
            FedRAMP rules
          </h1>
          <p>
            Compare 20x and Rev5, then see which obligations change from Class A
            through D.
          </p>
          <div className="hero-actions">
            <Action view="walkthrough" q={{ cls }}>
              Start walkthrough
            </Action>
            <Link view="explore" q={{ cls }}>
              Explore Class {cls}
            </Link>
          </div>
        </div>
        <Visual value={cls} onPick={setCls} />
      </div>
      <div className="stats">
        {[
          [db.total, "rules"],
          [Object.keys(db.rulesets).length, "rulesets"],
          [6, "themes"],
          [4, "classes"],
        ].map(([n, s]) => (
          <div key={s}>
            <strong>{n}</strong>
            <span>{s}</span>
          </div>
        ))}
      </div>
      <div className="cards">
        {cards.map((c) => (
          <Link key={c.view} view={c.view} className="card">
            <h2>{c.title}</h2>
            <p>{c.desc}</p>
          </Link>
        ))}
      </div>
      <Orientation />
    </>
  );
}
function Orientation() {
  return (
    <section className="orientation">
      <h2>Controls and KSIs</h2>
      <p>
        Rev5 uses documented security controls. The snapshot lists {db.controls}{" "}
        base controls and {db.enhancements} enhancements. 20x uses measured
        outcomes expressed through {db.indicators} key security indicators
        (KSIs). These counts describe different units. The explorer’s
        comparisons count consolidated rules.
      </p>
    </section>
  );
}
function walkQ(q: Query, step: number) {
  return { ...q, step: String(step) };
}
function Walk({ q, change }: { q: Query; change: (v: Query) => void }) {
  const step = Math.min(4, Math.max(0, parseInt(q.step) || 0)),
    type = valid(q.type, types),
    cls = valid(q.cls, classes);
  const levels = ["Theme", "Ruleset", "Subset", "Rule"],
    dates = ["Obtain", "Maintain", "Grace"];
  const topic = valid(q.topic, levels),
    when = valid(q.when, dates);
  const list = profile(type, cls),
    example = list.find((r) => r.id === "CDS-CSO-AVR")!;
  return (
    <>
      <Heading
        title="Guided walkthrough"
        text="Follow one provider rule through the choices that determine its meaning."
      />
      <Stepper
        className="stepper"
        active={step}
        onStepClick={(v) => change(walkQ(q, v))}
      >
        {steps.map((s, i) => (
          <Stepper.Step key={s} label={s} aria-label={i + 1 + " " + s} />
        ))}
      </Stepper>
      <div className="lesson">
        <Visual
          title={
            step === 0
              ? "Certification types"
              : step === 2
                ? "Rule coverage"
                : step === 4
                  ? "Ruleset timing"
                  : "Assurance classes"
          }
          options={
            step === 0
              ? types
              : step === 2
                ? levels
                : step === 4
                  ? dates
                  : classes
          }
          value={
            step === 0 ? type : step === 2 ? topic : step === 4 ? when : cls
          }
          onPick={(v) =>
            change({
              [step === 0
                ? "type"
                : step === 2
                  ? "topic"
                  : step === 4
                    ? "when"
                    : "cls"]: v,
            })
          }
        />
        <div className="lessonText">
          <small>Lesson {step + 1} of 5</small>
          <h2>{steps[step]}</h2>
          {step === 0 ? (
            <>
              <p>{db.definitions["Certification Type"]}</p>
              <Choice
                label="Certification type"
                value={type}
                values={types}
                onChange={(v) => change({ type: v })}
              />
              <p>{db.definitions["Certification Path"]}</p>
            </>
          ) : step === 1 ? (
            <>
              <p>{db.definitions["Certification Class"]}</p>
              <Choice
                label="Assurance class"
                value={cls}
                values={classes}
                onChange={(v) => change({ cls: v })}
              />
              <p>
                {type} Class {cls} has {list.length} applicable rules across all
                parties in this snapshot. Coverage describes the rules attached
                to a profile. Confirm program availability with FedRAMP.
              </p>
            </>
          ) : step === 2 ? (
            <>
              <p>
                Availability Reporting belongs to the{" "}
                <b>{themes[db.rulesets.CDS.theme]}</b> theme, the{" "}
                <b>{db.rulesets.CDS.name}</b> ruleset, and the{" "}
                <b>{example.subsetName}</b> subset.
              </p>
              <p className="lessonFact">
                {topic === "Theme"
                  ? themes[db.rulesets.CDS.theme]
                  : topic === "Ruleset"
                    ? db.rulesets.CDS.purpose
                    : topic === "Subset"
                      ? example.description
                      : example.content.statement}
              </p>
              <Action
                view="explore"
                q={{ type, cls, section: "CDS", subset: example.subset }}
              >
                Open this subset
              </Action>
            </>
          ) : step === 3 ? (
            <>
              <p>
                Class A recommends availability reporting. Classes B, C, and D
                require it.
              </p>
              <Choice
                label="Assurance class"
                values={classes}
                value={cls}
                onChange={(v) => change({ cls: v })}
              />
              <Force r={example} />
              <p>{example.content.statement}</p>
            </>
          ) : (
            <>
              <p>
                The rule asks for at least 30 days of availability history. That
                reporting window serves a different purpose from the dates for
                obtaining or maintaining certification.
              </p>
              <div className="dates">
                <b>{when}</b>
                <Fields
                  value={
                    (example.effective?.date as Record<string, unknown>)?.[
                      when.toLowerCase()
                    ] ?? "No date supplied."
                  }
                />
              </div>
              <Link view="rule" q={{ type, cls, id: example.id }}>
                Read Availability Reporting
              </Link>
            </>
          )}
          <div className="lessonNav">
            <Button
              variant="default"
              disabled={step === 0}
              onClick={() => change(walkQ(q, step - 1))}
            >
              Back
            </Button>
            {step < 4 ? (
              <Button onClick={() => change(walkQ(q, step + 1))}>
                Next lesson
              </Button>
            ) : (
              <Action view="compare" q={{ type, cls }}>
                Compare profiles
              </Action>
            )}
            <Link view="explore" q={{ type, cls }}>
              Skip to explorer
            </Link>
          </div>
        </div>
      </div>
      {step === 3 && <ForceGuide />}
    </>
  );
}
function Heading({ title, text }: { title: string; text?: string }) {
  return (
    <header className="heading">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </header>
  );
}
function ForceGuide() {
  return (
    <section className="panel">
      <h2>How to read rule force</h2>
      <Accordion>
        {forces.map((f) => (
          <Accordion.Item key={f} value={f}>
            <Accordion.Control>{f}</Accordion.Control>
            <Accordion.Panel>
              {db.definitions[f] ??
                "This source supplies no explicit force for this class. Read the statement and its conditions."}
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </section>
  );
}
function Fields({ value }: { value: unknown }) {
  if (value == null) return null;
  if (Array.isArray(value))
    return (
      <ul>
        {value.map((v, i) => (
          <li key={i}>
            <Fields value={v} />
          </li>
        ))}
      </ul>
    );
  if (typeof value === "object")
    return (
      <dl>
        {Object.entries(value).map(([k, v]) => (
          <div key={k}>
            <dt>{labels[k] ?? k.replaceAll("_", " ")}</dt>
            <dd>
              <Fields value={v} />
            </dd>
          </div>
        ))}
      </dl>
    );
  return (
    <>{typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)}</>
  );
}
const labels: Record<string, string> = {
  is: "Adoption status",
  obtain: "Obtain certification",
  maintain: "Maintain certification",
  optional_adoption: "Optional adoption",
  default: "Default date",
  until_next_assessment: "Grace until next assessment",
  current_status: "Source status",
  effective_date: "Rule-specific dates",
  timeframe_num: "Time window",
  timeframe_type: "Time unit",
  following_information: "Details",
  pain_timeframes: "Timeframes by impact level",
};
function Dates({ r }: { r: Rule }) {
  return (
    <div className="dates">
      <Fields value={r.effective ?? "No ruleset dates supplied."} />
    </div>
  );
}
function Filters({ q, change }: { q: Query; change: (v: Query) => void }) {
  return (
    <div className="filters">
      <NativeSelect
        label="Affected party"
        data={parties}
        value={q.party ?? "All parties"}
        onChange={(e) => change({ party: e.currentTarget.value })}
      />
      <NativeSelect
        label="Certification path"
        data={["All paths", "Program", "Agency"]}
        value={q.path ?? "All paths"}
        onChange={(e) => change({ path: e.currentTarget.value })}
      />
    </div>
  );
}
function ResponsiveFilters(props: { q: Query; change: (v: Query) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="desktopFilter">
        <Filters {...props} />
      </div>
      <div className="mobileFilter">
        <Button
          variant="default"
          leftSection={<ListFilter size={16} />}
          onClick={() => setOpen(true)}
        >
          Filter by role and path
        </Button>
        <Drawer
          opened={open}
          onClose={() => setOpen(false)}
          title="Profile filters"
        >
          <Filters {...props} />
          <Button mt="md" onClick={() => setOpen(false)}>
            Show results
          </Button>
        </Drawer>
      </div>
    </>
  );
}
function Explore({ q, change }: { q: Query; change: (v: Query) => void }) {
  const type = valid(q.type, types),
    cls = valid(q.cls, classes),
    list = profile(type, cls, q.party, q.path);
  const theme = q.theme ?? "all",
    section = q.section,
    subset = q.subset,
    query = q.search?.trim().toLowerCase() ?? "";
  const filtered = list.filter(
    (r) =>
      (theme === "all" || db.rulesets[r.section].theme === theme) &&
      (!section || r.section === section) &&
      (!subset || r.subset === subset) &&
      (!q.force || (r.content.force ?? "Unspecified") === q.force) &&
      (!query ||
        [
          r.id,
          r.content.name,
          r.content.statement,
          r.subsetName,
          db.rulesets[r.section].name,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query)),
  );
  return (
    <>
      <Heading title="Class explorer" />
      <div className="toolbar">
        <Choice
          label="Certification type"
          value={type}
          values={types}
          onChange={(v) => change({ type: v })}
        />
        <Choice
          label="Assurance class"
          value={cls}
          values={classes}
          onChange={(v) => change({ cls: v })}
        />
        <ResponsiveFilters q={q} change={change} />
      </div>
      <div className="exploreGrid">
        <aside className="panel themeNav">
          <h2>Themes</h2>
          {["all", ...Object.keys(themes)].map((t) => (
            <button
              key={t}
              aria-pressed={theme === t}
              onClick={() => change({ theme: t, section: "", subset: "" })}
            >
              {themes[t] ?? "All themes"}
              <span>
                {
                  list.filter(
                    (r) => t === "all" || db.rulesets[r.section].theme === t,
                  ).length
                }
              </span>
            </button>
          ))}
        </aside>
        <div className="panel">
          <Breadcrumbs>
            <Link view="explore" q={{ type, cls }}>
              {type} Class {cls}
            </Link>
            {section && <span>{section}</span>}
            {subset && <span>{subset}</span>}
          </Breadcrumbs>
          <div className="searchrow">
            <TextInput
              label="Search rules"
              aria-label="Search rules"
              placeholder="Name, ID, or wording"
              leftSection={<Search size={16} />}
              value={q.search ?? ""}
              onChange={(e) => change({ search: e.currentTarget.value })}
            />
            <NativeSelect
              label="Rule force"
              aria-label="Rule force"
              data={["All forces", ...forces]}
              value={q.force || "All forces"}
              onChange={(e) =>
                change({
                  force:
                    e.currentTarget.value === "All forces"
                      ? ""
                      : e.currentTarget.value,
                })
              }
            />
          </div>
          <h2>{filtered.length} applicable rules</h2>
          {!filtered.length && (
            <p>
              No rules match this selection. Try another role, path, or force.
            </p>
          )}
          <Accordion
            multiple
            key={[section, subset, theme, query].join("-")}
            defaultValue={
              section
                ? [section]
                : query
                  ? [...new Set(filtered.map((r) => r.section))]
                  : []
            }
          >
            {Object.entries(db.rulesets).map(([key, s]) => {
              const rows = filtered.filter((r) => r.section === key);
              return (
                rows.length > 0 && (
                  <Accordion.Item key={key} value={key}>
                    <Accordion.Control>
                      <small>
                        {key} · {themes[s.theme]}
                      </small>
                      <strong>{s.name}</strong>
                    </Accordion.Control>
                    <Accordion.Panel>
                      <p>{s.purpose}</p>
                      {s.status !== "stable" && (
                        <p>Source ruleset status: {s.status}</p>
                      )}
                      {[...new Set(rows.map((r) => r.subset))].map((k) => {
                        const group = rows.filter((r) => r.subset === k);
                        return (
                          <section className="subset" key={k}>
                            <h3>{group[0].subsetName}</h3>
                            <p>{group[0].description}</p>
                            {group.map((r) => (
                              <Link
                                className="ruleLink"
                                key={r.id}
                                view="rule"
                                q={{ ...q, type, cls, id: r.id }}
                              >
                                <span>
                                  <small>{r.id}</small>
                                  {r.content.name}
                                </span>
                                <Force r={r} />
                              </Link>
                            ))}
                          </section>
                        );
                      })}
                    </Accordion.Panel>
                  </Accordion.Item>
                )
              );
            })}
          </Accordion>
        </div>
      </div>
    </>
  );
}
function Detail({ q }: { q: Query }) {
  const type = valid(q.type, types),
    cls = valid(q.cls, classes),
    r = profile(type, cls).find((r) => r.id === q.id);
  if (!r)
    return (
      <>
        <Heading title="Rule unavailable in this profile" />
        <Action view="explore" q={{ type, cls }}>
          Open explorer
        </Action>
      </>
    );
  const { name, statement, force, affects, ...rest } = r.content,
    s = db.rulesets[r.section];
  return (
    <>
      <Breadcrumbs>
        <Link view="explore" q={{ type, cls }}>
          Class explorer
        </Link>
        <Link view="explore" q={{ type, cls, section: r.section }}>
          {r.section}
        </Link>
        <span>{r.id}</span>
      </Breadcrumbs>
      <Heading
        title={name}
        text={
          type +
          " · Class " +
          cls +
          " · " +
          themes[s.theme] +
          " · " +
          r.subsetName
        }
      />
      <article className="panel detail">
        {s.status !== "stable" && <p>Source ruleset status: {s.status}</p>}
        <Force r={r} />
        <p className="statement">
          {statement ?? "No class-resolved statement is supplied."}
        </p>
        <p>
          <b>Affects</b>　{affects.join(", ")}
        </p>
        <p>
          <b>Paths</b>　{r.paths.join(", ") || "None in this type"}
        </p>
        <p>{r.description}</p>
        {Object.keys(rest).length > 0 && (
          <>
            <h2>Rule details</h2>
            <Fields value={rest} />
          </>
        )}
        <h2>Ruleset timing</h2>
        <Dates r={r} />
        <h2>Supporting artifacts</h2>
        <Fields value={r.artifacts} />
        <Anchor href={source}>
          Read the pinned source <ExternalLink size={14} />
        </Anchor>
      </article>
    </>
  );
}
function CompareView({ q, change }: { q: Query; change: (v: Query) => void }) {
  const mode = q.mode === "classes" ? "classes" : "types",
    type = valid(q.type, types),
    cls = valid(q.cls, classes);
  const leftType = mode === "types" ? "20x" : type,
    rightType = mode === "types" ? "Rev5" : type,
    other =
      classes.includes(q.other) && q.other !== cls
        ? q.other
        : classes.find((v) => v !== cls)!,
    rightClass = mode === "types" ? cls : other;
  const left = profile(leftType, cls, q.party, q.path),
    right = profile(rightType, rightClass, q.party, q.path),
    rows = compare(left, right),
    group = q.group || "Changed",
    labels: Record<string, string> = {
      "Left only": leftType + " " + cls + " only",
      "Right only": rightType + " " + rightClass + " only",
      Changed: "Changed",
      Identical: "Identical",
    };
  const shown = rows.filter((x) => x.group === group);
  function cell(r: Rule | undefined, t: string, c: string) {
    return r ? (
      <>
        <Link view="rule" q={{ type: t, cls: c, id: r.id }}>
          {r.content.name}
        </Link>
        <div>
          <Force r={r} />
        </div>
        <p>{r.content.statement ?? "No statement supplied."}</p>
      </>
    ) : (
      <span>Outside this profile</span>
    );
  }
  return (
    <>
      <Heading
        title="Compare profiles"
        text="See which rules apply to each profile and where the wording, evidence, or timing changes."
      />
      <div className="panel">
        <Choice
          label="Comparison"
          value={mode === "types" ? "Compare types" : "Compare classes"}
          values={["Compare types", "Compare classes"]}
          onChange={(v) =>
            change({ mode: v === "Compare types" ? "types" : "classes" })
          }
        />
        <div className="toolbar flat">
          {mode === "classes" && (
            <Choice
              label="Certification type"
              value={type}
              values={types}
              onChange={(v) => change({ type: v })}
            />
          )}
          <Choice
            label={mode === "types" ? "Shared class" : "First class"}
            value={cls}
            values={classes}
            onChange={(v) => change({ cls: v })}
          />
          {mode === "classes" && (
            <Choice
              label="Second class"
              value={other}
              values={classes.filter((v) => v !== cls)}
              onChange={(v) => change({ other: v })}
            />
          )}
          <ResponsiveFilters q={q} change={change} />
        </div>
      </div>
      <div className="sectionTitle">
        <h2>
          {leftType} Class {cls} <span>vs.</span> {rightType} Class {rightClass}
        </h2>
      </div>
      <div className="groups">
        {Object.entries(labels).map(([k, v]) => (
          <button
            key={k}
            aria-pressed={group === k}
            onClick={() => change({ group: k })}
          >
            <strong>{rows.filter((r) => r.group === k).length}</strong>
            {v}
          </button>
        ))}
      </div>
      <section className="panel">
        <h2>{labels[group] ?? "Results"}</h2>
        {!shown.length && (
          <p>No rules in this group for the selected profiles and filters.</p>
        )}
        {shown.length > 0 && (
          <Table className="compareTable">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Rule</Table.Th>
                <Table.Th>
                  {leftType} Class {cls}
                </Table.Th>
                <Table.Th>
                  {rightType} Class {rightClass}
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {shown.map(({ id, l, r }) => (
                <Table.Tr key={id}>
                  <Table.Th scope="row">
                    <small>{id}</small>
                    {db.rulesets[(l ?? r)!.section].name}
                  </Table.Th>
                  <Table.Td data-label={leftType + " Class " + cls}>
                    {cell(l, leftType, cls)}
                  </Table.Td>
                  <Table.Td data-label={rightType + " Class " + rightClass}>
                    {cell(r, rightType, rightClass)}
                    {l && r && group === "Changed" && (
                      <details>
                        <summary>What changed?</summary>
                        {Object.keys({ ...l.content, ...r.content })
                          .filter(
                            (k) =>
                              JSON.stringify(l.content[k]) !==
                              JSON.stringify(r.content[k]),
                          )
                          .map((k) => (
                            <p key={k}>{k.replaceAll("_", " ")}</p>
                          ))}
                        {JSON.stringify(l.effective) !==
                          JSON.stringify(r.effective) && (
                          <p>Ruleset adoption dates or status</p>
                        )}
                        {JSON.stringify(l.artifacts) !==
                          JSON.stringify(r.artifacts) && (
                          <p>Supporting artifacts</p>
                        )}
                      </details>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </section>
    </>
  );
}
export function App() {
  const [route, setRoute] = useState(read);
  const { view, q } = route;
  useEffect(() => {
    const update = () => setRoute(read());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      ({
        home: "CR26 Explorer",
        walkthrough: "Guided walkthrough",
        explore: "Class explorer",
        compare: "Compare profiles",
        rule: q.id,
      }[view] ?? "CR26") + " · FedRAMP rules";
  }, [view, q.id]);
  function change(next: Query) {
    const query = { ...q, ...next };
    Object.keys(query).forEach((k) => {
      if (!query[k]) delete query[k];
    });
    if ("search" in next) {
      history.replaceState(null, "", href(view, query));
      setRoute(read());
    } else location.hash = href(view, query);
  }
  return (
    <>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="top">
        <div className="topInner">
          <Link view="home" className="brand">
            <img src={import.meta.env.BASE_URL + "mark.svg"} alt="" />
            CR26 <b>Explorer</b>
          </Link>
          <nav aria-label="Main navigation">
            {[
              ["home", "Overview"],
              ["walkthrough", "Walkthrough"],
              ["explore", "Explorer"],
              ["compare", "Compare"],
            ].map(([v, label]) => (
              <a
                key={v}
                aria-current={view === v ? "page" : undefined}
                href={href(v)}
              >
                {label}
              </a>
            ))}
          </nav>
          <a className="source" href={source}>
            Source <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="context">
          <span>FedRAMP Consolidated Rules for 2026</span>
          <span className="version">{db.version} working draft</span>
        </div>
        {view === "home" ? (
          <Home />
        ) : view === "walkthrough" ? (
          <Walk q={q} change={change} />
        ) : view === "explore" ? (
          <Explore q={q} change={change} />
        ) : view === "compare" ? (
          <CompareView q={q} change={change} />
        ) : (
          <Detail q={q} />
        )}
      </main>
      <footer>
        <span>
          Unofficial learning guide · Based on the in-progress class refactor.
        </span>
        <a href={source}>
          Source revision 96477d7 <ExternalLink size={12} />
        </a>
      </footer>
    </>
  );
}
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <MantineProvider
      theme={createTheme({
        primaryColor: "indigo",
        primaryShade: 7,
        respectReducedMotion: true,
        defaultRadius: "md",
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      })}
    >
      <App />
    </MantineProvider>,
  );
