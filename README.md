# secure-code-review-demo — a secure code review of an AI-generated app, shown as red → green

[![vulnerable branch](https://github.com/SuperRedHat/secure-code-review-demo/actions/workflows/security-audit.yml/badge.svg?branch=vulnerable)](https://github.com/SuperRedHat/secure-code-review-demo/actions/workflows/security-audit.yml?query=branch%3Avulnerable)
&nbsp;❌&nbsp;&nbsp;|&nbsp;&nbsp;✅&nbsp;
[![hardened branch](https://github.com/SuperRedHat/secure-code-review-demo/actions/workflows/security-audit.yml/badge.svg?branch=hardened)](https://github.com/SuperRedHat/secure-code-review-demo/actions/workflows/security-audit.yml?query=branch%3Ahardened)

**NoteVault** is a small, deliberately-vulnerable Next.js + Supabase app — the
exact shape a non-technical founder ships from v0 / Lovable / Bolt. This repo is
a **worked secure code review** of it:

- branch [`vulnerable`](../../tree/vulnerable) — the app as the AI emitted it. CI **fails (red)**: SAST + secret-scan + dependency scan each light up.
- branch [`hardened`](../../tree/hardened) — every finding fixed. Same CI **passes (green)**.
- [`report/REMEDIATION-REPORT.md`](report/REMEDIATION-REPORT.md) — the prioritized written report a client actually receives (severity, file:line, business impact, exact fix, OWASP/CWE).

```
the red badge is your problem.  the green badge is what you're buying.
the report is how you get from one to the other — verifiable in 60 seconds.
```

## 60-second proof (nothing to install)

1. Open the **Actions** tab → see `vulnerable` red and `hardened` green.
2. Open the standing PR **`vulnerable → hardened`** → read the literal fix diff, one commit per finding (`fix(F-03): …`).
3. Open [`report/REMEDIATION-REPORT.md`](report/REMEDIATION-REPORT.md) → the same findings as a client deliverable.

## Scope & limitations (read this)

This is a **read-only, point-in-time, static** secure code review of the source
in this repository. It is **advisory / defensive only**. **It is not a
penetration test** — no live or production system is tested, and no exploitation
is performed. A focused review is **not** an exhaustive guarantee that code is
free of vulnerabilities; absence of a finding is not assurance of absence of a
flaw. See [`report/REMEDIATION-REPORT.md`](report/REMEDIATION-REPORT.md) for the
full scope and limitation-of-liability statement.

## Run it yourself (optional)

The CI proof needs nothing. To run the app end-to-end you supply your own free
Supabase project:

```bash
cp .env.example .env.local   # fill with YOUR Supabase project values
npm install
npm run dev                  # http://localhost:3000
```

## What gets reviewed

Bug classes AI code-generators commonly emit, mapped to OWASP Top 10 (2021) /
CWE: broken access control (IDOR, missing object-ownership, UI-only admin
gates), broken multi-tenant isolation (Supabase RLS), secrets-in-code, SSRF,
injection / XSS, weak crypto & JWT handling, security-header / CORS
misconfiguration, and vulnerable dependencies. The findings a scanner **cannot**
infer (IDOR, business-logic authorization) are surfaced by **manual review** —
that judgment is the point of the service.

---

MIT licensed. Built by Yihong Z. ([github.com/SuperRedHat](https://github.com/SuperRedHat)) — ex-penetration-tester / security engineer, M.Sc Web Engineering.
