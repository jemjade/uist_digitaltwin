from typing import List
from app.models import (
    RepairRequest,
    RepairScope,
    FeedbackGate,
    SimulationState,
    GovernanceIndicator,
    RepairSimulationResponse,
)
from app.mock_data import BASELINE_STATE, CLAIM_BY_ID, OBJECT_BY_ID


def _contains_any(text: str, keywords: List[str]) -> bool:
    text_lower = text.lower()
    return any(keyword.lower() in text_lower for keyword in keywords)


def infer_scope(claim_id: str, repair_text: str) -> RepairScope:
    # Simple heuristics for MVP. Replace with LLM or rule engine later.
    if _contains_any(repair_text, ["대체", "substitute", "if", "조건", "가능하면", "available"]):
        return RepairScope.scenario_level
    if _contains_any(repair_text, ["항상", "규칙", "rule", "safety stock", "안전재고"]):
        return RepairScope.twin_rule_level
    if _contains_any(repair_text, ["추천", "먼저 확인", "guardrail", "policy", "조치"]):
        return RepairScope.agent_policy_level
    if _contains_any(repair_text, ["테스트", "다시 발생", "regression"]):
        return RepairScope.evaluation_level
    return RepairScope.case_specific


def suggest_gate(scope: RepairScope, claim_id: str, repair_text: str) -> FeedbackGate:
    if scope == RepairScope.case_specific:
        return FeedbackGate.needs_expert_review
    if scope == RepairScope.scenario_level:
        return FeedbackGate.regression_test
    if scope == RepairScope.twin_rule_level:
        return FeedbackGate.needs_expert_review
    if scope == RepairScope.agent_policy_level:
        return FeedbackGate.agent_guardrail
    if scope == RepairScope.evaluation_level:
        return FeedbackGate.regression_test
    return FeedbackGate.needs_expert_review


def simulate_repair(request: RepairRequest) -> RepairSimulationResponse:
    claim = CLAIM_BY_ID[request.claim_id]
    inferred_scope = request.selected_scope or infer_scope(request.claim_id, request.repair_text)
    suggested_gate = suggest_gate(inferred_scope, request.claim_id, request.repair_text)

    before = BASELINE_STATE

    # Default: no simulation change, only explanation governance changes.
    after = SimulationState(
        delay_days=before.delay_days,
        risk_level=before.risk_level,
        recommended_action=before.recommended_action,
        rationale="Repair changes explanation wording but does not change the current simulation state.",
    )

    repair_type_hints = []
    governance = []

    # Scenario: substitute material changes downstream simulation/action.
    if request.claim_id == "C4" or _contains_any(request.repair_text, ["대체", "substitute", "M-1024-SUB"]):
        after = SimulationState(
            delay_days=2,
            risk_level="Medium",
            recommended_action="Check substitute material first",
            rationale=(
                "Substitute material M-1024-SUB is available, so the projected delay is reduced "
                "and emergency purchase is no longer the first action."
            ),
        )
        repair_type_hints = ["condition_added", "simulation_assumption_repair", "action_premise_repair"]
        governance = [
            GovernanceIndicator(
                key="evidence_support",
                label="근거 충실도",
                status="high",
                message="M-1024-SUB availability exists in the twin object data.",
            ),
            GovernanceIndicator(
                key="scope_clarity",
                label="적용 범위 명확성",
                status="medium",
                message="Repair depends on the specific substitute material availability condition.",
            ),
            GovernanceIndicator(
                key="conflict_risk",
                label="충돌 가능성",
                status="medium",
                message="May conflict with existing emergency-purchase-first recommendation logic.",
            ),
            GovernanceIndicator(
                key="simulation_impact",
                label="시뮬레이션 영향도",
                status="high",
                message="Delay estimate changes from 6 days to 2 days; action recommendation changes.",
            ),
            GovernanceIndicator(
                key="reuse_potential",
                label="재사용 가능성",
                status="medium",
                message="Reusable as a regression test or agent guardrail after expert review.",
            ),
        ]
    elif request.claim_id == "C3" or _contains_any(request.repair_text, ["한 건", "one delayed", "반복", "general", "supplier"]):
        after = SimulationState(
            delay_days=before.delay_days,
            risk_level=before.risk_level,
            recommended_action=before.recommended_action,
            rationale=(
                "Repair corrects supplier-level overgeneralization. Current simulation numbers remain the same, "
                "but the explanation should not infer supplier unreliability from a single delayed PO."
            ),
        )
        repair_type_hints = ["weaken", "scope", "overgeneralization_repair"]
        governance = [
            GovernanceIndicator(
                key="evidence_support",
                label="근거 충실도",
                status="high",
                message="Supplier S-12 has only one current delayed PO and zero historical failures in mock data.",
            ),
            GovernanceIndicator(
                key="scope_clarity",
                label="적용 범위 명확성",
                status="high",
                message="Repair scopes the claim to the current delayed purchase order.",
            ),
            GovernanceIndicator(
                key="conflict_risk",
                label="충돌 가능성",
                status="low",
                message="No conflict with simulation state; only explanation wording is repaired.",
            ),
            GovernanceIndicator(
                key="simulation_impact",
                label="시뮬레이션 영향도",
                status="low",
                message="Delay/risk/action remain unchanged.",
            ),
            GovernanceIndicator(
                key="reuse_potential",
                label="재사용 가능성",
                status="high",
                message="Reusable as an explanation guideline: do not generalize supplier reliability from a single PO delay.",
            ),
        ]
    else:
        repair_type_hints = ["local_edit"]
        governance = [
            GovernanceIndicator(
                key="evidence_support",
                label="근거 충실도",
                status="medium",
                message="Repair may need additional evidence binding.",
            ),
            GovernanceIndicator(
                key="scope_clarity",
                label="적용 범위 명확성",
                status="medium",
                message="Scope is inferred as local unless broader rule conditions are specified.",
            ),
            GovernanceIndicator(
                key="conflict_risk",
                label="충돌 가능성",
                status="unknown",
                message="No explicit conflict detected in the mock twin.",
            ),
            GovernanceIndicator(
                key="simulation_impact",
                label="시뮬레이션 영향도",
                status="low",
                message="No downstream simulation change detected.",
            ),
            GovernanceIndicator(
                key="reuse_potential",
                label="재사용 가능성",
                status="low",
                message="Not ready for automated feedback reuse.",
            ),
        ]

    affected_ids = claim.bound_object_ids
    if "M-1024-SUB" in request.repair_text or "대체" in request.repair_text:
        affected_ids = sorted(set(affected_ids + ["M-1024-SUB", "ACT-CHECK-SUBSTITUTE"]))

    affected_objects = [OBJECT_BY_ID[obj_id] for obj_id in affected_ids if obj_id in OBJECT_BY_ID]

    return RepairSimulationResponse(
        claim_id=request.claim_id,
        inferred_scope=inferred_scope,
        suggested_gate=suggested_gate,
        before=before,
        after=after,
        affected_objects=affected_objects,
        governance_indicators=governance,
        repair_type_hints=repair_type_hints,
        explanation=(
            "TwinRepair inferred repair scope, previewed simulation/action impact, "
            "and suggested a feedback gate decision."
        ),
    )
