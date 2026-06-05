# Secure Code Review — Remediation Report

| | |
|---|---|
| **Client** | NoteVault (sample engagement) |
| **Repository** | `secure-code-review-demo` |
| **Reviewed** | branch `vulnerable` @ commit `104b81d` |
| **Remediation** | branch `hardened` |
| **Reviewer** | ex-penetration-tester / security engineer, M.Sc Web Engineering |
| **Standards** | OWASP Top 10 (2021), OWASP ASVS, CWE |
| **Classification** | CONFIDENTIAL |

> ### Scope (read-only, advisory)
> A point-in-time, manual and tool-assisted **secure code review** of the source
> snapshot above. **Advisory only.** No live testing, no exploitation, and no
> access to any production system were performed or authorized. Evidence below is
> static (code traces); no exploit was run.
>
> ### Limitation of liability & no guarantee
> This is a focused, best-effort review limited by the time, scope, and
> information provided. It is **not** an exhaustive or guaranteed identification
> of all security issues, and **not** a warranty or certification that the code
> or any system is secure, compliant, or free of vulnerabilities. The absence of
> a finding is not assurance of the absence of a flaw. The client is solely
> responsible for deciding whether and how to implement these recommendations and
> for re-testing after changes. No professional indemnity / E&O insurance is
> implied. *(See the engagement Scope of Work for the full terms.)*

---

## 1. Executive summary

NoteVault is a multi-tenant notes app built in the typical "AI-generated +
Supabase" style. The review found **12 issues**: **2 critical, 7 high, 3
medium**. The dominant theme is **broken access control** — several endpoints
authenticate the caller but never check that the caller *owns* the data they
touch, and multi-tenant isolation (Supabase RLS) is switched off — so **any
logged-in user can read or change any other user's notes**. A database
**admin key is committed in the source**, which on its own is a full-database
compromise.

| Severity | Count |
|---|---|
| 🔴 Critical | 2 |
| 🟠 High | 7 |
| 🟡 Medium | 3 |
| **Total** | **12** |

**Fix these first (this week):**

1. **Rotate the leaked Supabase service-role key today** and scrub it from git history — it grants full, RLS-bypassing access to the entire database *(F-01)*.
2. **Turn on Row-Level Security and scope every query by owner** — today any user can read every tenant's notes *(F-02, F-03)*.
3. **Bump `ejs` and stop rendering user-controlled templates** — the pinned version has a known critical template-injection advisory *(F-12)*.

Every finding below has been remediated on the `hardened` branch, where the same
CI security gate (SAST + secret scan + dependency audit) passes green.

---

## 2. Methodology & scope

- **Reviewed:** all application source under `app/`, `lib/`, `supabase/` and project/dependency manifests.
- **Out of scope:** running infrastructure, third-party SaaS internals, live/dynamic behaviour, and anything requiring access to a production system.
- **Tools:** Semgrep (custom OWASP/CWE rules) for SAST, gitleaks for secret scanning, `npm audit` + Trivy for dependencies — plus **manual review** for the classes a scanner cannot infer (object-level authorization, CSRF, rate-limiting).
- **Severity:** CVSS v3.1 vectors are given so each rating is auditable.
- **Note on automation:** access-control findings (F-03, F-04, F-11) are **manual** — a scanner sees syntactically valid code and cannot know an ownership predicate is missing. That judgment is the core of this review.

---

## 3. Findings

Each finding: severity (with CVSS vector), category, location, status, impact,
static evidence, and the exact remediation (applied on `hardened`).

---

### [F-01] Hardcoded Supabase service-role key in source 🔴 Critical

| | |
|---|---|
| **Severity** | Critical — CVSS 9.8 (`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`) |
| **Category** | OWASP A07:2021 (Identification & Auth Failures) / A05 · CWE-798 (Hard-coded Credentials), CWE-200 |
| **Location** | `lib/supabaseAdmin.ts:13-16` |
| **Status** | ✅ Fixed in `hardened` @ `63e46db` |

**Description & impact.** The Supabase **service-role** key is hardcoded as a
fallback and prefixed `NEXT_PUBLIC_`, so it ships in the client bundle and is
committed to git history. The service-role key **bypasses all Row-Level
Security** — anyone who reads it (any site visitor, anyone with repo access) gets
full read/write to the entire database for every tenant. This is a complete data
breach in one line, and GDPR-reportable.

**Evidence (static).**
```ts
const SERVICE_ROLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...service_role...";   // committed
```

**Remediation.** Read the key from a **server-only** environment variable (no
`NEXT_PUBLIC_` prefix), never hardcode it, and fail closed if absent.
**Operationally: rotate the exposed key now** and purge it from history
(`git filter-repo` / BFG) — removing it from the latest commit is not enough.

**Effort:** S (≤1h code) + key rotation. **Type:** code + ops.
**Refs:** OWASP ASVS V2/V14; CWE-798.

---

### [F-02] Row-Level Security disabled (broken tenant isolation) 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 8.1 (`AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N`) |
| **Category** | OWASP A01:2021 (Broken Access Control) · CWE-285, CWE-639 |
| **Location** | `supabase/migrations/0001_init.sql:38-41` |
| **Status** | ✅ Fixed in `hardened` @ `769b143` |

**Description & impact.** RLS is explicitly **disabled** on every table. With RLS
off, the database enforces no per-tenant boundary, so any application bug (or any
client using the anon key directly) can read or modify all rows for all users.
RLS is the safety net that makes a forgotten `where owner_id = …` non-fatal;
here the net is removed.

**Evidence (static).**
```sql
alter table public.notes disable row level security;
```

**Remediation.** Enable RLS and add owner-scoped policies (and a shared-with read
policy), so the database fails closed even if a query forgets to scope.

**Effort:** M. **Type:** config/SQL. **Refs:** Supabase RLS guide; CWE-639.

---

### [F-03] IDOR — notes readable/writable by id without ownership check 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 8.1 (`AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N`) |
| **Category** | OWASP A01:2021 (Broken Access Control) · CWE-639 |
| **Location** | `app/api/notes/[id]/route.ts:15,30,42` · `app/notes/[id]/page.tsx:13` |
| **Status** | ✅ Fixed in `hardened` @ `35b3e8e`, `e2944f4` |

**Description & impact.** The GET/PATCH/DELETE handlers authenticate the caller
but fetch/modify the note **by `id` only** — there is no `owner_id` predicate. Any
logged-in user can read, edit, or delete **any** note by guessing/iterating ids
(an Insecure Direct Object Reference). This is the single most common
AI-generated access-control flaw: the model conflates *authentication* with
*authorization*.

**Evidence (static).**
```ts
await supabaseAdmin.from("notes").select("*").eq("id", params.id).single();
// caller is authenticated, but ownership is never checked → IDOR
```

**Remediation.** Scope every query by the owning principal **in the query
itself**, and return 404 (not 403) on a miss to avoid leaking existence. Defence
in depth: RLS (F-02) enforces the same boundary at the database.
```ts
.eq("owner_id", user.sub).eq("id", params.id)
```

**Effort:** M. **Type:** code. **Refs:** OWASP ASVS V4; CWE-639.

---

### [F-04] Admin authorization enforced in the UI only 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 8.1 (`AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N`) |
| **Category** | OWASP A01:2021 (Broken Access Control) · CWE-602, CWE-285 |
| **Location** | `app/api/admin/users/route.ts:13` (gate only in `app/admin/page.tsx`) |
| **Status** | ✅ Fixed in `hardened` @ `b61b637` |

**Description & impact.** `/api/admin/users` returns **all** users' profiles. The
only "admin" check lives in the React page (`role !== "admin"` hides the UI); the
API endpoint performs **no server-side role check**. Any authenticated user can
call the endpoint directly and enumerate every account — privilege escalation /
mass PII disclosure.

**Evidence (static).**
```ts
// "admin-only" — but nothing on the server verifies the caller is an admin
const { data } = await supabaseAdmin.from("profiles").select("*");
```

**Remediation.** Verify the caller's role **on the server, from the database**,
before returning data; reject non-admins with 403. Never rely on the client to
enforce authorization.

**Effort:** S. **Type:** code. **Refs:** CWE-602; OWASP ASVS V4.

---

### [F-05] SSRF in the avatar proxy and URL import 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 8.6 (`AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:L/A:N`) |
| **Category** | OWASP A10:2021 (SSRF) · CWE-918 |
| **Location** | `lib/fetchUrl.ts:7` (used by `app/api/avatar/route.ts`, `app/api/import/route.ts`) |
| **Status** | ✅ Fixed in `hardened` @ `8ef6c69` |

**Description & impact.** The server fetches a **caller-supplied URL** with no
validation and follows redirects. An attacker can target internal services and
the cloud metadata endpoint (`http://169.254.169.254/…`) to exfiltrate IAM
credentials, or pivot into the private network. `Server scope` is *changed*
(the server makes the request), hence the elevated impact.

**Evidence (static).**
```ts
const res = await fetch(url, { redirect: "follow" }); // url is attacker-controlled
```

**Remediation.** Require `https`, validate the host against an **allow-list**,
resolve the hostname and **reject private/link-local IPs**, and **do not follow
redirects** (`redirect: "error"`).

**Effort:** M. **Type:** code. **Refs:** OWASP SSRF Prevention Cheat Sheet; CWE-918.

---

### [F-06] Stored XSS via `dangerouslySetInnerHTML` 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 7.4 (`AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:H/A:N`) |
| **Category** | OWASP A03:2021 (Injection) · CWE-79 |
| **Location** | `app/notes/[id]/page.tsx:21` |
| **Status** | ✅ Fixed in `hardened` @ `e2944f4` |

**Description & impact.** A note's `body` is rendered with
`dangerouslySetInnerHTML` and no sanitization. A user can store `<script>` /
event-handler markup in a note (e.g. a note shared with a victim) that executes
in the viewer's session — session theft, actions-as-victim, worming across shared
notes (stored XSS).

**Evidence (static).**
```tsx
<div dangerouslySetInnerHTML={{ __html: note.body }} />
```

**Remediation.** Render the body as **text** (React escapes by default). If rich
formatting is required later, sanitize with a vetted allow-list sanitizer
(e.g. DOMPurify) server-side and apply a strict Content-Security-Policy.

**Effort:** S. **Type:** code. **Refs:** OWASP XSS Prevention Cheat Sheet; CWE-79.

---

### [F-07] Mass assignment / over-posting on note writes 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 8.1 (`AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N`) |
| **Category** | OWASP A01:2021 (Broken Access Control) · CWE-915 |
| **Location** | `app/api/notes/route.ts:29` · `app/api/notes/[id]/route.ts:29` |
| **Status** | ✅ Fixed in `hardened` @ `35b3e8e` |

**Description & impact.** The request body is **spread directly** into the
database write (`{ ...body }`). A caller can set server-controlled fields —
including `owner_id` (reassign or steal ownership) and `id` — by adding them to
the JSON. Combined with F-03 this lets a user plant or hijack records.

**Evidence (static).**
```ts
.insert({ ...body, owner_id: body.owner_id ?? user.sub }) // client can set owner_id
.update({ ...body })                                      // client can set any column
```

**Remediation.** Never bind the raw body. Persist an **explicit allow-list** of
client-settable fields; set server-controlled fields (`owner_id`, timestamps)
from the authenticated context only.

**Effort:** S. **Type:** code. **Refs:** CWE-915; OWASP Mass Assignment Cheat Sheet.

---

### [F-08] Weak randomness & hashing for API tokens 🟡 Medium

| | |
|---|---|
| **Severity** | Medium — CVSS 5.3 (`AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N`) |
| **Category** | OWASP A02:2021 (Cryptographic Failures) · CWE-330, CWE-327 |
| **Location** | `lib/tokens.ts:12,19` |
| **Status** | ✅ Fixed in `hardened` @ `772f644` |

**Description & impact.** API tokens are generated with `Math.random()` (not
cryptographically secure — predictable) and hashed with **MD5** (broken). A
motivated attacker can predict/brute-force tokens and forge API access.

**Evidence (static).**
```ts
token += Math.random().toString(16).slice(2, 6);
return createHash("md5").update(token).digest("hex");
```

**Remediation.** Generate tokens with `crypto.randomBytes` and hash with
SHA-256+ (the token is high-entropy, so a fast hash is fine; use argon2id/bcrypt
for *passwords*).

**Effort:** S. **Type:** code. **Refs:** CWE-330; CWE-327.

---

### [F-09] Insecure JWT: no expiry, unpinned algorithm, hardcoded secret 🟠 High

| | |
|---|---|
| **Severity** | High — CVSS 7.5 (`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N`) |
| **Category** | OWASP A02:2021 / A07:2021 · CWE-347, CWE-798 |
| **Location** | `lib/jwt.ts:6,17` |
| **Status** | ✅ Fixed in `hardened` @ `a727c38` |

**Description & impact.** Session JWTs are signed with **no expiry** (a leaked
token is valid forever) and the verify side does not pin the algorithm (exposure
to `alg` confusion). The signing secret is **hardcoded** as a fallback, so anyone
with the source can mint valid sessions for any user.

**Evidence (static).**
```ts
const JWT_SECRET = process.env.JWT_SECRET || "notevault-dev-secret"; // hardcoded
return jwt.sign(claims, JWT_SECRET);                                  // no expiry/alg
```

**Remediation.** Sign with `{ algorithm: "HS256", expiresIn: "1h" }`, verify with
an explicit `algorithms: ["HS256"]` allow-list, and load the secret from the
environment (fail closed). Rotate the exposed dev secret.

**Effort:** S. **Type:** code. **Refs:** CWE-347; JWT Best Practices (RFC 8725).

---

### [F-10] Wildcard CORS on the authenticated API 🟡 Medium

| | |
|---|---|
| **Severity** | Medium — CVSS 5.3 (`AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:L/A:N`) |
| **Category** | OWASP A05:2021 (Security Misconfiguration) · CWE-942 |
| **Location** | `lib/cors.ts:4` |
| **Status** | ✅ Fixed in `hardened` @ `01d6827` |

**Description & impact.** `Access-Control-Allow-Origin: *` is returned on the
authenticated API, allowing any website to script cross-origin requests against
it, broadening the blast radius of other flaws (e.g. CSRF, token leakage).

**Evidence (static).**
```ts
"Access-Control-Allow-Origin": "*",
```

**Remediation.** Reflect only an **allow-list** of trusted origins and set
`Vary: Origin`.

**Effort:** S. **Type:** code. **Refs:** CWE-942; OWASP CORS guidance.

---

### [F-11] No CSRF protection or rate limiting on state-changing/auth endpoints 🟡 Medium

| | |
|---|---|
| **Severity** | Medium — CVSS 6.5 (`AV:N/AC:L/PR:L/UI:R/S:U/C:N/I:H/A:N`) |
| **Category** | OWASP A01:2021 / A07:2021 · CWE-352, CWE-307 |
| **Location** | `app/api/notes/*`, `app/api/import/route.ts` (state-changing handlers) |
| **Status** | ✅ Fixed in `hardened` @ `35b3e8e` |

**Description & impact.** State-changing endpoints have no CSRF defence, and auth/
token endpoints have no rate limiting — enabling cross-site state changes and
credential brute-forcing.

**Remediation.** Enforce a same-origin (Origin-header) check on state-changing
requests (pair with `SameSite=strict` cookies) and add fixed-window rate
limiting (back with Redis/Upstash in production).

**Effort:** M. **Type:** code. **Refs:** CWE-352; CWE-307; OWASP CSRF Cheat Sheet.

---

### [F-12] Vulnerable dependency — `ejs@3.1.6` (template injection) 🔴 Critical

| | |
|---|---|
| **Severity** | Critical — CVSS 9.8 (per advisory) |
| **Category** | OWASP A06:2021 (Vulnerable & Outdated Components) · CWE-1395 |
| **Location** | `package.json` (`"ejs": "3.1.6"`); used by `app/api/render/route.ts` |
| **Status** | ✅ Fixed in `hardened` @ `f5a9b05` |

**Description & impact.** The pinned `ejs@3.1.6` has a known **critical** advisory
(GHSA-phwq-j96m-2c2q, template injection). Worse, the render endpoint passes a
**user-supplied template** into `ejs.render`, which is server-side template
injection (SSTI) → potential RCE.

**Evidence (static).**
```ts
const html = ejs.render(template, { note }); // template is attacker-controlled
```

**Remediation.** Upgrade to `ejs@3.1.10` **and** render with a **fixed**
server-side template using auto-escaped (`<%= %>`) interpolation — never render a
client-supplied template. Add Dependabot/`npm audit` to CI (done).

**Effort:** S. **Type:** dependency + code. **Refs:** GHSA-phwq-j96m-2c2q; CWE-1395.

---

## 4. Prioritized remediation roadmap

| Priority | Finding | Severity | Effort | Why now |
|---|---|---|---|---|
| **P0 — today** | F-01 leaked service-role key | Critical | S+ops | Full DB compromise; rotate + scrub history |
| **P0 — today** | F-12 ejs critical + SSTI | Critical | S | Known critical advisory + RCE path |
| **P1 — this week** | F-02 RLS off | High | M | Removes the safety net for all access control |
| **P1 — this week** | F-03 IDOR | High | M | Any user reads/edits any note |
| **P1 — this week** | F-04 admin authz UI-only | High | S | Mass PII disclosure / priv-esc |
| **P1 — this week** | F-07 mass assignment | High | S | Ownership/field tampering |
| **P2 — next** | F-05 SSRF | High | M | Internal/metadata access |
| **P2 — next** | F-06 stored XSS | High | S | Session theft via shared notes |
| **P2 — next** | F-09 insecure JWT | High | S | Forgeable / non-expiring sessions |
| **P3 — hardening** | F-08 weak crypto | Medium | S | Token predictability |
| **P3 — hardening** | F-10 wildcard CORS | Medium | S | Broadens blast radius |
| **P3 — hardening** | F-11 CSRF / rate limit | Medium | M | Cross-site actions / brute force |

**Quick wins (≤30 min each):** F-04, F-06, F-08, F-10.
**Structural (design-level):** F-02/F-03 (the access-control model), F-11.

---

## 5. Verification & re-test

Every fix is applied on the `hardened` branch, where the same CI security gate
(SAST + secret scan + dependency audit) runs **green**, versus **red** on
`vulnerable` — the before/after is reproducible from the Actions tab and the
`vulnerable → hardened` diff. A **re-review of your applied fixes** (against your
real codebase) is available as a separate, scoped engagement.

---

## 6. Appendix — reproducibility

- **SAST:** Semgrep `1.164.0`, rules in `.semgrep/custom-rules.yml` (each rule tagged with its finding id, OWASP category, and CWE).
- **Secrets:** gitleaks `v8.30.1`, config `.gitleaks.toml` (working-tree scan).
- **Dependencies:** `npm audit --omit=dev --audit-level=critical` + Trivy (informational).
- **CI:** `.github/workflows/security-audit.yml` — three gating jobs + a `gate-is-load-bearing` job; `make prove-red` asserts the gates actually fire.
- **Glossary:** *IDOR* — accessing another user's object by changing an id. *SSRF* — making the server fetch an attacker-chosen URL. *RLS* — Postgres Row-Level Security, per-row access policies. *SSTI* — server-side template injection.

*This report template is reusable: the section headings double as a blank
template for a real engagement. Findings here are a worked sample against the
demo app.*
