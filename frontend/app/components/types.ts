export type SimulationState = {
  delay_days: number;
  risk_level: string;
  recommended_action: string;
  rationale: string;
};

export type SimResponse = {
  claim_id: string;
  inferred_scope: string;
  suggested_gate: string;
  before: SimulationState;
  after: SimulationState;
  affected_objects: {
    id: string;
    type: string;
    label: string;
    properties: Record<string, unknown>;
  }[];
  governance_indicators: {
    key: string;
    label: string;
    status: string;
    message: string;
  }[];
  repair_type_hints: string[];
  explanation: string;
};
