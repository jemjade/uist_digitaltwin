from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class RepairScope(str, Enum):
    case_specific = "case-specific"
    scenario_level = "scenario-level"
    twin_rule_level = "twin-rule-level"
    agent_policy_level = "agent-policy-level"
    evaluation_level = "evaluation-level"


class FeedbackGate(str, Enum):
    reject = "reject"
    needs_expert_review = "needs_expert_review"
    regression_test = "regression_test"
    twin_rule_candidate = "twin_rule_candidate"
    agent_guardrail = "agent_guardrail"


class TwinObject(BaseModel):
    id: str
    type: str
    label: str
    properties: Dict[str, Any] = Field(default_factory=dict)


class TwinEdge(BaseModel):
    source: str
    target: str
    relation: str


class Claim(BaseModel):
    id: str
    text: str
    issue_hint: str
    bound_object_ids: List[str]


class Explanation(BaseModel):
    id: str
    title: str
    text: str
    claims: List[Claim]


class SimulationState(BaseModel):
    delay_days: int
    risk_level: str
    recommended_action: str
    rationale: str


class GovernanceIndicator(BaseModel):
    key: str
    label: str
    status: str
    message: str


class RepairRequest(BaseModel):
    claim_id: str
    repair_text: str
    selected_scope: Optional[RepairScope] = None


class RepairSimulationResponse(BaseModel):
    claim_id: str
    inferred_scope: RepairScope
    suggested_gate: FeedbackGate
    before: SimulationState
    after: SimulationState
    affected_objects: List[TwinObject]
    governance_indicators: List[GovernanceIndicator]
    repair_type_hints: List[str]
    explanation: str


class FeedbackExportRequest(BaseModel):
    claim_id: str
    repair_text: str
    repair_scope: RepairScope
    feedback_gate: FeedbackGate


class FeedbackObject(BaseModel):
    source_claim: str
    human_repair: str
    bound_twin_objects: List[str]
    repair_scope: RepairScope
    evidence_support: str
    simulation_impact: Dict[str, Any]
    feedback_object_type: FeedbackGate
    governance_status: str
    notes: str
