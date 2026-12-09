(function () {
  const U = ["u", "users", "users", 0, 2];
  const C = ["c", "client", "Client", 0, 2];
  G("sd", "Architecture", "monolith-microservices", "Monolith vs microservices", "One deployable program, or many small ones that talk over the network.", { mins: 7, level: "Intermediate",
    learn: ["What a monolith gives you", "Why teams split it", "What splitting costs"],
    code: `
# monolith: an in-process call. Fast, and inside one transaction.
def checkout(cart):
    with db.transaction():
        order = orders.create(cart)
        inventory.reserve(order)
        payments.charge(order)

# microservices: a network call. It can be slow, fail, or half-succeed.
def checkout(cart):
    order = orders.create(cart)
    requests.post("http://inventory/reserve", json=order, timeout=0.5)
    requests.post("http://payments/charge", json=order, timeout=0.5)` }, [
    { t: "The monolith", k: "Start", x: "All the code runs as **one program** with one database. A feature is a function call; a change across modules is one commit and one deploy. This is the right place to start.", hl: [2, 3, 4, 5, 6], s: { t: "sys", n: [U, ["m", "server", "App: users +\norders + pay", 3.2, 2, { hi: 1 }], ["db", "db", "database", 6.2, 2]], e: [["u", "m", { bi: 1 }], ["m", "db", { bi: 1 }]], f: [["u", "m", "req"], ["m", "db", "req"]] }, st: [["Deployables", "1", "ok"], ["Call between modules", "nanoseconds", "ok"]] },
    { t: "Growing pains", k: "Problem", x: "With 80 engineers in one codebase: every deploy ships everyone's changes, one bad release takes everything down, builds are slow, and the image-resizing code cannot be scaled without scaling the whole app.", s: { t: "sys", n: [["t1", "users", "team A", 0, .4], ["t2", "users", "team B", 0, 3.6], ["m", "server", "Monolith", 3.6, 2, { load: 90, badge: "1 deploy queue" }]], e: [["t1", "m"], ["t2", "m"]], f: [["t1", "m", "write"], ["t2", "m", "bad"]] }, st: [["Deploys per day", "1", "warn"], ["Blast radius of a bug", "everything", "bad"]] },
    { t: "Split by business area", k: "Microservices", x: "Carve out **services**, each owning one business capability **and its own data**, deployed and scaled on its own. Other services reach that data only through its API.", ch: ["+ Users, Orders, Payments services", "+ A database per service"], s: { t: "sys", n: [U, ["g", "lb", "Gateway", 2, 2], ["s1", "svc", "Users", 4.4, .2], ["s2", "svc", "Orders", 4.4, 2], ["s3", "svc", "Payments", 4.4, 3.8], ["d1", "db", "users db", 6.8, .2], ["d2", "db", "orders db", 6.8, 2], ["d3", "db", "pay db", 6.8, 3.8]], e: [["u", "g", { bi: 1 }], ["g", "s1"], ["g", "s2"], ["g", "s3"], ["s1", "d1"], ["s2", "d2"], ["s3", "d3"]], f: [["u", "g", "req"], ["g", "s2", "req"], ["s2", "d2", "req"]] }, st: [["Deploys per day", "many", "ok"], ["Blast radius of a bug", "one service", "ok"]] },
    { t: "The bill", k: "Cost", x: "Function calls became **network calls**: slower, and they can fail. One transaction became several. A request now crosses many services, so you need tracing, retries, service discovery and a deployment pipeline per service.", hl: [9, 10, 11, 12], n: ["watch", "Microservices solve an organisation problem, and they do it by adding distributed-systems problems."], s: { t: "sys", n: [["s2", "svc", "Orders", 1, 2], ["s4", "svc", "Stock", 4.4, .6, { down: 1 }], ["s3", "svc", "Payments", 4.4, 3.4]], e: [["s2", "s4", { bad: 1 }], ["s2", "s3"]], f: [["s2", "s4", "bad"], ["s2", "s3", "req"]] }, st: [["Order created", "yes"], ["Stock reserved", "no", "bad"], ["Card charged", "yes", "warn"]] },
    { t: "Recap", k: "Recap", x: "| | Monolith | Microservices |\n|---|---|---|\n| Simple to build and debug | yes | no |\n| Independent deploys and scaling | no | yes |\n| Transactions | easy | sagas |\n| Fits | small team, new product | many teams, clear boundaries |\n\nA **modular monolith** (clean internal boundaries, one deploy) gets most of the benefit with little of the cost.", n: ["say", "\"I would start with a modular monolith and split out a service only where it needs to scale or deploy independently.\""], s: { t: "sys", n: [U, ["m", "server", "Modular\nmonolith", 3, 2], ["s", "svc", "Media\nservice", 5.8, .6, { hi: 1 }], ["db", "db", "database", 5.8, 3.4]], e: [["u", "m", { bi: 1 }], ["m", "s"], ["m", "db"]], f: [["u", "m", "req"], ["m", "s", "req"], ["m", "db", "req"]] } },
  ]);
  G("sd", "Architecture", "service-discovery", "Service discovery", "How one service finds the current addresses of another.", { mins: 6, level: "Intermediate",
    learn: ["Why fixed addresses fail", "A registry with heartbeats", "API gateways"],
    code: `
class Registry:
    def __init__(self): self.live = {}                 # name → {addr: last_seen}

    def heartbeat(self, name, addr):
        self.live.setdefault(name, {})[addr] = time.time()

    def lookup(self, name, ttl=10):
        now = time.time()
        return [a for a, seen in self.live.get(name, {}).items() if now - seen < ttl]

addr = random.choice(registry.lookup("payments"))      # client-side balancing
requests.post(f"http://{addr}/charge", json=order, timeout=0.5)` }, [
    { t: "Hard-coded addresses", k: "Problem", x: "Orders is configured with `payments = 10.0.0.5`. Then payments is redeployed, auto-scaled or moved. Its instances come and go with new addresses, and Orders is calling a machine that no longer exists.", s: { t: "sys", n: [["a", "svc", "Orders", .8, 2, { badge: "→ 10.0.0.5" }], ["b", "svc", "Payments\n10.0.0.5", 5, .6, { down: 1 }], ["b2", "svc", "Payments\n10.0.0.9", 5, 3.4]], e: [["a", "b", { bad: 1 }]], f: [["a", "b", "bad"]] } },
    { t: "A registry", k: "Fix", x: "Every instance **registers** itself on start and sends a **heartbeat** every few seconds. The registry is the live list of who is where. Instances that go silent are dropped.", hl: [4, 5], ch: ["+ Service registry"], s: { t: "sys", n: [["r", "id", "Registry", 3, .2, { hi: 1, badge: "payments: .9, .12" }], ["b", "svc", "Payments .9", 5.8, 1.6], ["b2", "svc", "Payments .12", 5.8, 3.6], ["a", "svc", "Orders", .4, 2.6]], e: [["b", "r", { dash: 1 }], ["b2", "r", { dash: 1 }]], f: [["b", "r", "hc"], ["b2", "r", "hc"]] } },
    { t: "Look up, then call", k: "Flow", x: "Orders asks the registry for healthy `payments` addresses, picks one, and calls it. Results are cached briefly so the registry is not hit on every request.", hl: [7, 8, 9, 11, 12], s: { t: "sys", n: [["r", "id", "Registry", 3, .2], ["b", "svc", "Payments .9", 5.8, 1.6], ["b2", "svc", "Payments .12", 5.8, 3.6, { hi: 1 }], ["a", "svc", "Orders", .4, 2.6]], e: [["a", "r", { bi: 1 }], ["a", "b2"], ["a", "b", { dash: 1 }]], f: [["a", "r", "req"], ["r", "a", "res"], ["a", "b2", "req"]] } },
    { t: "Server-side discovery", k: "Variant", x: "Alternatively the caller uses one stable name, and a load balancer or platform DNS (as in Kubernetes) keeps track of the instances behind it. Callers stay simple.", s: { t: "sys", n: [["a", "svc", "Orders", .4, 2], ["l", "lb", "payments\n(stable name)", 3, 2, { hi: 1 }], ["b", "svc", "Payments .9", 6, .6], ["b2", "svc", "Payments .12", 6, 3.4]], e: [["a", "l"], ["l", "b"], ["l", "b2"]], f: [["a", "l", "req"], ["l", "b", "req"]] } },
    { t: "API gateway", k: "Edge", x: "External clients should not know your internal layout. An **API gateway** is the single public entry: it routes by path and handles TLS, authentication, rate limits and logging in one place.", s: { t: "sys", n: [C, ["g", "lb", "API\ngateway", 2.8, 2, { hi: 1 }], ["s1", "svc", "Users", 5.8, .2], ["s2", "svc", "Orders", 5.8, 2], ["s3", "svc", "Payments", 5.8, 3.8]], e: [["c", "g", { bi: 1 }], ["g", "s1", { lab: "/users" }], ["g", "s2", { lab: "/orders" }], ["g", "s3", { lab: "/pay" }]], f: [["c", "g", "req"], ["g", "s2", "req"]] } },
    { t: "Recap", k: "Recap", x: "Instances are temporary, so addresses are looked up, not configured. The registry itself must be highly available, which is why it is usually built on a consensus store.", n: ["say", "\"Services register with a discovery system and call each other by name; clients come in through an API gateway.\""], s: { t: "sys", n: [C, ["g", "lb", "API\ngateway", 2.6, 2], ["s2", "svc", "Orders", 5, .8], ["s3", "svc", "Payments", 5, 3.2], ["r", "id", "Registry", 7, 2]], e: [["c", "g", { bi: 1 }], ["g", "s2"], ["s2", "s3"], ["s2", "r", { dash: 1 }], ["s3", "r", { dash: 1 }]], f: [["c", "g", "req"], ["g", "s2", "req"], ["s2", "s3", "req"]] } },
  ]);
  const SG = (a, b, c, e, f) => ({ t: "sys", n: [["o", "svc", "Orders", .6, 2, a], ["s", "svc", "Stock", 3.6, .6, b], ["p", "svc", "Payments", 3.6, 3.4, c], ["q", "queue", "Events", 6.4, 2]], e: e || [["o", "s"], ["o", "p"]], f });
  G("sd", "Architecture", "sagas", "Sagas", "A business transaction across services, made of steps that can each be undone.", { mins: 7, level: "Advanced",
    learn: ["Why one transaction cannot span services", "Compensating actions", "Orchestration versus choreography"],
    code: `
def place_order_saga(order):
    done = []
    steps = [
        (orders.create,   orders.cancel),
        (stock.reserve,   stock.release),
        (payments.charge, payments.refund),
    ]
    try:
        for action, undo in steps:
            action(order)
            done.append(undo)
    except Exception:
        for undo in reversed(done):        # compensate, newest first
            undo(order)
        raise` }, [
    { t: "No shared transaction", k: "Problem", x: "Placing an order touches three services, each with its own database. There is no single `BEGIN … COMMIT` covering them. If payment fails after stock was reserved, the stock stays reserved for an order that never happened.", s: SG({ badge: "created" }, { badge: "reserved" }, { badge: "declined", down: 1 }, [["o", "s"], ["o", "p", { bad: 1 }]], [["o", "s", "write"], ["o", "p", "bad"]]), st: [["Order", "created"], ["Stock", "reserved", "warn"], ["Payment", "failed", "bad"]] },
    { t: "Local steps", k: "Saga", x: "A **saga** is a sequence of local transactions. Each service commits its own step. There is no global lock, so other requests may see the in-between state (an order marked `pending`).", hl: [3, 4, 5, 6, 7], s: SG({ badge: "1 pending", hi: 1 }, { badge: "2 reserve" }, { badge: "3 charge" }, null, [["o", "s", "write"], ["o", "p", "write"]]) },
    { t: "Compensate", k: "Saga", x: "Each step has a **compensating action** that undoes it in business terms: release the stock, cancel the order, refund the card. On failure, run the compensations for the completed steps in reverse order.", hl: [12, 13, 14, 15], n: ["key", "You cannot roll back another service's database. You can ask it to do the opposite."], s: SG({ badge: "cancelled" }, { badge: "released", hi: 1 }, { badge: "declined" }, null, [["o", "s", "write"]]), st: [["Order", "cancelled", "ok"], ["Stock", "released", "ok"], ["Payment", "none", "ok"]] },
    { t: "Orchestration", k: "Style 1", x: "One **orchestrator** tells each service what to do and tracks progress. The flow is in one place and easy to follow; the orchestrator is one more thing to keep running.", hl: [1, 8, 9, 10, 11], s: { t: "sys", n: [["x", "svc", "Order saga\norchestrator", 1, 2, { hi: 1 }], ["o", "svc", "Orders", 4.6, .2], ["s", "svc", "Stock", 4.6, 2], ["p", "svc", "Payments", 4.6, 3.8]], e: [["x", "o", { bi: 1 }], ["x", "s", { bi: 1 }], ["x", "p", { bi: 1 }]], f: [["x", "o", "req"], ["x", "s", "req"], ["x", "p", "req"]] } },
    { t: "Choreography", k: "Style 2", x: "No coordinator. Each service reacts to events: `order created` → Stock reserves and emits `stock reserved` → Payments charges. Loosely coupled, but the overall flow is spread out and harder to see.", s: SG({}, {}, {}, [["o", "q"], ["q", "s"], ["q", "p"]], [["o", "q", "ev"], ["q", "s", "ev"], ["q", "p", "ev"]]) },
    { t: "Recap", k: "Recap", x: "Sagas trade atomicity for availability: the system is **eventually consistent**. Every step and compensation must be **idempotent**, because they will be retried. If you truly need all-or-nothing, keep that data in one service.", n: ["say", "\"Order placement is a saga: create, reserve, charge, with a compensating action for each step.\""], s: SG({ badge: "confirmed" }, { badge: "reserved" }, { badge: "charged" }, null, [["o", "s", "write"], ["o", "p", "write"]]) },
  ]);
  G("sd", "Architecture", "batch-stream", "Batch and stream processing", "Crunch all the data on a schedule, or each event as it arrives.", { mins: 6, level: "Intermediate",
    learn: ["Map, shuffle, reduce", "Windows over a stream", "Choosing between them"],
    code: `
from collections import Counter, defaultdict

# batch: all of yesterday's events at once
def daily_top_pages(events):
    counts = Counter(e["page"] for e in events)           # map + reduce
    return counts.most_common(10)

# stream: update a per-minute window as each event arrives
windows = defaultdict(Counter)
def on_event(e):
    minute = e["ts"] // 60
    windows[minute][e["page"]] += 1
    if windows[minute][e["page"]] == 1000:
        alert(f"{e['page']} is trending")` }, [
    { t: "Too much for one query", k: "Problem", x: "\"Which pages were most viewed yesterday?\" over 2 billion events. Running that on the production database would take hours and slow the site.", s: { t: "sys", n: [["a", "server", "App", .6, 2], ["db", "db", "prod DB", 3.6, 2, { load: 100 }], ["r", "client", "Report", 6.4, 2]], e: [["a", "db", { bi: 1 }], ["r", "db", { bad: 1 }]], f: [["r", "db", "bad"], ["a", "db", "bad"]] } },
    { t: "Batch", k: "Model 1", x: "Copy events to cheap storage. On a schedule, a **batch job** splits the data across many workers (**map**), groups by key (**shuffle**), combines each group (**reduce**) and writes a results table.", hl: [3, 4, 5, 6], s: { t: "sys", n: [["l", "store", "event files", .4, 2], ["w1", "worker", "map", 3, .2], ["w2", "worker", "map", 3, 2], ["w3", "worker", "map", 3, 3.8], ["rd", "worker", "reduce", 5.2, 2], ["o", "db", "results", 7, 2]], e: [["l", "w1"], ["l", "w2"], ["l", "w3"], ["w1", "rd"], ["w2", "rd"], ["w3", "rd"], ["rd", "o"]], f: [["l", "w1", "req"], ["l", "w2", "req"], ["l", "w3", "req"], ["w2", "rd", "ev"], ["rd", "o", "write"]] }, st: [["Freshness", "hours", "warn"], ["Throughput", "huge", "ok"]] },
    { t: "Stream", k: "Model 2", x: "Process each event **as it arrives** from an event log, keeping running state. Results are seconds old, which suits alerts, fraud checks and live dashboards.", hl: [9, 10, 11, 12, 13, 14], s: { t: "sys", n: [["a", "server", "App", .4, 2], ["k", "queue", "Event log", 2.8, 2], ["p", "worker", "Stream\nprocessor", 5.2, 2, { hi: 1 }], ["o", "cache", "live counts", 7, 2]], e: [["a", "k"], ["k", "p"], ["p", "o"]], f: [["a", "k", "ev"], ["k", "p", "ev"], ["p", "o", "write"]] }, st: [["Freshness", "seconds", "ok"]] },
    { t: "Windows", k: "Detail", x: "A stream never ends, so you aggregate over **windows**: per minute (tumbling), the last five minutes updated every minute (sliding), or per user session. Events can arrive late, so windows stay open for a grace period.", s: [{ t: "arr", a: [3, 5, 2, 8, 6, 1], win: [0, 2], idx: false, lab: "events per second · window 1" }, { t: "arr", a: [3, 5, 2, 8, 6, 1], win: [3, 5], idx: false, lab: "window 2" }] },
    { t: "Recap", k: "Recap", x: "| | Batch | Stream |\n|---|---|---|\n| Input | bounded, stored | unbounded, arriving |\n| Latency | minutes to hours | milliseconds to seconds |\n| Easy to rerun | yes | needs replay |\n| Use for | reports, training data, billing | alerts, live metrics, feeds |\n\nMany systems use both: a stream for fresh approximate numbers and a nightly batch to correct them.", n: ["say", "\"Events go to a log; a stream job keeps live counters and a nightly batch job builds the accurate reports.\""], s: { t: "sys", n: [["a", "server", "App", .4, 2], ["k", "queue", "Event log", 2.8, 2], ["p", "worker", "Stream", 5.2, .6], ["b", "worker", "Batch", 5.2, 3.4], ["o", "db", "results", 7, 2]], e: [["a", "k"], ["k", "p"], ["k", "b"], ["p", "o"], ["b", "o"]], f: [["a", "k", "ev"], ["k", "p", "ev"], ["k", "b", "ev"]] } },
  ]);
  G("sd", "Security", "authentication", "Authentication", "Proving who is making the request.", { mins: 7, level: "Intermediate",
    learn: ["Storing passwords safely", "Sessions versus tokens", "Signing in with another provider"],
    code: `
import bcrypt, jwt, time

def register(email, password):
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())   # slow + salted
    db.insert("users", email=email, password_hash=hashed)

def login(email, password):
    user = db.find_user(email)
    if not user or not bcrypt.checkpw(password.encode(), user.password_hash):
        raise Unauthorized()                   # same error for both cases
    claims = {"sub": user.id, "exp": time.time() + 900}
    return jwt.encode(claims, SECRET, algorithm="HS256")

def current_user(request):
    token = request.headers["Authorization"].removeprefix("Bearer ")
    return jwt.decode(token, SECRET, algorithms=["HS256"])["sub"]` }, [
    { t: "Never store passwords", k: "Rule", x: "If the users table leaks and holds plain passwords, every account is compromised, here and on every site where people reused them.", s: { t: "grid", g: [["ann@x.com", "hunter2"], ["bo@x.com", "letmein"]], cl: ["email", "password"], c: { "0,1": "bad", "1,1": "bad" }, say: "leaked = game over" } },
    { t: "Hash with a salt", k: "Fix", x: "Store a **slow, salted hash** (bcrypt, scrypt, Argon2). Hashing is one-way; the random salt means equal passwords give different hashes; slowness makes guessing billions of passwords impractical.", hl: [3, 4, 5], s: { t: "grid", g: [["ann@x.com", "$2b$12$Kq…9f"], ["bo@x.com", "$2b$12$Zm…c1"]], cl: ["email", "password_hash"], c: { "0,1": "ok", "1,1": "ok" } } },
    { t: "Sessions", k: "Option 1", x: "After login the server creates a random **session id**, stores it with the user id, and sends it as a cookie. Each request looks it up. Easy to revoke (delete the row); needs a shared store.", s: { t: "sys", n: [C, ["a", "server", "App", 3, 2], ["r", "cache", "Sessions", 6, 2, { badge: "abc123 → user 42" }]], e: [["c", "a", { bi: 1, lab: "cookie: abc123" }], ["a", "r", { bi: 1 }]], f: [["c", "a", "req"], ["a", "r", "req"], ["r", "a", "res"]] }, st: [["Lookup per request", "yes", "warn"], ["Revoke instantly", "yes", "ok"]] },
    { t: "Tokens", k: "Option 2", x: "A **JWT** carries the user id and an expiry, **signed** by the server. Any service with the key can verify it with no lookup. But it cannot be revoked before it expires, so keep it short-lived and pair it with a refresh token.", hl: [11, 12, 14, 15, 16], s: { t: "sys", n: [C, ["a", "server", "Any\nservice", 4.6, 2, { badge: "signature ✓" }]], e: [["c", "a", { bi: 1, lab: "Bearer eyJ…" }]], f: [["c", "a", "req"], ["a", "c", "res"]] }, st: [["Lookup per request", "no", "ok"], ["Revoke instantly", "no", "warn"]] },
    { t: "Sign in with…", k: "Option 3", x: "With **OAuth / OpenID Connect** the user proves who they are to a provider (Google, GitHub). Your app receives a signed token saying who they are and never sees a password.", s: { t: "sys", n: [C, ["a", "server", "Your app", 3, 3.4], ["p", "ext", "Identity\nprovider", 3, .4, { hi: 1 }]], e: [["c", "p", { bi: 1, lab: "1. log in" }], ["c", "a", { lab: "2. code" }], ["a", "p", { bi: 1, lab: "3. token" }]], f: [["c", "p", "req"], ["c", "a", "req"], ["a", "p", "req"]] } },
    { t: "Recap", k: "Recap", x: "Hash passwords with a slow salted algorithm, offer **multi-factor** login, rate-limit attempts, always use HTTPS, and give identical errors for \"no such user\" and \"wrong password\".", hl: [9, 10], n: ["say", "\"Short-lived JWT access tokens verified at the gateway, plus refresh tokens stored server-side so sessions can be revoked.\""], s: { t: "sys", n: [C, ["g", "lb", "Gateway", 2.8, 2, { badge: "verifies token" }], ["a", "svc", "Services", 5.8, 2]], e: [["c", "g", { bi: 1 }], ["g", "a"]], f: [["c", "g", "req"], ["g", "a", "req"]] } },
  ]);
  G("sd", "Security", "authorization", "Authorization", "Deciding what an authenticated user is allowed to do.", { mins: 6, level: "Intermediate",
    learn: ["Authentication versus authorization", "Roles and permissions", "Check ownership on every request"],
    code: `
ROLES = {
    "viewer": {"doc:read"},
    "editor": {"doc:read", "doc:write"},
    "admin":  {"doc:read", "doc:write", "doc:delete", "user:manage"},
}

def require(user, permission):
    if permission not in ROLES[user.role]:
        raise Forbidden()                     # 403

def get_invoice(user, invoice_id):
    require(user, "doc:read")
    invoice = db.get_invoice(invoice_id)
    if invoice.owner_id != user.id and user.role != "admin":
        raise Forbidden()                     # logged in, but not yours
    return invoice` }, [
    { t: "Two questions", k: "Terms", x: "**Authentication**: who are you? Failure is `401`. **Authorization**: are you allowed to do this? Failure is `403`. Passing the first says nothing about the second.", s: { t: "sys", n: [C, ["n", "id", "Who?\n401", 2.8, 2], ["z", "lock", "Allowed?\n403", 5, 2, { hi: 1 }], ["a", "svc", "Resource", 7, 2]], e: [["c", "n"], ["n", "z"], ["z", "a"]], f: [["c", "n", "req"], ["n", "z", "req"], ["z", "a", "req"]] } },
    { t: "The classic hole", k: "Problem", x: "Ann is logged in and opens `/invoices/1001`. She changes the URL to `/invoices/1002`, which is Bo's. If the server only checks that she is logged in, she sees it.", n: ["watch", "This is the most common serious web vulnerability: a missing ownership check."], s: { t: "sys", n: [["c", "client", "Ann", 0, 2], ["a", "server", "API", 3.4, 2, { badge: "GET /invoices/1002" }], ["db", "db", "invoices", 6.4, 2, { badge: "owner: Bo" }]], e: [["c", "a", { bi: 1, bad: 1 }], ["a", "db", { bi: 1 }]], f: [["c", "a", "req"], ["a", "db", "req"], ["a", "c", "bad"]] }, st: [["Bo's invoice leaked", "yes", "bad"]] },
    { t: "Check the object", k: "Fix", x: "On **every** request, on the **server**, check that this user may act on this specific object. Hiding a button in the UI protects nothing.", hl: [12, 13, 14, 15, 16], s: { t: "sys", n: [["c", "client", "Ann", 0, 2], ["a", "server", "API", 3.4, 2, { badge: "owner ≠ Ann → 403", hi: 1 }], ["db", "db", "invoices", 6.4, 2]], e: [["c", "a", { bi: 1 }], ["a", "db", { bi: 1 }]], f: [["c", "a", "req"], ["a", "c", "res"]] }, st: [["Bo's invoice leaked", "no", "ok"]] },
    { t: "Roles", k: "RBAC", x: "**Role-based access control**: users get roles, roles get permissions. Code asks for a permission, never for a role name, so roles can change without touching code.", hl: [1, 2, 3, 4, 5, 7, 8, 9], s: { t: "grid", g: [["✓", "", ""], ["✓", "✓", ""], ["✓", "✓", "✓"]], rl: ["viewer", "editor", "admin"], cl: ["read", "write", "delete"], c: { "0,0": "ok", "1,0": "ok", "1,1": "ok", "2,0": "ok", "2,1": "ok", "2,2": "ok" } } },
    { t: "Recap", k: "Recap", x: "- **Least privilege**: grant the minimum, to people and to services.\n- **Deny by default**: no rule means no access.\n- **RBAC** for coarse rules; attribute or relationship rules (\"members of the document's team\") for fine ones.\n- Log who did what.", n: ["say", "\"The gateway authenticates; each service still authorizes the action against the specific resource.\""], s: { t: "sys", n: [C, ["n", "id", "Who?", 2.8, 2], ["z", "lock", "Allowed?", 5, 2], ["a", "svc", "Resource", 7, 2]], e: [["c", "n"], ["n", "z"], ["z", "a"]], f: [["c", "n", "req"], ["n", "z", "req"], ["z", "a", "req"]] } },
  ]);
  G("sd", "Security", "encryption", "Encryption", "Keeping data unreadable to anyone without the key, on the wire and on disk.", { mins: 7, level: "Intermediate",
    learn: ["Symmetric and asymmetric keys", "What TLS does", "Encryption at rest and key management"],
    code: `
from cryptography.fernet import Fernet
import hashlib

key = Fernet.generate_key()            # symmetric: one shared secret
box = Fernet(key)
token = box.encrypt(b"card 4242 4242 4242 4242")
box.decrypt(token)                     # original bytes

hashlib.sha256(b"hello").hexdigest()   # hash: one-way, no key, not encryption

# keys come from a secrets manager, never from the repository
key = secrets_manager.get("payments/data-key")` }, [
    { t: "Anyone can listen", k: "Problem", x: "Over plain HTTP, every router and Wi-Fi hotspot between user and server can read and change the traffic: passwords, cookies, card numbers.", s: { t: "sys", n: [C, ["x", "client", "Listener", 3.4, .2, { badge: "password=hunter2" }], ["a", "server", "Server", 6.6, 2]], e: [["c", "a", { bad: 1, lab: "HTTP" }], ["c", "x", { dash: 1 }]], f: [["c", "a", "bad"], ["c", "x", "bad"]] } },
    { t: "Symmetric", k: "Tool 1", x: "One **shared key** both encrypts and decrypts (AES). Very fast. The difficulty is getting that key to the other side without the listener seeing it.", hl: [4, 5, 6, 7], s: [{ t: "arr", a: ["card", "4242", "4242"], idx: false, lab: "plain text" }, { t: "arr", a: ["gAAA", "x9Qz", "7fLm"], idx: false, hi: [0, 1, 2], lab: "cipher text (same key decrypts)" }] },
    { t: "Asymmetric", k: "Tool 2", x: "A **key pair**. Anything encrypted with the **public** key can be opened only with the **private** key. The public key can be shown to the world. It is slow, so it is used just long enough to agree a symmetric key.", s: { t: "sys", n: [C, ["a", "server", "Server", 5.4, 2, { badge: "private key stays here" }]], e: [["c", "a", { bi: 1, lab: "public key ←   → locked secret", hi: 1 }]], f: [["a", "c", "res"], ["c", "a", "req"]] } },
    { t: "TLS", k: "In transit", x: "HTTPS combines both. The server presents a **certificate** (its public key, signed by a trusted authority), the two sides agree a session key, and everything after is symmetric. You get secrecy, integrity and proof of who the server is.", s: { t: "sys", n: [C, ["x", "client", "Listener", 3.4, .2, { badge: "x9Qz7fLm…", dim: 1 }], ["a", "server", "Server", 6.6, 2, { badge: "certificate ✓" }]], e: [["c", "a", { bi: 1, lab: "TLS", hi: 1 }], ["c", "x", { dash: 1 }]], f: [["c", "a", "req"], ["a", "c", "res"]] } },
    { t: "At rest", k: "On disk", x: "Encrypt disks, database files and backups so a stolen drive or leaked backup is useless. For the most sensitive fields, encrypt the value itself in the application. Keys live in a **key management service** and are rotated.", hl: [11, 12], s: { t: "sys", n: [["a", "server", "App", .6, 2], ["k", "lock", "Key\nservice", 3.4, .4, { hi: 1 }], ["db", "db", "encrypted DB", 6, 2], ["b", "store", "encrypted\nbackups", 6, 3.8]], e: [["a", "k", { bi: 1 }], ["a", "db", { bi: 1 }], ["db", "b", { dash: 1 }]], f: [["a", "k", "req"], ["k", "a", "res"], ["a", "db", "write"]] } },
    { t: "Recap", k: "Recap", x: "- **Encryption** is reversible with a key. **Hashing** is one-way (passwords, checksums). **Encoding** such as Base64 is not security at all.\n- TLS everywhere, including between internal services.\n- Never write your own cryptography and never commit a key.", hl: [9], n: ["say", "\"TLS in transit, encryption at rest with keys in a KMS, and card data tokenised by the payment provider so we never store it.\""], s: { t: "sys", n: [C, ["a", "server", "Server", 3.4, 2], ["db", "db", "encrypted DB", 6.4, 2]], e: [["c", "a", { bi: 1, lab: "TLS" }], ["a", "db", { bi: 1, lab: "TLS" }]], f: [["c", "a", "req"], ["a", "db", "req"]] } },
  ]);
  G("sd", "Shipping", "testing", "Testing strategy", "Many fast small tests, fewer slow big ones.", { mins: 6, level: "Beginner",
    learn: ["Unit, integration and end-to-end tests", "The test pyramid", "Test doubles and load tests"],
    code: `
def price_with_tax(cents, rate):
    return round(cents * (1 + rate))

def test_price_with_tax():                       # unit: pure logic, milliseconds
    assert price_with_tax(1000, 0.2) == 1200

def test_create_order(client, db):               # integration: real DB, real HTTP layer
    r = client.post("/orders", json={"sku": "A1", "qty": 2})
    assert r.status_code == 201
    assert db.count("orders") == 1

def test_checkout_charges_once(fake_payments):   # test double for a third party
    checkout(cart, payments=fake_payments)
    assert fake_payments.calls == 1` }, [
    { t: "Unit tests", k: "Level 1", x: "Test one function or class on its own, with no network or database. They run in milliseconds, so you can have thousands and run them on every save.", hl: [4, 5], s: { t: "bars", a: [1], labs: ["unit"], ok: [0], lab: "seconds to run" }, st: [["Speed", "ms each", "ok"], ["Finds", "logic bugs"]] },
    { t: "Integration tests", k: "Level 2", x: "Test several parts together: the HTTP handler, the query and a real database. They catch what unit tests cannot: wrong SQL, bad wiring, serialisation mistakes.", hl: [7, 8, 9, 10], s: { t: "sys", n: [["t", "client", "Test", .6, 2], ["a", "server", "App", 3.4, 2, { hi: 1 }], ["db", "db", "test DB", 6.2, 2, { hi: 1 }]], e: [["t", "a", { bi: 1 }], ["a", "db", { bi: 1 }]], f: [["t", "a", "req"], ["a", "db", "write"], ["a", "t", "res"]] }, st: [["Speed", "100s of ms", "warn"], ["Finds", "wiring bugs"]] },
    { t: "End-to-end tests", k: "Level 3", x: "Drive the whole deployed system the way a user does: open the page, click buy, check the email. Highest confidence, but slow and prone to failing for unrelated reasons. Keep to the few critical journeys.", s: { t: "sys", n: [["t", "client", "Browser\nrobot", 0, 2], ["w", "server", "Web", 2.4, 2], ["a", "svc", "API", 4.6, 2], ["db", "db", "DB", 6.8, 2]], e: [["t", "w", { bi: 1 }], ["w", "a"], ["a", "db"]], f: [["t", "w", "req"], ["w", "a", "req"], ["a", "db", "req"]] }, st: [["Speed", "seconds to minutes", "bad"], ["Finds", "broken journeys"]] },
    { t: "The pyramid", k: "Balance", x: "Lots of unit tests at the base, fewer integration tests, a handful of end-to-end tests at the top. Invert it and the suite becomes slow and unreliable, and people stop running it.", s: { t: "bars", a: [70, 25, 5], labs: ["unit", "integration", "end-to-end"], ok: [0], hi: [1], lab: "share of tests (%)" } },
    { t: "Doubles and load", k: "Extras", x: "Replace things you do not control (payment provider, email) with **fakes** so tests are fast and repeatable. Separately, **load test** before launch: replay realistic traffic at 2× the expected peak and watch where it breaks.", hl: [12, 13, 14], s: { t: "sys", n: [["t", "client", "Test", .6, 2], ["a", "server", "Checkout", 3.4, 2], ["f", "ext", "Fake\npayments", 6.2, 2, { hi: 1, badge: "calls: 1" }]], e: [["t", "a"], ["a", "f"]], f: [["t", "a", "req"], ["a", "f", "req"]] } },
    { t: "Recap", k: "Recap", x: "Test behaviour, not implementation. Every bug fix gets a test that would have caught it. Tests run automatically on every change (next lesson).", n: ["say", "\"Unit tests for the logic, integration tests against a real database, a few end-to-end checks on checkout, and a load test before launch.\""], s: { t: "bars", a: [70, 25, 5], labs: ["unit", "integration", "end-to-end"], ok: [0, 1, 2], lab: "share of tests (%)" } },
  ]);
  const PIPE = (o) => ({ t: "sys", n: [["d", "client", "Commit", 0, 2], ["b", "worker", "Build\n+ test", 2.2, 2, o.b], ["s", "server", "Staging", 4.4, 2, o.s], ["p", "server", "Production", 6.8, 2, o.p]], e: [["d", "b"], ["b", "s", o.bs], ["s", "p", o.sp]], f: o.f });
  G("sd", "Shipping", "cicd", "CI/CD", "From commit to production automatically, in small safe steps.", { mins: 7, level: "Intermediate",
    learn: ["Continuous integration", "Rolling, blue-green and canary releases", "Feature flags and rollback"],
    code: `
def deploy(version):
    run("pytest -q")                         # CI: fail fast
    image = build_image(version)

    canary = start_instances(image, count=1)
    route_traffic(canary, percent=5)
    time.sleep(600)
    if error_rate(canary) > 2 * error_rate(stable):
        route_traffic(canary, percent=0)     # automatic rollback
        raise DeployFailed(version)

    rolling_update(image, batch=0.25)        # replace 25% at a time

if flags.enabled("new-checkout", user):      # release ≠ deploy
    return new_checkout(user)` }, [
    { t: "Big manual releases", k: "Problem", x: "Changes pile up for a month, then ship together by hand on a Friday. When something breaks, any of 200 changes could be the cause.", s: PIPE({ b: { dim: 1 }, s: { dim: 1 }, p: { down: 1 }, sp: { bad: 1 }, f: [["s", "p", "bad"]] }), st: [["Changes per release", "200", "bad"], ["Time to find the bug", "days", "bad"]] },
    { t: "Continuous integration", k: "CI", x: "Every commit triggers an automatic **build and test** run. Broken code is caught in minutes, while the author still remembers the change, and never reaches the main branch.", hl: [2, 3], s: PIPE({ b: { hi: 1, badge: "412 tests ✓" }, s: { dim: 1 }, p: { dim: 1 }, f: [["d", "b", "req"]] }), st: [["Feedback", "6 min", "ok"]] },
    { t: "Continuous delivery", k: "CD", x: "A passing build is packaged once as an immutable **artifact** and promoted through staging to production by the pipeline, not by hand. Deploys become small, frequent and boring.", s: PIPE({ b: { badge: "image v42" }, s: { badge: "v42" }, p: { badge: "v41" }, f: [["d", "b", "req"], ["b", "s", "req"], ["s", "p", "req"]] }), st: [["Changes per release", "1–3", "ok"], ["Deploys per day", "20", "ok"]] },
    { t: "Canary", k: "Strategy", x: "Send 5% of traffic to the new version and compare its error rate and latency with the old one. Healthy: widen. Not healthy: route traffic back automatically. Few users ever see a bad release.", hl: [5, 6, 7, 8, 9, 10], s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2.4, 2], ["o", "server", "v41", 5.4, .6, { badge: "95%" }], ["n", "server", "v42 canary", 5.4, 3.4, { hi: 1, badge: "5%" }]], e: [["u", "lb", { bi: 1 }], ["lb", "o"], ["lb", "n", { dash: 1 }]], f: [["lb", "o", "req"], ["lb", "o", "req"], ["lb", "n", "req"]] }, st: [["Errors v41", "0.1%"], ["Errors v42", "0.1%", "ok"]] },
    { t: "Rolling and blue-green", k: "Strategy", x: "**Rolling**: replace instances a few at a time, so capacity never drops much. **Blue-green**: bring up a full second copy, switch all traffic at once, keep the old one for instant rollback. Both need the old and new versions to work side by side, so database changes must be backward compatible.", hl: [12], s: { t: "sys", n: [U, ["lb", "lb", "Load\nbalancer", 2.4, 2], ["o", "server", "blue v41", 5.4, .6, { dim: 1 }], ["n", "server", "green v42", 5.4, 3.4, { hi: 1, badge: "100%" }]], e: [["u", "lb", { bi: 1 }], ["lb", "o", { dash: 1 }], ["lb", "n"]], f: [["lb", "n", "req"], ["n", "lb", "res"]] } },
    { t: "Recap", k: "Recap", x: "Ship small changes often, behind automated tests, with a gradual rollout and a one-step rollback. **Feature flags** separate deploying code from releasing a feature: ship it dark, then turn it on for 1% of users.", hl: [14, 15], n: ["say", "\"Every merge runs CI, then a canary at 5% with automatic rollback before a rolling deploy.\""], s: PIPE({ b: { badge: "✓" }, s: { badge: "✓" }, p: { badge: "v42", hi: 1 }, f: [["d", "b", "req"], ["b", "s", "req"], ["s", "p", "req"]] }) },
  ]);
})();
