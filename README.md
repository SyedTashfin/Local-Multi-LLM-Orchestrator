# CouncilRun

[![CI](https://github.com/SyedTashfin/Local-Multi-LLM-Orchestrator/actions/workflows/ci.yml/badge.svg)](https://github.com/SyedTashfin/Local-Multi-LLM-Orchestrator/actions/workflows/ci.yml)

When answers from a single local language model are uncertain, teams may want to
compare alternatives without sending their prompts to a cloud provider. CouncilRun is a local research prototype that collects independent answers, ranks
them through anonymized peer review, and synthesizes a final answer. It records
the individual decisions and latency so the workflow can be inspected afterward.

[45-second recorded demo](docs/images/recorded/local-multi-llm-recorded-demo.mp4) ·
[Transcript](docs/images/recorded/local-multi-llm-recorded-demo.vtt) ·
[Case study](https://syedtashfin.com/case-studies/llm-council-local-multi-llm-orchestrator)

![A recorded local run showing the synthesis](docs/images/recorded/03-synthesis.png)

The demo was recorded under the earlier LLM Council name using three Ollama models (`qwen2.5:3b-instruct`,
`llama3.2:1b`, `gemma2:2b`) on a simulated service-latency scenario. It does
not establish that a council is more accurate or faster than a single model.

## Architecture

```text
React UI -> Express orchestrator -> three independent model workers (Ollama)
                   |                         | answer, anonymized review
                   +-> SQLite run history   |
                   +-> chairman (Ollama) <---+
                            final synthesis
```

Workers validate model outputs with Zod; the orchestrator tracks heartbeat,
anonymizes peer answers, aggregates rankings and records results. Partial
member failure is tolerated when at least two answers remain. A multi-stage
run can increase latency; the UI exposes that trade-off rather than hiding it.

## Engineering decisions

| Choice | Why | Trade-off |
| --- | --- | --- |
| Local Ollama workers | Keep prompts and model execution on the user's own infrastructure. | Hardware limits model size, throughput and concurrency. |
| Independent answers, blind peer review, then synthesis | Inspect disagreements and the reasons for the final response rather than trust one opaque answer. | Extra inference stages increase latency and agreement can still be wrong. |
| Zod contracts at each boundary | Reject malformed structured output before passing it on. | Valid structure does not prove a claim is correct. |
| SQLite history and loopback defaults | Simple reproducibility without a cloud database or exposed service. | Single-instance state; no multi-tenant access control or high availability. |

## Run locally

Requires Node.js 22.12+ (CI uses 22.24.0), npm, Ollama and enough RAM for the selected models.

```bash
git clone https://github.com/SyedTashfin/Local-Multi-LLM-Orchestrator.git
cd Local-Multi-LLM-Orchestrator
npm ci
npm --prefix orchestrator ci
npm --prefix chairman ci
npm --prefix ui ci
cp .env.example .env
cp orchestrator/.env.example orchestrator/.env
cp chairman/.env.example chairman/.env
cp ui/.env.example ui/.env
ollama pull qwen2.5:3b-instruct
ollama pull llama3.2:1b
ollama pull gemma2:2b
./scripts/run_all_local.sh
```

Open [localhost:5173](http://localhost:5173). To stop services started by the
script, run `./scripts/stop_all_local.sh`. Model downloads are optional for the
offline CI checks, but required to run live inference.

## Verify the code

CI installs locked dependencies, builds the four packages, runs unit and
schema-contract tests, checks the native SQLite dependency and shell syntax, and fails on high or critical npm advisories. No Ollama models or credentials are required by those checks.

```bash
npm test
npm --prefix orchestrator test
npm --prefix chairman test
npm --prefix ui run build
```

The existing Playwright end-to-end test needs live local services; see the
[engineering reference](docs/engineering-reference.md#testing-and-verification).
See [API contracts and implementation details](docs/engineering-reference.md) and
[LAN setup](deploy/README.md) for more.

## Scope and security

This is a solo local research prototype. It is not a production SaaS.
The services listen on loopback by default, lack authentication, and retain
run history locally in SQLite unless disabled. Do not expose them publicly.
Peer consensus is not a correctness guarantee, and the model quality depends
on installed models and hardware. See [SECURITY.md](SECURITY.md).
