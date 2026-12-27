# Readiness Assessment

**Input assessed:** Backend, workers, WebSocket services, Docker, AWS, Redis, MongoDB, and project documentation  
**Target role(s):** Intern and SDE-1  
**Coverage:** Full non-frontend review; `frontend/` and `new-frontend/` were excluded  
**Confidence:** High — source code, manifests, Docker configuration, Git history, and test commands were inspected

## Technology ratings

| Technology | Core/Supporting | Observed | Target | Verdict | Evidence |
|---|---|---:|---:|---|---|
| JavaScript / Node.js | Core | L2 | Intern L3 / SDE-1 L3-L4 | Close | ES modules, async/await, separated modules, environment configuration; no TypeScript or consistently validated typed boundaries |
| Express backend | Core | L2 | Intern L2-L3 / SDE-1 L3 | Sufficient / Close | Resource routes, middleware, centralized error handler, authentication middleware, health endpoint; business logic is concentrated in controllers |
| REST API design | Core | L2 | Intern L2 / SDE-1 L3 | Sufficient / Close | Versioned `/api/v1` routes, resource URLs, pagination, common status codes; no OpenAPI, idempotency keys, or fully documented contracts |
| Node.js async/concurrency | Core | L2 | Intern L2 / SDE-1 L3 | Sufficient / Close | Separate workers, async database/S3 operations, streaming download; incomplete graceful shutdown and some blocking filesystem operations |
| MongoDB / Mongoose | Core | L2 | Intern L2 / SDE-1 L3 | Sufficient / Close | Schemas, references, validation, aggregation pipelines, pagination plugin, unique user fields; limited query indexes, transactions, and race-safe updates |
| Redis / caching | Supporting | L2 | Intern L1-L2 / SDE-1 L2-L3 | Sufficient / Close | Direct cache service, TTLs, key prefixes, scan-based invalidation, retry strategy, and fallback reads; invalidation is broad and untested |
| BullMQ / async jobs | Core | L2 | Intern L1 / SDE-1 L2 | Sufficient | Separate producer/consumer, exponential retries, small job payloads, database encoding status; no idempotent consumer, timeout, dead-letter, or queue monitoring policy |
| AWS S3 | Core | L2 | Intern L1-L2 / SDE-1 L2 | Sufficient | SDK usage, presigned upload URLs, direct uploads, S3 streaming, CDN URL transformation; no visible least-privilege IAM configuration |
| AWS ECS/Fargate | Supporting | L1-L2 | Intern L1-L2 / SDE-1 L2 | Close | `RunTaskCommand`, subnet/security-group configuration, Fargate launch type; public IP enabled, no infrastructure-as-code or task observability |
| Authentication/security | Core | L2 | Intern L2 / SDE-1 L3 | Sufficient / Insufficient | bcrypt, JWT access/refresh tokens, HTTP-only cookies, CORS, Helmet, rate limiting; worker route and WebSocket path lack adequate authorization |
| Error handling/resilience | Core | L2 | Intern L2 / SDE-1 L3 | Sufficient / Close | `ApiError`, centralized handler, async wrapper, timeouts, DB/Redis/BullMQ retries, watchdog; no idempotency, cleanup policy, circuit breakers, or failure-injection tests |
| Docker / Compose | Supporting | L1-L2 | Intern L2 / SDE-1 L3 | Close / Insufficient | Dockerfiles, Compose services, Redis dependency, resource limits; single-stage images, root containers, no health checks, and development commands in containers |
| Observability | Supporting | L2 | Intern L1 / SDE-1 L2 | Sufficient | Winston, Morgan request logs, worker logs, and health endpoint; no metrics, request IDs, queue-depth metrics, dashboards, or alerts |
| Testing | Supporting | L0 | Intern L1-L2 / SDE-1 L2-L3 | Insufficient | Backend `npm test` is a placeholder that exits with status 1; no test files, integration tests, queue tests, or CI test execution |
| Git / CI/CD | Supporting | L2 | Intern L2 / SDE-1 L2-L3 | Sufficient / Close | Meaningful commit history, `.gitignore`, README, feature-oriented commits; no CI pipeline, automated deployment, rollback, or release process |
| System design reasoning | Supporting | L2 | Intern L1 / SDE-1 L2-L3 | Sufficient / Close | README documents API, workers, S3, HLS, Redis, and asynchronous flow; limited trade-offs, capacity estimates, and failure analysis |

## What is strong

- You implemented a real distributed backend using Express, MongoDB, Redis, BullMQ, AWS S3, ECS/Fargate, FFmpeg, HLS, and WebSockets.
- The video pipeline shows systems thinking: direct-to-S3 signed uploads, asynchronous processing, separate workers, multiple resolutions, HLS playlists, progress events, and CDN URL transformation.
- Authentication includes bcrypt password hashing, access and refresh JWTs, HTTP-only cookies, refresh-token rotation, and route-level JWT protection.
- The project includes practical resilience mechanisms: request timeouts, centralized errors, Redis retries, database retries, BullMQ retries, watchdog timeouts, worker shutdown logic, and health checks.

## Gaps (prioritized)

1. **Security: unauthenticated internal worker endpoint and WebSocket access**

   - Why it matters: Attackers may submit arbitrary HLS metadata or subscribe to processing updates without authorization.
   - Evidence: `backend/src/routes/worker.routes.js` mounts the worker controller without `verifyJwt`; `backend/src/sockets/ws.js` accepts connections and subscriptions without authentication or per-video authorization.
   - Action: Protect the worker route with an internal service token or signed request, authenticate WebSocket connections, and verify video ownership/access.
   - Done when: Unauthorized HTTP and WebSocket requests are rejected, with tests proving one user cannot update or subscribe to another user’s private video.

2. **Testing: no automated backend or worker tests**

   - Why it matters: Authentication, signed uploads, queue retries, HLS processing, and ownership checks are unverified.
   - Action: Add Jest/Supertest tests for auth, ownership, signed-upload verification, worker authorization, API errors, queue payloads, and HLS metadata.
   - Done when: `npm test` passes and both success and failure paths are covered for the upload-to-processing flow.

3. **Queue reliability: no idempotency, timeout, or durable failure policy**

   - Why it matters: BullMQ retries may launch duplicate ECS tasks or produce duplicate uploads.
   - Action: Add deterministic job IDs, check encoding state before work, configure job timeouts, retain failed jobs, and record failure reasons in MongoDB.
   - Done when: Replaying a job does not duplicate processing, stuck jobs become visibly failed, and failed jobs can be retried deliberately.

4. **Database correctness and performance**

   - Why it matters: Search, pagination, watch history, likes, and ownership checks can degrade or race under real usage.
   - Action: Add query-aligned indexes, atomic update operators, transaction boundaries for multi-document writes, and realistic pagination tests.
   - Done when: `explain()` output is reviewed for main video queries and race scenarios are covered by tests.

5. **Container and deployment hardening**

   - Why it matters: Current containers are development-oriented and expose avoidable operational and security risk.
   - Action: Use multi-stage builds, pinned production images, non-root users, `npm ci --omit=dev`, health checks, and private networking where possible.
   - Done when: Production images contain no dev dependencies, run as non-root, expose health status, and use documented environment-specific configuration.

## Important correctness findings

- `backend/src/sockets/ws.js` subscribes to `video-progress:*`, while the ingestion worker publishes to `video:processor:${VIDEO_ID}`. The active Compose WebSocket service appears to listen to a different Redis channel than the worker publishes.
- `backend/src/sockets/ws.js` expects `{ action, videoId }`, while `ws-server/src/init.js` expects `{ type: "SUBSCRIBE_VIDEO", videoId }`. The project contains two incompatible WebSocket protocols.
- `ws-server/src/init.js` reads `req.headers.cookie?.accessToken`, but the HTTP `Cookie` header is a string and must be parsed before accessing cookies.
- `backend/src/db/index.js` starts a retrying `connect()` function but `connectDB()` does not await or return it. Startup can continue as if the database connected when it did not.
- `backend/src/controllers/worker.controller.js` returns HTTP `200` while constructing `ApiResponse(201, ...)`, creating an inconsistent response contract.
- `backend/Dockerfile` and `workers/videoProcessor/Dockerfile` use development-style installation/start commands and do not demonstrate production hardening.

## Verification questions

1. What prevents a BullMQ retry from launching two ECS tasks for the same `videoId`?
2. How would you authenticate the internal worker callback without exposing it publicly?
3. Why do the WebSocket Redis channel names and subscription message formats disagree?
4. Which MongoDB indexes support published-video search and pagination?
5. What happens if the API crashes after creating the video document but before generating both signed URLs?

## Overall verdict

- **Intern:** **Nearly ready**, based on solid Node/Express fundamentals, real MongoDB/Redis/AWS usage, authentication, queue processing, and a distributed video pipeline. Testing and exposed internal interfaces are the main blockers.
- **SDE-1:** **Not yet**, based on serious security gaps, incompatible realtime implementations, no automated tests, weak queue idempotency, and development-oriented container/deployment practices.

**Not assessed:** frontend, TypeScript, SQL databases, Kafka, Kubernetes, CI pipeline implementation, infrastructure-as-code, distributed tracing, metrics/alerts, formal threat model, DSA, OS fundamentals, DBMS theory, networking theory, API/OpenAPI documentation, load testing, chaos testing
