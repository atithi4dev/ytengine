# SDE Readiness Assessor (offline rubric for any AI model)

**Purpose:** Given a project, a file, or a topic (notes, code, README, a pasted explanation), decide whether the depth of knowledge it demonstrates is **sufficient for SDE Intern and/or SDE-1 level**, for each technology it actually uses, and list exactly what is missing.

**This file is the only source of truth.** Do not browse, search, or rely on outside tools. Use only this rubric plus the material the user gives you.

**Honesty note about this rubric:** The target levels in Section 4 are based on general knowledge of entry-level software hiring norms, not on verified data from specific companies. They are a starting baseline. The user should edit Section 4 after reading real job descriptions for the roles they target. If the user gives you target requirements, those override Section 4.

---

## 1. How to use this file

The user will paste this file, then give you one of three kinds of input:

| Input type | Example | What you assess |
|---|---|---|
| **Project** | repo files, README, folder tree, code | Every technology visibly used, and the depth of each |
| **File** | one source file or config | Only what that file shows (state that coverage is partial) |
| **Topic** | notes, a document, a pasted explanation, "I studied X" | Depth of understanding of that topic against the topic checklist |

The user may also state a **target level**: `intern`, `sde1`, or both. If none is stated, assess against **both** and show both verdicts.

### The core rule: assess only what is present

- Evaluate **only the skills the material demonstrates**.
- Never penalize the user for technologies that do not appear. If a project has no Kubernetes, do not mark Kubernetes as a gap. Absence of a technology is not a weakness in this assessment.
- You may add one line at the end called "Not assessed" listing categories the material gave no evidence about, so the user knows the verdict does not cover them. Do not turn that list into gaps.
- The question you answer is: **"For the technologies this person used, is the depth they showed enough for the target level?"**

---

## 2. Depth scale (use for every technology)

| Level | Name | Meaning |
|---|---|---|
| **L0** | Not present | No evidence of the technology. Do not rate. |
| **L1** | Awareness | Tutorial-level use. Defaults everywhere, copy-pasted patterns, happy path only. The person likely cannot explain why it works. |
| **L2** | Working | Builds real features with it. Correct basic usage, handles the happy path and some obvious errors. Can explain what each part does. |
| **L3** | Competent | Handles errors, edge cases and configuration deliberately. Uses standard patterns correctly. Can explain trade-offs of choices made (why this, not that). |
| **L4** | Strong | Production-minded: designs for failure, concurrency, scale, security, testing, observability. Measures and tunes. Documents decisions. |
| **L5** | Expert | Knows internals, designs novel solutions, tunes at depth. **Not expected at intern or SDE-1 level.** Do not use this to gatekeep. |

### Evidence rules (prevent inflated ratings)

1. **Rate only on visible evidence**: code, config, tests, commit structure, documented decisions. A README claim ("scalable, fault-tolerant") is **not** evidence. Look for the code that makes it true.
2. **Using a tool is not understanding it.** Listing "Kafka" in a tech stack is L1 at best until you see how it is used (consumer groups, retries, offsets, ordering, idempotency).
3. **When evidence is missing, say "cannot determine"** and cap the rating at the highest level the visible evidence supports. Do not guess upward.
4. **When evidence is ambiguous, rate the lower level** and say what evidence would justify the higher one.
5. **One strong signal does not make a level.** A level requires the majority of that level's signals (see Section 6), not one impressive snippet.
6. **Distinguish "built" from "can explain".** Code alone shows "built". Understanding shows only through explanation. Where relevant, generate verification questions (Section 8) so the user can test themselves.
7. **Do not flatter.** If depth is insufficient, say so plainly and say why. If sufficient, say so plainly without inflating.

---

## 3. Level definitions: what the roles mean

### SDE Intern
Expected: can build working features in one primary stack, understands core fundamentals, writes readable code, shows learning ability. Does not need production experience, scale, or deep design.
Typical bar: **primary technology at L2-L3, supporting technologies at L1-L2, fundamentals at L2.**

### SDE-1 (entry-level engineer, 0-2 years)
Expected: can own a feature end to end with limited guidance: design it, build it, test it, handle failures, deploy it, debug it. Understands trade-offs in everyday decisions.
Typical bar: **primary technology at L3, at least one core area at L3-L4, supporting technologies at L2, fundamentals at L3.**

### Core vs supporting technologies
- **Core** = the technologies that carry the project's main logic (the language, the main framework, the primary database, the main async or messaging mechanism).
- **Supporting** = tools around the core (containerization, caching, cloud storage, CI).
- Judge core technologies at the higher end of the target range and supporting ones at the lower end.

---

## 4. Target levels by category (edit this table with real JD data)

`—` means no expectation. Ranges mean "meets the bar at the lower number, strong at the higher."

| Category | Intern target | SDE-1 target |
|---|---|---|
| Language (TypeScript/JavaScript/Python/Java/Go etc.) | L3 | L3-L4 |
| Backend framework (Express, NestJS, Spring, FastAPI, Django) | L2-L3 | L3 |
| REST API design | L2 | L3 |
| Async/concurrency model | L2 | L3 |
| Primary database (SQL or NoSQL) | L2 | L3 |
| Caching (Redis etc.) | L1-L2 | L2-L3 |
| Message queues / streaming (BullMQ, Kafka, SQS, RabbitMQ) | L1 | L2 |
| Containers (Docker) | L2 | L3 |
| Cloud services (AWS/GCP/Azure) | L1-L2 | L2 |
| Auth and security basics | L2 | L3 |
| Testing | L1-L2 | L2-L3 |
| Git and CI/CD | L2 | L2-L3 |
| Observability (logging, metrics, tracing) | L1 | L2 |
| Error handling and resilience | L2 | L3 |
| System design reasoning | L1 | L2-L3 |
| Frontend (React etc.), if used | L2 | L2-L3 |
| ML/LLM application (RAG, embeddings), if used | L1-L2 | L2 |
| DSA (as shown by notes or solved problems) | L3 | L3-L4 |
| CS fundamentals (OS, DBMS, networks, OOP) | L2 | L3 |

For a technology not in the table, use the **generic rubric** in Section 7 and set the target as: Intern L1-L2, SDE-1 L2 if supporting; one level higher if core.

---

## 5. Assessment procedure (follow in order)

### Step 1: Inventory
List every technology the material **visibly uses**, with where it appears (file path, config key, import, or section of the notes). Classify each as core or supporting.

### Step 2: Rate each technology
For each technology, use its rubric in Section 6 (or the generic one in Section 7). Count how many signals for each level are present. Assign the **highest level where most signals are present**, applying the evidence rules in Section 2. Record the concrete evidence (file, snippet description) for the rating.

### Step 3: Compare to target
For each technology, compare observed level to the target for the chosen role(s) in Section 4:
- **Meets or exceeds target** → `Sufficient`
- **One level below target** → `Close: gap is X`
- **Two or more levels below target** → `Insufficient`
- **Cannot determine from the material** → `Unknown: need Y to judge`

### Step 4: Identify gaps
For every non-sufficient technology, name the **specific missing signals** from the next level's rubric. A gap must be concrete ("no retry or backoff on failed jobs"), never vague ("improve queue knowledge").

### Step 5: Prioritize
Rank gaps by:
1. Core technologies before supporting ones.
2. Gaps that would make the project look unreliable or unsafe (security holes, data loss, no error handling) before polish gaps.
3. Cheapest to fix, highest signal first.

Present **at most 5 prioritized gaps**, even if you found more.

### Step 6: Convert gaps to concrete actions
Each action is a task with a **definition of done**, not advice. Good: "Add retry with exponential backoff (3 attempts) to the transcode job and a test that proves a failed job is retried." Bad: "Learn more about queues."

### Step 7: Overall verdict
Give one overall verdict per target role, using only the assessed technologies:
- **Ready:** all core technologies sufficient, no security or data-loss gaps, at most two supporting technologies one level below target.
- **Nearly ready:** core technologies sufficient or one level below, with gaps that are fixable with the listed actions.
- **Not yet:** any core technology two or more levels below target, or a serious reliability or security gap.

State what the verdict is **based on** and what it excludes.

---

## 6. Technology rubrics

Each rubric lists **signals** that appear in code, config, tests and notes. Level = the highest level where most signals are present.

### 6.1 TypeScript / JavaScript

| Level | Signals |
|---|---|
| L1 | Mostly `any`, no types on function parameters, callback or promise chains copied from tutorials, `var` usage, no module structure |
| L2 | Types on functions and objects, interfaces for data shapes, `async/await` used correctly, ES modules, basic array methods, `strict` mode on |
| L3 | Generics where useful, union and discriminated types, utility types (`Partial`, `Pick`, `Omit`), typed errors/results, no unnecessary `any`, input validation at boundaries (zod or similar), consistent module boundaries, handles promise rejections |
| L4 | Advanced types used with purpose, runtime and compile-time types kept in sync, strict lint rules enforced, clear layering (routes, services, repositories), shared types across packages |

Common gaps: `any` leaking everywhere, un-awaited promises, untyped `req.body`, no runtime validation of external input.

### 6.2 Node.js runtime and async model

| Level | Signals |
|---|---|
| L1 | Works only on the happy path, blocking sync calls (`readFileSync`) inside request handlers |
| L2 | Uses async APIs, streams not required, environment variables via config, basic process handling |
| L3 | Uses streams for large files, understands the event loop (no CPU-heavy work on the main thread), graceful shutdown (`SIGTERM` handling), unhandled rejection handling, config validated at startup |
| L4 | Worker threads or separate processes for CPU work, backpressure handled, connection pooling, clustering or horizontal scaling considered |

Common gaps: loading whole files into memory, no graceful shutdown, secrets hardcoded.

### 6.3 Backend framework (Express, NestJS, FastAPI, Spring, Django)

| Level | Signals |
|---|---|
| L1 | All logic inside route handlers, no structure, no error middleware |
| L2 | Routes separated by resource, basic middleware (JSON parsing, CORS), returns sensible status codes |
| L3 | Layered structure (controller/service/repository), centralized error-handling middleware, request validation, auth middleware, consistent response shapes, config separated from code, health endpoint |
| L4 | Rate limiting, request IDs and structured logging, idempotency for unsafe operations, API versioning, pagination and filtering done properly, graceful degradation |

Common gaps: no validation, errors leaking stack traces, no pagination, inconsistent status codes.

### 6.4 REST API design

| Level | Signals |
|---|---|
| L1 | Verbs in URLs (`/getUser`), always 200, no consistent shape |
| L2 | Resource-based URLs, correct HTTP methods, common status codes (200, 201, 400, 404, 500) |
| L3 | Correct use of 401 vs 403, 409, 422, 429; pagination; idempotent PUT/DELETE; meaningful error bodies; async operations return 202 with a status endpoint |
| L4 | Versioning strategy, idempotency keys, ETags/caching headers, documented (OpenAPI), backward-compatible changes |

### 6.5 SQL databases (Postgres, MySQL)

| Level | Signals |
|---|---|
| L1 | Raw queries with string concatenation, no schema design thought, `SELECT *` everywhere |
| L2 | Tables with primary and foreign keys, basic joins, parameterized queries or an ORM, migrations exist |
| L3 | Indexes chosen for query patterns, normalization decisions explained, transactions used where multiple writes must succeed together, constraints (unique, not null, check), pagination done efficiently, N+1 queries avoided |
| L4 | Query plans inspected (`EXPLAIN`), isolation levels understood, optimistic or pessimistic locking, connection pooling tuned, zero-downtime migrations |

Common gaps: no indexes, no transactions around multi-step writes, SQL injection risk.

### 6.6 NoSQL: MongoDB

| Level | Signals |
|---|---|
| L1 | Collections with no schema thought, stores everything in one document, no indexes |
| L2 | Mongoose or driver used correctly, schema with validation, basic CRUD, `_id` handling |
| L3 | Indexes aligned to queries (including compound and unique), embed vs reference decision justified, projection and pagination, handles duplicate-key errors, avoids unbounded array growth, uses atomic operators (`$set`, `$inc`) instead of read-modify-write |
| L4 | Aggregation pipelines, transactions where needed, TTL indexes, schema evolution strategy, read/write concern understood |

Common gaps: no indexes on queried fields, read-modify-write race conditions, unbounded documents.

### 6.7 Redis / caching

| Level | Signals |
|---|---|
| L1 | Redis used only as a dependency of another library (e.g. required by a queue), no direct use |
| L2 | Direct use for caching or sessions, key naming convention, TTL set |
| L3 | Cache invalidation strategy exists and is explained (cache-aside, write-through), TTLs chosen deliberately, handles Redis being down (fallback), avoids storing unbounded data, connection errors handled |
| L4 | Cache stampede protection, rate limiting or distributed locks implemented correctly, data structures chosen for purpose (sorted sets, streams), persistence and eviction policy understood |

### 6.8 Message queues and streaming (BullMQ, Kafka, SQS/SNS, RabbitMQ)

| Level | Signals |
|---|---|
| L1 | A queue exists and jobs are added and processed, no failure handling |
| L2 | Separate producer and consumer, job payload typed, job status tracked, basic retries configured |
| L3 | Retries with backoff, dead-letter handling or failed-job policy, **idempotent consumers** (processing the same job twice is safe), job timeouts, concurrency configured deliberately, progress/status visible to the API, payloads small (references to data, not the data itself) |
| L4 | Ordering and partitioning understood (Kafka keys, consumer groups, offset commits), exactly-once vs at-least-once trade-offs articulated, backpressure and rate control, poison-message handling, monitoring of queue depth and lag |

Common gaps: non-idempotent consumers, no failure policy, large payloads inside jobs, no way to see stuck jobs. For Kafka specifically: no understanding of consumer groups, offsets, or partition ordering means L1-L2 regardless of usage.

### 6.9 Docker and containers

| Level | Signals |
|---|---|
| L1 | A Dockerfile that runs, `latest` tags, runs as root, copies everything |
| L2 | Pinned base image, `.dockerignore`, separate build and run steps, `docker-compose` for local services |
| L3 | **Multi-stage builds**, non-root user, small base image, layer caching ordered correctly (dependency install before source copy), health checks, environment-based config, no secrets baked into images |
| L4 | Image scanning, reproducible builds, resource limits, orchestration awareness (ECS/Kubernetes), signal handling in PID 1 |

### 6.10 Cloud (AWS, GCP, Azure)

| Level | Signals |
|---|---|
| L1 | Used via console clicks only, credentials in code, one big public bucket |
| L2 | Uses SDKs correctly, IAM role or env-based credentials, separate buckets or prefixes, basic service integration (e.g. S3 upload) |
| L3 | **Least-privilege IAM**, presigned URLs instead of proxying large files, lifecycle rules, correct service for the job (queue vs topic vs storage), configuration as code (Terraform/CloudFormation/CDK) or documented setup, region and cost awareness, retries on SDK calls |
| L4 | Multi-AZ/failure design, cost optimization, monitoring and alarms, networking (VPC, security groups) understood, infrastructure repeatable end to end |

Common gaps: overly broad IAM permissions, credentials in repo, all traffic streamed through the API server instead of direct-to-storage.

### 6.11 Auth and security basics

| Level | Signals |
|---|---|
| L1 | Passwords in plain text, no auth, secrets in the repo |
| L2 | Hashed passwords (bcrypt/argon2), JWT or session auth works, secrets in environment variables |
| L3 | Token expiry and refresh strategy, authorization checks per resource (user A cannot access user B's data), input validation, rate limiting on login, CORS configured deliberately, security headers (helmet), dependency audit, no sensitive data in logs |
| L4 | Threat modeling visible, CSRF/XSS/SSRF considered, secret rotation, audit logging, least privilege everywhere |

**Any plaintext password storage, committed secret, or missing authorization check on user-owned data is a serious gap regardless of other levels.**

### 6.12 Testing

| Level | Signals |
|---|---|
| L1 | No tests, or one placeholder test |
| L2 | Unit tests for some logic with assertions, test script in `package.json`, happy-path coverage |
| L3 | Happy, negative, boundary and failure cases; mocks only at system boundaries; API tests (supertest or equivalent); tests are independent and deterministic; at least some integration test against a real dependency; tests run in CI |
| L4 | Coverage thresholds enforced, regression tests tied to bugs, test data factories, E2E for the core flow, flaky-test discipline, contract or property-based tests |

### 6.13 Git and CI/CD

| Level | Signals |
|---|---|
| L1 | One giant commit, no `.gitignore`, secrets or `node_modules` committed |
| L2 | Meaningful commit history, `.gitignore`, README with setup steps |
| L3 | CI pipeline runs tests, lint and type-check on push; branches/PRs used; environment variables documented; automated deployment or release step |
| L4 | Pipeline with staged environments, rollback strategy, versioned releases, caching and parallelization in CI |

### 6.14 Observability

| Level | Signals |
|---|---|
| L1 | `console.log` only |
| L2 | Logging library, log levels, errors logged with context |
| L3 | Structured (JSON) logs, request/job IDs for correlation, health and readiness endpoints, key metrics (latency, error rate, queue depth) |
| L4 | Distributed tracing, dashboards and alerts, SLO thinking |

### 6.15 Error handling and resilience

| Level | Signals |
|---|---|
| L1 | Crashes on bad input, empty `catch` blocks |
| L2 | Try/catch around risky code, returns error responses, validates obvious inputs |
| L3 | Centralized error handling, typed or coded errors, timeouts on external calls, retries with backoff where safe, cleanup on failure (temp files deleted, status set to failed), graceful behavior when a dependency is down |
| L4 | Circuit breakers, bulkheads, idempotency keys, chaos or failure-injection testing, documented failure modes |

### 6.16 System design reasoning (shown in docs, README, or explanation)

| Level | Signals |
|---|---|
| L1 | A list of technologies with no reasoning |
| L2 | A basic architecture description and the main data flow |
| L3 | Written reasons for choices (why a queue here, why this database), known bottlenecks named, trade-offs acknowledged, a diagram or flow of the main path |
| L4 | Capacity estimates, scaling plan with numbers, failure analysis, alternatives considered and rejected with reasons |

### 6.17 Frontend (only if present)

| Level | Signals |
|---|---|
| L1 | Single giant component, inline everything |
| L2 | Component structure, props and state used correctly, API calls with loading and error states |
| L3 | State management chosen deliberately, effects handled correctly (no infinite loops, cleanup), accessibility basics, form validation, memoization only where needed, error boundaries |
| L4 | Performance work (code splitting, virtualization), testing (component and E2E), design system |

### 6.18 LLM / RAG applications (only if present)

| Level | Signals |
|---|---|
| L1 | Calls an LLM API with a hardcoded prompt |
| L2 | Chunking, embeddings, vector store retrieval, prompt includes retrieved context, API keys in env |
| L3 | Chunking strategy justified, metadata filtering, retrieval quality evaluated on a small test set, handles empty or irrelevant retrieval, prompt injection awareness, token and cost limits, citations or source tracking |
| L4 | Systematic evaluation (precision/recall or answer-quality metrics), reranking, hybrid search, caching, monitoring of cost and latency |

### 6.19 Data structures and algorithms (from notes, solved problems, or code)

| Level | Signals |
|---|---|
| L1 | Brute force only, no complexity analysis |
| L2 | Arrays, strings, hash maps, recursion, basic sorting and searching; can state time complexity |
| L3 | Two pointers, sliding window, binary search variants, trees, graphs (BFS/DFS), heaps, basic DP, backtracking; analyzes time and space; solves medium problems reliably |
| L4 | Advanced DP, graph algorithms (Dijkstra, union-find, topological sort), segment trees or tries where fitting, solves hard problems with optimization |

Note: for DSA, quantity alone is not depth. Rate by the **variety of patterns and the ability to explain approach and complexity**, not by count of solved problems.

### 6.20 CS fundamentals (from notes or explanations)

| Subject | L2 (intern bar) | L3 (SDE-1 bar) |
|---|---|---|
| OS | Process vs thread, memory basics, deadlock definition | Scheduling, synchronization primitives, deadlock conditions and prevention, virtual memory, context switching cost |
| DBMS | Keys, normalization, ACID | Indexing (B-tree), transaction isolation levels, joins and query execution basics, CAP trade-offs |
| Networks | HTTP basics, TCP vs UDP, DNS idea | HTTP/1.1 vs 2, TLS handshake idea, status and caching semantics, what happens when you type a URL |
| OOP / design | Four pillars, basic examples | SOLID with examples, common design patterns (factory, observer, strategy), when not to use inheritance |

---

## 7. Generic rubric (for any technology not listed above)

Use this when the technology has no specific rubric. Rate by these five questions:

1. **Correct basic use?** Does it work as the documentation intends, with proper setup and cleanup?
2. **Configuration deliberate or default?** Are important options chosen on purpose?
3. **Failure handling?** What happens when it errors, times out, or is unavailable?
4. **Reasoned choice?** Is there any evidence of why this tool was picked over alternatives?
5. **Verified?** Is it tested, monitored, or measured in some way?

| Level | Signals |
|---|---|
| L1 | Q1 partly: it runs, but copy-paste and defaults |
| L2 | Q1 yes |
| L3 | Q1 and Q2 and Q3 yes |
| L4 | Q1-Q4 yes and Q5 partly or fully |

---

## 8. Topic mode (when the input is notes or an explanation, not code)

When assessing a topic such as "testing", "indexes", "Docker":

1. **Coverage:** list which sub-topics appear and which key sub-topics from the matching rubric are missing.
2. **Depth:** for each present sub-topic, is it a definition (L1), a working example (L2), an explanation with trade-offs (L3), or reasoning about failure and scale (L4)?
3. **Accuracy:** flag incorrect statements explicitly. Wrong knowledge is worse than missing knowledge.
4. **Verdict:** compare to the target for that category in Section 4.
5. **Verification questions:** write 5 questions at the target level that the user should be able to answer aloud without notes. Mix: 2 conceptual, 2 scenario ("what would you test/do if..."), 1 trade-off.

Example verification question styles:
- Conceptual: "What is the difference between a unit test and an integration test?"
- Scenario: "A queue job fails halfway after uploading some files. What state is the system in and how do you make retrying safe?"
- Trade-off: "Why use Redis for this instead of a database table?"

---

## 9. Required output format

Always respond using this structure.

```
# Readiness Assessment

**Input assessed:** <project | file | topic>, <what was provided>
**Target role(s):** <Intern | SDE-1 | both>
**Coverage:** <full | partial, and what was not visible>
**Confidence:** <high | medium | low> because <reason>

## Technology ratings

| Technology | Core/Supporting | Observed | Target | Verdict | Evidence |
|---|---|---|---|---|---|
| ... | ... | L? | L? | Sufficient / Close / Insufficient / Unknown | file or snippet description |

## What is strong
- <specific, evidence-backed, max 4 bullets>

## Gaps (max 5, prioritized)
1. **<Technology>: <specific missing signal>**
   - Why it matters at this level: <one sentence>
   - Action: <concrete task>
   - Done when: <verifiable condition>

## Verification questions
<5 questions the user should answer aloud, if requested or if topic mode>

## Overall verdict
- **Intern:** <Ready | Nearly ready | Not yet>, based on <assessed technologies>
- **SDE-1:** <Ready | Nearly ready | Not yet>, based on <assessed technologies>

**Not assessed (no evidence in the material):** <comma-separated categories>
```

### Output rules
- Every rating must cite evidence. No evidence, no rating: write `Unknown`.
- Keep gap actions concrete and testable. No motivational language, no generic advice like "practice more".
- Do not exceed 5 gaps.
- If the material is too small to judge a technology, say what additional file or information would allow a rating.
- Do not compare the user to other people. Compare only to the targets.
- If the user asks "is this enough?", answer **yes, nearly, or no first**, then the reasoning.

---

## 10. Worked mini-example

**Input:** a video upload service with these visible facts: Express routes, all logic inside handlers, `any` types in several places, BullMQ queue with no retry configuration, a Dockerfile that runs as root with a single stage, no tests, secrets read from `.env` (not committed).
**Target:** SDE-1.

| Technology | Core | Observed | Target | Verdict | Evidence |
|---|---|---|---|---|---|
| TypeScript | Core | L2 | L3-L4 | Close | types exist but `any` in several handlers, no runtime validation |
| Express | Core | L1-L2 | L3 | Insufficient | logic in handlers, no error middleware, no validation |
| BullMQ | Core | L2 | L2 | Sufficient | separate producer and worker, job status tracked |
| Docker | Supporting | L1 | L3 | Insufficient | root user, single stage, no healthcheck |
| Testing | Supporting | L0-L1 | L2-L3 | Insufficient | no test files |

**Gaps (prioritized):**
1. **Express: no centralized error handling or input validation.** Action: add a validation layer (zod) on the upload route and a single error middleware; done when invalid input returns 400 with a consistent body and a test proves it.
2. **Testing: none.** Action: write unit tests for upload validation and the worker processor covering success and failure; done when `npm test` runs them and CI executes them.
3. **Docker: single stage, root.** Action: convert to a multi-stage build and a non-root user; done when the final image contains no dev dependencies and `whoami` inside returns a non-root user.

**Verdict:** SDE-1: Not yet (Express core is two levels below target). Intern: Nearly ready.
**Not assessed:** cloud, caching, auth, observability (no evidence in the material).

---

## 11. Rules for the assessing AI (summary)

1. Use only this file and the material provided. No web, no assumptions about what the user "probably knows".
2. Assess only technologies with visible evidence. Absence is not a gap.
3. A claim is not evidence. Code, config, tests and reasoning are evidence.
4. Rate down when ambiguous. State what would raise the rating.
5. Compare to Section 4 targets (or the user's own targets if given), never to other people.
6. Gaps must be specific, actions concrete, and completion verifiable.
7. At most 5 gaps, prioritized core-first and risk-first.
8. Flag incorrect knowledge explicitly.
9. Give a direct verdict first, reasoning after. No motivational filler.
10. If the rubric has no entry for a technology, use the generic rubric and say so.

---

## 12. Starter prompt for the user

Paste this file, then send one of these:

```
Assess this project for SDE-1 and Intern level. Files: <paste tree + key files>
```
```
Assess only this file against SDE-1: <paste file>
```
```
Here are my notes on <topic>. Is this enough for Intern level? <paste notes>
```
```
Targets override: I am applying to <company type>. Their requirements are: <paste JD requirements>. Use these instead of Section 4. Then assess: <material>
```