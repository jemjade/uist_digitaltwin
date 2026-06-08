"use client";

import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Factory,
  PackageCheck,
  PackageOpen,
  RadioTower,
  ScanLine,
  Sparkles,
  Truck,
} from "lucide-react";

type FactoryTwinIsometricProps = {
  activeIds: string[];
  substituteAvailable: boolean;
  activeDemoStep: string;
  lineCongestion: "low" | "medium" | "high";
  machineActive: boolean;
  productFlowSpeed: "slow" | "normal" | "fast";
  delayDays: number;
  riskLevel: string;
  recommendedAction: string;
};

const zones = [
  { id: "M-1024", label: "Raw Material", sub: "Inbound", x: 13, y: 64, icon: PackageOpen, tone: "material" },
  { id: "S-12", label: "Supplier", sub: "Input Dock", x: 13, y: 34, icon: Truck, tone: "supplier" },
  { id: "PO-460001", label: "Supply Risk", sub: "Delayed PO", x: 31, y: 72, icon: AlertTriangle, tone: "risk" },
  { id: "PROD-800045", label: "Fab Cell", sub: "Robot Cell", x: 49, y: 42, icon: Factory, tone: "machine" },
  { id: "WC-FAB-01", label: "Quality", sub: "Scan Gate", x: 67, y: 47, icon: ScanLine, tone: "quality" },
  { id: "B-12", label: "Packaging", sub: "Crating", x: 78, y: 62, icon: Boxes, tone: "package" },
  { id: "P-2026", label: "Outbound", sub: "Finished Goods", x: 90, y: 40, icon: CheckCircle2, tone: "outbound" },
  { id: "M-1024-SUB", label: "Substitute", sub: "Bypass Line", x: 52, y: 78, icon: Sparkles, tone: "substitute" },
];

function ConveyorPathLayer({ substituteAvailable }: { substituteAvailable: boolean }) {
  return (
    <>
      <svg className="plant-path-layer" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="main-path" d="M13 64 C24 60, 30 50, 42 45 S61 44, 69 49 S76 60, 88 43" />
        <path className="dock-path" d="M13 34 C19 43, 24 55, 31 70" />
        <path className="risk-path" d="M31 72 C35 63, 38 54, 43 47" />
        <path className={`bypass-path ${substituteAvailable ? "available" : ""}`} d="M52 78 C57 69, 62 58, 69 50 S80 47, 88 43" />
        <path className="risk-propagation" d="M32 70 C43 68, 55 63, 67 49" />
      </svg>
      <div className="plant-lane main-lane" />
      <div className="plant-lane feed-lane" />
      <div className={`plant-lane bypass-lane ${substituteAvailable ? "available" : ""}`} />
    </>
  );
}

function MovingTokenLayer({
  substituteAvailable,
  productFlowSpeed,
  lineCongestion,
}: {
  substituteAvailable: boolean;
  productFlowSpeed: string;
  lineCongestion: string;
}) {
  const speedClass = `speed-${productFlowSpeed}`;
  const congestionClass = `congestion-${lineCongestion}`;

  return (
    <div className={`moving-token-layer ${speedClass} ${congestionClass}`}>
      <span className="product-token raw token-1"><i /></span>
      <span className="product-token wip token-2"><i /></span>
      <span className="product-token wip token-3"><i /></span>
      <span className="product-token finished token-4"><i /></span>
      <span className="product-token queued queue-1"><i /></span>
      <span className="product-token queued queue-2"><i /></span>
      <span className="product-token queued queue-3"><i /></span>
      <span className={`product-token substitute ${substituteAvailable ? "available" : ""}`}><i /></span>
    </div>
  );
}

function RobotCellAnimation({
  machineActive,
  lineCongestion,
}: {
  machineActive: boolean;
  lineCongestion: string;
}) {
  return (
    <div className={`robot-cell-animation ${machineActive ? "active" : ""} congestion-${lineCongestion}`}>
      <div className="machine-base" />
      <div className="robot-arm robot-arm-a"><span /></div>
      <div className="robot-arm robot-arm-b"><span /></div>
      <div className="machine-head" />
      <div className="scanner-beam" />
      <div className="gear gear-a" />
      <div className="gear gear-b" />
      <div className="machine-status-lights">
        <i className="green" />
        <i className="amber" />
        <i className="red" />
      </div>
    </div>
  );
}

function BottleneckOverlay({
  lineCongestion,
  delayDays,
}: {
  lineCongestion: string;
  delayDays: number;
}) {
  return (
    <div className={`bottleneck-overlay congestion-${lineCongestion}`}>
      <div className="risk-heat" />
      <div className="hold-badge">
        <AlertTriangle size={14} />
        <b>{delayDays}d hold</b>
      </div>
      <div className="blocked-flow-caps">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

function SubstituteBypassLayer({ substituteAvailable }: { substituteAvailable: boolean }) {
  return (
    <div className={`substitute-bypass-layer ${substituteAvailable ? "available" : "unavailable"}`}>
      <div className="bypass-control">
        <RadioTower size={14} />
        <b>{substituteAvailable ? "Bypass active" : "Bypass standby"}</b>
      </div>
      <div className="bypass-pulse pulse-a" />
      <div className="bypass-pulse pulse-b" />
      <div className="substitute-glow" />
    </div>
  );
}

function FinishedGoodsZone() {
  return (
    <div className="finished-goods-zone">
      <div className="crate-stack">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="dispatch-pulse" />
    </div>
  );
}

function OperationsDashboard({
  substituteAvailable,
  lineCongestion,
  productFlowSpeed,
  delayDays,
  riskLevel,
  recommendedAction,
}: {
  substituteAvailable: boolean;
  lineCongestion: string;
  productFlowSpeed: string;
  delayDays: number;
  riskLevel: string;
  recommendedAction: string;
}) {
  const throughput = substituteAvailable ? "84%" : lineCongestion === "high" ? "51%" : "68%";

  return (
    <div className="operations-dashboard">
      <div>
        <small>Line Throughput</small>
        <b>{throughput}</b>
      </div>
      <div>
        <small>Active Orders</small>
        <b>12</b>
      </div>
      <div className={`status-${lineCongestion}`}>
        <small>Bottleneck</small>
        <b>{lineCongestion}</b>
      </div>
      <div className={substituteAvailable ? "status-low" : "status-high"}>
        <small>Sub Route</small>
        <b>{substituteAvailable ? "online" : "standby"}</b>
      </div>
      <div>
        <small>Simulation</small>
        <b>{delayDays}d delay</b>
      </div>
      <div>
        <small>Action</small>
        <b>{recommendedAction.includes("substitute") || recommendedAction.includes("Substitute") ? "check substitute" : riskLevel}</b>
      </div>
    </div>
  );
}

export default function FactoryTwinIsometric({
  activeIds,
  substituteAvailable,
  activeDemoStep,
  lineCongestion,
  machineActive,
  productFlowSpeed,
  delayDays,
  riskLevel,
  recommendedAction,
}: FactoryTwinIsometricProps) {
  const active = new Set(activeIds);

  return (
    <div
      className={`factory-twin-iso step-${activeDemoStep || "idle"} congestion-${lineCongestion} speed-${productFlowSpeed} ${substituteAvailable ? "substitute-on" : "substitute-off"}`}
    >
      {/* Layer order matters: floor, paths, operational animation, overlays, then clickable-looking twin zones. */}
      <div className="iso-floor">
        <div className="iso-grid" />
        <div className="lane-marking lane-a" />
        <div className="lane-marking lane-b" />
      </div>

      <OperationsDashboard
        substituteAvailable={substituteAvailable}
        lineCongestion={lineCongestion}
        productFlowSpeed={productFlowSpeed}
        delayDays={delayDays}
        riskLevel={riskLevel}
        recommendedAction={recommendedAction}
      />
      <ConveyorPathLayer substituteAvailable={substituteAvailable} />
      <MovingTokenLayer substituteAvailable={substituteAvailable} productFlowSpeed={productFlowSpeed} lineCongestion={lineCongestion} />
      <RobotCellAnimation machineActive={machineActive} lineCongestion={lineCongestion} />
      <BottleneckOverlay lineCongestion={lineCongestion} delayDays={delayDays} />
      <SubstituteBypassLayer substituteAvailable={substituteAvailable} />
      <FinishedGoodsZone />

      {zones.map(({ id, label, sub, x, y, icon: Icon, tone }) => (
        <div
          key={id}
          className={`factory-zone ${tone} ${active.has(id) ? "active" : ""} ${id === "M-1024-SUB" && !substituteAvailable ? "muted" : ""}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <div className="zone-roof" />
          <div className="zone-status"><i /><i /><i /></div>
          <Icon size={16} />
          <b>{label}</b>
          <small>{sub}</small>
        </div>
      ))}

      <div className="factory-caption">
        <span className="live-dot" />
        Live Manufacturing Twin · material to finished goods flow
      </div>
    </div>
  );
}
