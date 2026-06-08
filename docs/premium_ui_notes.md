# TwinRepair Premium UI Notes

## UI direction

The UI is designed as a commercial-grade manufacturing digital twin cockpit rather than a simple academic MVP.

## Visual references / principles

- Industrial digital twin solutions emphasize modeling, simulation, visualization, and operational decision support.
- Manufacturing virtual twins often connect product, process, plant layout, logistics, and supply chain execution.
- For the UIST Poster demo, the system does not need a physically accurate 3D twin. It needs to clearly show that user repairs affect downstream simulation variables and action recommendations.

## Premium cockpit components

1. Executive KPI tiles
   - Baseline risk
   - Projected delay
   - Feedback gate status

2. Manufacturing digital twin map
   - Project
   - Block
   - Production order
   - Work center
   - Material
   - Purchase order
   - Supplier
   - Substitute material

3. Claim-to-twin binding
   - Selected claim highlights related twin objects.

4. Simulation impact preview
   - Before repair vs after repair
   - Delay / risk / action recommendation

5. Feedback governance panel
   - Evidence support
   - Scope clarity
   - Conflict risk
   - Simulation impact
   - Reuse potential

6. Feedback object export
   - JSON-style export object for rule/test/guardrail/review.
