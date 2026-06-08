"use client";

import { ShieldCheck } from "lucide-react";
import type { SimResponse, SimulationState } from "./types";

type ExecutiveSummaryCardProps = {
  simulation: SimResponse | null;
  effectiveAfter: SimulationState | undefined;
  activeDemoStep: string;
  substituteAvailable: boolean;
};

export default function ExecutiveSummaryCard({
  simulation,
  effectiveAfter,
  activeDemoStep,
  substituteAvailable,
}: ExecutiveSummaryCardProps) {
  const gate = simulation?.suggested_gate || "Pending";
  const gateLabel = gate === "regression_test" ? "Regression Test" : gate.replaceAll("_", " ");
  const projectedDelay = effectiveAfter?.delay_days ?? simulation?.after.delay_days;

  return (
    <div className={`executive-summary ${["gate", "export"].includes(activeDemoStep) ? "demo-focus" : ""}`}>
      <div>
        <small>Executive Summary</small>
        <b>Recommended Gate: {gateLabel}</b>
        <p>
          {simulation
            ? `Repair remains scenario-scoped. ${substituteAvailable ? "Bypass route is active" : "Bypass route is unavailable"}, projected delay ${projectedDelay} days.`
            : "Run repair impact to produce a gated recommendation."}
        </p>
      </div>
      <ShieldCheck size={24} />
    </div>
  );
}
