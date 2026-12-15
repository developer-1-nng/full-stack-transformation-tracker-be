var NOTES = [];
(function () {
    const A = (c, t, n, a, x) => NOTES.push({ c: c, t: t, n: n, a: a, x: x });

    /* ---------- Core Java ---------- */
    A("Core Java", "HashMap internals",
        ["Array of buckets; index = (n-1) & hash(key). Collisions chain as a linked list and become a red-black tree at 8 entries (table size 64 or more).", "Resizes (doubles) at load factor 0.75 and rehashes every entry.", "Keys need consistent equals/hashCode; mutating a key after insertion makes it unfindable."],
        "put computes the hash, finds the bucket, compares by hash then equals, and appends or replaces. Average O(1), worst case O(log n) after treeification. It is not thread-safe: use ConcurrentHashMap, which relies on CAS and per-bin locking instead of one global lock.",
        "Why does initial capacity matter, and what breaks if a key's hashCode changes after insertion?");

    A("Core Java", "Java Memory Model and volatile",
        ["Threads can cache values and instructions can be reordered; the JMM defines happens-before rules that guarantee visibility.", "volatile gives visibility and ordering for one variable, not atomicity: count++ is still a race.", "synchronized, locks, Thread.start/join and final fields also create happens-before edges."],
        "volatile makes a write visible to other threads and stops reordering around it, but compound actions are not atomic. For counters I use AtomicInteger or LongAdder; for invariants across several variables I use synchronized or a lock.",
        "Double-checked locking singleton: why must the field be volatile?");

    A("Core Java", "Concurrency toolkit",
        ["synchronized is simple and reentrant; ReentrantLock adds tryLock, timeouts, fairness and multiple conditions.", "ExecutorService separates task submission from thread management; CompletableFuture composes async steps (thenApply, thenCombine, exceptionally).", "Pool sizing: CPU-bound is about the core count; IO-bound is about cores x (1 + wait time / compute time)."],
        "I avoid raw threads. I use a bounded ThreadPoolExecutor with a bounded queue and a rejection policy so load cannot exhaust memory, put timeouts on every blocking call, and keep shared state immutable or in concurrent collections.",
        "Deadlock: name the four conditions and explain how consistent lock ordering removes one (circular wait).");

    A("Core Java", "JVM memory and garbage collection",
        ["Heap (young generation: eden + survivor spaces; old generation), metaspace for class metadata, thread stacks, off-heap/direct buffers.", "G1 is the default collector: region-based with a pause-time goal. ZGC and Shenandoah give very short pauses on large heaps.", "Common errors: OutOfMemoryError for heap space, metaspace, GC overhead limit, or unable to create native thread."],
        "For a suspected leak I take a heap dump (jcmd or -XX:+HeapDumpOnOutOfMemoryError), open it in Eclipse MAT, and follow the dominator tree to what holds the references, usually a static map, a listener or an unbounded cache. For latency spikes I read GC logs first.",
        "Minor vs major GC, stop-the-world pauses, and why a high allocation rate hurts.");

    A("Core Java", "Streams and functional style",
        ["Streams are lazy: intermediate operations (map, filter, flatMap) run only when a terminal operation runs.", "Collectors: groupingBy, partitioningBy, toMap (throws on duplicate keys unless you pass a merge function), joining.", "parallelStream uses the shared ForkJoinPool; avoid it for blocking IO or small data sets."],
        "Streams let me express transformations declaratively. I keep lambdas free of side effects, never reuse a stream, and fall back to a plain loop when it reads better or is easier to debug. Parallel streams only for CPU-heavy work on large independent data.",
        "map vs flatMap, and why toMap can throw IllegalStateException.");

    A("Core Java", "Modern Java: 17 and 21",
        ["Records: immutable data carriers with generated equals, hashCode and toString.", "Sealed classes plus pattern matching for switch model closed type hierarchies safely.", "Virtual threads (Java 21): lightweight threads that make blocking IO scale to many thousands of concurrent tasks."],
        "Virtual threads let me write simple blocking code that scales for IO-bound services without reactive complexity. They do not speed up CPU-bound work, and in Java 21 a synchronized block can pin the carrier thread.",
        "Virtual threads vs reactive (WebFlux): when would you pick each?");

    A("Core Java", "Generics and type erasure",
        ["Generics exist only at compile time; type arguments are erased, so no new T() and no instanceof List<String>.", "PECS: producer extends, consumer super (List<? extends Number> to read, List<? super Integer> to write).", "Arrays are covariant and reified; generics are invariant."],
        "Erasure preserved backward compatibility. It means you cannot create generic arrays or check parameterized types at runtime, and raw types can cause heap pollution. On APIs I use bounded wildcards following PECS.",
        "Why is List<Object> not a supertype of List<String>?");

    /* ---------- Spring ---------- */
    A("Spring", "IoC container and bean lifecycle",
        ["The container instantiates beans, injects dependencies, runs init callbacks (@PostConstruct), serves the bean, then runs destroy callbacks (@PreDestroy).", "BeanPostProcessors wrap beans; this is how AOP proxies and @Autowired processing work.", "Prefer constructor injection: dependencies are explicit, final and easy to mock."],
        "Spring is an IoC container: I declare beans and their dependencies and it wires them. Singleton is the default scope, so beans must be stateless or thread-safe. Circular dependencies point to a design problem, and constructor injection surfaces them at startup.",
        "A singleton depends on a prototype bean: what actually happens? (The prototype is injected once; use ObjectProvider.)");

    A("Spring", "AOP and proxies",
        ["Spring AOP wraps beans in proxies: JDK dynamic proxies (interface-based) or CGLIB subclasses (the Boot default).", "@Transactional, @Cacheable, @Async and @PreAuthorize all work through proxies.", "Self-invocation, private methods and final methods bypass the proxy."],
        "Cross-cutting concerns live in advice applied through a proxy around the bean. The proxy only intercepts calls coming from outside, so calling a @Transactional method from another method in the same class does nothing. I fix it by moving the method to another bean.",
        "JDK proxy vs CGLIB, and why a final class breaks CGLIB.");

    A("Spring", "Boot auto-configuration and starters",
        ["@SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan.", "Auto-configurations are conditional (@ConditionalOnClass, @ConditionalOnMissingBean, @ConditionalOnProperty) and registered in AutoConfiguration.imports.", "Starters are dependency bundles. Defining your own bean of the same type makes the default back off."],
        "Boot inspects the classpath and properties and registers default beans only when conditions match. To see why something was or was not configured, I run with --debug and read the conditions report.",
        "How would you write your own starter?");

    A("Spring", "Spring MVC request lifecycle",
        ["Servlet container, filter chain (security, CORS), DispatcherServlet, HandlerMapping, interceptors, controller, message converter, response.", "Filters are servlet-level; interceptors are Spring MVC-level and know the handler.", "@RestControllerAdvice centralizes exception handling and the error response shape."],
        "A request passes the filters first. DispatcherServlet then finds the handler, argument resolvers bind and validate input, my method runs, and a message converter (Jackson) writes the body. Exceptions go through resolvers to @ControllerAdvice.",
        "Filter vs interceptor: which runs first, and which would you use for authentication?");

    A("Spring", "@Transactional internals",
        ["A proxy opens a transaction on method entry and commits on success; by default it rolls back on unchecked exceptions only.", "Propagation: REQUIRED (join), REQUIRES_NEW (suspend and start a new one), NESTED (savepoint).", "Pitfalls: self-invocation, swallowing the exception, checked exceptions, long transactions holding connections, private methods."],
        "I keep transactions short, at the service layer, and never wrap remote calls inside them. I mark queries readOnly, use rollbackFor for checked exceptions, and REQUIRES_NEW for work that must commit on its own, such as an audit record.",
        "Data did not roll back: what are the likely causes?");

    A("Spring", "Configuration, profiles and observability",
        ["Precedence: command-line arguments, then environment variables, then profile files (application-prod.properties), then application.properties. Bind groups with @ConfigurationProperties.", "Actuator exposes health, metrics (Micrometer) and info. Kubernetes uses liveness and readiness probes.", "Observability: structured logs with a correlation ID, metrics, and distributed traces (OpenTelemetry)."],
        "No secrets in the repo; they come from environment variables or a secrets manager. I expose health and metrics through Actuator, log in structured form with a request ID, and trace across services so I can follow a single request end to end.",
        "Liveness vs readiness probes: what does each one trigger?");

    /* ---------- Security ---------- */
    A("Security", "Authentication, JWT and the filter chain",
        ["SecurityFilterChain runs before controllers: extract credentials, AuthenticationManager verifies, result stored in SecurityContext, then authorization rules apply.", "A JWT is header.payload.signature. Verify signature, exp, iss and aud. The payload is encoded, not encrypted.", "Use a short-lived access token plus a refresh token; early revocation needs a denylist or very short expiry."],
        "I authenticate once, issue a short-lived signed JWT, and validate it in a filter on every request. No secrets in the payload, tokens kept out of localStorage where possible, and authorization enforced on the server for each resource.",
        "How do you log a user out or revoke a JWT?");

    A("Security", "OAuth2 and OpenID Connect",
        ["OAuth2 delegates authorization; OpenID Connect adds identity (the ID token) on top.", "Authorization Code with PKCE is the standard for browser and mobile apps; client credentials is for service-to-service.", "Your Spring API is a resource server that validates tokens from the authorization server (Keycloak, Auth0, Okta). Your Keycloak work on the Angular side maps directly to this."],
        "The user signs in at the identity provider, the app receives an authorization code and exchanges it, with PKCE, for tokens. The Spring Boot API validates the JWT against the provider's public keys (JWKS), checking issuer, audience, expiry and scopes.",
        "Why is the implicit flow deprecated?");

    A("Security", "Web security essentials (OWASP)",
        ["Injection: use parameterized queries and never concatenate SQL.", "Broken access control and IDOR: check ownership on every resource, not just that the user is logged in.", "Also: XSS, CSRF, SSRF, insecure deserialization, vulnerable dependencies, secrets in code."],
        "I validate input at the boundary, use parameterized queries through JPA, authorize per object, set security headers, keep dependencies patched and store secrets outside the code.",
        "XSS vs CSRF: what does each exploit and how is each prevented?");

    /* ---------- Data ---------- */
    A("Data", "SQL indexes and query plans",
        ["A B-tree index speeds lookups, range scans and sorting at the cost of write time and space.", "Composite indexes follow the left-most prefix rule; a covering index answers the query without touching the table.", "EXPLAIN ANALYZE shows scan type, estimated vs actual rows and cost. Watch for sequential scans on large tables."],
        "I find slow queries through metrics or the slow-query log, run EXPLAIN ANALYZE, and add or reorder indexes to match the WHERE and ORDER BY columns. I confirm the index is used, since a function on the column or a leading wildcard LIKE defeats it.",
        "Why can an index slow writes down, and when does the planner ignore it?");

    A("Data", "Transaction isolation levels",
        ["Anomalies: dirty read, non-repeatable read, phantom read, lost update, write skew.", "Read committed (Postgres default) stops dirty reads; repeatable read gives a stable snapshot; serializable also prevents write skew.", "ACID: atomicity, consistency, isolation, durability."],
        "Isolation trades correctness against concurrency. Most applications run at read committed and add optimistic locking or SELECT ... FOR UPDATE for specific rows that need stronger guarantees.",
        "Give an example of write skew (two on-call doctors both going off call).");

    A("Data", "JPA/Hibernate: N+1 and caching",
        ["N+1 means 1 query for the parents plus N lazy loads. Fix with a fetch join, @EntityGraph, @BatchSize or a DTO projection.", "The first-level cache lives per persistence context (transaction); the second-level cache is optional and shared.", "Lazy loading outside a transaction throws LazyInitializationException; do not hide it with open-in-view."],
        "I detect N+1 by logging SQL or asserting query counts in tests, then fetch what I need in one query. For read-heavy screens I return DTO projections instead of entities, and entities stay inside the transaction boundary.",
        "Why is entity equals/hashCode tricky, and how can a Set of children misbehave?");

    A("Data", "Optimistic vs pessimistic locking",
        ["Optimistic: a @Version column and UPDATE ... WHERE version = ?. On conflict, retry or return 409. Best when conflicts are rare.", "Pessimistic: SELECT ... FOR UPDATE holds a row lock. Use for hot rows with frequent conflicts and watch for deadlocks.", "A distributed lock (Redis, database advisory lock) is only for coordination across instances."],
        "I default to optimistic locking for user edits with a bounded retry. I use pessimistic locks sparingly for short critical sections such as an inventory decrement, always acquiring locks in a consistent order.",
        "Walk through a lost-update scenario with two transactions.");

    A("Data", "Connection pooling and pagination",
        ["HikariCP: keep the pool small (often 10 to 20). More connections do not mean more throughput; size for the database, not the app threads.", "Offset pagination slows down on deep pages; keyset pagination uses WHERE id > :last ORDER BY id LIMIT n.", "Set connection and statement timeouts."],
        "I size the pool for the database, watch pool wait time, and use keyset pagination for large or infinite lists, keeping offset only for small admin tables.",
        "What happens when every connection in the pool is busy?");

    A("Data", "SQL vs NoSQL and normalization",
        ["Relational: strong consistency, joins, constraints. Scale reads with replicas and writes with sharding.", "NoSQL families: key-value (Redis), document (MongoDB), wide-column (Cassandra), graph. Pick by access pattern.", "Normalize for integrity; denormalize deliberately for read performance."],
        "I start relational because most business data is relational and needs transactions. I add NoSQL for a specific need: caching, flexible documents, or very high write volume with simple queries.",
        "When would you choose Cassandra over Postgres?");

    /* ---------- Distributed systems ---------- */
    A("Distributed", "Microservices vs monolith",
        ["Monolith: simple deployment and transactions, harder to scale teams.", "Microservices: independent deploy and scale, but add network failures, data consistency, observability and operations cost.", "Start with a modular monolith and split along business boundaries (bounded contexts)."],
        "I would pick microservices only when team size, scaling needs or release independence justify the operational cost. Each service owns its data, services talk through APIs or events, and every call is designed to fail.",
        "A query needs data from three services: how do you serve it? (API composition or a CQRS read model.)");

    A("Distributed", "Saga, outbox and idempotency",
        ["No distributed ACID across services. A Saga is a sequence of local transactions with compensating actions, coordinated by events (choreography) or an orchestrator.", "Outbox pattern: write the event to an outbox table in the same database transaction; a relay publishes it to the broker. No lost or phantom events.", "Consumers must be idempotent: deduplicate by message ID or make the operation naturally idempotent."],
        "For an order flow I would run a saga: reserve stock, charge payment, confirm the order, with compensation if a step fails. The outbox commits the state change and its event together, and idempotent consumers make at-least-once delivery safe.",
        "Saga vs two-phase commit: why do microservices avoid 2PC?");

    A("Distributed", "CAP, PACELC and consistency",
        ["During a network partition you choose consistency or availability (CAP). PACELC adds: otherwise, choose latency or consistency.", "Consistency models: strong, eventual, read-your-writes, monotonic reads.", "A single-primary Postgres leans CP; Dynamo-style stores such as Cassandra lean AP and are tunable."],
        "Partitions happen, so the real question is what the system does during one. I decide per feature: payments need consistency, a social feed can be eventually consistent.",
        "Why is labeling a tunable system like Kafka simply 'CP' or 'AP' an oversimplification?");

    A("Distributed", "Resilience patterns",
        ["Timeouts on every remote call; retries with exponential backoff and jitter, only for idempotent operations.", "Circuit breaker (closed, open, half-open), bulkhead isolation and fallbacks for graceful degradation.", "Rate limiting and load shedding protect your own service."],
        "If the payment service is slow, requests pile up and threads run out. I set a timeout, wrap the call in a circuit breaker (Resilience4j), retry only safe operations, and return a fallback or queue the work.",
        "Why can retries make an outage worse? (Retry storms.)");

    A("Distributed", "Kafka fundamentals",
        ["A topic is split into partitions; ordering is guaranteed only within a partition, and the message key chooses the partition.", "Consumer group: each partition is read by one consumer in the group; offsets record progress; rebalancing moves partitions.", "Delivery: at-most-once, at-least-once (commit after processing), exactly-once with an idempotent producer plus transactions."],
        "I choose the key so related events share a partition, make consumers idempotent, commit offsets after successful processing, send poison messages to a dead-letter topic and monitor consumer lag.",
        "What do producer acks=all and min.insync.replicas protect against?");

    A("Distributed", "Redis and caching patterns",
        ["Cache-aside: read the cache, on a miss load from the database and fill the cache; on write update the database and evict the key.", "Use a TTL and an eviction policy (LRU or LFU). Watch for stampede (many misses at once), penetration (keys that do not exist) and stale data.", "Redis is also used for rate limiting, sessions, pub/sub and carefully designed distributed locks."],
        "I cache read-heavy, slowly changing data with a TTL and evict on writes. To avoid stampedes I coalesce requests or jitter TTLs, and I never treat the cache as the source of truth.",
        "How do you keep cache and database consistent? (You cannot make it perfect; explain the trade-off.)");

    A("Distributed", "API design",
        ["REST: resources, correct verbs and status codes, idempotent PUT and DELETE, idempotency keys for payment-style POSTs.", "Pagination, filtering, versioning (URL or header) and a consistent error format (RFC 7807 problem details).", "REST vs GraphQL vs gRPC: public CRUD APIs, flexible client queries, internal low-latency typed calls."],
        "I design around resources, return correct status codes, version deliberately, and make unsafe operations retryable with idempotency keys. For internal service calls I would consider gRPC, and GraphQL where clients need varied views.",
        "PUT vs PATCH, and how do you evolve an API without breaking clients?");

    /* ---------- DevOps ---------- */
    A("DevOps", "Docker best practices",
        ["An image is a layered, immutable filesystem; a container is a running process isolated with namespaces and cgroups.", "Multi-stage builds, small base images, a non-root user, one process per container, and no secrets baked into layers.", "Containers are ephemeral: keep state in volumes or databases."],
        "I build with a multi-stage Dockerfile so only the jar and a JRE ship, run as a non-root user, configure through environment variables, and set JVM memory settings that respect container limits.",
        "Container vs VM, and what happens to data when a container restarts?");

    A("DevOps", "Kubernetes essentials",
        ["Pod (smallest unit), Deployment (replicas and rolling updates), Service (stable address), Ingress, ConfigMap and Secret.", "Probes: liveness restarts a stuck container; readiness removes it from load balancing until it is ready.", "The Horizontal Pod Autoscaler scales on CPU or custom metrics; requests and limits control scheduling."],
        "I would deploy as a Deployment with at least two replicas, readiness and liveness probes, resource requests and limits, config from ConfigMaps and credentials from Secrets, behind a Service and Ingress.",
        "A pod is in CrashLoopBackOff: what are your debugging steps? (describe, logs --previous, events, config.)");

    A("DevOps", "CI/CD and deployment strategies",
        ["Pipeline: build, test, static analysis and security scan, build image, deploy, smoke test.", "Rolling (replace gradually), blue-green (switch traffic between two stacks), canary (send a small share first).", "Database migrations must be backward-compatible (expand, then contract) to allow zero downtime."],
        "Every merge runs tests and builds an image. I deploy with a rolling or canary strategy, watch health and error metrics, and keep a one-step rollback. Schema changes follow expand and contract so old and new versions both work.",
        "How do you roll back a bad database migration?");

    /* ---------- System design ---------- */
    A("System Design", "Scaling reads and writes",
        ["Stateless app servers behind a load balancer scale out.", "Reads: caching, CDN, read replicas. Writes: sharding (hash or range) and queues to absorb bursts.", "Consistent hashing limits data movement when nodes are added or removed."],
        "I scale the stateless tier horizontally, take load off the database with caching and replicas, and shard only when a single primary cannot handle the writes, choosing a shard key that spreads load evenly and avoids cross-shard queries.",
        "What is a hot partition and how do you mitigate it?");

    A("System Design", "Design a rate limiter",
        ["Algorithms: fixed window, sliding window log or counter, token bucket, leaky bucket.", "Token bucket allows bursts at a steady refill rate. Keep counters in Redis and update atomically (INCR or a Lua script).", "Decide the limit key (user, IP, API key), return 429 with Retry-After, and enforce at the gateway."],
        "I would use a token bucket per user in Redis, updated atomically with a Lua script, enforced at the API gateway, returning 429 with Retry-After. A shared Redis keeps limits consistent across instances.",
        "If Redis is down, do you fail open or fail closed, and why?");

    A("System Design", "Design a URL shortener",
        ["Requirements: create a short URL, redirect fast, far more reads than writes, optional expiry and analytics.", "ID generation: base62 of a unique counter or ID generator (Snowflake-style), or a hash with collision checks.", "Store key to URL in a database, cache hot keys, and choose 301 vs 302 based on whether you need analytics."],
        "Writes generate a unique ID encoded in base62. Reads hit a cache and then a key-value or SQL store by primary key. I estimate QPS and storage first, scale reads with cache and replicas, and partition by short key.",
        "Estimate storage for 100 million new URLs per year (about 500 bytes each).");

    /* ---------- Testing and design ---------- */
    A("Testing", "Testing strategy",
        ["Pyramid: many fast unit tests, fewer slice and integration tests, very few end-to-end tests.", "Mockito for isolation, MockMvc or WebTestClient for the web layer, Testcontainers for real Postgres or Kafka.", "Test behaviour not implementation, keep tests deterministic, and use contract tests between services."],
        "Unit tests cover business logic, slice tests check controllers and security, and a handful of Testcontainers tests verify real database behaviour including queries and migrations. CI runs all of them on every pull request.",
        "H2 vs Postgres in tests: what can go wrong?");

    A("Design", "SOLID and common patterns",
        ["SOLID: single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion.", "Creational: Factory, Builder, Singleton. Structural: Adapter, Decorator, Proxy. Behavioural: Strategy, Observer, Template Method.", "Spring uses many: Proxy (AOP), Factory (BeanFactory), Template (JdbcTemplate), Observer (application events)."],
        "I prefer composition and small interfaces. Strategy replaces long if/else chains such as pricing or payment methods, Observer decouples producers from listeners, and dependency inversion is exactly what Spring DI enables.",
        "Show a Liskov substitution violation (for example Square extends Rectangle).");

    /* ---------- AI ---------- */
    A("AI", "Integrating LLMs in a backend",
        ["Call a model API (or Spring AI) through a service with timeouts, retries, caching and per-user limits.", "Structure prompts as system instructions, context and user input. Treat model output as untrusted: validate and sanitize it.", "Risks: prompt injection, data leakage, cost, latency, hallucination and non-determinism."],
        "I wrap the LLM call behind an interface, keep API keys in environment variables, strip sensitive data, enforce quotas, validate structured output, and log prompts and outcomes for evaluation. The feature must degrade gracefully when the provider fails.",
        "How would you defend against prompt injection?");

    A("AI", "RAG basics",
        ["Retrieval-Augmented Generation: embed documents into vectors, store them in a vector database (for example Postgres pgvector), retrieve the top-k similar chunks and give them to the model as context.", "Chunking, the embedding model, metadata filters and re-ranking decide quality.", "Evaluate retrieval hit rate, answer groundedness, latency and cost."],
        "RAG grounds the model in my own data without retraining: retrieve relevant chunks by vector similarity, then prompt the model to answer only from them and cite sources. In Spring I would use Spring AI with pgvector.",
        "RAG vs fine-tuning: when do you choose each?");

    /* ---------- Career ---------- */
    A("Career", "Your story: Angular to full-stack at 5 years",
        ["Lead with what carries over: 5 years of production delivery, consuming APIs, auth flows, performance work, testing and working with product teams.", "Show proof: a deployed capstone with Spring Boot, Postgres, Docker, CI and tests.", "Be honest about depth: strong frontend, growing backend. Name what you built, not what you read."],
        "For five years I built complex Angular applications, which taught me how APIs are consumed, where they hurt, and how auth, state and performance work end to end. To own the whole stack I built and deployed a Spring Boot service with Postgres, security, tests and CI, and I now apply the same engineering standards on the backend.",
        "Why move from a senior frontend role into a backend-heavy one, and what if the job is 80% backend?");

    A("Career", "Full-stack depth interviewers expect",
        ["Contract-first APIs (OpenAPI) so Angular and Spring agree, with generated client types.", "End-to-end performance: payload size, pagination, caching headers, N+1 queries, bundle size.", "Auth end to end: Keycloak/OIDC in Angular, resource server in Spring, token refresh, CORS."],
        "I can trace a slow screen from the browser (bundle, rendering, request waterfall) through the API (payload, caching) to the database (query plan) and fix it at the right layer. That end-to-end view is my edge as a full-stack developer.",
        "A page is slow: where do you start?");

    A("Career", "Behavioural stories (STAR)",
        ["Prepare five stories: conflict, failure, ownership, tight deadline, mentoring or ambiguity.", "STAR: Situation, Task, Action, Result, with a number in the result.", "Reuse your Planner project for technical stories: a bug you debugged, a trade-off you made."],
        "Keep each story under two minutes: one line of context, what I specifically did, and a measurable result, then what I would do differently.",
        "What is your biggest weakness, and what are you doing about it?");
})();