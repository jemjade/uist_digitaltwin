# TwinRepair Premium MVP

A premium, commercial-solution-inspired digital twin cockpit prototype for a UIST 2026 Poster concept.

## Research idea

**TwinRepair: Scoping and Gating Human Repairs for AI-Generated Digital Twin Explanations**

TwinRepair demonstrates how a user's repair to an AI-generated digital twin explanation should be scoped, validated, previewed against simulation impact, and gated before it becomes a reusable feedback object.

## Premium UI upgrade

This version upgrades the MVP from a simple research dashboard to an executive-grade manufacturing digital twin cockpit:

- Dark premium operations cockpit
- Plant/line digital twin overview
- KPI tiles for risk, delay, action, and feedback gate
- Factory floor / production line visual metaphor
- Claim-to-twin binding panel
- Scope ladder
- Simulation before/after impact comparison
- Feedback governance checklist
- Feedback object export panel

## Quick start

### Backend

```bash
cd backend
uv venv
source .venv/bin/activate
uv pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

or:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## Core demo scenario

AI explanation contains two flawed claims:

1. It overgeneralizes one delayed PO into supplier unreliability.
2. It recommends emergency purchase without checking substitute material.

TwinRepair lets the user repair the claim and preview downstream impact:

- Delay: 6 days → 2 days
- Risk: High → Medium
- Action: Emergency purchase → Check substitute material first
- Gate: regression test / guardrail / expert review
