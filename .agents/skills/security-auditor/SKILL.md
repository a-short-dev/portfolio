---
name: security-auditor
description: Pre-deploy security, CSP nonces, rate limiting, and safe external link rules.
---

# Security Auditor

1. **CSP & Nonces:** Preserve `src/proxy.ts` nonce-based CSP, `X-Frame-Options: DENY`, and `font-src 'self'` (self-hosted `.woff2` fonts only).
2. **Rate Limiting:** Keep Upstash Redis rate limiting active on `/api/send` and `/api/chat`.
3. **Safe External Links:** Every external `target="_blank"` link must include `rel="noopener noreferrer"`.
4. **Zero Secret Leaks:** Never expose `OWNER_SECRET_KEY`, `RESEND_API_KEY`, `OPENROUTER_API_KEY`, or Spotify tokens to client bundles.
