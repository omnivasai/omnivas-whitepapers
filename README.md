# Omnivas Architecture White Papers

Technical architecture white papers and reproducible token-overhead benchmarks for **Omnivas** — a client-first, edge-grounded AI platform (`Local → Edge → GPU`) built to reduce avoidable reasoning-token consumption, improve deterministic verification, and support crypto-agile post-quantum security.

- **Live Platform:** [https://omnivas.ai](https://omnivas.ai)
- **Omnivas Code:** [https://omnivas.ai/omnicode](https://omnivas.ai/omnicode)

---

## Verify It Yourself (Token-Overhead Benchmark)

Modern reasoning LLMs routinely expend hundreds to thousands of input, hidden thinking, and output tokens on deterministic math and algebra prompts that require no GPU inference at all.

You can test the exact 10-prompt suite in [`benchmarks/prompts.json`](./benchmarks/prompts.json) two ways:
1. **Verify locally on [omnivas.ai](https://omnivas.ai):** Open browser DevTools → **Network** tab, paste any prompt below, and confirm **0 cloud LLM API requests** are made.
2. **Measure your own cloud LLM API:** Run the zero-dependency script in [`benchmarks/measure_reasoning_tokens.mjs`](./benchmarks/measure_reasoning_tokens.mjs) with your own API key:

```bash
# Preview the 10-prompt deterministic suite (no API key required)
node benchmarks/measure_reasoning_tokens.mjs --dry-run

# Measure token usage on your own OpenAI, Gemini, or Anthropic API key
OPENAI_API_KEY=sk-... node benchmarks/measure_reasoning_tokens.mjs --provider openai --model o3-mini
GEMINI_API_KEY=AIza... node benchmarks/measure_reasoning_tokens.mjs --provider gemini --model gemini-2.5-pro
ANTHROPIC_API_KEY=sk-... node benchmarks/measure_reasoning_tokens.mjs --provider anthropic --model claude-sonnet-4-20250514
```

| Category | Example Prompt | Expected Exact Answer | Cloud LLM API Calls (Omnivas Local Tier) |
|----------|----------------|-----------------------|------------------------------------------|
| Quadratic | `Solve 2x^2 + 5x - 3 = 0` | `x = 0.5, x = -3` | `0` (handled locally) |
| Arithmetic | `Calculate (17 * 24) + (89 * 89)` | `8329` | `0` (handled locally) |
| Linear | `Solve 4x + 12 = 36` | `x = 6` | `0` (handled locally) |
| Open-ended | Essays, synthesis, multi-file reasoning | Escalated to Edge / GPU | Standard LLM inference |

---

## Architecture Overview

Most AI applications route every prompt—including deterministic arithmetic, algebra, schema checks, and structured validation—straight to centralized cloud GPUs. Omnivas shifts the order of operations so deterministic work runs locally on the user's device first, escalates to Edge CPU pre-processing when needed, and reserves cloud GPU inference for open-ended generative reasoning:

```text
User Prompt / Request
        │
        ▼
┌──────────────────────────────────────────┐
│  1. Local Client Tier (Browser / Device) │
│  • Deterministic AST pre-solver          │
│  • Local caching & verification          │
└───────────────────┬──────────────────────┘
                    │  Solved locally → No cloud GPU round-trip
                    ▼  Needs edge / generative reasoning
┌──────────────────────────────────────────┐
│  2. Edge CPU Tier                        │
│  • Neuro-symbolic fast-paths & routing   │
│  • Bounded-authority verification gate   │
└───────────────────┬──────────────────────┘
                    │
                    ▼  Only when generative reasoning is required
┌──────────────────────────────────────────┐
│  3. Cloud GPU / LLM Tier                 │
│  • Grounded, tightly scoped inference    │
└──────────────────────────────────────────┘
```

---

## White Papers

| # | White Paper | Pages | Focus |
|---|-------------|-------|-------|
| 1 | [Omnivas Core Architecture: Scaling AI With Less Data-Center, GPU & Electricity Load](./papers/Omnivas_Core_Architecture_Whitepaper.pdf) | 14 | Client-first (`Local → Edge → GPU`) execution using browser V8, CPython WASM, local caching, and edge pre-processing to reduce avoidable GPU, power, and cooling load. |
| 2 | [Omnivas API: Edge CPU Neuro-Symbolic Fast-Paths & Enterprise Token Economics](./papers/Omnivas_API_Zero_GPU_Fast_Paths_Whitepaper.pdf) | 12 | Save more tokens and burn less GPU by intercepting deterministic workloads on Edge CPU fast-paths before frontier LLM inference. |
| 3 | [Omnivas Core Governance: Formal Verification & Bounded Model Authority](./papers/Omnivas_Formal_Verification_Bounded_LLM_Whitepaper.pdf) | 12 | Separating probabilistic language generation from deterministic verification and bounded execution authority in high-assurance workflows. |
| 4 | [Omnivas Code & Post-Quantum Legacy Overlay](./papers/Omnivas_Code_PQC_Legacy_Overlay_Whitepaper.pdf) | 16 | Architecture for **Omnivas Code** and incremental post-quantum security overlays for existing enterprise and legacy software estates. |
| 5 | [Omnivas Crypto-Agile Post-Quantum Security & AI Cyber Defense](./papers/Omnivas_Crypto_Agile_PQC_Cyber_Whitepaper.pdf) | 12 | Protect systems today and transition to post-quantum cryptography (including hybrid `X25519MLKEM768` TLS 1.3) without rebuilding legacy infrastructure from scratch. |

---

## Notice

These papers and benchmark utilities are published for technical review, engineering evaluation, and reference. Omnivas architectures and methods described herein are subject to pending U.S. patent applications. All rights reserved.
