import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Orbit as Mark,
  Activity,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Users,
  UploadCloud,
  Pause,
  Play,
  Download,
  Sun,
  Moon,
  RotateCcw,
  Calculator,
  ChevronRight,
  ScanLine,
  LayoutGrid,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Orbit } from "./Orbit";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";

type Study = {
  profiles: number[][];
  truth: number[];
  scores: Record<string, number[]>;
  limits: number[][];
  fields: string[];
};
type Batch = { profiles: number[][]; scores: number[] };
const pages = [
  "Overview",
  "Customers",
  "Prediction lab",
  "Model arena",
  "Batch scoring",
  "Retention ROI",
];
const icons = [
  LayoutGrid,
  Users,
  SlidersHorizontal,
  ChartNoAxesCombined,
  UploadCloud,
  Calculator,
];
const pct = (x: number) => (x * 100).toFixed(1) + "%";
const go = (n: number) => {
  location.hash = n < 0 ? "home" : pages[n].split(" ")[0];
};
const brand = (
  <button className="logo" onClick={() => go(-1)}>
    <Mark size={33} />
    ChurnIQ
  </button>
);
const num = (n: number) => String(n + 1).padStart(3, "0");
function save(name: string, rows: any[][]) {
  const url = URL.createObjectURL(
    new Blob([rows.map((row) => row.join(",")).join("\n")], {
      type: "text/csv",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
async function api(url: string, opts?: RequestInit) {
  const r = await fetch("/api/" + url, opts);
  const d = await r.json();
  if (!r.ok)
    throw Error(typeof d.detail === "string" ? d.detail : "Check your inputs.");
  return d;
}
function metrics(scores: number[], truth: number[], cut: number) {
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  scores.forEach((p, i) =>
    p >= cut ? (truth[i] ? tp++ : fp++) : truth[i] ? fn++ : tn++,
  );
  return {
    tp,
    fp,
    fn,
    tn,
    precision: tp / (tp + fp || 1),
    recall: tp / (tp + fn),
    f1: (2 * tp) / (2 * tp + fp + fn),
  };
}
function Landing({ d }: { d: Study }) {
  const [paused, pause] = state(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const m = metrics(d.scores.XGBoost, d.truth, 0.5);
  return (
    <main className="landing">
      <header>
        {brand}
        <nav>
          {[0, 2, 3].map((i) => (
            <button key={i} onClick={() => go(i)}>
              {pages[i]}
            </button>
          ))}
        </nav>
        <button className="outline" onClick={() => go(0)}>
          Open studio <ArrowUpRight />
        </button>
      </header>
      <section className="hero">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <small>
            <i /> TELECOM RETENTION INTELLIGENCE
          </small>
          <h1>
            See churn
            <br />
            <em>before it hits.</em>
          </h1>
          <p>
            Spot at-risk customers, uncover what drives each prediction and test
            your retention strategy.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => go(0)}>
              Explore dashboard <ArrowRight />
            </button>
            <button className="outline" onClick={() => go(2)}>
              <ScanLine /> Try prediction lab
            </button>
          </div>
        </motion.div>
        <div className="art">
          <Orbit paused={paused} />
          <button
            className="pause"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </section>
      <div className="bench">
        <div>
          <small>
            <Activity /> XGBOOST
          </small>
          <p>Held-out test · 50% cutoff</p>
        </div>
        {[
          ["Customers tested", d.truth.length],
          ["Churners identified", m.tp + " / " + (m.tp + m.fn)],
          ["Precision", pct(m.precision)],
          ["Recall", pct(m.recall)],
        ].map(([k, v]) => (
          <div key={k}>
            <strong>{v}</strong>
            <span>{k}</span>
          </div>
        ))}
      </div>
      <footer>
        UCI Iranian Churn · Research demo{" "}
        <button onClick={() => go(3)}>
          Compare all three models <ArrowUpRight />
        </button>
      </footer>
    </main>
  );
}
function Cards({ items }: { items: [string, string | number][] }) {
  return (
    <div className="cards">
      {items.map(([k, v]) => (
        <article key={k}>
          <span>{k}</span>
          <strong>{v}</strong>
        </article>
      ))}
    </div>
  );
}
function App({ d }: { d: Study }) {
  const getPage = () =>
    pages.findIndex((p) => p.split(" ")[0] === location.hash.slice(1));
  const [page, set] = state(getPage),
    [light, theme] = state(false),
    [cut, threshold] = state(0.5),
    [selected, pick] = state(d.scores.XGBoost.findIndex((x) => x > 0.8));
  const [batch, store] = state<Batch | null>(null);
  useEffect(() => {
    const f = () => {
      set(getPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  if (page < 0) return <Landing d={d} />;
  const s = d.scores.XGBoost,
    m = metrics(s, d.truth, cut);
  const open = (i: number) => {
    pick(i);
    go(2);
  };
  const bins = Array.from({ length: 20 }, (_, i) => ({
    range: i * 5 + "–" + (i + 1) * 5 + "%",
    Customers: s.filter((x) => Math.min(19, Math.floor(x * 20)) === i).length,
  }));
  return (
    <div className={"shell " + (light ? "light" : "")}>
      <aside>
        {brand}
        <nav>
          {pages.map((p, i) => {
            const Icon = icons[i];
            return (
              <button
                key={p}
                className={page === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {p}
              </button>
            );
          })}
        </nav>
        <small>
          <i /> XGBOOST · CPU
        </small>
      </aside>
      <main className="work">
        <header>
          <span>Studio &nbsp; / &nbsp; {pages[page]}</span>
          <div className="actions"><button onClick={() => window.print()}>Print / PDF</button>
          <button aria-label="Change theme" onClick={() => theme(!light)}>
            {light ? <Moon /> : <Sun />}
          </button></div>
        </header>
        <motion.section
          key={page}
          initial={{ opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="row">
            <h2>{pages[page]}</h2>
            <label className="cut">
              Review cutoff · {Math.round(cut * 100)}%
              <input
                aria-label="Review cutoff"
                type="range"
                min={5}
                max={95}
                step={5}
                value={Math.round(cut * 100)}
                onChange={(e) => threshold(+e.target.value / 100)}
              />
            </label>
          </div>
          {page === 0 && (
            <>
              <Cards
                items={[
                  ["Flagged for review", m.tp + m.fp],
                  ["Churners found", m.tp + " / " + (m.tp + m.fn)],
                  ["Precision", pct(m.precision)],
                  ["Recall", pct(m.recall)],
                ]}
              />
              <div className="split">
                <article>
                  <h3>Risk distribution</h3>
                  <p>Customers by score · purple bars enter review</p>
                  <ResponsiveContainer width="100%" height={245}>
                    <BarChart data={bins}>
                      <CartesianGrid vertical={false} stroke="#8885" />
                      <XAxis
                        dataKey="range"
                        tick={{ fontSize: 11, fill: "#9897b9" }}
                        minTickGap={18}
                      />
                      <YAxis
                        width={33}
                        tick={{ fontSize: 11, fill: "#9897b9" }}
                      />
                      <Tooltip
                        cursor={{ fill: "#8882" }}
                        contentStyle={{
                          background: "#161628",
                          borderRadius: 12,
                          border: "none",
                          color: "white",
                        }}
                        itemStyle={{ color: "white" }}
                      />
                      <Bar dataKey="Customers" radius={[5, 5, 0, 0]}>
                        {bins.map((b, i) => (
                          <Cell
                            key={i}
                            fill={
                              i * 5 >= Math.round(cut * 100)
                                ? "#9876fe"
                                : "#3ecbb4"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </article>
                <article>
                  <h3>Review outcomes</h3>
                  {[
                    ["Found churners", m.tp],
                    ["False alarms", m.fp],
                    ["Missed churners", m.fn],
                    ["Correctly skipped", m.tn],
                  ].map(([k, v]) => (
                    <div className="line" key={k}>
                      {k}
                      <b>{v}</b>
                    </div>
                  ))}
                  <button className="link" onClick={() => go(5)}>
                    Estimate campaign ROI <ArrowRight />
                  </button>
                </article>
              </div>
              <Queue {...{ d, cut, open }} short />
            </>
          )}
          {page === 1 && <Queue {...{ d, cut, open }} />}
          {page === 2 && <Lab {...{ d, cut, selected, pick }} />}
          {page === 3 && <Arena {...{ d, cut }} />}
          {page === 4 && <Upload {...{ d, cut, batch, store }} />}
          {page === 5 && <ROI total={m.tp + m.fp} churn={m.tp} />}
        </motion.section>
        <footer>
          <a href="https://archive.ics.uci.edu/dataset/563/iranian+churn+dataset">
            UCI Iranian Churn ↗
          </a>{" "}
          Research demo · Scores are uncalibrated
        </footer>
      </main>
    </div>
  );
}
function Queue({
  d,
  cut,
  open,
  short = false,
}: {
  d: Study;
  cut: number;
  open: (i: number) => void;
  short?: boolean;
}) {
  const [query, search] = state(""),
    [all, toggle] = state(false),
    [limit, more] = state(15);
  const rows = d.scores.XGBoost.map((risk, i) => ({ risk, i }))
    .filter(
      (r) =>
        (all || r.risk >= cut) &&
        ("c-" + num(r.i)).includes(query.toLowerCase()),
    )
    .sort((a, b) => b.risk - a.risk);
  return (
    <article>
      <div className="row">
        <h3>{short ? "Priority queue" : rows.length + " profiles"}</h3>
        {short ? (
          <button className="link" onClick={() => go(1)}>
            View all <ArrowRight />
          </button>
        ) : (
          <>
            <input
              placeholder="Search C-001"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <button className="outline" onClick={() => toggle(!all)}>
              {all ? "Flagged only" : "Show all"}
            </button>
          </>
        )}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["Profile", "Months", "Plan", "Complaint", "Risk", ""].map(
                (x) => (
                  <th key={x}>{x}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, short ? 5 : limit).map(({ i, risk }) => (
              <tr key={i} onClick={() => open(i)}>
                <td>
                  <button>C-{num(i)}</button>
                </td>
                <td>{d.profiles[i][2]}</td>
                <td>{d.profiles[i][8] === 1 ? "Pay as you go" : "Contract"}</td>
                <td>{d.profiles[i][1] ? "Yes" : "No"}</td>
                <td className={risk >= cut ? "hot" : "cool"}>{pct(risk)}</td>
                <td>
                  <ChevronRight />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p>No matching profiles. Try a lower cutoff or another ID.</p>
      )}
      {!short && rows.length > limit && (
        <button className="link" onClick={() => more(limit + 25)}>
          Show more ↓
        </button>
      )}
    </article>
  );
}
function Lab({
  d,
  cut,
  selected,
  pick,
}: {
  d: Study;
  cut: number;
  selected: number;
  pick: (i: number) => void;
}) {
  const [x, edit] = state(d.profiles[selected]),
    [out, result] = state<{
      risk: number;
      terms: number[];
      bias: number;
    } | null>(null),
    [error, fail] = state(false);
  useEffect(() => {
    let live = true;
    result(null);
    fail(false);
    const id = setTimeout(
      () =>
        api("profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(x),
        })
          .then((y) => live && result(y))
          .catch(() => live && fail(true)),
      140,
    );
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [x]);
  const base = d.scores.XGBoost[selected];
  return (
    <div className="split lab">
      <article>
        <div className="row">
          <select
            aria-label="Profile"
            value={selected}
            onChange={(e) => {
              pick(+e.target.value);
              edit(d.profiles[+e.target.value]);
            }}
          >
            {d.profiles.map((_, i) => (
              <option key={i} value={i}>
                C-{num(i)}
              </option>
            ))}
          </select>
          <button onClick={() => edit([...d.profiles[selected]])}>
            <RotateCcw />
            Reset
          </button>
        </div>
        <p>Adjust nine months of activity to explore a new scenario.</p>
        {d.fields.map((key, i) => (
          <label className="slider" key={key}>
            {key}
            <b>
              {i === 1
                ? x[i]
                  ? "Yes"
                  : "No"
                : i === 8
                  ? x[i] === 1
                    ? "Pay as you go"
                    : "Contract"
                  : x[i]}
            </b>
            <input
              type="range"
              min={d.limits[i][0]}
              max={d.limits[i][1]}
              value={x[i]}
              onChange={(e) =>
                edit(x.map((v, j) => (i === j ? +e.target.value : v)))
              }
            />
          </label>
        ))}
      </article>
      <article>
        <h3>Month 12 churn risk</h3>
        {out ? (
          <>
            <div
              className="gauge"
              style={{
                background:
                  "conic-gradient(var(--accent) " +
                  out.risk * 360 +
                  "deg,var(--line) 0deg)",
              }}
            >
              <div>
                <strong>{pct(out.risk)}</strong>
                {out.risk >= cut ? "Review" : "Below cutoff"}
              </div>
            </div>
            <p className="center">
              Original {pct(base)} · {((out.risk - base) * 100).toFixed(1)}{" "}
              percentage points
            </p>
            <h3>Prediction drivers</h3>
            <p>TreeSHAP · log-odds from baseline {out.bias.toFixed(2)}</p>
            {out.terms
              .map((v, i) => ({ v, k: d.fields[i] }))
              .sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
              .map(({ k, v }) => (
                <div className="driver" key={k}>
                  {k}
                  <div>
                    <div
                      style={{
                        width:
                          (Math.abs(v) * 48) /
                            Math.max(...out.terms.map(Math.abs), 0.001) +
                          "%",
                        background: v > 0 ? "var(--accent)" : "var(--green)",
                        [v > 0 ? "left" : "right"]: "50%",
                      }}
                    />
                  </div>
                  <b>
                    {v > 0 ? "+" : ""}
                    {v.toFixed(2)}
                  </b>
                </div>
              ))}
            <p>
              Positive values raise the score. Changing inputs explores model
              behavior, not causal effects.
            </p>
          </>
        ) : (
          <p>{error ? "Scoring failed. Reset to retry." : "Scoring…"}</p>
        )}
      </article>
    </div>
  );
}
function Arena({ d, cut }: { d: Study; cut: number }) {
  const rows = Object.entries(d.scores).map(([name, s]) => ({
    name,
    ...metrics(s, d.truth, cut),
  }));
  return (
    <>
      <article>
        <h3>Same customers, three models</h3>
        <p>
          2,515 training rows · 635 held out · identical input profiles grouped
          together
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Model",
                  "Precision",
                  "Recall",
                  "F1",
                  "Missed",
                  "False alarms",
                ].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{pct(r.precision)}</td>
                  <td>{pct(r.recall)}</td>
                  <td>{pct(r.f1)}</td>
                  <td>{r.fn}</td>
                  <td>{r.fp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          className="link"
          onClick={() =>
            save("comparison", [
              [
                "Model",
                "Cutoff",
                "Precision",
                "Recall",
                "F1",
                "Missed",
                "False alarms",
              ],
              ...rows.map((r) => [
                r.name,
                cut,
                r.precision,
                r.recall,
                r.f1,
                r.fn,
                r.fp,
              ]),
            ])
          }
        >
          <Download />
          Export comparison
        </button>
      </article>
      <article>
        <h3>Precision vs recall</h3>
        <p>
          Each dot is a different cutoff. Larger rings show your current
          selection.
        </p>
        <div className="actions">
          {rows.map((r, i) => (
            <b
              key={i}
              style={{ color: ["var(--accent)", "var(--green)", "#dc9033"][i] }}
            >
              ● {r.name}
            </b>
          ))}
        </div>
        <svg viewBox="0 0 640 295" style={{ width: "100%", maxHeight: 410 }}>
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v} fill="currentColor" fontSize="10">
              <path
                d={"M50 " + (250 - v * 220) + "h550"}
                stroke="var(--line)"
              />
              <text x="18" y={254 - v * 220}>
                {v * 100}%
              </text>
              <text x={42 + v * 550} y="266">
                {v * 100}%
              </text>
            </g>
          ))}
          <text x="295" y="290" fill="currentColor" fontSize="11">
            Recall
          </text>
          <text x="15" y="15" fill="currentColor" fontSize="11">
            Precision
          </text>
          {Object.entries(d.scores).map(([name, s], i) => {
            const dots = Array.from({ length: 99 }, (_, j) =>
              metrics(s, d.truth, (j + 1) / 100),
            ).filter((r) => r.tp + r.fp);
            const color = ["var(--accent)", "var(--green)", "#dc9033"][i];
            return (
              <g key={name} fill={color}>
                <polyline
                  points={dots
                    .map((r) =>
                      [50 + r.recall * 550, 250 - r.precision * 220].join(","),
                    )
                    .join(" ")}
                  stroke={color}
                  strokeWidth="1.5"
                  fill="none"
                />
                {dots.map((r, j) => (
                  <circle
                    key={j}
                    cx={50 + r.recall * 550}
                    cy={250 - r.precision * 220}
                    r="1.8"
                  />
                ))}
                <circle
                  cx={50 + rows[i].recall * 550}
                  cy={250 - rows[i].precision * 220}
                  r="6"
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
        <p>
          Cutoffs from 1% to 99% with at least one flagged profile. This is
          exploratory analysis on a single holdout.
        </p>
      </article>
    </>
  );
}
function Upload({
  d,
  cut,
  batch,
  store,
}: {
  d: Study;
  cut: number;
  batch: Batch | null;
  store: (b: Batch | null) => void;
}) {
  const [msg, say] = state(""),
    [busy, wait] = state(false);
  async function load(f?: File) {
    if (!f || busy) return;
    store(null);
    say("");
    wait(true);
    try {
      if (f.size > 2000000) throw Error("Maximum file size is 2 MB.");
      store(await api("batch", { method: "POST", body: f }));
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <article>
        <h3>Score a customer file</h3>
        <p>
          Use anonymous examples only. The server processes the file in memory.
          Up to 5,000 records and 2 MB.
        </p>
        <label
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            load(e.dataTransfer.files[0]);
          }}
        >
          <UploadCloud size={36} />
          {busy ? "Scoring…" : "Drop a CSV here or choose a file"}
          <input
            disabled={busy}
            type="file"
            accept=".csv"
            onChange={(e) => {
              load(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <a className="link" href="/sample.csv" download>
          Download sample CSV ↓
        </a>
        {msg && <p role="alert">{msg}</p>}
        <details>
          <summary>Column order and integer limits</summary>
          {d.fields.map((f, i) => (
            <div className="line" key={f}>
              {f}
              <b>{d.limits[i].join(" – ")}</b>
            </div>
          ))}
          <p>
            Complaint 0 = no, 1 = yes. Plan 1 = pay as you go, 2 = contract.
          </p>
        </details>
      </article>
      {batch && (
        <article>
          <h3>
            {batch.scores.filter((s) => s >= cut).length} of{" "}
            {batch.scores.length} flagged
          </h3>
          <div className="actions">
            <button
              className="primary"
              onClick={() =>
                save("predictions", [
                  ["Row", ...d.fields, "Risk", "Cutoff", "Review"],
                  ...batch.profiles.map((x, i) => [
                    i + 1,
                    ...x,
                    batch.scores[i],
                    cut,
                    batch.scores[i] >= cut,
                  ]),
                ])
              }
            >
              <Download />
              Download results
            </button>
            <button onClick={() => store(null)}>Clear data</button>
          </div>
          <p>First {Math.min(10, batch.scores.length)} rows</p>
          {batch.scores.slice(0, 10).map((s, i) => (
            <div className="line" key={i}>
              Row {i + 1}
              <b>
                {pct(s)} · {s >= cut ? "Review" : "Skip"}
              </b>
            </div>
          ))}
        </article>
      )}
    </>
  );
}
function ROI({ total, churn }: { total: number; churn: number }) {
  const [v, change] = state([15, 1200, 80]);
  const cost = total * v[2],
    saved = (churn * v[0]) / 100,
    net = saved * v[1] - cost;
  const money = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
  return (
    <>
      <Cards
        items={[
          ["Review cost", money(cost)],
          ["Expected saves", saved.toFixed(1)],
          ["Net value", money(net)],
          ["ROI", cost ? pct(net / cost) : "—"],
        ]}
      />
      <article>
        <h3>What would a campaign need to achieve?</h3>
        <p>
          Hypothetical scenario using {total} flagged profiles, including{" "}
          {churn} actual churners. Adjust the assumptions below.
        </p>
        {[
          "Assumed save rate (%)",
          "Gross value per save (₹)",
          "Cost per contact (₹)",
        ].map((k, i) => (
          <label key={k} className="slider">
            {k}
            <b>{v[i]}</b>
            <input
              type="range"
              min={i ? 1 : 0}
              max={[100, 5000, 500][i]}
              value={v[i]}
              onChange={(e) =>
                change(v.map((n, j) => (i === j ? +e.target.value : n)))
              }
            />
          </label>
        ))}
        <h3>
          Break-even save rate ·{" "}
          {churn ? pct(cost / (churn * v[1])) : "Unavailable"}
        </h3>
        <p>
          Net value = actual churners flagged × assumed save rate × gross value
          per save − all contact costs. Figures above 100% for break-even mean
          the campaign cannot recover its costs. No intervention outcomes were
          observed.
        </p>
      </article>
    </>
  );
}
function Root() {
  const [data, ready] = state<Study | null>(null),
    [error, fail] = state(false);
  useEffect(() => {
    api("study")
      .then(ready)
      .catch(() => fail(true));
  }, []);
  return data ? (
    <App d={data} />
  ) : (
    <div className="loading">
      {brand}
      {error ? (
        <button onClick={() => location.reload()}>
          Connection failed · Retry
        </button>
      ) : (
        "Preparing customer profiles…"
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <Root />
  </MotionConfig>,
);
