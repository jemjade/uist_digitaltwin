from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.mock_data import TWIN_OBJECTS, TWIN_EDGES, EXPLANATION, CLAIM_BY_ID
from app.models import RepairRequest, FeedbackExportRequest, FeedbackObject
from app.simulation import simulate_repair


app = FastAPI(
    title="TwinRepair MVP API",
    description="Mock digital twin backend for TwinRepair UIST poster prototype.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "TwinRepair MVP API"}


@app.get("/api/twin")
def get_twin():
    return {"objects": TWIN_OBJECTS, "edges": TWIN_EDGES}


@app.get("/api/explanation")
def get_explanation():
    return EXPLANATION


@app.post("/api/repair/simulate")
def simulate(request: RepairRequest):
    if request.claim_id not in CLAIM_BY_ID:
        raise HTTPException(status_code=404, detail="Claim not found")
    return simulate_repair(request)


@app.post("/api/feedback/export")
def export_feedback(request: FeedbackExportRequest):
    if request.claim_id not in CLAIM_BY_ID:
        raise HTTPException(status_code=404, detail="Claim not found")

    simulation = simulate_repair(
        RepairRequest(
            claim_id=request.claim_id,
            repair_text=request.repair_text,
            selected_scope=request.repair_scope,
        )
    )
    claim = CLAIM_BY_ID[request.claim_id]
    object_labels = [f"{obj.type}:{obj.id}" for obj in simulation.affected_objects]

    return FeedbackObject(
        source_claim=claim.text,
        human_repair=request.repair_text,
        bound_twin_objects=object_labels,
        repair_scope=request.repair_scope,
        evidence_support="Mock twin evidence: object bindings and simulation state are available.",
        simulation_impact={
            "delay_days": {
                "before": simulation.before.delay_days,
                "after": simulation.after.delay_days,
            },
            "risk_level": {
                "before": simulation.before.risk_level,
                "after": simulation.after.risk_level,
            },
            "recommended_action": {
                "before": simulation.before.recommended_action,
                "after": simulation.after.recommended_action,
            },
        },
        feedback_object_type=request.feedback_gate,
        governance_status=(
            "ready_for_export"
            if request.feedback_gate not in ["reject", "needs_expert_review"]
            else request.feedback_gate
        ),
        notes=(
            "This object is intended as a feedback candidate, not an automatically applied rule. "
            "In a real digital twin workflow, expert review and regression testing are required."
        ),
    )
