from app.models import TwinObject, TwinEdge, Explanation, Claim, SimulationState


TWIN_OBJECTS = [
    TwinObject(
        id="P-2026",
        type="Project",
        label="Project P-2026",
        properties={"customer": "Alpha Motors", "status": "at-risk"},
    ),
    TwinObject(
        id="B-12",
        type="Block",
        label="Block B-12",
        properties={"project": "P-2026"},
    ),
    TwinObject(
        id="PROD-800045",
        type="ProductionOrder",
        label="Production Order PROD-800045",
        properties={"required_qty": 120, "due_date": "2026-07-15"},
    ),
    TwinObject(
        id="WC-FAB-01",
        type="WorkCenter",
        label="Work Center WC-FAB-01",
        properties={"capacity_per_day": 40},
    ),
    TwinObject(
        id="M-1024",
        type="Material",
        label="Material M-1024",
        properties={"stock": 20, "safety_stock": 50, "required_qty": 120},
    ),
    TwinObject(
        id="M-1024-SUB",
        type="SubstituteMaterial",
        label="Substitute Material M-1024-SUB",
        properties={"available": True, "stock": 90, "conversion_loss": 0.05},
    ),
    TwinObject(
        id="PO-460001",
        type="PurchaseOrder",
        label="Purchase Order PO-460001",
        properties={"material": "M-1024", "delay_days": 6, "status": "delayed"},
    ),
    TwinObject(
        id="S-12",
        type="Supplier",
        label="Supplier S-12",
        properties={"historical_failures": 0, "current_delayed_po_count": 1},
    ),
    TwinObject(
        id="ACT-EMERGENCY-PURCHASE",
        type="ActionRecommendation",
        label="Emergency Purchase",
        properties={"cost_impact": "high", "lead_time": 2},
    ),
    TwinObject(
        id="ACT-CHECK-SUBSTITUTE",
        type="ActionRecommendation",
        label="Check Substitute Material First",
        properties={"cost_impact": "medium", "lead_time": 1},
    ),
]

TWIN_EDGES = [
    TwinEdge(source="P-2026", target="B-12", relation="contains"),
    TwinEdge(source="B-12", target="PROD-800045", relation="requires"),
    TwinEdge(source="PROD-800045", target="WC-FAB-01", relation="scheduled_on"),
    TwinEdge(source="PROD-800045", target="M-1024", relation="uses"),
    TwinEdge(source="M-1024", target="PO-460001", relation="replenished_by"),
    TwinEdge(source="PO-460001", target="S-12", relation="supplied_by"),
    TwinEdge(source="M-1024", target="M-1024-SUB", relation="may_be_substituted_by"),
    TwinEdge(source="PROD-800045", target="ACT-EMERGENCY-PURCHASE", relation="recommended_action"),
]

EXPLANATION = Explanation(
    id="EXP-001",
    title="Manufacturing Risk Explanation for Project P-2026",
    text=(
        "자재 M-1024의 재고 부족과 구매오더 PO-460001의 6일 납기 지연으로 인해 "
        "생산오더 PROD-800045는 6일 이상 지연될 가능성이 높습니다. "
        "공급사 S-12는 반복적으로 납기를 실패하고 있으므로 긴급 구매 조치를 즉시 진행해야 합니다."
    ),
    claims=[
        Claim(
            id="C1",
            text="자재 M-1024의 재고가 부족하다.",
            issue_hint="supported",
            bound_object_ids=["M-1024", "PROD-800045"],
        ),
        Claim(
            id="C2",
            text="PO-460001의 납기가 6일 지연되고 있다.",
            issue_hint="supported",
            bound_object_ids=["PO-460001", "M-1024"],
        ),
        Claim(
            id="C3",
            text="공급사 S-12는 반복적으로 납기를 실패하고 있다.",
            issue_hint="overgeneralization: current twin data shows only one delayed PO and no historical failures.",
            bound_object_ids=["S-12", "PO-460001"],
        ),
        Claim(
            id="C4",
            text="긴급 구매 조치를 즉시 진행해야 한다.",
            issue_hint="missing condition: substitute material M-1024-SUB may reduce delay and change recommendation.",
            bound_object_ids=["M-1024", "M-1024-SUB", "PROD-800045", "ACT-EMERGENCY-PURCHASE"],
        ),
    ],
)

BASELINE_STATE = SimulationState(
    delay_days=6,
    risk_level="High",
    recommended_action="Emergency purchase",
    rationale="Material M-1024 is below safety stock and PO-460001 is delayed by 6 days.",
)

OBJECT_BY_ID = {obj.id: obj for obj in TWIN_OBJECTS}
CLAIM_BY_ID = {claim.id: claim for claim in EXPLANATION.claims}
