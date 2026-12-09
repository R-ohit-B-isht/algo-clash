(function () {
  const U = (l) => ["u", "users", l || "users", 0, 2];
  G("sd", "Scaling", "vertical-horizontal", "Vertical vs horizontal", "A bigger machine, or more machines.", { mins: 7, level: "Beginner",
    learn: ["Spot an overloaded server", "Scale up and its ceiling", "Scale out and what it requires"],
    code: `
import math

peak_qps = 12_000
per_server = 2_000          # measured capacity of one box
headroom = 0.7              # run at 70%, not 100%

servers = math.ceil(peak_qps / (per_server * headroom))
print(servers)              # 9, plus 1 spare for a failure` }, [
    { t: "One server", k: "Setup", x: "The app runs on one machine. With a few users its CPU sits near idle.", s: { t: "sys", n: [U("100 users"), ["app", "server", "Server", 4, 2, { load: 3 }]], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"]] }, st: [["Requests", "20/s"], ["CPU", "3%", "ok"], ["p95 latency", "20 ms", "ok"]] },
    { t: "Traffic spike", k: "Problem", x: "A post goes viral. The CPU hits 100%, requests queue, pages time out.", n: ["watch", "Symptoms of overload: rising latency, timeouts, and errors while the code is unchanged."], s: { t: "sys", n: [U("50,000 users"), ["app", "server", "Server", 4, 2, { load: 100 }]], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["u", "app", "bad"], ["u", "app", "bad"]] }, st: [["Requests", "12,000/s", "bad"], ["CPU", "100%", "bad"], ["p95 latency", "8 s", "bad"]] },
    { t: "Scale up", k: "Fix 1", x: "**Vertical scaling**: move to a bigger machine with more CPU and memory. Nothing in the code changes, which makes it the right first move.", ch: ["~ 4 cores → 32 cores"], s: { t: "sys", n: [U("50,000 users"), ["app", "server", "Bigger\nserver", 4, 2, { load: 70, hi: 1 }]], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"]] }, st: [["Requests", "12,000/s"], ["CPU", "70%", "warn"], ["p95 latency", "60 ms", "ok"]] },
    { t: "The ceiling", k: "Limit", x: "Machines only get so big, the price rises faster than the power, and it is still **one** machine: if it dies, everything is down.", n: ["watch", "A single server is a single point of failure, however large it is."], s: { t: "sys", n: [U("50,000 users"), ["app", "server", "Bigger\nserver", 4, 2, { down: 1 }]], e: [["u", "app", { bad: 1 }]], f: [["u", "app", "bad"]] }, st: [["Requests served", "0/s", "bad"], ["Availability", "down", "bad"]] },
    { t: "Scale out", k: "Fix 2", x: "**Horizontal scaling**: run several ordinary machines behind a **load balancer**. Add machines for more capacity; lose one and the rest carry on.", hl: [3, 4, 5, 7, 8], ch: ["+ Load balancer", "+ 3 identical servers"], s: { t: "sys", n: [U("50,000 users"), ["lb", "lb", "Load\nbalancer", 2.6, 2], ["a1", "server", "Server 1", 5.4, .4, { load: 55 }], ["a2", "server", "Server 2", 5.4, 2, { load: 55 }], ["a3", "server", "Server 3", 5.4, 3.6, { load: 55 }]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"]], f: [["u", "lb", "req"], ["lb", "a1", "req"], ["lb", "a2", "req"], ["lb", "a3", "req"]] }, st: [["Requests", "12,000/s"], ["CPU each", "55%", "ok"], ["Survives a failure", "yes", "ok"]] },
    { t: "Recap", k: "Recap", x: "| | Scale up | Scale out |\n|---|---|---|\n| Effort | none | needs a load balancer and stateless servers |\n| Limit | biggest machine | practically none |\n| Failure | everything down | one of many |\n\nStart by scaling up; scale out when you need availability or outgrow one box.", n: ["say", "\"I would scale the stateless app tier horizontally behind a load balancer and keep 30% headroom.\""], s: { t: "sys", n: [U(), ["lb", "lb", "Load\nbalancer", 2.6, 2], ["a1", "server", "Server 1", 5.4, .4, { load: 55 }], ["a2", "server", "Server 2", 5.4, 2, { load: 55 }], ["a3", "server", "Server 3", 5.4, 3.6, { load: 55 }]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"]], f: [["u", "lb", "req"], ["lb", "a2", "req"]] } },
  ]);
  const three = (o1, o2, o3) => [U(), ["lb", "lb", "Load\nbalancer", 2.6, 2], ["a1", "server", "Server 1", 5.4, .4, o1], ["a2", "server", "Server 2", 5.4, 2, o2], ["a3", "server", "Server 3", 5.4, 3.6, o3]];
  const E3 = [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"]];
  G("sd", "Scaling", "load-balancing", "Load balancing", "One front door that spreads requests over many servers.", { mins: 7, level: "Beginner",
    learn: ["Round robin, least connections, hashing", "Health checks", "Layer 4 versus layer 7"],
    code: `
import itertools

servers = ["s1", "s2", "s3"]
rr = itertools.cycle(servers)

def round_robin():
    return next(rr)

active = {"s1": 12, "s2": 3, "s3": 8}
def least_connections():
    return min(active, key=active.get)          # "s2"

def by_hash(user_id):
    return servers[hash(user_id) % len(servers)]  # same user → same server

healthy = [s for s in servers if ping(s)]       # health check` }, [
    { t: "The front door", k: "Concept", x: "Clients talk to one address: the load balancer. It forwards each request to one of the servers behind it and passes the answer back.", s: { t: "sys", n: three({ load: 40 }, { load: 40 }, { load: 40 }), e: E3, f: [["u", "lb", "req"], ["lb", "a1", "req"]] } },
    { t: "Round robin", k: "Algorithm", x: "Take turns: 1, 2, 3, 1, 2, 3. Simple and fair when requests cost about the same.", hl: [3, 4, 6, 7], s: { t: "sys", n: three({ load: 40, hi: 1 }, { load: 40 }, { load: 40 }), e: E3, f: [["lb", "a1", "req"], ["lb", "a2", "req"], ["lb", "a3", "req"]] }, st: [["Server 1", "33%"], ["Server 2", "33%"], ["Server 3", "33%"]] },
    { t: "Least connections", k: "Algorithm", x: "Some requests are slow (a report, an upload). Round robin would keep piling work on a busy server. **Least connections** sends the next request to whichever has the fewest in progress.", hl: [9, 10, 11], s: { t: "sys", n: three({ load: 90, badge: "12 active" }, { load: 25, badge: "3 active", hi: 1 }, { load: 60, badge: "8 active" }), e: E3, f: [["u", "lb", "req"], ["lb", "a2", "req"]] } },
    { t: "Health checks", k: "Reliability", x: "The balancer pings every server every few seconds. One that stops answering is taken out of rotation, and put back when it recovers. Users never notice.", hl: [16], ch: ["- Server 2 removed from rotation"], s: { t: "sys", n: three({ load: 60 }, { down: 1 }, { load: 60 }), e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2", { bad: 1 }], ["lb", "a3"]], f: [["lb", "a2", "hc"], ["lb", "a1", "req"], ["lb", "a3", "req"]] }, st: [["Healthy", "2 of 3", "warn"], ["Errors seen by users", "0", "ok"]] },
    { t: "Sticky or hashed", k: "Algorithm", x: "Hashing the user id (or IP) sends the same user to the same server every time. Useful for caches that are local to a server, risky if you rely on it for login sessions.", hl: [13, 14], s: { t: "sys", n: three({ load: 45 }, { load: 45 }, { load: 45, badge: "user 42", hi: 1 }), e: E3, f: [["u", "lb", "req"], ["lb", "a3", "req"]] } },
    { t: "Recap", k: "Recap", x: "**Layer 4** balancers route by IP and port: fast, blind to content. **Layer 7** balancers read HTTP: they can route by path, terminate TLS and retry. Run at least **two** balancers so the front door itself is not a single point of failure.", n: ["say", "\"A layer 7 load balancer with health checks in front of the app servers, least-connections because request cost varies.\""], s: { t: "sys", n: three({ load: 45 }, { load: 45 }, { load: 45 }), e: E3, f: [["u", "lb", "req"], ["lb", "a1", "req"], ["lb", "a2", "req"], ["lb", "a3", "req"]] } },
  ]);
  G("sd", "Scaling", "stateless", "Stateless services", "Keep user state out of the app servers so any server can answer any request.", { mins: 6, level: "Beginner",
    learn: ["Why in-memory sessions break scaling", "Moving state to a shared store", "Tokens as an alternative"],
    code: `
# stateful: lives in this process only
sessions = {}
def login_bad(user):
    sessions[user.id] = {"cart": []}

# stateless: any server can read it
def login(user):
    sid = new_id()
    redis.set(f"session:{sid}", json.dumps({"user": user.id, "cart": []}), ex=3600)
    return sid                                   # sent to the browser as a cookie

def handle(request):
    data = json.loads(redis.get(f"session:{request.cookie}"))` }, [
    { t: "State in memory", k: "Problem", x: "Server 1 keeps the logged-in session in its own memory. The user's next request lands on server 2, which has never heard of them: logged out.", hl: [1, 2, 3, 4], n: ["watch", "Anything stored in a server's memory or local disk is invisible to the other servers."], s: { t: "sys", n: three({ badge: "session: ann", hi: 1 }, { badge: "who?" }, {}), e: E3, f: [["u", "lb", "req"], ["lb", "a2", "bad"]] }, st: [["Random logouts", "yes", "bad"]] },
    { t: "Sticky sessions", k: "Patch", x: "You could pin each user to one server. But when that server restarts or is removed, its users lose everything, and load can no longer be balanced freely.", s: { t: "sys", n: three({ down: 1, badge: "sessions lost" }, {}, {}), e: [["u", "lb", { bi: 1 }], ["lb", "a1", { bad: 1 }], ["lb", "a2"], ["lb", "a3"]], f: [["u", "lb", "req"], ["lb", "a2", "bad"]] } },
    { t: "Move the state out", k: "Fix", x: "Store sessions in a **shared store** such as Redis. Servers keep nothing between requests: they are **stateless**. Any server can serve any user.", hl: [7, 8, 9, 10, 12, 13], ch: ["+ Shared session store", "~ Servers hold no user state"], s: { t: "sys", n: [U(), ["lb", "lb", "Load\nbalancer", 2.2, 2], ["a1", "server", "Server 1", 4.4, .6], ["a2", "server", "Server 2", 4.4, 3.2], ["r", "cache", "Session\nstore", 6.6, 2, { hi: 1, badge: "session: ann" }]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["a1", "r", { bi: 1 }], ["a2", "r", { bi: 1 }]], f: [["u", "lb", "req"], ["lb", "a2", "req"], ["a2", "r", "req"], ["r", "a2", "res"]] }, st: [["Random logouts", "no", "ok"]] },
    { t: "Now scaling is easy", k: "Payoff", x: "Add a server: it works at once. Remove one, deploy a new version, or let auto-scaling follow the traffic: nobody is logged out.", ch: ["+ Server 3 added with no migration"], s: { t: "sys", n: [U(), ["lb", "lb", "Load\nbalancer", 2.2, 2], ["a1", "server", "Server 1", 4.4, .2], ["a2", "server", "Server 2", 4.4, 2], ["a3", "server", "Server 3", 4.4, 3.8, { hi: 1 }], ["r", "cache", "Session\nstore", 6.6, 2]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"], ["a1", "r"], ["a2", "r"], ["a3", "r"]], f: [["lb", "a3", "req"], ["a3", "r", "req"]] } },
    { t: "Recap", k: "Recap", x: "Stateless does not mean no state. It means state lives in a **database, cache or object store**, not in the process. An alternative for sessions is a signed **token** (JWT) that the client sends each time, so nothing is stored server-side at all.", n: ["say", "\"The app tier is stateless; sessions live in Redis, so I can add or remove servers freely.\""], s: { t: "sys", n: [U(), ["lb", "lb", "Load\nbalancer", 2.2, 2], ["a1", "server", "Server 1", 4.4, .6], ["a2", "server", "Server 2", 4.4, 3.2], ["r", "cache", "Session\nstore", 6.6, 2]], e: [["u", "lb", { bi: 1 }], ["lb", "a1"], ["lb", "a2"], ["a1", "r"], ["a2", "r"]], f: [["u", "lb", "req"], ["lb", "a1", "req"]] } },
  ]);
})();
