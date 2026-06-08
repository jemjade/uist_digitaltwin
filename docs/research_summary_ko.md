# TwinRepair 연구 요약

## 제목

**TwinRepair: AI 생성 디지털 트윈 설명에서 사용자 수정의 적용 범위와 피드백 반영 여부를 판단하는 인터랙티브 시스템**

영문 후보:  
**TwinRepair: Scoping and Gating Human Repairs for AI-Generated Digital Twin Explanations**

## 핵심 문제

LLM 기반 AI Agent가 Digital Twin 환경에서 생성한 설명은 단순한 텍스트가 아니라, 향후 시뮬레이션 조건, 리스크 점수, 조치 추천, 에이전트 정책에 영향을 줄 수 있다.  
따라서 사용자가 설명 속 claim을 수정했을 때, 그 repair를 바로 feedback loop에 넣으면 위험할 수 있다.

예를 들어 특정 생산오더에만 해당하는 수정이 전체 twin rule처럼 반영되거나, 근거가 부족한 수정이 agent guardrail로 들어가면 향후 추천이 오염될 수 있다.

## 연구 질문

인터랙티브 시스템은 사용자가 AI-generated digital twin explanation을 수정했을 때, 그 수정의 적용 범위와 타당성을 검토하고, 향후 시뮬레이션 및 행동 추천에 안전하게 재사용 가능한 feedback object로 전환하도록 어떻게 도울 수 있는가?

## 핵심 인터랙션

1. **Claim-to-Twin Binding**  
   설명 속 claim을 Material, Purchase Order, Production Order, Work Center, Action Recommendation 등 twin object와 연결한다.

2. **Repair Scope Ladder**  
   사용자의 repair가 다음 중 어느 범위에 해당하는지 판단한다.
   - Case-specific
   - Scenario-level
   - Twin-rule-level
   - Agent-policy-level
   - Evaluation-level

3. **Simulation Impact Preview**  
   repair 전후의 delay, risk level, action recommendation 변화를 보여준다.

4. **Feedback Gate**  
   repair를 reject, needs expert review, regression test, twin rule candidate, agent guardrail 등으로 분류한다.

## UIST Poster 기여점

- AI-generated digital twin explanation에서 human repair를 안전하게 다루기 위한 scope-and-gate interaction model
- claim과 digital twin object를 연결하는 lightweight repair governance interface
- human repair가 simulation outcome과 action recommendation에 미치는 영향을 preview하는 인터랙션
- repair를 reusable feedback object로 export하는 workflow

## MVP 시나리오

AI 설명:

> 자재 M-1024의 재고 부족과 구매오더 PO-460001의 6일 납기 지연으로 인해 생산오더 PROD-800045는 6일 이상 지연될 가능성이 높습니다. 공급사 S-12는 반복적으로 납기를 실패하고 있으므로 긴급 구매 조치를 즉시 진행해야 합니다.

오류 claim:

1. 단일 PO 지연을 공급사 전체 신뢰도 문제로 과도하게 일반화
2. 대체 자재 M-1024-SUB 가능성을 고려하지 않고 긴급 구매를 추천

사용자 repair 예시:

> 대체 자재 M-1024-SUB가 사용 가능하면 PROD-800045의 지연은 2일 이하로 줄어들 수 있다.

시뮬레이션 impact:

- Delay: 6 days → 2 days
- Risk: High → Medium
- Action: Emergency purchase → Check substitute material first

Feedback object:

- Type: regression_test
- Governance status: needs_expert_review
