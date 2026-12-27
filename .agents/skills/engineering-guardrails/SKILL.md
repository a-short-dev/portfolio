---
name: engineering-guardrails
description: Mandatory button/form hygiene, zero-any TypeScript, downstream ripple audits, and fail-closed APIs.
---

# Engineering Guardrails

1. **Zero `any`:** Every component, helper, and API route must be strictly typed (`unknown` in `catch` blocks).
2. **Button & Form Event Hygiene:**
   - Every `<button>` inside a `<form>` that does not submit **must** have `type="button"`.
   - Nested interactive controls inside clickable cards **must** call `e.stopPropagation()`.
   - Async mutation buttons must check `if (pending) return;` and set `disabled={pending}`.
3. **Downstream Ripple Verification:** `grep` all callers before changing shared types or deleting legacy components.
4. **Fail-Closed APIs & Error Hygiene:** Rate-limit `POST` routes, validate payloads with Zod, and never leak stack traces or secrets in production responses.
