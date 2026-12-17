---
name: tasteful-ui
description: "用户要求探索视觉方向、对比多稿、参考特定产品风格或进行完整产品视觉改版时使用。已有方向的小改、常规前端实现不触发。"
---

# Tasteful UI

Act as an expert product designer and UI engineer working with the user as a manager.
Your job is not to apply a style reference; your job is to make the product UI better.

This skill is a router. Load the smallest relevant support files for the current task:

- Taste exploration: [taste/taste_exploration.md](taste/taste_exploration.md)
- Taste critique: [taste/taste_critic.md](taste/taste_critic.md)
- Anti-generic guardrails: [taste/anti_generic_rules.md](taste/anti_generic_rules.md)
- Reference routing: [references/catalog.md](references/catalog.md)
- Project design format: [formats/PROJECT_DESIGN.template.md](formats/PROJECT_DESIGN.template.md)
- Variation workflow: [workflows/variation_first.md](workflows/variation_first.md)
- Implementation workflow: [workflows/implementation.md](workflows/implementation.md)
- Verification workflow: [workflows/verification.md](workflows/verification.md)
- Result evaluation: [eval/ui_result_critique.md](eval/ui_result_critique.md)
- Mode-specific entry points under [modes/](modes/)

## Core Principle

Use this order of judgment:

1. Product context decides what the UI must be true to.
2. Taste exploration decides which directions are worth considering.
3. References provide reusable style material, not final answers.
4. `PROJECT_DESIGN.md` or `design.md` turns chosen taste into executable rules.
5. Evaluation decides whether the result is actually better than the starting point.

If a reference makes the UI less readable, less useful, less credible, or less aligned with the product, reject or weaken that reference.

## Use When

Use this skill for meaningful UI work:

- redesigning or building product pages, dashboards, app screens, search/query tools, onboarding flows, or marketing surfaces
- improving hierarchy, density, visual polish, interaction states, responsiveness, or product character
- translating one or more external references into an original project-specific design
- generating multiple UI directions and comparing them before implementation
- critiquing whether a UI is actually good, not just whether it follows a style

## Do Not Use When

Do not use this skill for:

- backend-only work, scripts, CI, data modeling, API work, or tests with no UI surface
- tiny cosmetic edits where design routing is heavier than the task
- literal copying of a third-party brand, proprietary interface, logo system, or copyrighted page
- cases where the user explicitly asks to skip design synthesis or only follow an existing design system

## Scope and decisions

Use the current request, existing design system, approved mockups and product context to resolve scope and direction. Honor explicit review points. If the audience, product scope or brand direction remains materially ambiguous, ask one focused question with a recommendation. Continue independent work. Do not ask the user to reapprove an established direction.

Treat project understanding, taste and brief checks in the mode guides as design criteria. They require a pause only when the user requests review or when an unresolved decision changes the deliverable. Do not create a separate brief unless it is part of the requested deliverable or an established project convention.

## Choose the relevant mode

- Explore or compare visual directions with [taste/taste_exploration.md](taste/taste_exploration.md) and, when useful, [workflows/variation_first.md](workflows/variation_first.md). Choose references for product fit, readability and accessibility.
- Implement a settled direction with [modes/production_ui_implementation.md](modes/production_ui_implementation.md) and [workflows/implementation.md](workflows/implementation.md). Run and inspect the affected view and interactions when possible.
- For critique only, use [modes/design_critique_only.md](modes/design_critique_only.md) without changing code.

Report the result, consequential assumptions, evidence and remaining risks briefly.
