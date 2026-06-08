"use client";

import {
  AlertTriangle,
  Boxes,
  Factory,
  PackageCheck,
  PackageOpen,
  RadioTower,
  ScanLine,
  Truck,
  Warehouse,
} from "lucide-react";

type FactoryFlowSimulatorProps = {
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

const rackRows = ["A", "B", "C"];
const palletIndexes = [0, 1, 2, 3];
const outboundBoxes = [0, 1, 2, 3, 4, 5];

function LightStack({ state }: { state: "normal" | "warn" | "risk" }) {
  return (
    <div className={`flow-light-stack ${state}`}>
      <i className="green" />
      <i className="amber" />
      <i className="red" />
    </div>
  );
}

function ConveyorBelt({ className, active = true }: { className: string; active?: boolean }) {
  return (
    <div className={`flow-conveyor ${className} ${active ? "active" : "dimmed"}`}>
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

function MovingPallets({
  substituteAvailable,
  productFlowSpeed,
  lineCongestion,
}: {
  substituteAvailable: boolean;
  productFlowSpeed: string;
  lineCongestion: string;
}) {
  const bottlenecked = !substituteAvailable && lineCongestion === "high";

  return (
    <div className={`flow-pallet-layer speed-${productFlowSpeed} ${bottlenecked ? "bottlenecked" : ""}`}>
      {/* Raw material pallets continuously enter from the inbound dock. */}
      {palletIndexes.map((index) => (
        <span className={`flow-pallet main-pallet p${index + 1}`} key={`main-${index}`}>
          <i />
        </span>
      ))}

      {/* Queued pallets make the unresolved supply risk visible before the Fab Cell. */}
      <span className="flow-pallet queued q1"><i /></span>
      <span className="flow-pallet queued q2"><i /></span>
      <span className="flow-pallet queued q3"><i /></span>
      <span className="flow-pallet queued q4"><i /></span>

      {/* Substitute pallets only travel when the bypass route has been validated. */}
      <span className={`flow-pallet bypass-pallet b1 ${substituteAvailable ? "online" : ""}`}><i /></span>
      <span className={`flow-pallet bypass-pallet b2 ${substituteAvailable ? "online" : ""}`}><i /></span>
    </div>
  );
}

function RobotCell({ active, lineCongestion }: { active: boolean; lineCongestion: string }) {
  const riskState = lineCongestion === "high" && !active ? "risk" : lineCongestion === "medium" ? "warn" : "normal";

  return (
    <div className={`flow-robot-cell ${active ? "active" : "held"} congestion-${lineCongestion}`}>
      <div className="robot-platform" />
      <div className="robot-column" />
      <div className="robot-arm upper"><span /></div>
      <div className="robot-arm lower"><span /></div>
      <div className="robot-gripper" />
      <div className="robot-spark spark-a" />
      <div className="robot-spark spark-b" />
      <LightStack state={riskState} />
    </div>
  );
}

function SupplyRiskDock({ active }: { active: boolean }) {
  return (
    <div className={`supply-risk-dock ${active ? "active" : "resolved"}`}>
      <div className="risk-dock-roof" />
      <AlertTriangle size={18} />
      <b>Delayed PO / Supply Risk Dock</b>
      <small>{active ? "PO-460001 hold blocking line" : "PO risk monitored"}</small>
      <div className="risk-wave" />
    </div>
  );
}

function StorageRacks() {
  return (
    <div className="storage-racks">
      {rackRows.map((row) => (
        <div className="rack-row" key={row}>
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

function FinishedGoods({ substituteAvailable }: { substituteAvailable: boolean }) {
  return (
    <div className={`finished-goods-stack ${substituteAvailable ? "online" : "slow"}`}>
      {outboundBoxes.map((box) => (
        <span key={box} />
      ))}
    </div>
  );
}

function OperationsReadout({
  substituteAvailable,
  lineCongestion,
  delayDays,
  riskLevel,
  recommendedAction,
}: {
  substituteAvailable: boolean;
  lineCongestion: string;
  delayDays: number;
  riskLevel: string;
  recommendedAction: string;
}) {
  const throughput = substituteAvailable ? "84%" : lineCongestion === "high" ? "43%" : "66%";
  const queue = substituteAvailable ? "2 pallets" : "9 pallets";

  return (
    <div className="flow-readout">
      <div>
        <small>Delay</small>
        <b>{delayDays} days</b>
      </div>
      <div className={riskLevel.toLowerCase().includes("high") ? "risk" : "warn"}>
        <small>Risk</small>
        <b>{riskLevel}</b>
      </div>
      <div>
        <small>Throughput</small>
        <b>{throughput}</b>
      </div>
      <div className={substituteAvailable ? "bypass" : "risk"}>
        <small>Bypass</small>
        <b>{substituteAvailable ? "active" : "inactive"}</b>
      </div>
      <div>
        <small>Fab Queue</small>
        <b>{queue}</b>
      </div>
      <div>
        <small>Action</small>
        <b>{recommendedAction}</b>
      </div>
    </div>
  );
}

function BimFacilityModel({ bottleneckActive }: { bottleneckActive: boolean }) {
  return (
    <div className="bim-facility-model" aria-hidden="true">
      {/* Transparent BIM geometry gives the simulator a facility-model base instead of a flat factory diagram. */}
      <div className="bim-slab slab-main" />
      <div className="bim-slab slab-mezzanine" />
      <div className="bim-wall wall-back" />
      <div className="bim-wall wall-left" />
      <div className="bim-wall wall-right" />
      <div className="bim-roof-grid" />
      <div className="bim-columns">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="bim-mep duct-a" />
      <div className="bim-mep duct-b" />
      <div className={`bim-simulation-volume ${bottleneckActive ? "risk" : "stable"}`} />
    </div>
  );
}

function BimDataStack({
  substituteAvailable,
  bottleneckActive,
}: {
  substituteAvailable: boolean;
  bottleneckActive: boolean;
}) {
  return (
    <div className="bim-data-stack">
      <div>
        <small>BIM</small>
        <b>IFC asset model</b>
        <span>spaces · equipment · material routes</span>
      </div>
      <div className={bottleneckActive ? "risk" : ""}>
        <small>Operations</small>
        <b>{bottleneckActive ? "PO hold event" : "flow synchronized"}</b>
        <span>ERP · MES · supplier status</span>
      </div>
      <div className={substituteAvailable ? "bypass" : ""}>
        <small>Maintenance</small>
        <b>{substituteAvailable ? "bypass validated" : "asset constraints loaded"}</b>
        <span>CMMS · inspection · robot cell health</span>
      </div>
      <div>
        <small>Simulation</small>
        <b>{substituteAvailable ? "scenario B active" : "baseline scenario"}</b>
        <span>delay · risk · action forecast</span>
      </div>
    </div>
  );
}

function AssetDataTag({
  className,
  title,
  value,
  tone = "normal",
}: {
  className: string;
  title: string;
  value: string;
  tone?: "normal" | "warn" | "risk" | "bypass";
}) {
  return (
    <div className={`asset-data-tag ${className} ${tone}`}>
      <small>{title}</small>
      <b>{value}</b>
    </div>
  );
}

export default function FactoryFlowSimulator({
  activeIds,
  substituteAvailable,
  activeDemoStep,
  lineCongestion,
  machineActive,
  productFlowSpeed,
  delayDays,
  riskLevel,
  recommendedAction,
}: FactoryFlowSimulatorProps) {
  const active = new Set(activeIds);
  const bottleneckActive = !substituteAvailable && lineCongestion === "high";
  const scenarioDelay = substituteAvailable ? 2 : 6;
  const scenarioRisk = substituteAvailable ? "Medium" : "High";
  const scenarioAction = substituteAvailable ? "Check substitute material first" : "Emergency purchase";
  const displayDelay = substituteAvailable ? Math.min(delayDays, scenarioDelay) : scenarioDelay;
  const displayRisk = substituteAvailable ? scenarioRisk : scenarioRisk;
  const displayAction = substituteAvailable ? scenarioAction : scenarioAction;

  return (
    <div
      className={`factory-flow-simulator step-${activeDemoStep || "idle"} congestion-${lineCongestion} speed-${productFlowSpeed} ${substituteAvailable ? "substitute-on" : "substitute-off"}`}
    >
      {/* This top readout ties the operating animation back to the simulation state. */}
      <OperationsReadout
        substituteAvailable={substituteAvailable}
        lineCongestion={lineCongestion}
        delayDays={displayDelay}
        riskLevel={displayRisk}
        recommendedAction={displayAction}
      />

      <div className="flow-scene">
        <BimFacilityModel bottleneckActive={bottleneckActive} />
        <div className="flow-floor">
          <div className="floor-grid" />
          <div className="floor-lane inbound" />
          <div className="floor-lane main" />
          <div className="floor-lane outbound" />
        </div>

        <svg className="flow-route-map" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
          {/* Thick route beds make the factory line read as physical equipment, not graph edges. */}
          <path className="main-route-bed" d="M110 360 L250 440 L455 338 L610 338 L735 315 L870 260" />
          <path className="storage-route-bed" d="M205 500 L255 438" />
          <path className={`bypass-route-bed ${substituteAvailable ? "online" : ""}`} d="M250 438 L420 500 L600 435 L735 315" />
          <path className="main-route" d="M110 360 L250 440 L455 338 L610 338 L735 315 L870 260" />
          <path className="storage-route" d="M205 500 L255 438" />
          <path className={`bypass-route ${substituteAvailable ? "online" : ""}`} d="M250 438 L420 500 L600 435 L735 315" />
          <path className={`risk-feed ${bottleneckActive ? "active" : ""}`} d="M455 112 L470 225 L455 338" />
        </svg>

        <ConveyorBelt className="inbound-belt" />
        <ConveyorBelt className="main-belt-a" active={!bottleneckActive} />
        <ConveyorBelt className="main-belt-b" active={!bottleneckActive || substituteAvailable} />
        <ConveyorBelt className="pack-belt" active={substituteAvailable || lineCongestion !== "high"} />
        <ConveyorBelt className="bypass-belt" active={substituteAvailable} />

        <MovingPallets
          substituteAvailable={substituteAvailable}
          productFlowSpeed={productFlowSpeed}
          lineCongestion={lineCongestion}
        />

        <div className={`flow-zone inbound-dock ${active.has("S-12") ? "active" : ""}`}>
          <div className="zone-platform" />
          <Truck size={19} />
          <b>Raw Material Inbound Dock</b>
          <small>Supplier receiving</small>
          <LightStack state={bottleneckActive ? "warn" : "normal"} />
        </div>

        <div className={`flow-zone raw-storage ${active.has("M-1024") ? "active" : ""}`}>
          <div className="zone-platform" />
          <Warehouse size={19} />
          <b>Raw Material Storage</b>
          <small>M-1024 racks</small>
          <StorageRacks />
        </div>

        <div className="flow-zone main-line-label">
          <div className="zone-platform" />
          <PackageOpen size={18} />
          <b>Main Conveyor Line A</b>
          <small>{bottleneckActive ? "slowed by supply hold" : "running"}</small>
          <LightStack state={bottleneckActive ? "risk" : "normal"} />
        </div>

        <div className={`flow-zone fab-cell ${active.has("PROD-800045") ? "active" : ""}`}>
          <Factory size={18} />
          <b>Fab Cell / Robot Cell</b>
          <small>{machineActive ? "robot cycle active" : "waiting for material"}</small>
        </div>
        <RobotCell active={machineActive && !bottleneckActive} lineCongestion={lineCongestion} />

        <div className={`flow-zone quality-zone ${active.has("WC-FAB-01") ? "active" : ""}`}>
          <div className="zone-platform" />
          <ScanLine size={19} />
          <b>Quality Check Zone</b>
          <small>scan and release</small>
          <LightStack state={bottleneckActive ? "warn" : "normal"} />
        </div>

        <div className="flow-zone packaging-zone">
          <div className="zone-platform" />
          <Boxes size={19} />
          <b>Packaging Zone</b>
          <small>cartonizing</small>
          <LightStack state={substituteAvailable ? "normal" : "warn"} />
        </div>

        <div className="flow-zone outbound-zone">
          <div className="zone-platform" />
          <PackageCheck size={19} />
          <b>Finished Goods Outbound</b>
          <small>{substituteAvailable ? "dispatch stacking" : "low output"}</small>
          <FinishedGoods substituteAvailable={substituteAvailable} />
        </div>

        <SupplyRiskDock active={bottleneckActive} />

        <div className={`substitute-route-panel ${substituteAvailable ? "online" : "standby"} ${active.has("M-1024-SUB") ? "active" : ""}`}>
          <RadioTower size={16} />
          <b>Substitute Material Bypass Line</b>
          <small>{substituteAvailable ? "M-1024-SUB routing pallets around hold" : "dimmed until substitute is available"}</small>
          <span />
        </div>

        <div className={`bottleneck-blocker ${bottleneckActive ? "active" : "reduced"}`}>
          <AlertTriangle size={15} />
          <b>{bottleneckActive ? "Bottleneck active" : "Bottleneck reduced"}</b>
        </div>

        <AssetDataTag className="tag-po" title="ERP PO-460001" value={bottleneckActive ? "delayed" : "contained"} tone={bottleneckActive ? "risk" : "warn"} />
        <AssetDataTag className="tag-robot" title="CMMS PROD-800045" value={machineActive ? "cycle ready" : "material wait"} tone={bottleneckActive ? "warn" : "normal"} />
        <AssetDataTag className="tag-sub" title="BIM M-1024-SUB" value={substituteAvailable ? "route valid" : "not routed"} tone={substituteAvailable ? "bypass" : "warn"} />
        <AssetDataTag className="tag-qc" title="Sensor WC-FAB-01" value={substituteAvailable ? "scan flow 84%" : "scan flow 43%"} tone={substituteAvailable ? "normal" : "warn"} />
      </div>

      <BimDataStack substituteAvailable={substituteAvailable} bottleneckActive={bottleneckActive} />

      <div className="flow-caption">
        <span className="live-dot" />
        BIM operational twin · semantic model, O&M data, live flow, and scenario simulation
      </div>
    </div>
  );
}
