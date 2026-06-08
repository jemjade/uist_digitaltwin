"use client";

import { CheckCircle2, Clock3, Download, PlayCircle, RefreshCcw, Wrench } from "lucide-react";
import type { SimResponse } from "./types";

type ScenarioTimelineProps = {
  simulation: SimResponse | null;
  feedbackObject: Record<string, unknown> | null;
  activeDemoStep: string;
};

export default function ScenarioTimeline({ simulation, feedbackObject, activeDemoStep }: ScenarioTimelineProps) {
  const steps = [
    { key: "claim", title: "Current", detail: "Problem claim highlighted", icon: PlayCircle },
    { key: "repair", title: "Repair Applied", detail: "Substitute premise added", icon: Wrench },
    { key: "impact", title: "Simulation Rerun", detail: simulation ? `${simulation.after.delay_days} day projection` : "Waiting", icon: RefreshCcw },
    { key: "export", title: "Feedback Export", detail: feedbackObject ? "Object ready" : "Pending gate", icon: Download },
  ];

  const reachedKeys = new Set(["claim"]);
  if (simulation || ["repair", "bottleneck", "bypass", "impact", "gate", "export", "done"].includes(activeDemoStep)) reachedKeys.add("repair");
  if (simulation || ["impact", "gate", "export", "done"].includes(activeDemoStep)) reachedKeys.add("impact");
  if (feedbackObject || ["export", "done"].includes(activeDemoStep)) reachedKeys.add("export");

  return (
    <div className="scenario-timeline premium-timeline">
      <div className="panel-header compact">
        <Clock3 size={16} />
        <span>Scenario Timeline</span>
      </div>
      <div className="timeline-track">
        {steps.map(({ key, title, detail, icon: Icon }, index) => {
          const reached = reachedKeys.has(key);
          const isActive =
            activeDemoStep === key ||
            (key === "impact" && ["bottleneck", "bypass"].includes(activeDemoStep)) ||
            (key === "export" && activeDemoStep === "gate");

          return (
            <div key={key} className={`timeline-step ${reached ? "reached" : ""} ${isActive ? "demo-active" : ""}`}>
              <span>{reached ? <CheckCircle2 size={13} /> : index + 1}</span>
              <Icon size={15} />
              <b>{title}</b>
              <small>{detail}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
