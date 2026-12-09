T("Computer networks", "net-link-layer", "The link layer: Ethernet, MAC addresses, switches and ARP", "reference", `
The link layer moves a **frame** between two machines on the same local network. Everything above rides on it.

## Why layers
Each layer solves one problem and hides it from the layer above, so any part can be replaced: Wi-Fi instead of cable changes nothing for your browser.

| Layer | Unit | Address | Job | Examples |
| --- | --- | --- | --- | --- |
| Application | message | name / URL | what the program means | HTTP, DNS, SMTP |
| Transport | segment | port | process to process; reliability | TCP, UDP |
| Network | packet | IP address | machine to machine across networks | IP, ICMP |
| Link | frame | MAC address | one hop on a local network | Ethernet, Wi-Fi |
| Physical | bits | none | voltages, light, radio | cables, fibre |

Going down, each layer wraps the data in its own header (**encapsulation**); going up, each strips its header off.

## MAC addresses and frames
Every network card has a 48-bit **MAC address** (\`a4:83:e7:12:9c:01\`), meant to be unique in the world. An Ethernet frame is: destination MAC, source MAC, type (what is inside, e.g. IPv4), the payload (up to 1,500 bytes, the **MTU**), and a CRC checksum. A frame with a bad checksum is dropped silently; recovery is someone else's job.

## Hub, switch, router
- **Hub**: repeats every bit to every port. Everyone hears everything; collisions.
- **Switch**: learns which MAC is on which port by reading the **source** address of frames it sees, then sends each frame only to the right port. An unknown destination is flooded to all ports.
- **Router**: connects different networks; it works on IP addresses and replaces the frame's MAC addresses at every hop.

## ARP: from IP address to MAC address
To send to 192.168.1.7 on your own network you need its MAC. Your machine broadcasts "who has 192.168.1.7?"; the owner replies with its MAC; you cache the answer for a few minutes. For an address **outside** your network you ARP for the **gateway** (your router) instead. The IP destination stays the far machine; the MAC destination is the next hop.

ARP has no authentication, so a machine can lie ("I am the gateway") and intercept traffic: ARP spoofing.

## Sharing a wire or the air
- **CSMA/CD** (old shared Ethernet): listen before sending; if a collision is detected, stop and wait a random time that doubles with each failure (exponential backoff).
- **CSMA/CA** (Wi-Fi): a radio cannot hear a collision while sending, so it tries to avoid them: wait a random time first and require an acknowledgement for each frame.

## Finding errors
- **Parity**: one extra bit; catches any single-bit error.
- **Checksum**: add up the data; cheap, weak. Used by IP, TCP and UDP.
- **CRC**: treat the data as a polynomial and keep the remainder after division; catches bursts. Used by Ethernet.
- **Hamming code**: enough extra bits to locate and **correct** a single-bit error.

## VLANs
One physical switch can be split into several separate logical networks by tagging frames, so the accounts team and the guest Wi-Fi cannot see each other.

\`\`\`py
class Switch:
    def __init__(self, ports):
        self.table, self.ports = {}, ports
    def receive(self, port, src, dst):
        self.table[src] = port                         # learn from the source
        if dst in self.table:
            return [self.table[dst]]                   # forward to one port
        return [p for p in range(self.ports) if p != port]   # flood

sw = Switch(4)
print(sw.receive(0, "A", "B"))      # B unknown: flood
print(sw.receive(2, "B", "A"))      # A was learned on port 0
print(sw.receive(0, "A", "B"))      # B was learned on port 2

def crc(bits, poly):                # remainder of division modulo 2
    data = bits + [0] * (len(poly) - 1)
    for i in range(len(bits)):
        if data[i]:
            for j, p in enumerate(poly):
                data[i + j] ^= p
    return data[-(len(poly) - 1):]

msg, poly = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0], [1, 0, 1, 1]
check = crc(msg, poly)
print(check, crc(msg[:3] + [1] + msg[4:], poly) == check)     # a flipped bit changes the remainder
\`\`\``);

T("Computer networks", "net-ip-subnetting", "IP addressing, subnetting, NAT and DHCP", "reference", `
IP's job is to get a packet from any machine to any other across many networks. It makes one promise: best effort. Packets may be lost, repeated or reordered.

## Addresses
An IPv4 address is 32 bits written as four numbers (\`192.168.1.10\`). It has a **network part** (which network) and a **host part** (which machine on it). The split is given by the prefix length: \`/24\` means the first 24 bits are the network. The **subnet mask** says the same thing: \`/24\` = \`255.255.255.0\`.

For a block with prefix \`/p\`:

- addresses in the block: \`2^(32 − p)\`
- usable hosts: that minus 2 (the first is the **network address**, the last is the **broadcast address**)
- network address = IP AND mask; broadcast = network OR (NOT mask)

| Prefix | Mask | Addresses | Usable hosts |
| --- | --- | --- | --- |
| /8 | 255.0.0.0 | 16,777,216 | 16,777,214 |
| /16 | 255.255.0.0 | 65,536 | 65,534 |
| /24 | 255.255.255.0 | 256 | 254 |
| /26 | 255.255.255.192 | 64 | 62 |
| /30 | 255.255.255.252 | 4 | 2 |

**Worked example:** \`192.168.10.77/26\`. The block size is 64, so blocks start at .0, .64, .128, .192. 77 falls in .64–.127: network \`192.168.10.64\`, broadcast \`192.168.10.127\`, hosts .65–.126.

**How a machine decides where to send:** AND the destination with its own mask. Same network as mine → deliver directly (ARP for the destination). Different → send to the default gateway.

## Private addresses and NAT
\`10.0.0.0/8\`, \`172.16.0.0/12\` and \`192.168.0.0/16\` are private: free to use inside, never routed on the internet. Your router does **NAT**: it rewrites the source of outgoing packets to its one public address and a fresh port, remembers the mapping, and reverses it for replies. That is how a home shares one public address, and why a machine outside cannot start a connection to one inside without port forwarding.

\`127.0.0.1\` is **loopback**: this machine.

## DHCP: getting an address
A new machine has no address, so it broadcasts. Four messages (DORA): **D**iscover → **O**ffer → **R**equest → **A**cknowledge. The lease includes the IP, mask, gateway and DNS servers, and expires.

## The IP header fields worth knowing
- **TTL**: decreased by each router; at 0 the packet is dropped and an ICMP "time exceeded" goes back. It stops packets circling for ever. \`traceroute\` sends packets with TTL 1, 2, 3… and reads who complains.
- **Protocol**: what is inside (6 = TCP, 17 = UDP).
- **Fragmentation**: a packet larger than a link's MTU is split, or dropped with an ICMP message if "don't fragment" is set.
- **ICMP**: IP's error and diagnostic messages. \`ping\` is ICMP echo request and reply.

## IPv6
128-bit addresses written in hex (\`2001:db8::1\`), because 4.3 billion IPv4 addresses ran out. No NAT needed, no broadcast (multicast instead), a simpler fixed header, and addresses a machine can configure itself.

\`\`\`py
def to_int(ip):
    a, b, c, d = map(int, ip.split("."))
    return a << 24 | b << 16 | c << 8 | d

def to_ip(n):
    return ".".join(str(n >> s & 255) for s in (24, 16, 8, 0))

def subnet(cidr):
    ip, prefix = cidr.split("/")
    prefix = int(prefix)
    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF
    network = to_int(ip) & mask
    broadcast = network | (~mask & 0xFFFFFFFF)
    return {"mask": to_ip(mask), "network": to_ip(network), "broadcast": to_ip(broadcast),
            "first": to_ip(network + 1), "last": to_ip(broadcast - 1), "hosts": broadcast - network - 1}

print(subnet("192.168.10.77/26"))

def same_network(a, b, prefix):
    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF
    return to_int(a) & mask == to_int(b) & mask

print(same_network("192.168.10.77", "192.168.10.100", 26), same_network("192.168.10.77", "192.168.10.130", 26))

def split(cidr, parts):                       # cut a block into equal subnets
    ip, prefix = cidr.split("/")
    extra = (parts - 1).bit_length()
    size = 1 << (32 - int(prefix) - extra)
    return ["%s/%d" % (to_ip(to_int(ip) + i * size), int(prefix) + extra) for i in range(parts)]

print(split("10.0.0.0/24", 4))
\`\`\``);

T("Computer networks", "net-routing", "Routing: forwarding tables, distance vector, link state and BGP", "reference", `
A router receives a packet, looks up the destination in its **forwarding table**, and sends it out of one interface. Routing protocols are how that table gets filled.

## Longest prefix match
A table holds entries such as \`10.0.0.0/8 → port 1\`, \`10.1.0.0/16 → port 2\`, \`0.0.0.0/0 → port 3\` (the default route). Several can match one address; the **most specific** (longest prefix) wins. \`10.1.2.3\` goes to port 2; \`10.9.9.9\` to port 1; \`8.8.8.8\` to port 3. Routers do this with a trie over address bits, or special hardware.

## Two families of routing protocol
| | Distance vector (RIP) | Link state (OSPF) |
| --- | --- | --- |
| Each router knows | its neighbours' distances to every destination | the whole map |
| It tells | its neighbours, its whole table | everyone, about its own links |
| Algorithm | Bellman-Ford: \`dist(me, x) = min over neighbours n of cost(me, n) + dist(n, x)\` | Dijkstra on the full map |
| Converges | slowly | fast |
| Weakness | **count to infinity** | more memory and CPU |

**Count to infinity:** A—B—C. C's link dies. B thinks "A can still reach C in 2, so I can in 3"; A then updates to 4; they count upwards together. Remedies: *split horizon* (never advertise a route back to the neighbour you learned it from) and a small maximum (16 in RIP).

## Between organisations: BGP
The internet is a network of **autonomous systems** (an ISP, a company, a university), each running its own internal protocol. Between them, **BGP** announces "I can reach these prefixes through this list of systems". It chooses routes by policy and business agreements, not just shortest distance, and the listed path prevents loops. A wrong BGP announcement can take a large site offline for a whole region.

## What a router does to each packet
1. Check the header checksum; drop it if wrong.
2. Decrease TTL; if it reaches 0, drop it and send ICMP "time exceeded".
3. Longest-prefix lookup → outgoing interface and next hop.
4. Find the next hop's MAC (ARP cache), build a new frame, send.

The IP source and destination never change on the way (except through NAT); the MAC addresses change at every hop.

\`\`\`py
def longest_prefix(table, ip):
    def bits(addr):
        return "".join("{:08b}".format(int(x)) for x in addr.split("."))
    best, port = -1, None
    for cidr, out in table.items():
        net, prefix = cidr.split("/")
        prefix = int(prefix)
        if bits(net)[:prefix] == bits(ip)[:prefix] and prefix > best:
            best, port = prefix, out
    return port

table = {"10.0.0.0/8": 1, "10.1.0.0/16": 2, "0.0.0.0/0": 3}
print([longest_prefix(table, ip) for ip in ("10.1.2.3", "10.9.9.9", "8.8.8.8")])

def distance_vector(links, nodes):
    INF = float("inf")
    dist = {u: {v: (0 if u == v else INF) for v in nodes} for u in nodes}
    cost = {}
    for u, v, w in links:
        cost[u, v] = cost[v, u] = w
    rounds, changed = 0, True
    while changed:                                    # each round: everyone hears its neighbours
        changed, rounds = False, rounds + 1
        new = {u: dict(d) for u, d in dist.items()}
        for (u, n), w in cost.items():
            for x in nodes:
                if w + dist[n][x] < new[u][x]:
                    new[u][x] = w + dist[n][x]
                    changed = True
        dist = new
    return dist, rounds

dist, rounds = distance_vector([("A", "B", 1), ("B", "C", 2), ("A", "C", 5), ("C", "D", 1)], "ABCD")
print(dist["A"], "after", rounds, "rounds")
\`\`\``);

T("Computer networks", "net-tcp-deep", "TCP in depth: handshake, reliability, flow control and congestion control", "reference", `
IP loses, repeats and reorders packets. TCP builds a reliable, ordered byte stream on top of it. Each feature exists to fix one specific problem.

## Ports and sockets
A **port** (16 bits) identifies a program on a machine. A connection is identified by four values: source IP, source port, destination IP, destination port. That is why one server port (443) can hold a million connections: each differs in the client's address or port.

## Opening: the three-way handshake
1. Client → \`SYN\`, with a random starting sequence number \`x\`.
2. Server → \`SYN + ACK\`, with its own number \`y\`, acknowledging \`x + 1\`.
3. Client → \`ACK\` of \`y + 1\`.

Why three and not two: **both** sides must choose a starting number and **both** must hear it acknowledged. With two messages, the server could not tell a fresh request from an old delayed \`SYN\` and would open connections nobody wants. The numbers start at random values so that stray packets from an old connection, or an attacker's guess, are not accepted.

**SYN flood:** an attacker sends many \`SYN\`s and never finishes; the server holds half-open state for each. Defence: *SYN cookies* (encode the state in the sequence number and keep nothing until the final \`ACK\`).

## Closing: four messages
Each direction closes separately: \`FIN\` → \`ACK\`, then \`FIN\` → \`ACK\` from the other side. The side that closes first waits in **TIME_WAIT** for twice the maximum packet lifetime, so that a lost final \`ACK\` can be resent and old packets die before the same ports are reused. \`RST\` aborts at once.

## Reliability
- Every byte has a **sequence number**. The receiver replies with the number of the next byte it expects (**cumulative ACK**).
- The sender keeps a timer. No ACK in time → **retransmit**. The timeout is computed from measured round-trip times and doubles after each loss.
- **Fast retransmit**: three duplicate ACKs for the same number mean one segment is missing and later ones arrived; resend at once without waiting for the timer.
- The receiver reorders segments and drops duplicates using the sequence numbers.
- A **checksum** catches corrupted segments.

## Flow control: do not overwhelm the receiver
The receiver advertises a **window**: how many more bytes its buffer can take. The sender never has more than that unacknowledged. A window of 0 pauses the sender.

## Congestion control: do not overwhelm the network
The network gives no signal except loss and delay. The sender keeps a **congestion window** (\`cwnd\`) and sends at most \`min(cwnd, receiver window)\`.

1. **Slow start**: begin with a few segments; double \`cwnd\` each round trip (exponential) until a threshold.
2. **Congestion avoidance**: then add one segment per round trip (linear).
3. **On three duplicate ACKs**: halve \`cwnd\` and continue linearly (fast recovery).
4. **On a timeout**: set the threshold to half, drop \`cwnd\` back to 1, slow start again.

This "additive increase, multiplicative decrease" is why throughput looks like a sawtooth, and why many flows sharing a link drift towards equal shares.

## TCP against UDP
| | TCP | UDP |
| --- | --- | --- |
| Connection | handshake first | none |
| Delivery | reliable, ordered | best effort |
| Unit | byte stream (no message boundaries) | separate datagrams |
| Header | 20 bytes or more | 8 bytes |
| Used for | web, email, file transfer, databases | DNS, video calls, games, QUIC |

**Head-of-line blocking:** one lost TCP segment holds back everything behind it, even data for unrelated requests. This is the reason HTTP/3 moved to QUIC over UDP.

\`\`\`py
def congestion_window(events, ssthresh=8):
    cwnd, trace = 1, []
    for e in events:
        trace.append(cwnd)
        if e == "ack":
            cwnd = min(cwnd * 2, ssthresh) if cwnd < ssthresh else cwnd + 1
        elif e == "dup3":                    # three duplicate ACKs
            ssthresh = max(cwnd // 2, 2)
            cwnd = ssthresh
        elif e == "timeout":
            ssthresh = max(cwnd // 2, 2)
            cwnd = 1
    return trace

print(congestion_window(["ack"] * 6 + ["dup3"] + ["ack"] * 3 + ["timeout"] + ["ack"] * 4))

def stop_and_wait(packets, lost):
    """Send one packet, wait for its ACK, resend on loss. \`lost\` = set of (seq, attempt) that vanish."""
    sent, received = 0, []
    for seq, data in enumerate(packets):
        attempt = 0
        while True:
            sent += 1
            if (seq, attempt) not in lost:
                received.append(data)
                break
            attempt += 1                      # the timer fired: retransmit
    return received, sent

print(stop_and_wait(list("TCP!"), {(1, 0), (1, 1), (3, 0)}))
\`\`\``);

T("Computer networks", "net-dns-http-tls", "DNS, HTTP/1.1 to HTTP/3, and TLS", "reference", `
Three protocols sit between typing a name and seeing a page.

## DNS: names to addresses
The name space is a tree read right to left: root → \`com\` → \`example\` → \`www\`. No server knows everything; each knows whom to ask next.

1. Your program asks the **resolver** (run by your ISP, or 8.8.8.8). If the answer is cached, done.
2. The resolver asks a **root** server: "who handles \`.com\`?"
3. It asks the \`.com\` server: "who handles \`example.com\`?"
4. It asks that **authoritative** server: "what is \`www.example.com\`?" and gets the address.
5. It caches the answer for the record's **TTL** and replies.

| Record | Holds |
| --- | --- |
| A / AAAA | IPv4 / IPv6 address |
| CNAME | "this name is an alias of that name" |
| MX | mail servers |
| NS | the authoritative servers for a zone |
| TXT | free text (domain verification, email policy) |

DNS uses UDP port 53 for small answers and TCP for large ones. Low TTLs let you move traffic fast and cost more lookups. DNS is also used for load balancing (several addresses) and for sending users to a nearby data centre.

## HTTP
A request is a method, a path, headers and an optional body; a response is a status code, headers and a body. HTTP is **stateless**: each request stands alone, so identity travels in a cookie or a token.

| Method | Meaning | Safe | Idempotent |
| --- | --- | --- | --- |
| GET | read | yes | yes |
| POST | create / do | no | no |
| PUT | replace | no | yes |
| PATCH | partial change | no | not guaranteed |
| DELETE | remove | no | yes |

*Idempotent* means doing it twice has the same effect as once, which is what makes a retry safe.

| Code | Meaning |
| --- | --- |
| 200, 201, 204 | OK, created, no content |
| 301, 302, 304 | moved permanently, found (temporary), not modified (use your cache) |
| 400, 401, 403, 404, 409, 429 | bad request, not logged in, not allowed, not found, conflict, too many requests |
| 500, 502, 503, 504 | server error, bad gateway, unavailable, gateway timeout |

## Versions
| Version | Change | Problem left |
| --- | --- | --- |
| 1.0 | one request per TCP connection | a handshake for every file |
| 1.1 | keep-alive connections | one response at a time per connection, so browsers open six |
| 2 | binary frames; many **streams** multiplexed on one connection; header compression | one lost TCP packet stalls every stream |
| 3 | runs on **QUIC** over UDP: streams are independent, the handshake includes encryption, connections survive a change of network | newer, UDP sometimes blocked |

Caching headers: \`Cache-Control: max-age=…\` (how long a copy is fresh) and \`ETag\` with \`If-None-Match\` (ask "has it changed?" and get a tiny 304).

## TLS: the S in HTTPS
TLS gives **confidentiality** (nobody can read it), **integrity** (nobody can change it) and **authentication** (you are talking to the real site).

1. The client says hello with the versions and ciphers it supports and a key share.
2. The server replies with its key share and its **certificate**: its public key and name, signed by a certificate authority.
3. The client checks the signature chain up to a root it already trusts, the name, and the dates.
4. Both sides combine the key shares (Diffie-Hellman) into the same **session key**, which was never sent.
5. Everything after is encrypted with that symmetric key.

Why two kinds of cryptography: asymmetric (public and private key) solves "how do strangers agree on a secret" and is slow; symmetric is fast and needs a shared secret. TLS uses the first to set up the second. A fresh key exchange per session gives **forward secrecy**: stealing the server's private key later does not decrypt old recordings.

## Cookies, sessions, tokens
- **Session**: the server stores your state and gives you an id in a cookie. Easy to revoke; needs shared storage across servers.
- **JWT**: a signed token carrying the claims itself. No lookup; hard to revoke before it expires.
- Cookie flags: \`HttpOnly\` (scripts cannot read it), \`Secure\` (HTTPS only), \`SameSite\` (limits cross-site sending).

\`\`\`py
def resolve(name, zones, cache):
    if name in cache:
        return cache[name], ["cache hit"]
    steps, server = [], "root"
    while True:
        answer = zones[server].get(name) or next((v for k, v in zones[server].items() if name.endswith(k)), None)
        steps.append(server)
        if answer in zones:                # a referral to another server
            server = answer
        else:
            cache[name] = answer
            return answer, steps

zones = {
    "root": {".com": "com-server"},
    "com-server": {"example.com": "ns.example"},
    "ns.example": {"www.example.com": "93.184.216.34"},
}
cache = {}
print(resolve("www.example.com", zones, cache))
print(resolve("www.example.com", zones, cache))

def diffie_hellman(p, g, a, b):
    A, B = pow(g, a, p), pow(g, b, p)          # these two are sent in the open
    return pow(B, a, p), pow(A, b, p)          # each side computes the same secret

print(diffie_hellman(23, 5, 6, 15))
\`\`\``);

T("Computer networks", "net-security-sockets", "Network security, sockets and real-time communication", "reference", `
## The attacks to know
| Attack | What happens | Defence |
| --- | --- | --- |
| Eavesdropping | someone on the path reads your traffic | TLS |
| Man in the middle | someone on the path pretends to be the other side | certificates |
| DDoS | many machines flood a target | rate limits, CDN and scrubbing, SYN cookies |
| DNS spoofing | a false answer sends you to the wrong address | DNSSEC, HTTPS |
| SQL injection | user input is run as SQL | parameterised queries |
| XSS | an attacker's script runs in another user's page | escape output, content security policy |
| CSRF | another site makes your browser send a request with your cookies | \`SameSite\` cookies, CSRF tokens |
| Replay | a recorded valid message is sent again | nonces, timestamps |

## Cryptography in one table
| Tool | Gives | Example |
| --- | --- | --- |
| Symmetric cipher | secrecy with one shared key; fast | AES |
| Asymmetric cipher | secrecy and signatures with a key pair; slow | RSA, elliptic curves |
| Hash | a fixed-size fingerprint; one-way | SHA-256 |
| MAC | proof that a message was not altered, using a shared key | HMAC |
| Digital signature | proof of who wrote it, using a private key | certificates |

**Passwords** are stored as a slow, **salted** hash (bcrypt, Argon2), never encrypted and never as a plain fast hash. The salt is a random value per user so that equal passwords give different hashes and precomputed tables are useless.

- **Authentication**: who are you? **Authorisation**: what may you do?
- **OAuth 2**: lets an app act for you without seeing your password; you approve at the provider, the app gets a limited token.

## Firewalls and friends
- **Firewall**: allows or drops packets by address, port and connection state.
- **Proxy**: stands in for clients (hides them, filters, caches). **Reverse proxy**: stands in for servers (TLS, load balancing, caching).
- **VPN**: an encrypted tunnel that makes a remote machine appear to be on a private network.

## Sockets: the programmer's view
Server: \`socket\` → \`bind\` (to a port) → \`listen\` → \`accept\` (blocks, returns a **new** socket for each client) → \`recv\` / \`send\` → \`close\`. Client: \`socket\` → \`connect\` → \`send\` / \`recv\` → \`close\`.

TCP is a byte stream, so one \`send\` of 100 bytes may arrive as two \`recv\`s. Programs must frame their own messages: a length prefix, or a delimiter such as a newline.

Handling many clients: one thread each (simple, limited to thousands), or one thread with \`epoll\` and non-blocking sockets (an event loop, hundreds of thousands).

## Getting updates from a server
| Technique | How | Use |
| --- | --- | --- |
| Polling | ask every few seconds | simple, wasteful |
| Long polling | the server holds the request until there is news | works everywhere |
| Server-sent events | one long response; the server streams events | one-way feeds |
| WebSocket | an HTTP request upgraded to a two-way connection | chat, games, live editing |

## Load balancing
- **Layer 4**: forwards by IP and port; fast, sees no content.
- **Layer 7**: reads the HTTP request; can route by path, terminate TLS, retry.
- Methods: round robin, least connections, hash of the client (sticky sessions).

A **CDN** keeps copies of your static files in many cities and answers from the nearest one.

\`\`\`py
import hashlib, hmac, os

def slow_hash(password, salt, rounds=20_000):
    digest = salt + password.encode()
    for _ in range(rounds):                # deliberately slow, so guessing is expensive
        digest = hashlib.sha256(salt + digest).digest()
    return digest                          # the idea only: real systems use bcrypt or Argon2

def store_password(password):
    salt = os.urandom(16)
    return salt, slow_hash(password, salt)

def check_password(password, salt, stored):
    return hmac.compare_digest(slow_hash(password, salt), stored)

salt, stored = store_password("correct horse")
print(check_password("correct horse", salt, stored), check_password("wrong", salt, stored))
print(store_password("same")[1] != store_password("same")[1])       # different salts, different hashes

def sign(message, key):
    return hmac.new(key, message, hashlib.sha256).hexdigest()

key = b"shared-secret"
tag = sign(b"pay 10 to bob", key)
print(hmac.compare_digest(tag, sign(b"pay 10 to bob", key)), hmac.compare_digest(tag, sign(b"pay 99 to bob", key)))

def frame(messages):                       # length-prefixed framing over a byte stream
    return b"".join(len(m).to_bytes(2, "big") + m for m in messages)

def unframe(stream):
    out, i = [], 0
    while i < len(stream):
        n = int.from_bytes(stream[i:i + 2], "big")
        out.append(stream[i + 2:i + 2 + n])
        i += 2 + n
    return out

print(unframe(frame([b"hello", b"", b"two words"])))
\`\`\``);
