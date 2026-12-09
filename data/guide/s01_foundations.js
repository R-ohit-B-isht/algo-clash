(function () {
  const U = ["u", "users", "user", 0, 2];
  G("sd", "Foundations", "request-journey", "How a request travels", "What happens between typing an address and seeing the page.", { mins: 8, level: "Beginner",
    learn: ["DNS turns a name into an address", "TCP and TLS set up a safe connection", "HTTP request and response", "Where the time goes"],
    code: `
import socket, ssl

host = "example.com"
ip = socket.gethostbyname(host)                 # 1. DNS lookup
raw = socket.create_connection((ip, 443))       # 2. TCP handshake
conn = ssl.create_default_context().wrap_socket(raw, server_hostname=host)  # 3. TLS
conn.sendall(b"GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n")  # 4. request
print(conn.recv(200).decode())                  # 5. response: HTTP/1.1 200 OK ...` }, [
    { t: "A name is not an address", k: "Start", x: "You type `shop.example.com`. Computers find each other by **IP address**, not by name, so the first job is to translate the name.", s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2, { hi: 1 }], ["app", "server", "Shop\nserver", 6, 2, { dim: 1 }]], e: [["u", "b"]] }, st: [["Elapsed", "0 ms"]] },
    { t: "DNS lookup", k: "Step 1", x: "The browser asks a **DNS resolver** for the address. The resolver may ask other name servers, then answers `203.0.113.7`. The result is cached, so the next lookup is instant.", hl: [4], s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2], ["dns", "ext", "DNS", 4, .5, { hi: 1, badge: "203.0.113.7" }], ["app", "server", "Shop\nserver", 6, 2, { dim: 1 }]], e: [["u", "b"], ["b", "dns", { bi: 1 }]], f: [["b", "dns", "req"], ["dns", "b", "res"]] }, st: [["Elapsed", "30 ms"], ["DNS", "30 ms"]] },
    { t: "TCP handshake", k: "Step 2", x: "The browser opens a **TCP** connection to that address with three messages: SYN, SYN-ACK, ACK. TCP makes sure bytes arrive complete and in order.", hl: [5], s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2], ["app", "server", "Shop\nserver", 6, 2, { hi: 1 }]], e: [["u", "b"], ["b", "app", { bi: 1, lab: "TCP" }]], f: [["b", "app", "req"], ["app", "b", "res"], ["b", "app", "req"]] }, st: [["Elapsed", "80 ms"], ["TCP", "50 ms"]] },
    { t: "TLS handshake", k: "Step 3", x: "For `https`, both sides now agree on encryption keys and the server proves who it is with a **certificate**. After this, nobody in between can read or change the traffic.", hl: [6], s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2], ["app", "server", "Shop\nserver", 6, 2, { badge: "certificate ✓" }]], e: [["u", "b"], ["b", "app", { bi: 1, lab: "TLS", hi: 1 }]], f: [["b", "app", "req"], ["app", "b", "res"]] }, st: [["Elapsed", "140 ms"], ["TLS", "60 ms"]] },
    { t: "HTTP request and response", k: "Step 4", x: "Finally the real question: `GET /`. The server runs code, usually reads a database, and answers with a **status code** (200 OK), headers and a body.", hl: [7, 8], s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2], ["app", "server", "Shop\nserver", 5, 2], ["db", "db", "database", 7, 3]], e: [["u", "b"], ["b", "app", { bi: 1, lab: "HTTPS" }], ["app", "db", { bi: 1 }]], f: [["b", "app", "req"], ["app", "db", "req"], ["db", "app", "res"], ["app", "b", "res"]] }, st: [["Elapsed", "260 ms"], ["Server work", "120 ms"]] },
    { t: "Recap", k: "Recap", x: "DNS → TCP → TLS → HTTP → render. Most of system design is about making one of these hops faster, safer or less likely to fail.\n\nStatus codes: **2xx** success, **3xx** redirect, **4xx** the client's mistake, **5xx** the server's.", n: ["say", "\"The client resolves DNS, connects over TLS to our load balancer, which forwards the request to an app server.\""], s: { t: "sys", n: [U, ["b", "client", "Browser", 2, 2], ["dns", "ext", "DNS", 4, .5], ["app", "server", "Shop\nserver", 5, 2], ["db", "db", "database", 7, 3]], e: [["u", "b"], ["b", "dns"], ["b", "app", { bi: 1 }], ["app", "db", { bi: 1 }]], f: [["b", "app", "req"], ["app", "b", "res"]] }, st: [["DNS", "30 ms"], ["TCP + TLS", "110 ms"], ["Server", "120 ms"], ["Total", "260 ms"]] },
  ]);
  const A = (o) => ["app", "server", "Server", 3, 2, o];
  G("sd", "Foundations", "latency-throughput", "Latency and throughput", "How long one request takes, and how many you can serve at once.", { mins: 7, level: "Beginner",
    learn: ["Latency versus throughput", "Why averages hide problems: p50, p95, p99", "What happens at saturation"],
    code: `
import statistics

times = sorted([12, 14, 15, 15, 16, 18, 20, 22, 30, 480])   # ms

def pct(p):
    return times[min(len(times) - 1, int(p / 100 * len(times)))]

print(statistics.mean(times))   # 64.2  ← misleading
print(pct(50))                  # 18    most users
print(pct(95))                  # 480   the unlucky ones` }, [
    { t: "Two different questions", k: "Concept", x: "**Latency** is how long one request takes (milliseconds). **Throughput** is how many requests finish per second. A system can be good at one and bad at the other.", s: { t: "sys", n: [["u", "users", "users", 0, 2], A({ load: 30 })], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"]] }, st: [["Latency", "15 ms", "ok"], ["Throughput", "300 req/s"], ["Server load", "30%", "ok"]] },
    { t: "Averages lie", k: "Measure", x: "Nine requests take about 15 ms and one takes 480 ms. The average says 64 ms, which describes nobody.\n\nUse **percentiles**: p50 is the typical user; p95 and p99 are the slow tail.", hl: [3, 8, 9, 10], n: ["key", "Quote p95 or p99, never the average. Busy users make many requests, so most of them hit the tail sooner or later."], s: { t: "bars", a: [12, 14, 15, 15, 16, 18, 20, 22, 30, 120], labs: ["", "", "", "", "", "p50", "", "", "", "p95"], hi: [5], bad: [9], lab: "10 requests, sorted (last bar is 480 ms)" }, st: [["Mean", "64 ms", "warn"], ["p50", "18 ms", "ok"], ["p95", "480 ms", "bad"]] },
    { t: "More load", k: "Grow", x: "Traffic triples. The server still keeps up, so throughput rises and latency barely moves. This is the healthy zone.", s: { t: "sys", n: [["u", "users", "more users", 0, 2], A({ load: 85 })], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["u", "app", "req"], ["app", "u", "res"]] }, st: [["Latency p95", "40 ms", "ok"], ["Throughput", "900 req/s", "ok"], ["Server load", "85%", "warn"]] },
    { t: "Saturation", k: "Limit", x: "Past its capacity the server cannot go faster. Extra requests **wait in a queue**, so latency shoots up while throughput stays flat, then falls as requests time out.", n: ["watch", "Latency does not rise gently near the limit. It climbs steeply. Keep headroom."], s: { t: "sys", n: [["u", "users", "too many", 0, 2], A({ load: 100 })], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["u", "app", "bad"], ["u", "app", "bad"]] }, st: [["Latency p95", "3,000 ms", "bad"], ["Throughput", "1,000 req/s", "warn"], ["Server load", "100%", "bad"]] },
    { t: "Recap", k: "Recap", x: "- Latency: time per request. Report p95/p99.\n- Throughput: requests per second.\n- Capacity: the throughput where latency is still acceptable.\n- An **SLO** states the target, for example \"p99 under 300 ms\".", n: ["say", "\"Let me target a p99 of 200 ms at 5,000 requests per second, and size for double that.\""], s: { t: "sys", n: [["u", "users", "users", 0, 2], A({ load: 60 })], e: [["u", "app", { bi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"]] }, st: [["Latency p95", "25 ms", "ok"], ["Throughput", "600 req/s", "ok"], ["Headroom", "40%", "ok"]] },
  ]);
  G("sd", "Foundations", "napkin-math", "Napkin math", "Rough numbers in a minute, to see what size of system you are designing.", { mins: 8, level: "Beginner",
    learn: ["Users → requests per second", "Storage per year", "Numbers worth memorising"],
    code: `
dau = 10_000_000                 # daily active users
reads_per_user = 20
writes_per_user = 2
DAY = 86_400                     # ≈ 100,000 seconds

read_qps = dau * reads_per_user / DAY        # ≈ 2,300
write_qps = dau * writes_per_user / DAY      # ≈ 230
peak_qps = read_qps * 3                      # ≈ 7,000

post_bytes = 1_000                           # 1 KB each
per_year = dau * writes_per_user * post_bytes * 365
print(per_year / 1e12, "TB")                 # ≈ 7.3 TB` }, [
    { t: "Why estimate", k: "Purpose", x: "10 requests a second and 100,000 requests a second need completely different designs. A rough estimate tells you which world you are in before you draw a single box.", s: { t: "bars", a: [1, 3, 9, 27], labs: ["10/s", "1k/s", "10k/s", "100k/s"], lab: "one server → many → sharded", ok: [0], hi: [1], bad: [3] } },
    { t: "Requests per second", k: "Traffic", x: "10 million daily users × 20 reads each = 200 million reads a day. A day is about **100,000 seconds**, so that is about 2,000 reads per second. Writes: about 200 per second.", hl: [1, 2, 3, 4, 6, 7], n: ["key", "A day ≈ 10⁵ seconds. 1 million per day ≈ 12 per second."], s: { t: "sys", n: [["u", "users", "10 M users", 0, 2], ["app", "server", "Service", 3.5, 2, { badge: "2,300 reads/s" }], ["db", "db", "database", 6.5, 2, { badge: "230 writes/s" }]], e: [["u", "app", { bi: 1 }], ["app", "db", { bi: 1 }]], f: [["u", "app", "req"], ["app", "db", "write"]] }, st: [["Read QPS", "2,300"], ["Write QPS", "230"], ["Read : write", "10 : 1"]] },
    { t: "Peak", k: "Traffic", x: "Traffic is not flat. Evenings and launches run at 2 to 5 times the average. Design for the **peak**, here about 7,000 reads per second.", hl: [8], s: { t: "bars", a: [2, 2, 3, 5, 7, 4, 2], labs: ["0h", "4h", "8h", "12h", "20h", "22h", "24h"], hi: [4], lab: "reads per second (thousands)" }, st: [["Average", "2,300/s"], ["Peak", "7,000/s", "warn"]] },
    { t: "Storage", k: "Data", x: "20 million posts a day × 1 KB = 20 GB a day, about **7 TB a year**. Add replicas (×3) and indexes and you are planning for about 25 TB. Images would dwarf this and belong in object storage.", hl: [10, 11, 12], s: { t: "bars", a: [7, 14, 21, 35], labs: ["1 yr", "2 yr", "3 yr", "5 yr"], lab: "terabytes of posts" }, st: [["Per day", "20 GB"], ["Per year", "7.3 TB"], ["With 3 copies", "22 TB", "warn"]] },
    { t: "Numbers to remember", k: "Reference", x: "| Thing | Roughly |\n|---|---|\n| Memory read | 100 ns |\n| SSD read | 100 µs |\n| Same-datacentre round trip | 0.5 ms |\n| Cross-continent round trip | 150 ms |\n| One server | 1k–10k simple req/s |\n| One SQL node | a few thousand writes/s |\n| 1 char | 1 byte; 1 KB a short post; 1 MB a photo |", s: { t: "bars", a: [1, 3, 5, 9], labs: ["memory", "SSD", "datacentre", "continent"], ok: [0], bad: [3], lab: "latency, each step ≈ 10–1,000× slower" } },
    { t: "Recap", k: "Recap", x: "State assumptions, round hard, and say what the numbers imply: \"2,000 reads a second fits a few app servers and a replicated database; 7 TB a year means we should think about sharding within a few years.\"", n: ["say", "\"Let me do a quick estimate: 10 million DAU, 20 reads each, so about 2,000 QPS average and 7,000 at peak.\""], s: { t: "sys", n: [["u", "users", "10 M users", 0, 2], ["app", "server", "Service", 3.5, 2], ["db", "db", "database", 6.5, 2]], e: [["u", "app", { bi: 1 }], ["app", "db", { bi: 1 }]], f: [["u", "app", "req"], ["app", "u", "res"]] }, st: [["Peak reads", "7,000/s"], ["Writes", "230/s"], ["Storage", "7 TB/yr"]] },
  ]);
})();
