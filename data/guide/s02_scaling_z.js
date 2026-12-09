G("sd", "Scaling", "cdn", "Content delivery", "Serve files from a machine near the user instead of from across the world.", { mins: 6, level: "Beginner",
  learn: ["Why distance costs time", "Edge caches and the origin", "Cache-Control and versioned file names"],
  code: `
def serve_asset(path):
    headers = {
        # hashed file name → safe to cache for a year
        "Cache-Control": "public, max-age=31536000, immutable",
    }
    return read_file(path), headers

def serve_page():
    return render(), {"Cache-Control": "no-cache"}   # always revalidate

# app.3f9a1c.js  ← new content gets a new name, so no purge is needed` }, [
  { t: "Far away is slow", k: "Problem", x: "Your servers are in Virginia. A user in Mumbai waits about 250 ms for **every** image, script and stylesheet, purely because of distance.", s: { t: "sys", n: [["u", "users", "Mumbai", 0, 2], ["o", "server", "Origin\nVirginia", 6.5, 2]], e: [["u", "o", { bi: 1, lab: "13,000 km" }]], f: [["u", "o", "req"], ["o", "u", "res"]] }, st: [["Round trip", "250 ms", "bad"], ["Page load", "4.1 s", "bad"]] },
  { t: "Put copies near users", k: "Fix", x: "A **CDN** is a network of cache servers (edges) in hundreds of cities. The user is routed to the nearest edge automatically.", ch: ["+ CDN edge in Mumbai"], s: { t: "sys", n: [["u", "users", "Mumbai", 0, 2], ["e", "cdn", "Edge\nMumbai", 2.6, 2, { hi: 1 }], ["o", "server", "Origin\nVirginia", 6.5, 2]], e: [["u", "e", { bi: 1, lab: "20 km" }], ["e", "o", { dash: 1 }]], f: [["u", "e", "req"]] } },
  { t: "First request: miss", k: "Flow", x: "The edge does not have the file yet, so it fetches it from the **origin**, returns it, and keeps a copy.", s: { t: "sys", n: [["u", "users", "Mumbai", 0, 2], ["e", "cdn", "Edge\nMumbai", 2.6, 2, { badge: "miss" }], ["o", "server", "Origin\nVirginia", 6.5, 2]], e: [["u", "e", { bi: 1 }], ["e", "o", { bi: 1 }]], f: [["u", "e", "req"], ["e", "o", "miss"], ["o", "e", "res"], ["e", "u", "res"]] }, st: [["This request", "270 ms", "warn"]] },
  { t: "After that: hits", k: "Flow", x: "Everyone nearby now gets the file from the edge in a few milliseconds. The origin is not contacted at all.", s: { t: "sys", n: [["u", "users", "Mumbai", 0, 2], ["e", "cdn", "Edge\nMumbai", 2.6, 2, { badge: "hit" }], ["o", "server", "Origin\nVirginia", 6.5, 2, { dim: 1, load: 8 }]], e: [["u", "e", { bi: 1 }], ["e", "o", { dash: 1 }]], f: [["u", "e", "req"], ["e", "u", "res"]] }, st: [["Round trip", "12 ms", "ok"], ["Page load", "0.9 s", "ok"], ["Origin traffic", "−90%", "ok"]] },
  { t: "Keeping it fresh", k: "Control", x: "The origin tells edges how long to keep a file with the `Cache-Control` header. Put a content hash in file names (`app.3f9a1c.js`) and cache them for a year: a changed file gets a **new name**, so stale copies are never served.", hl: [2, 3, 4, 5, 9, 11], n: ["good", "Versioned file names beat purging: there is nothing to invalidate."], s: { t: "sys", n: [["u", "users", "Mumbai", 0, 2], ["e", "cdn", "Edge\nMumbai", 2.6, 2, { badge: "app.3f9a1c.js" }], ["o", "server", "Origin\nVirginia", 6.5, 2]], e: [["u", "e", { bi: 1 }], ["e", "o", { dash: 1 }]], f: [["u", "e", "req"], ["e", "u", "res"]] } },
  { t: "Recap", k: "Recap", x: "Use a CDN for images, video, CSS, JavaScript and downloads. It cuts latency, takes load and bandwidth cost off the origin, and absorbs traffic spikes and many attacks. Personal, per-user responses stay at the origin.", n: ["say", "\"Static assets and media go through a CDN with long cache lifetimes and hashed file names.\""], s: { t: "sys", n: [["u", "users", "Mumbai", 0, .6], ["u2", "users", "London", 0, 3.4], ["e", "cdn", "Edge\nMumbai", 2.8, .6], ["e2", "cdn", "Edge\nLondon", 2.8, 3.4], ["o", "server", "Origin", 6.2, 2]], e: [["u", "e", { bi: 1 }], ["u2", "e2", { bi: 1 }], ["e", "o", { dash: 1 }], ["e2", "o", { dash: 1 }]], f: [["u", "e", "req"], ["e", "u", "res"], ["u2", "e2", "req"], ["e2", "u2", "res"]] } },
]);
