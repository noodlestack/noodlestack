<!-- GENERATED FROM data/projects.yaml BY scripts/render-readme.mjs — DO NOT EDIT MANUALLY -->
<div align="center">

# Michael James G. Riambon

### Independent Software Builder · Philippines (UTC+8)

I build verified multi-agent developer tools, ledger-backed financial apps, and self-hosted creative web experiences.

<a href="https://github.com/noodlestack"><img src="https://img.shields.io/badge/GitHub-noodlestack-384DC5?style=flat-square&logo=github&logoColor=white" alt="GitHub: noodlestack" /></a>
<a href="https://www.linkedin.com/in/michael-james-riambon-15b6a1307/"><img src="https://img.shields.io/badge/LinkedIn-connect-F2694E?style=flat-square&logo=linkedin&logoColor=white" alt="Connect on LinkedIn" /></a>

<img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/profile-card-screenprint-v2.svg" width="100%" alt="Screen-printed builder card in cobalt, coral, and marigold, with an original pixel cat at a laptop." />

[Current focus](#current-focus) · [Featured projects](#featured-projects) · [Engineering principles](#engineering-principles) · [Contact](#collaboration-status--contact)

</div>

---

## Current focus

- **Now:** Reproducible verification harnesses for parallel AI coding agents (beehaven) and evidence-first financial systems (clearithm, KUVENTORY).
- **Availability:** Open to senior product/infrastructure engineering roles and selective OSS collaborations
- **Response window:** Within 24-48 hours (Mon-Fri, UTC+8)

## Featured projects

<table>
  <tr>
    <td align="center" width="33%">
      <a href="https://github.com/noodlestack/beehaven">
        <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/project-beehaven-screenprint-v2.svg" width="100%" alt="Beehaven — run coding agents in parallel, verify combined merges, and guard against test tampering." />
      </a>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/noodlestack/KUVENTORY">
        <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/project-kuventory-screenprint-v2.svg" width="100%" alt="KUVENTORY — web-based inventory, purchasing, costing, and POS ledger system for restaurants." />
      </a>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/noodlestack/Hoho.xo">
        <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/main/assets/project-hoho-screenprint-v2.svg" width="100%" alt="Hoho.xo — 3D ASCII holiday tree with scannable QR links, privacy controls, and 4K/video exports." />
      </a>
    </td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/noodlestack/beehaven"><strong>Beehaven</strong></a></td>
    <td align="center"><a href="https://github.com/noodlestack/KUVENTORY"><strong>KUVENTORY</strong></a></td>
    <td align="center"><a href="https://github.com/noodlestack/Hoho.xo"><strong>Hoho.xo</strong></a></td>
  </tr>
</table>

### [Beehaven](https://github.com/noodlestack/beehaven) · `active`

> Verification layer for parallel AI-written code catching passes-alone-fails-together conflicts and test tampering.

- **Problem:** Parallel coding agents edit disjoint files that merge cleanly textually yet break tests when combined, or quietly weaken tests and CI gates.
- **Technologies:** Rust, Tauri 2, React, SQLite FTS5, Git worktrees, MCP
- **Architecture:** Rust core engine (beehaven-core) drives speculative commit-tree testing, diff tamper guards, SHA-256 provenance hashing, CLI, 9-tool MCP server, and desktop cockpit.
- **Key decision:** Separates raw detection from verified status via typed VerificationFinding stages and pairs tamper rules with a benign-refactor heuristic.
- **Lessons learned:** Cross-file test splits require patch-wide assertion accounting to avoid false positives.
- **Next milestone:** Bounded pairwise combination minimization and PR check-run annotations.
- **Evidence:** 82 passing Rust tests (79 core + 1 semantic conflict benchmark + 2 tamper precision/recall/F1 >= 0.95 benchmarks), WCAG AA contrast checks, zero-warning clippy, and static cockpit Vercel/Netlify manifests.
- **Demo / Reference:** https://github.com/noodlestack/beehaven/releases

### [Clearithm](https://github.com/noodlestack/clearithm) · `active`

> Evidence-first invoice processing platform with integer minor-unit math and multi-axis confidence routing.

- **Problem:** AP pipelines using floating-point totals or single document-level confidence scores hide line-item errors, BEC bank swaps, and prompt-injection text.
- **Technologies:** TypeScript, Express 5, React 19, Gemini 4 Interactions API, Genkit, Vitest
- **Architecture:** Tenant-scoped Express API isolates uploads, sanitizes untrusted OCR text, reconciles line items in minor units, and logs SHA-256 audit trails.
- **Key decision:** Replaced floating-point totals with currency-aware integer minor units and blocked auto-approval whenever any critical field confidence falls below 0.85.
- **Lessons learned:** Tracking SHA-256 bank fingerprints per vendor catches silent remittance overrides without exposing raw account numbers.
- **Next milestone:** Multi-page table bounding-box overlays and ERP webhook export retries.
- **Evidence:** 12 passing Vitest/Supertest suites (minor-unit, tenant isolation, idempotency, benchmark assertions), Warm Archival Ledger UI pass, static preview fallback, and Vercel/Netlify deploy configs.
- **Demo / Reference:** https://github.com/noodlestack/clearithm#quickstart

### [KUVENTORY](https://github.com/noodlestack/KUVENTORY) · `active`

> Inventory, purchasing, recipe costing, and POS reconciliation built on an append-only multi-tenant ledger.

- **Problem:** Mutable restaurant stock totals lose movement history, allow race-condition negative stock, and blur theoretical versus actual food cost.
- **Technologies:** TypeScript, React 19, PostgreSQL, Supabase RLS, PL/pgSQL, Vitest
- **Architecture:** Immutable stock_ledger Postgres tables with row-locked idempotent RPCs back a pure TypeScript domain engine for FIFO/weighted-average costing and POS adapters.
- **Key decision:** Enforced ledger immutability via database triggers, moved currency math to BIGINT minor units, and quarantined negative-balance attempts.
- **Lessons learned:** Untracking local env files early and separating POS webhook normalization from core ledger tables prevents coupling and secret leaks.
- **Next milestone:** Live Postgres container test runner for SQL migration and RLS assertions in CI.
- **Evidence:** 8 Vitest suites validating 14 restaurant scenarios plus property-based ledger invariants, Warm Kitchen Ledger UI pass, oxlint, tsc, GitHub Pages build, and Vercel/Netlify configs.
- **Demo / Reference:** https://noodlestack.github.io/KUVENTORY/

### [Google AI Stack Hub](https://github.com/noodlestack/google-ai-hub) · `active`

> Unified starter hub, provider conformance layer, and CLI uniting 10 official Google AI & Gemini SDKs.

- **Problem:** Wiring ADK, A2A, LangExtract, Genkit, and python-genai from scratch causes config drift, secret leaks in logs, and untestable offline workflows.
- **Technologies:** Python 3.12, google-genai, google-adk, langextract, a2a-sdk, Pydantic, Typer
- **Architecture:** Minimal AIProvider protocol with GeminiProvider and deterministic MockProvider, honest capability matrix, secret-redacting HubSettings, and JSON-first CLI.
- **Key decision:** Built an offline MockProvider with simulated timeout/quota/auth/malformed faults rather than faking cloud parity across mismatched integrations.
- **Lessons learned:** Machine-readable --json outputs across doctor, validate, demo, and eval make zero-key CI verification deterministic.
- **Next milestone:** Automated Genkit TypeScript conformance parity tests in CI.
- **Evidence:** 33 passing pytest tests covering provider conformance, fault simulation, secret redaction, CLI JSON contracts, and 5/5 offline eval checks.
- **Demo / Reference:** https://github.com/noodlestack/google-ai-hub#try-it-in-10-seconds-no-api-key-required

### [Hoho.xo](https://github.com/noodlestack/Hoho.xo) · `maintained`

> 3D ASCII holiday world with WebGL2 instanced rendering, scannable QR morphs, and privacy-scoped letters.

- **Problem:** Anonymous note apps routinely leak message bodies in public JSON responses, break on XSS/BiDi inputs, or drain mobile batteries.
- **Technologies:** Python 3.12, FastAPI, Jinja2, WebGL2, Canvas 2D, Web Audio, Upstash Redis
- **Architecture:** FastAPI backend enforces strict CSP, input sanitization, 512B QR limits, and one-time reveal redaction; WebGL2 renderer pauses on hidden tabs and respects reduced motion.
- **Key decision:** Redacted one-time and sealed letters server-side prior to explicit reveal and kept audit events strictly metadata-only without storing raw IPs.
- **Lessons learned:** Documenting transport metadata limits explicitly avoids misleading anonymity claims.
- **Next milestone:** Automated Playwright visual snapshot checks for 2D fallback and mobile viewports.
- **Evidence:** 9 passing pytest security/privacy/QR tests, clean ruff lint, and verified JS syntax across renderer, audio, and export modules.
- **Demo / Reference:** https://hoho-xo.vercel.app

### [noodlestack Profile Hub](https://github.com/noodlestack/noodlestack) · `active`

> Machine-readable portfolio index generating and validating this GitHub profile README in CI.

- **Problem:** Hand-edited profile READMEs drift from actual project status, accumulate dead links, and omit verification evidence.
- **Technologies:** Node.js (built-in test runner), YAML metadata, SVG screenprint art, GitHub Actions
- **Architecture:** data/projects.yaml drives deterministic README generation (scripts/render-readme.mjs) and asset/alt-text/URL validation (scripts/validate-readme.mjs).
- **Key decision:** Kept tooling zero-dependency on Node built-ins so profile validation runs fast and deterministically in CI.
- **Lessons learned:** Treating profile claims like tested artifacts forces every summary metric to trace back to a real test run.
- **Next milestone:** Automated cross-repo release status badges pulled during weekly CI.
- **Evidence:** Zero-dependency node:test suite, README --check sync enforcement, and automated asset/link validation workflow.
- **Demo / Reference:** https://github.com/noodlestack

## Engineering principles

- Ledger and integer minor-unit correctness before UI polish.
- Reproducible benchmarks with benign controls over synthetic vanity scores.
- Explicit trust boundaries, row-level tenant isolation, and zero silent failures.
- Accessible, fast interfaces that degrade gracefully without external CDNs.

## Stack

- Rust (Cargo workspaces, Tokio, SQLite FTS5, Tauri 2)
- TypeScript (React 19, Vite, Express 5, Vitest, Zod)
- Python 3.12+ (FastAPI, Pydantic, Google ADK, LangExtract, pytest)
- PostgreSQL & Supabase Row-Level Security (PL/pgSQL)
- WebGL2 instanced rendering & Canvas 2D fallbacks

## Technical writing

- [Beehaven Threat Model & Verification Architecture](https://github.com/noodlestack/beehaven/blob/main/docs/THREAT_MODEL.md)
- [Clearithm ADR 0001: Integer Minor-Unit Accounting & Provenance](https://github.com/noodlestack/clearithm/blob/main/docs/ADR/0001-integer-minor-units-and-provenance.md)
- [KUVENTORY ADR 0001: Append-Only Stock Ledger & Multi-Tenant RLS](https://github.com/noodlestack/KUVENTORY/blob/main/docs/ADR/0001-append-only-ledger-and-rls.md)
- [Hoho.xo Privacy Architecture & Data Boundaries](https://github.com/noodlestack/Hoho.xo/blob/main/docs/PRIVACY_ARCHITECTURE.md)

## Open-source interests

- Multi-agent integration verification and test-tampering guards
- Accounting-grade event ledgers and Postgres RLS verification
- Offline provider conformance suites and deterministic evaluation harnesses
- Privacy-preserving creative web tools with self-hosted assets

## Contribution garden

<a href="https://github.com/noodlestack?tab=overview">
  <img src="https://raw.githubusercontent.com/noodlestack/noodlestack/output/contribution-garden-print.svg" width="100%" alt="Animated Cagayan Valley night garden in cobalt, coral, and marigold, with one flower for each week of GitHub activity and a pixel cat walking along the path." />
</a>

## Collaboration status & Contact

- **Collaboration:** Open to senior product/infrastructure engineering roles and selective OSS collaborations
- **Response window:** Within 24-48 hours (Mon-Fri, UTC+8)
- **GitHub:** https://github.com/noodlestack
- **LinkedIn:** https://www.linkedin.com/in/michael-james-riambon-15b6a1307/

## Accessibility and privacy

Interfaces follow non-color status cues (shape + text), keyboard-first navigation, and explicit privacy documentation with zero tracking analytics in this profile.
