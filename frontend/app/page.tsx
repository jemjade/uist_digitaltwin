"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Brain,
  ChevronRight,
  Download,
  Factory,
  FileText,
  Network,
  PanelRightOpen,
  Play,
  RefreshCcw,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Video,
  Wrench,
  Zap,
} from "lucide-react";
import ExecutiveSummaryCard from "./components/ExecutiveSummaryCard";
import FactoryFlowSimulator from "./components/FactoryFlowSimulator";
import ScenarioTimeline from "./components/ScenarioTimeline";
import type { SimResponse, SimulationState } from "./components/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

type Claim = {
  id: string;
  text: string;
  issue_hint: string;
  bound_object_ids: string[];
};

type Explanation = {
  id: string;
  title: string;
  text: string;
  claims: Claim[];
};

type TwinObject = {
  id: string;
  type: string;
  label: string;
  properties: Record<string, unknown>;
};

const SCOPE_LABELS = [
  ["case-specific", "Case", "이번 사례"],
  ["scenario-level", "Scenario", "조건/시나리오"],
  ["twin-rule-level", "Twin Rule", "트윈 규칙"],
  ["agent-policy-level", "Agent Policy", "에이전트 정책"],
  ["evaluation-level", "Evaluation", "회귀 테스트"],
];

const DEFAULT_REPAIR: Record<string, string> = {
  C3: "공급사 S-12가 반복적으로 실패했다는 근거는 없으며, 현재 프로젝트에서 확인된 지연 구매오더는 PO-460001 1건으로 제한해야 한다.",
  C4: "대체 자재 M-1024-SUB가 사용 가능하면 PROD-800045의 예상 지연은 6일에서 2일 이하로 줄어들 수 있으므로, 긴급 구매 전에 대체 자재 가능성을 먼저 확인해야 한다.",
};

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

function statusClass(status: string) {
  if (status === "high") return "good";
  if (status === "medium") return "warn";
  if (status === "low") return "bad";
  return "neutral";
}

function riskClass(risk: string) {
  if (risk.toLowerCase().includes("high")) return "bad";
  if (risk.toLowerCase().includes("medium")) return "warn";
  return "good";
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function MetricTile({
  label,
  value,
  sub,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "good" | "warn" | "bad" | "blue";
  icon: typeof Activity;
}) {
  return (
    <div className={`metric-tile ${tone}`}>
      <div className="metric-top">
        <span>{label}</span>
        <Icon size={17} />
      </div>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  );
}

function WhatIfDrawer({
  substituteAvailable,
  setSubstituteAvailable,
  effectiveAfter,
  simulation,
  demoStep,
}: {
  substituteAvailable: boolean;
  setSubstituteAvailable: (value: boolean) => void;
  effectiveAfter: SimulationState | undefined;
  simulation: SimResponse | null;
  demoStep: string;
}) {
  return (
    <div className={`what-if-drawer ${["bypass", "impact"].includes(demoStep) ? "demo-focus" : ""}`}>
      <div className="drawer-title">
        <div>
          <PanelRightOpen size={16} />
          <b>What-if Scenario</b>
        </div>
        <button
          className={`toggle ${substituteAvailable ? "on" : ""}`}
          onClick={() => setSubstituteAvailable(!substituteAvailable)}
        >
          {substituteAvailable ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
          <span>{substituteAvailable ? "available" : "unavailable"}</span>
        </button>
      </div>
      <div className="what-if-metrics">
        <div>
          <small>Alternative Material</small>
          <b>M-1024-SUB</b>
        </div>
        <div>
          <small>Projected Delay</small>
          <b>{effectiveAfter?.delay_days ?? 6} days</b>
        </div>
      </div>
      <p>
        {substituteAvailable
          ? "Bypass route is online: substitute pallets move around the bottleneck and production continues."
          : "Bypass route is unavailable: material queues before the delayed PO and downstream cells slow down."}
      </p>
    </div>
  );
}

export default function Home() {
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [twinObjects, setTwinObjects] = useState<TwinObject[]>([]);
  const [selectedClaimId, setSelectedClaimId] = useState("C4");
  const [repairText, setRepairText] = useState(DEFAULT_REPAIR.C4);
  const [selectedScope, setSelectedScope] = useState("");
  const [simulation, setSimulation] = useState<SimResponse | null>(null);
  const [feedbackObject, setFeedbackObject] = useState<Record<string, unknown> | null>(null);
  const [substituteAvailable, setSubstituteAvailable] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [activeDemoStep, setActiveDemoStep] = useState("");
  const [lineCongestion, setLineCongestion] = useState<"low" | "medium" | "high">("high");
  const [machineActive, setMachineActive] = useState(true);
  const [productFlowSpeed, setProductFlowSpeed] = useState<"slow" | "normal" | "fast">("slow");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Explanation>("/api/explanation").then(setExplanation);
    api<{ objects: TwinObject[]; edges: unknown[] }>("/api/twin").then((data) => setTwinObjects(data.objects));
  }, []);

  const selectedClaim = useMemo(() => {
    return explanation?.claims.find((claim) => claim.id === selectedClaimId) || null;
  }, [explanation, selectedClaimId]);

  const boundObjects = useMemo(() => {
    if (!selectedClaim) return [];
    const ids = new Set(selectedClaim.bound_object_ids);
    return twinObjects.filter((obj) => ids.has(obj.id));
  }, [selectedClaim, twinObjects]);

  const activeTwinIds = useMemo(() => {
    const base = boundObjects.map((obj) => obj.id);
    if (substituteAvailable) base.push("M-1024-SUB");
    if (lineCongestion === "high") base.push("PO-460001");
    if (simulation) {
      return Array.from(new Set([...base, ...simulation.affected_objects.map((obj) => obj.id)]));
    }
    return base;
  }, [boundObjects, lineCongestion, simulation, substituteAvailable]);

  function selectClaim(claim: Claim) {
    setSelectedClaimId(claim.id);
    setRepairText(DEFAULT_REPAIR[claim.id] || "");
    setSelectedScope("");
    setSimulation(null);
    setFeedbackObject(null);
    setSubstituteAvailable(false);
    setDemoMode(false);
    setActiveDemoStep("");
    setLineCongestion(claim.id === "C4" ? "high" : "medium");
    setProductFlowSpeed(claim.id === "C4" ? "slow" : "normal");
    setMachineActive(true);
  }

  const effectiveAfter = useMemo<SimulationState | undefined>(() => {
    if (!simulation) return undefined;
    if (substituteAvailable) return simulation.after;
    return {
      delay_days: simulation.before.delay_days,
      risk_level: simulation.before.risk_level,
      recommended_action: "Emergency purchase remains required",
      rationale: "What-if override: M-1024-SUB is unavailable, so the substitute-material repair cannot reduce the current delay.",
    };
  }, [simulation, substituteAvailable]);

  function setSubstituteScenario(value: boolean) {
    setSubstituteAvailable(value);
    setLineCongestion(value ? "low" : "high");
    setProductFlowSpeed(value ? "fast" : "slow");
    setMachineActive(value);
  }

  async function runSimulation() {
    if (!selectedClaim || !repairText.trim()) return;
    setLoading(true);
    setFeedbackObject(null);

    try {
      const result = await api<SimResponse>("/api/repair/simulate", {
        method: "POST",
        body: JSON.stringify({
          claim_id: selectedClaim.id,
          repair_text: repairText,
          selected_scope: selectedScope || null,
        }),
      });
      setSimulation(result);
      setSubstituteAvailable(true);
      setLineCongestion("medium");
      setProductFlowSpeed("normal");
      setMachineActive(true);
    } finally {
      setLoading(false);
    }
  }

  async function exportFeedback() {
    if (!selectedClaim || !repairText.trim() || !simulation) return;
    setLoading(true);

    try {
      const result = await api<Record<string, unknown>>("/api/feedback/export", {
        method: "POST",
        body: JSON.stringify({
          claim_id: selectedClaim.id,
          repair_text: repairText,
          repair_scope: simulation.inferred_scope,
          feedback_gate: simulation.suggested_gate,
        }),
      });
      setFeedbackObject(result);
    } finally {
      setLoading(false);
    }
  }

  async function runDemoMode() {
    setLoading(true);
    setDemoMode(true);
    setFeedbackObject(null);
    setSimulation(null);
    setSubstituteAvailable(false);
    setLineCongestion("high");
    setProductFlowSpeed("slow");
    setMachineActive(true);
    setSelectedClaimId("C4");
    setRepairText(DEFAULT_REPAIR.C4);
    setSelectedScope("");

    try {
      setActiveDemoStep("claim");
      await sleep(900);
      setActiveDemoStep("bottleneck");
      setMachineActive(false);
      await sleep(1200);
      setActiveDemoStep("repair");
      setMachineActive(true);
      await sleep(950);
      setActiveDemoStep("bypass");
      setSubstituteAvailable(true);
      setLineCongestion("medium");
      setProductFlowSpeed("normal");
      await sleep(900);
      setActiveDemoStep("impact");
      const result = await api<SimResponse>("/api/repair/simulate", {
        method: "POST",
        body: JSON.stringify({
          claim_id: "C4",
          repair_text: DEFAULT_REPAIR.C4,
          selected_scope: null,
        }),
      });
      setSimulation(result);
      setLineCongestion("low");
      setProductFlowSpeed("fast");
      await sleep(1000);
      setActiveDemoStep("gate");
      await sleep(850);
      setActiveDemoStep("export");
      const exported = await api<Record<string, unknown>>("/api/feedback/export", {
        method: "POST",
        body: JSON.stringify({
          claim_id: "C4",
          repair_text: DEFAULT_REPAIR.C4,
          repair_scope: result.inferred_scope,
          feedback_gate: result.suggested_gate,
        }),
      });
      setFeedbackObject(exported);
      await sleep(1000);
      setActiveDemoStep("done");
    } finally {
      setLoading(false);
    }
  }

  const before = simulation?.before;
  const after = effectiveAfter;

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-left">
          <div className="kicker">
            <Zap size={15} /> UIST 2026 Poster Prototype
          </div>
          <h1>TwinRepair</h1>
          <p>
            AI 생성 디지털 트윈 설명에서 사용자 repair를 바로 반영하지 않고,
            <b> scope · simulation impact · feedback gate</b>를 검토한 뒤 안전한 feedback object로 전환하는
            premium manufacturing twin cockpit.
          </p>
          <div className="flow-pills">
            <span>Claim Binding</span>
            <ChevronRight size={14} />
            <span>Repair Scope</span>
            <ChevronRight size={14} />
            <span>Impact Preview</span>
            <ChevronRight size={14} />
            <span>Feedback Gate</span>
          </div>
          <button className={`demo-button ${demoMode ? "running" : ""}`} onClick={runDemoMode} disabled={loading}>
            <Video size={16} />
            {demoMode && activeDemoStep !== "done" ? "Demo Video Running" : "Run Demo"}
          </button>
        </div>

        <div className="hero-right">
          <MetricTile
            label="Baseline Risk"
            value={before?.risk_level || "High"}
            sub="Before repair"
            tone={riskClass(before?.risk_level || "High") as "bad"}
            icon={AlertTriangle}
          />
          <MetricTile
            label="Projected Delay"
            value={`${after?.delay_days ?? 6} days`}
            sub={simulation ? "After repair" : "Current estimate"}
            tone={simulation && after?.delay_days === 2 ? "warn" : "bad"}
            icon={Activity}
          />
          <MetricTile
            label="Gate Status"
            value={simulation?.suggested_gate || "Pending"}
            sub="Feedback decision"
            tone="blue"
            icon={ShieldCheck}
          />
        </div>
      </section>

      <section className="cockpit">
        <aside className="left-panel">
          <div className="panel-header">
            <FileText size={17} />
            <span>AI Explanation Claims</span>
          </div>

          {explanation ? (
            <>
              <div className="explanation-card">
                <small>{explanation.title}</small>
                <p>{explanation.text}</p>
              </div>

              <div className="claim-list">
                {explanation.claims.map((claim) => (
                  <button
                    key={claim.id}
                    className={`claim-card ${claim.id === selectedClaimId ? "active" : ""}`}
                    onClick={() => selectClaim(claim)}
                  >
                    <div className="claim-title">
                      <span>{claim.id}</span>
                      {claim.issue_hint === "supported" ? (
                        <em className="tag good">supported</em>
                      ) : (
                        <em className="tag bad">repair-needed</em>
                      )}
                    </div>
                    <p>{claim.text}</p>
                    <small>{claim.issue_hint}</small>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="empty">Loading explanation...</div>
          )}
        </aside>

        <section className="center-panel">
          <div className="panel-header">
            <Factory size={17} />
            <span>Manufacturing Digital Twin</span>
          </div>

          <FactoryFlowSimulator
            activeIds={activeTwinIds}
            substituteAvailable={substituteAvailable}
            activeDemoStep={activeDemoStep}
            lineCongestion={lineCongestion}
            machineActive={machineActive}
            productFlowSpeed={productFlowSpeed}
            delayDays={after?.delay_days ?? 6}
            riskLevel={after?.risk_level || "High"}
            recommendedAction={after?.recommended_action || "Emergency purchase required"}
          />

          <div className="binding-strip">
            <div className="strip-title">
              <Network size={15} />
              Bound Twin Objects
            </div>
            <div className="object-chips">
              {boundObjects.map((obj) => (
                <div className="object-chip" key={obj.id}>
                  <span>{obj.type}</span>
                  <b>{obj.id}</b>
                </div>
              ))}
            </div>
          </div>

          <ScenarioTimeline simulation={simulation} feedbackObject={feedbackObject} activeDemoStep={activeDemoStep} />

          <div className="sim-panel">
            <div className="panel-header compact">
              <Activity size={16} />
              <span>Simulation Impact Preview</span>
            </div>
            {simulation ? (
              <div className="before-after">
                <div className="state-card before">
                  <small>Before Repair</small>
                  <div className="state-metric">
                    <span>Delay</span>
                    <b>{simulation.before.delay_days} days</b>
                  </div>
                  <div className="state-metric">
                    <span>Risk</span>
                    <b>{simulation.before.risk_level}</b>
                  </div>
                  <div className="state-metric">
                    <span>Action</span>
                    <b>{simulation.before.recommended_action}</b>
                  </div>
                  <p>{simulation.before.rationale}</p>
                </div>

                <div className="delta-arrow">→</div>

                <div className="state-card after">
                  <small>After Repair</small>
                  <div className="state-metric">
                    <span>Delay</span>
                    <b>{effectiveAfter?.delay_days} days</b>
                  </div>
                  <div className="state-metric">
                    <span>Risk</span>
                    <b>{effectiveAfter?.risk_level}</b>
                  </div>
                  <div className="state-metric">
                    <span>Action</span>
                    <b>{effectiveAfter?.recommended_action}</b>
                  </div>
                  <p>{effectiveAfter?.rationale}</p>
                </div>
              </div>
            ) : (
              <div className="empty dark">
                Repair를 실행하면 지연일수, 리스크 레벨, 조치 추천 변화가 여기 표시됩니다.
              </div>
            )}
          </div>

          <WhatIfDrawer
            substituteAvailable={substituteAvailable}
            setSubstituteAvailable={setSubstituteScenario}
            effectiveAfter={effectiveAfter}
            simulation={simulation}
            demoStep={activeDemoStep}
          />
        </section>

        <aside className="right-panel">
          <div className="panel-header">
            <Wrench size={17} />
            <span>Repair Scope & Feedback Gate</span>
          </div>

          {selectedClaim ? (
            <>
              <div className="selected-claim">
                <small>Selected Claim</small>
                <p>{selectedClaim.text}</p>
              </div>

              <label className="input-label">Human Repair</label>
              <textarea
                className="repair-box"
                value={repairText}
                onChange={(event) => setRepairText(event.target.value)}
                placeholder="문제가 있는 claim을 어떻게 고칠지 입력하세요."
              />

              <label className="input-label">Scope Override</label>
              <select className="scope-select" value={selectedScope} onChange={(event) => setSelectedScope(event.target.value)}>
                <option value="">Auto infer scope</option>
                {SCOPE_LABELS.map(([value, label, desc]) => (
                  <option key={value} value={value}>
                    {label} — {desc}
                  </option>
                ))}
              </select>

              <button className="primary" onClick={runSimulation} disabled={loading || !repairText.trim()}>
                {simulation ? <RefreshCcw size={15} /> : <Play size={15} />}
                {loading ? "Analyzing..." : "Run Scope & Impact"}
              </button>

              <ExecutiveSummaryCard
                simulation={simulation}
                effectiveAfter={effectiveAfter}
                activeDemoStep={activeDemoStep}
                substituteAvailable={substituteAvailable}
              />

              <div className="scope-ladder">
                {SCOPE_LABELS.map(([value, label, desc]) => (
                  <div key={value} className={`scope-step ${simulation?.inferred_scope === value ? "active" : ""}`}>
                    <div>
                      <b>{label}</b>
                      <span>{desc}</span>
                    </div>
                  </div>
                ))}
              </div>

              {simulation && (
                <>
                  <div className="governance">
                    <div className="panel-header compact">
                      <ShieldCheck size={16} />
                      <span>Governance Indicators</span>
                    </div>
                    {simulation.governance_indicators.map((indicator) => (
                      <div className="indicator" key={indicator.key}>
                        <div>
                          <b>{indicator.label}</b>
                          <p>{indicator.message}</p>
                        </div>
                        <span className={`status ${statusClass(indicator.status)}`}>{indicator.status}</span>
                      </div>
                    ))}
                  </div>

                  <div className="gate-card">
                    <small>Suggested Feedback Gate</small>
                    <b>{simulation.suggested_gate}</b>
                    <p>{simulation.explanation}</p>
                    <button className="secondary" onClick={exportFeedback} disabled={loading}>
                      <Download size={15} />
                      Export Feedback Object
                    </button>
                  </div>
                </>
              )}

              {feedbackObject && (
                <pre className="export-box">{JSON.stringify(feedbackObject, null, 2)}</pre>
              )}
            </>
          ) : (
            <div className="empty">Claim을 선택하세요.</div>
          )}
        </aside>
      </section>

      <section className="bottom-arc">
        <div>
          <Brain size={17} />
          <b>Research Arc</b>
        </div>
        <span>VIS 2026 · Verify First</span>
        <span>UIST 2026 · Govern Repairs</span>
        <span>IUI 2027 · Learn from Repairs</span>
      </section>
    </main>
  );
}
