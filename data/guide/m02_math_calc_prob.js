(function () {
  const M = "Maths: Calculus & Probability";

  G("ml", M, "gradient-descent", "Derivatives and gradient descent", "The slope tells you which way is downhill; training a model is walking that way.", { mins: 9, level: "Beginner",
    learn: ["Derivative as slope, computed numerically and by rule", "Gradients of functions with many inputs", "Gradient descent and the learning rate"],
    code: `
def f(x): return (x - 3) ** 2 + 1
def slope(f, x, h=1e-5): return (f(x + h) - f(x - h)) / (2 * h)       # rise over run on a tiny step
def df(x): return 2 * (x - 3)                                         # the rule: d/dx (x-3)² = 2(x-3)
print(round(slope(f, 5), 4), df(5), round(slope(f, 3), 4), round(slope(f, 0), 4))

def descend(x, lr, steps):
    path = [x]
    for _ in range(steps):
        x = x - lr * df(x)                                            # step against the slope
        path.append(round(x, 3))
    return path
print(descend(0.0, 0.1, 6))
print(descend(0.0, 0.9, 6))
print(descend(0.0, 1.1, 6))

def loss(w, b, data): return sum((w * x + b - y) ** 2 for x, y in data) / len(data)
def grad(w, b, data):
    n = len(data)
    gw = sum(2 * (w * x + b - y) * x for x, y in data) / n            # ∂L/∂w
    gb = sum(2 * (w * x + b - y) for x, y in data) / n                # ∂L/∂b
    return gw, gb

data = [(1, 2.2), (2, 4.1), (3, 6.2), (4, 7.9), (5, 9.6)]
w = b = 0.0
for step in range(2001):
    gw, gb = grad(w, b, data)
    w, b = w - 0.02 * gw, b - 0.02 * gb
    if step in (0, 10, 100, 2000): print(step, round(w, 3), round(b, 3), round(loss(w, b, data), 4))` }, [
    { t: "Slope at a point", k: "Idea", x: "The **derivative** of f at x is the slope of the curve there: how much f changes per unit change in x, for a very small change. Measure it directly: (f(x + h) − f(x − h)) / 2h with a tiny h. A positive slope means f rises as x increases; negative means it falls; **zero means flat**: the bottom of a valley or the top of a hill.", hl: [1, 2, 4], s: { t: "bars", a: [10, 5, 2, 1, 2, 5, 10], labs: ["0", "1", "2", "3", "4", "5", "6"], ok: [3], hi: [5], lab: "f(x) = (x−3)² + 1: slope −6 at 0, 0 at 3, +4 at 5" } },
    { t: "Rules replace measuring", k: "Rules", x: "A handful of rules give exact slopes: the derivative of xⁿ is n·xⁿ⁻¹; constants vanish; sums differentiate term by term; eˣ is its own derivative; ln x gives 1/x. The **chain rule** handles nesting: for f(g(x)), multiply the outer slope by the inner slope. So (x − 3)² has derivative 2(x − 3) · 1. Libraries apply these rules automatically; the numeric version is how you check them.", hl: [3, 4], s: { t: "grid", g: [["xⁿ", "n·xⁿ⁻¹"], ["eˣ", "eˣ"], ["ln x", "1 / x"], ["f(g(x))", "f′(g(x)) · g′(x)"], ["f·g", "f′g + fg′"]], cl: ["function", "derivative"] } },
    { t: "Walking downhill", k: "Algorithm", x: "To find the minimum without solving equations: start anywhere, compute the slope, and **step in the opposite direction**: x ← x − (learning rate) × slope. Far from the bottom the slope is steep and steps are big; near it the slope shrinks and steps shrink. From x = 0 with rate 0.1 the path is 0, 0.6, 1.08, 1.46, … closing in on 3.", hl: [6, 7, 8, 9, 10, 11, 12], s: { t: "bars", a: [0, 0.6, 1.08, 1.464, 1.771, 2.017, 2.213], labs: ["0", "1", "2", "3", "4", "5", "6"], ok: [6], lab: "x after each step (target 3), learning rate 0.1" } },
    { t: "The learning rate", k: "Tuning", x: "Too small and training crawls. Larger and it reaches the bottom fast; at 0.9 it **overshoots** and bounces from side to side while still converging. At 1.1 every step lands further away than the last: it **diverges** and the loss explodes. In practice: start with a standard value, watch the loss curve, and lower the rate over time (a schedule).", hl: [13, 14], s: [{ t: "arr", a: [0, 5.4, 1.08, 4.536, 1.771], hi: [1, 3], lab: "rate 0.9: overshoots, settles", idx: false }, { t: "arr", a: [0, 6.6, -1.32, 8.184, -3.221], bad: [1, 2, 3, 4], lab: "rate 1.1: diverges", idx: false }] },
    { t: "Many inputs: the gradient", k: "Gradient", x: "A loss depends on many parameters. A **partial derivative** ∂L/∂w is the slope along w with everything else held still. Collect one per parameter into a vector, the **gradient** ∇L. It points in the direction of **steepest increase**; its negative is the fastest way down. Gradient descent is the same update applied to every parameter at once.", hl: [16, 17, 18, 19, 20, 21], s: { t: "grid", g: [["w", "∂L/∂w = mean of 2·error·x"], ["b", "∂L/∂b = mean of 2·error"]], cl: ["parameter", "its slope"], lab: "L(w, b) = mean (wx + b − y)²" } },
    { t: "Fitting a line by descent", k: "Worked example", x: "Same data as the regression lesson. Start at w = b = 0 and repeat: compute both partial derivatives over the data, step against them. After 2,000 steps: w = 1.86, b = 0.42, the same answer the normal equations gave. No formula for the solution was needed, only the ability to compute a gradient, which is why this method scales to models with billions of parameters.", hl: [23, 24, 25, 26, 27, 28], s: { t: "bars", a: [42.8, 0.6, 0.05, 0.01], labs: ["start", "step 10", "step 100", "step 2000"], ok: [3], lab: "loss falling (not to scale)" } },
    { t: "What goes wrong", k: "Pitfalls", x: "Real loss surfaces are not one bowl. **Local minima** and flat **saddle points** have near-zero gradient without being the best answer. **Ravines** (steep one way, shallow another) cause zig-zagging; momentum and Adam damp it by averaging recent gradients. Computing the gradient over all data per step is slow, so **stochastic** gradient descent uses a small random batch: noisier, far cheaper, and the noise helps escape poor spots.", s: { t: "bars", a: [9, 6, 4, 5, 7, 3, 1, 4], hi: [2], ok: [6], lab: "a local minimum (blue) and the global one (green)" } },
    { t: "Recap", k: "Recap", x: "Derivative = slope. Gradient = vector of slopes, pointing uphill. Update: parameter ← parameter − rate × gradient. The rate decides between crawling, converging and exploding.", n: ["say", "\"Gradient descent moves each parameter against its partial derivative of the loss, scaled by the learning rate; too high a rate overshoots and diverges.\""], s: { t: "arr", a: ["slope", "chain rule", "gradient", "step = −rate × grad", "learning rate"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "backprop", "Backpropagation", "One backward sweep gives the slope of the loss with respect to every weight.", { mins: 9, level: "Intermediate",
    learn: ["A computation as a graph of small operations", "The chain rule applied from output back to inputs", "A tiny automatic-differentiation engine"],
    code: `
import math

class Value:
    def __init__(self, data, parents=(), grad_fns=()):
        self.data, self.grad, self.parents, self.grad_fns = data, 0.0, parents, grad_fns
    def __add__(self, o):
        o = o if isinstance(o, Value) else Value(o)
        return Value(self.data + o.data, (self, o), (lambda g: g, lambda g: g))                  # d(a+b) = 1, 1
    def __mul__(self, o):
        o = o if isinstance(o, Value) else Value(o)
        return Value(self.data * o.data, (self, o), (lambda g: g * o.data, lambda g: g * self.data))   # d(ab) = b, a
    def tanh(self):
        t = math.tanh(self.data)
        return Value(t, (self,), (lambda g: g * (1 - t * t),))
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if id(v) not in seen:
                seen.add(id(v))
                for p in v.parents: visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):                         # output first, inputs last
            for p, fn in zip(v.parents, v.grad_fns): p.grad += fn(v.grad)

x, w, b = Value(2.0), Value(-3.0), Value(1.0)
y = (w * x + b)
loss = (y + (-1.0)) * (y + (-1.0))                        # (wx + b − target)², target = 1
loss.backward()
print(y.data, loss.data, "| dL/dw:", w.grad, "dL/db:", b.grad, "dL/dx:", x.grad)

def L(wv, bv): return (wv * 2.0 + bv - 1.0) ** 2
h = 1e-6
print(round((L(-3 + h, 1) - L(-3 - h, 1)) / (2 * h), 4), round((L(-3, 1 + h) - L(-3, 1 - h)) / (2 * h), 4))

w1, w2 = Value(0.5), Value(-1.5)
for step in range(60):
    for p in (w1, w2): p.grad = 0.0                       # gradients accumulate: clear them first
    out = (w1 * 1.0 + w2 * 2.0).tanh()
    err = (out + (-0.8)) * (out + (-0.8))
    err.backward()
    for p in (w1, w2): p.data -= 0.5 * p.grad
print(round(out.data, 3), round(err.data, 5))` }, [
    { t: "The problem", k: "Motivation", x: "Gradient descent needs ∂loss/∂w for **every** weight. Nudging each of a billion weights and re-running the network would take a billion forward passes per step. **Backpropagation** gets all of them for about the cost of two passes: one forward to compute values, one backward to compute slopes.", s: { t: "arr", a: ["nudge each weight", "1,000,000,000 passes", "backprop", "≈ 2 passes"], bad: [1], ok: [3], idx: false } },
    { t: "A computation graph", k: "Structure", x: "Break the calculation into single operations, each producing a named intermediate value. With x = 2, w = −3, b = 1 and target 1: **p = w·x = −6**, **y = p + b = −5**, **e = y − 1 = −6**, **loss = e² = 36**. Each node knows its inputs and how its output changes when each input changes. That local knowledge is all backprop needs.", hl: [28, 29, 30], s: { t: "graph", n: { w: [.4, .8], x: [.4, 2.6], p: [2.2, 1.7], b: [2.2, 3.6], y: [4, 2.6], L: [6, 2.6] }, e: [["w", "p"], ["x", "p"], ["p", "y"], ["b", "y"], ["y", "L"]], dir: true, hi: ["L"], badge: { w: "w = −3", x: "x = 2", p: "p = −6", b: "b = 1", y: "y = −5", L: "loss = 36" } } },
    { t: "Local slopes", k: "Chain rule", x: "Each operation has a simple derivative. For a **sum**, each input passes the slope through unchanged (×1). For a **product** a·b, the slope with respect to a is b and with respect to b is a: each input's slope is *the other input's value*. For e², the slope is 2e. Nothing here is harder than the rule table from the last lesson.", hl: [6, 7, 8, 9, 10, 11, 12, 13, 14], s: { t: "grid", g: [["a + b", "1", "1"], ["a · b", "b", "a"], ["e²", "2e", ""], ["tanh(a)", "1 − tanh²(a)", ""]], cl: ["operation", "∂ / ∂ first input", "∂ / ∂ second input"] } },
    { t: "The backward pass", k: "Algorithm", x: "Start at the output with slope 1 (the loss changes one-for-one with itself). Move backward: each node **multiplies the slope arriving from above by its local slope** and hands the result to its inputs. ∂loss/∂y = 2e = −12. The sum passes −12 to both p and b. The product sends −12 × x = **−24** to w and −12 × w = **36** to x. Every slope was computed once and reused.", hl: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 31, 32], s: { t: "graph", n: { w: [.4, .8], x: [.4, 2.6], p: [2.2, 1.7], b: [2.2, 3.6], y: [4, 2.6], L: [6, 2.6] }, e: [["L", "y"], ["y", "p"], ["y", "b"], ["p", "w"], ["p", "x"]], dir: true, ok: ["w", "b"], badge: { w: "grad −24", x: "grad 36", p: "grad −12", b: "grad −12", y: "grad −12", L: "grad 1" } } },
    { t: "Check against a nudge", k: "Verification", x: "Trust but verify: change w by a millionth, recompute the loss, divide. The numeric slopes are −24 and −12, matching the backward pass. This **gradient check** is the standard test for hand-written derivative code. Also note the order: nodes must be processed so that a node's own slope is complete before it is passed on, which is a reverse **topological order** of the graph.", hl: [34, 35, 36], s: { t: "grid", g: [["∂L/∂w", "−24", "−24.0"], ["∂L/∂b", "−12", "−12.0"]], cl: ["slope", "backprop", "numeric nudge"], c: { "0,1": "ok", "0,2": "ok", "1,1": "ok", "1,2": "ok" } } },
    { t: "A value used twice", k: "Detail", x: "If a value feeds two later operations, it influences the loss along both paths, and its slope is the **sum** of what comes back along each. That is why the code uses `+=` on gradients, and why gradients must be **reset to zero** before each new backward pass: otherwise slopes from the previous step are added in. Forgetting this is a classic training bug.", hl: [25, 40], s: { t: "graph", n: { a: [.8, 2.2], u: [3, .8], v: [3, 3.6], L: [5.4, 2.2] }, e: [["a", "u"], ["a", "v"], ["u", "L"], ["v", "L"]], dir: true, hi: ["a"], badge: { a: "grad = via u + via v" } } },
    { t: "Training loop", k: "Putting it together", x: "A neuron: tanh(w₁·1 + w₂·2), target 0.8. Repeat: zero the gradients, forward pass, backward pass, move each weight against its gradient. After 60 steps the output is 0.8. Every deep-learning framework runs this loop; `loss.backward()` and an optimiser step are these lines. Deep networks add one hazard: multiplying many local slopes below 1 makes early-layer gradients **vanish**, and above 1 makes them **explode**.", hl: [38, 39, 40, 41, 42, 43, 44], s: { t: "arr", a: ["zero grads", "forward", "loss", "backward", "update"], hi: [3], idx: false, lab: "one training step" } },
    { t: "Recap", k: "Recap", x: "Record the computation as a graph. Go backward from the loss, multiplying incoming slope by local slope, summing where paths merge. One sweep yields every gradient.", n: ["say", "\"Backprop is the chain rule applied in reverse topological order over the computation graph, reusing each intermediate gradient so the cost is about one extra forward pass.\""], s: { t: "arr", a: ["graph", "local slopes", "reverse order", "multiply + sum", "update"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "probability-bayes", "Probability and Bayes' rule", "Counting what can happen, updating beliefs on evidence, and why a positive test is not a diagnosis.", { mins: 9, level: "Beginner",
    learn: ["Events, conditional probability and independence", "Bayes' rule with a worked medical test", "Expectation and variance"],
    code: `
from fractions import Fraction as F
from itertools import product
import random

rolls = list(product(range(1, 7), repeat=2))                 # sample space: 36 equally likely outcomes
P = lambda event: F(sum(1 for r in rolls if event(r)), len(rolls))
print(P(lambda r: sum(r) == 7), P(lambda r: r[0] == 6), P(lambda r: r[0] == 6 and sum(r) == 7))

def given(a, b): return P(lambda r: a(r) and b(r)) / P(b)     # P(A | B) = P(A and B) / P(B)
print(given(lambda r: sum(r) >= 10, lambda r: r[0] == 6), P(lambda r: sum(r) >= 10))
print(P(lambda r: r[0] == 6 and r[1] == 6) == P(lambda r: r[0] == 6) * P(lambda r: r[1] == 6))   # independent

prior, sens, false_pos = 0.01, 0.95, 0.05                     # 1% ill; test catches 95%; 5% false alarms
p_pos = sens * prior + false_pos * (1 - prior)                # every way to test positive
post = sens * prior / p_pos                                   # Bayes: P(ill | positive)
print(round(p_pos, 4), round(post, 3))
post2 = sens * post / (sens * post + false_pos * (1 - post))  # a second positive test: yesterday's posterior is today's prior
print(round(post2, 3))

faces = range(1, 7)
mean = sum(F(x, 6) for x in faces)
var = sum(F(1, 6) * (x - mean) ** 2 for x in faces)
print(mean, var, round(float(var) ** 0.5, 3))

random.seed(1)
sample = [random.randint(1, 6) for _ in range(100_000)]
print(round(sum(sample) / len(sample), 3))` }, [
    { t: "Counting outcomes", k: "Basics", x: "List everything that can happen: the **sample space**. Two dice give 36 equally likely pairs. An **event** is a subset of them, and its probability is (outcomes in the event) / (all outcomes). Six of the 36 pairs sum to 7, so P(sum = 7) = 1/6. Probabilities lie between 0 and 1 and the probabilities of all outcomes add to 1. P(not A) = 1 − P(A).", hl: [5, 6, 7], s: { t: "grid", g: [["2", "3", "4", "5", "6", "7"], ["3", "4", "5", "6", "7", "8"], ["4", "5", "6", "7", "8", "9"], ["5", "6", "7", "8", "9", "10"], ["6", "7", "8", "9", "10", "11"], ["7", "8", "9", "10", "11", "12"]], c: { "0,5": "ok", "1,4": "ok", "2,3": "ok", "3,2": "ok", "4,1": "ok", "5,0": "ok" }, lab: "sums of two dice: six cells equal 7" } },
    { t: "Conditional probability", k: "Conditioning", x: "P(A | B), \"A **given** B\", is the probability of A once you know B happened. Knowing B **shrinks the sample space** to B's outcomes; count A inside it: P(A | B) = P(A and B) / P(B). The chance the sum is at least 10 is 1/6; given the first die is 6 it is 1/2 (the second must be 4, 5 or 6).", hl: [9, 10], s: { t: "grid", g: [["2", "3", "4", "5", "6", "7"], ["3", "4", "5", "6", "7", "8"], ["4", "5", "6", "7", "8", "9"], ["5", "6", "7", "8", "9", "10"], ["6", "7", "8", "9", "10", "11"], ["7", "8", "9", "10", "11", "12"]], c: { "5,0": "hi", "5,1": "hi", "5,2": "hi", "5,3": "ok", "5,4": "ok", "5,5": "ok" }, rl: ["1", "2", "3", "4", "5", "first die = 6"], lab: "only the last row remains; 3 of its 6 cells are ≥ 10" } },
    { t: "Independence", k: "Independence", x: "A and B are **independent** when knowing one tells you nothing about the other: P(A | B) = P(A), equivalently **P(A and B) = P(A) · P(B)**. Two dice are independent: P(both six) = 1/6 × 1/6. Multiplying is only valid under independence; assuming it wrongly (correlated failures, two tests that share a cause) is a common error. \"Naive Bayes\" is named for making this assumption on purpose.", hl: [11], s: { t: "arr", a: ["P(6) = 1/6", "P(6) = 1/6", "P(6 and 6) = 1/36"], ok: [2], idx: false } },
    { t: "Bayes' rule", k: "Bayes", x: "A disease affects 1% of people. A test detects 95% of cases and gives a false positive for 5% of healthy people. You test positive. Out of 10,000 people: 100 are ill and 95 of them test positive; 9,900 are healthy and 495 of them test positive. So **95 of 590 positives are ill: 16%**, not 95%. The rare condition is swamped by false alarms from the large healthy group.", hl: [13, 14, 15, 16], s: { t: "bars", a: [95, 495], labs: ["ill and positive", "healthy and positive"], ok: [0], bad: [1], lab: "who is in the positive group, per 10,000 people" } },
    { t: "The formula, and updating", k: "Bayes", x: "**P(H | E) = P(E | H) · P(H) / P(E)**. The **prior** P(H) is your belief before the evidence; the **likelihood** P(E | H) is how expected the evidence is if H is true; the **posterior** is the updated belief. Evidence accumulates: a second independent positive test uses 16% as its prior and lifts the posterior to 78%. Never confuse P(E | H) with P(H | E): \"most ill people test positive\" is not \"most positives are ill\".", hl: [17, 18], s: { t: "bars", a: [1, 16.1, 78.5], labs: ["prior", "after 1 positive", "after 2 positives"], ok: [2], lab: "probability of being ill, %" } },
    { t: "Expectation", k: "Averages", x: "A **random variable** assigns a number to each outcome. Its **expected value** is the average weighted by probability: E[X] = Σ x · P(x). For one die: 3.5, a value the die never shows; it is the long-run average, as the simulated 100,000 rolls confirm. Expectation is linear: E[X + Y] = E[X] + E[Y] always, even when X and Y are dependent. A loss function is an expectation over data.", hl: [20, 21, 25, 26, 27], s: { t: "bars", a: [1, 2, 3, 4, 5, 6], labs: ["⅙", "⅙", "⅙", "⅙", "⅙", "⅙"], lab: "each face × 1/6, summed = 3.5" } },
    { t: "Variance", k: "Spread", x: "**Variance** is the expected squared distance from the mean: Var(X) = E[(X − μ)²]. Its square root, the **standard deviation**, is in the same units as X and says how far a typical value sits from the mean. For a die: variance 35/12, standard deviation 1.71. For independent variables variances add, which is why averaging n measurements shrinks the spread by √n.", hl: [22, 23], s: { t: "bars", a: [6.25, 2.25, 0.25, 0.25, 2.25, 6.25], labs: ["1", "2", "3", "4", "5", "6"], lab: "(x − 3.5)² for each face; their average is 35/12 ≈ 2.92" } },
    { t: "Recap", k: "Recap", x: "Probability = favourable outcomes / all outcomes. Conditioning restricts the sample space. Independence licenses multiplying. Bayes turns P(evidence | cause) into P(cause | evidence) and needs the prior. Expectation is the weighted average; variance is the spread.", n: ["say", "\"With a 1% base rate, a 95%-accurate test gives only about a 16% chance of illness after one positive, because false positives from the healthy majority dominate.\""], s: { t: "arr", a: ["sample space", "P(A | B)", "independence", "Bayes", "E[X]", "Var"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("ml", M, "likelihood-entropy", "Distributions, likelihood and cross-entropy", "Where loss functions come from: choosing the parameters that make the data least surprising.", { mins: 10, level: "Intermediate",
    learn: ["Bernoulli, categorical and normal distributions", "Maximum likelihood and why we take logs", "Entropy, cross-entropy, KL divergence and softmax"],
    code: `
import math

flips = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0]                               # 7 heads in 10
def log_lik(p): return sum(math.log(p if f else 1 - p) for f in flips)
grid = [i / 100 for i in range(1, 100)]
best = max(grid, key=log_lik)
print(best, sum(flips) / len(flips), [round(log_lik(p), 2) for p in (0.3, 0.5, 0.7, 0.9)])
print(f"{math.exp(log_lik(0.7)):.5f}  <- the raw likelihood is already tiny after 10 flips")

def normal_pdf(x, mu, sigma): return math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * math.sqrt(2 * math.pi))
data = [4.8, 5.1, 5.3, 4.9, 5.4]
mu = sum(data) / len(data)
sigma = math.sqrt(sum((x - mu) ** 2 for x in data) / len(data))      # maximum-likelihood estimates
print(round(mu, 3), round(sigma, 3), round(normal_pdf(5.1, mu, sigma), 3))

def entropy(p): return -sum(x * math.log2(x) for x in p if x > 0)
print(entropy([0.5, 0.5]), round(entropy([0.9, 0.1]), 3), entropy([1.0, 0.0]), entropy([0.25] * 4))

def softmax(z):
    m = max(z); e = [math.exp(v - m) for v in z]; s = sum(e)        # subtract the max: no overflow
    return [v / s for v in e]
def cross_entropy(p, q): return -sum(a * math.log(b) for a, b in zip(p, q) if a > 0)
def kl(p, q): return sum(a * math.log(a / b) for a, b in zip(p, q) if a > 0)

probs = softmax([2.0, 1.0, 0.1])
print([round(v, 3) for v in probs], round(sum(probs), 6))
target = [1, 0, 0]
print(round(cross_entropy(target, probs), 3), round(cross_entropy(target, softmax([0.1, 1.0, 2.0])), 3))
print(round(kl([0.5, 0.5], [0.9, 0.1]), 3), round(kl([0.9, 0.1], [0.5, 0.5]), 3), kl([0.5, 0.5], [0.5, 0.5]))` }, [
    { t: "A distribution is a recipe for randomness", k: "Idea", x: "A **distribution** says which values a random quantity can take and how likely each is. **Bernoulli(p)**: one yes/no trial with probability p (a coin, a click). **Categorical**: one of k outcomes with probabilities summing to 1 (a die, the next word). **Normal(μ, σ)**: the bell curve for continuous values, centred at μ with spread σ. A model's job is to output the parameters of a distribution.", s: { t: "bars", a: [1, 6, 24, 38, 24, 6, 1], labs: ["−3σ", "−2σ", "−σ", "μ", "+σ", "+2σ", "+3σ"], ok: [3], lab: "normal distribution: about 68% of values within one σ of the mean" } },
    { t: "Likelihood", k: "Maximum likelihood", x: "Ten flips give 7 heads. Which p explains that best? For each candidate p, compute the probability of **exactly this data**: multiply p for every head and 1 − p for every tail. Read as a function of p, with the data fixed, that number is the **likelihood**. It peaks at p = 0.7, the observed frequency. **Maximum likelihood estimation** picks the parameters under which the data was most probable.", hl: [3, 4, 5, 6, 7], s: { t: "bars", a: [0.9, 11.7, 22.2, 5.7], labs: ["p = 0.3", "0.5", "0.7", "0.9"], ok: [2], lab: "likelihood of 7 heads in 10 (×10⁻⁴)" } },
    { t: "Why logs", k: "Numerics", x: "Multiplying thousands of probabilities gives a number too small for a computer to represent. The logarithm turns products into **sums**, keeps the maximum in the same place (log is increasing), and makes derivatives simple. Convention then flips the sign so we *minimise*: the **negative log-likelihood** is the loss. Lower is better, and 0 would mean the model gave the data probability 1.", hl: [4, 8], s: { t: "bars", a: [9.33, 6.93, 6.11, 7.64], labs: ["p = 0.3", "0.5", "0.7", "0.9"], ok: [2], lab: "negative log-likelihood: smallest at 0.7" } },
    { t: "Squared error is a likelihood too", k: "Connection", x: "For a normal distribution the maximum-likelihood mean is the sample average and σ the root-mean-square deviation. More generally, assume each target is the model's prediction plus normal noise: the log of the normal density is −(y − prediction)² / 2σ² plus a constant, so **maximising likelihood is minimising squared error**. Least squares is not arbitrary: it is the right loss when noise is bell-shaped.", hl: [10, 11, 12, 13, 14], s: { t: "bars", a: [4.8, 5.1, 5.3, 4.9, 5.4], labs: ["x₁", "x₂", "x₃", "x₄", "x₅"], lab: "data → μ = 5.1, σ = 0.228" } },
    { t: "Entropy: average surprise", k: "Information", x: "The **surprise** of an event with probability p is −log₂ p bits: certain events carry 0, rare ones carry many. **Entropy** is the expected surprise of a distribution: a fair coin has 1 bit, a 90/10 coin 0.47, a certain outcome 0, four equal options 2 bits. It measures uncertainty, and is the minimum average number of bits needed to encode outcomes.", hl: [16, 17], s: { t: "bars", a: [1, 0.469, 0, 2], labs: ["50 / 50", "90 / 10", "100 / 0", "4 equal"], ok: [3], dim: [2], lab: "entropy in bits" } },
    { t: "Softmax", k: "Classification", x: "A classifier produces one raw score (**logit**) per class; scores can be any real numbers. **Softmax** turns them into probabilities: exponentiate each (making all positive, and widening gaps), then divide by the total. Logits [2.0, 1.0, 0.1] become [0.659, 0.242, 0.099]. Subtracting the largest logit first avoids overflow without changing the result. Dividing logits by a **temperature** above 1 flattens the distribution; below 1 sharpens it.", hl: [19, 20, 21, 25, 26], s: [{ t: "arr", a: [2.0, 1.0, 0.1], lab: "logits", idx: false }, { t: "bars", a: [0.659, 0.242, 0.099], labs: ["class A", "class B", "class C"], ok: [0], lab: "softmax probabilities (sum 1)" }] },
    { t: "Cross-entropy loss", k: "Loss", x: "**Cross-entropy** H(p, q) = −Σ p log q is the average surprise when outcomes follow p but you predicted q. With a one-hot target it reduces to **−log(probability given to the correct class)**: 0.417 when the right class got 0.659, and 2.317 when it got 0.099. Confident wrong answers are punished heavily. This is the negative log-likelihood of a categorical distribution, and the training loss of every classifier and language model.", hl: [22, 27, 28], s: { t: "bars", a: [0.417, 2.317], labs: ["right class at 0.659", "right class at 0.099"], ok: [0], bad: [1], lab: "loss = −ln(probability of the correct class)" } },
    { t: "KL divergence", k: "Distance", x: "**KL(p ‖ q)** = cross-entropy(p, q) − entropy(p): the *extra* surprise from using q when the truth is p. It is 0 only when the two match, and never negative. It is **not symmetric**: KL(p ‖ q) ≠ KL(q ‖ p), so it is not a true distance. Since the entropy of the data is fixed, minimising cross-entropy is the same as minimising KL to the data distribution. It also appears in distillation and variational methods.", hl: [23, 29], s: { t: "arr", a: ["KL(fair ‖ biased) = 0.511", "KL(biased ‖ fair) = 0.368", "KL(p ‖ p) = 0"], hi: [0, 1], ok: [2], idx: false } },
    { t: "Recap", k: "Recap", x: "Model = distribution with parameters. Fit by maximising likelihood, in practice minimising negative log-likelihood. Normal noise gives squared error; categorical outputs give softmax plus cross-entropy. Entropy measures uncertainty; KL measures mismatch.", n: ["say", "\"Cross-entropy loss is the negative log-likelihood of the correct class under the softmax distribution, so minimising it is maximum likelihood.\""], s: { t: "arr", a: ["distribution", "likelihood", "−log", "softmax", "cross-entropy", "KL"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("ml", M, "inference-stats", "Sampling and statistical inference", "How much to trust a number measured on a sample: standard error, intervals and A/B tests.", { mins: 9, level: "Intermediate",
    learn: ["Sampling variation and the central limit theorem", "Standard error and confidence intervals", "Hypothesis tests, p-values and common traps"],
    code: `
import math, random, statistics as st

random.seed(7)
population = [random.expovariate(1 / 50) for _ in range(100_000)]       # skewed: most small, a few huge
print(round(st.mean(population), 1), round(st.pstdev(population), 1))

def sample_means(n, trials=2000): return [st.mean(random.sample(population, n)) for _ in range(trials)]
for n in (5, 50, 500):
    m = sample_means(n)
    print(n, round(st.mean(m), 1), round(st.pstdev(m), 2), round(st.pstdev(population) / math.sqrt(n), 2))

sample = random.sample(population, 400)
mean, se = st.mean(sample), st.stdev(sample) / math.sqrt(len(sample))
print(round(mean, 1), round(se, 2), (round(mean - 1.96 * se, 1), round(mean + 1.96 * se, 1)))   # 95% interval

def ab_test(conv_a, n_a, conv_b, n_b):
    pa, pb = conv_a / n_a, conv_b / n_b
    pooled = (conv_a + conv_b) / (n_a + n_b)
    se = math.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))
    z = (pb - pa) / se
    p_value = math.erfc(abs(z) / math.sqrt(2))                          # two-sided, normal approximation
    return round(pb - pa, 4), round(z, 2), round(p_value, 4)
print(ab_test(200, 2000, 236, 2000))
print(ab_test(2000, 20000, 2360, 20000))

random.seed(3)
false_alarms = sum(ab_test(sum(random.random() < 0.1 for _ in range(500)), 500,
                           sum(random.random() < 0.1 for _ in range(500)), 500)[2] < 0.05 for _ in range(200))
print(false_alarms, "of 200 A/A tests look 'significant'")` }, [
    { t: "A sample is not the truth", k: "Problem", x: "You cannot measure every user, so you measure a **sample** and report its average. A different sample would give a different average. Inference asks: **how far might my number be from the real one?** Here the \"population\" is 100,000 skewed values (think response times or order sizes) with mean about 50 and a standard deviation about as large.", hl: [3, 4, 5], s: { t: "bars", a: [39, 24, 15, 9, 5, 3, 2, 1], labs: ["0", "25", "50", "75", "100", "125", "150", "175+"], hi: [0], lab: "the population: strongly skewed, not a bell curve" } },
    { t: "Averages of samples", k: "Central limit theorem", x: "Draw a sample of n, record its mean, repeat 2,000 times. The means cluster around the true mean, and their spread **shrinks as n grows**. More remarkable: the histogram of means is close to a **bell curve** even though the population is nothing like one. That is the **central limit theorem**: sums and averages of many independent values are approximately normal, whatever they are drawn from.", hl: [7, 8, 9, 10], s: { t: "bars", a: [2, 9, 24, 34, 22, 8, 1], labs: ["43", "45.5", "48", "50", "52.5", "55", "57"], ok: [3], lab: "means of samples of 500: a bell shape centred on the truth" } },
    { t: "Standard error", k: "Precision", x: "The standard deviation of the sample mean is the **standard error**: SE = σ / √n. The simulation matches the formula at every n. The square root is the key fact of data collection: to **halve** the uncertainty you need **four times** the data; ten times the precision costs a hundred times the data.", hl: [10], s: { t: "bars", a: [22.3, 7.05, 2.22], labs: ["n = 5", "n = 50", "n = 500"], ok: [2], lab: "spread of the sample mean: ×10 data → ÷3.16 error" } },
    { t: "Confidence interval", k: "Intervals", x: "From one sample of 400, compute the mean and its standard error (using the sample's own standard deviation). The mean ± 1.96 standard errors is a **95% confidence interval**. Meaning: if you repeated the whole procedure many times, about 95% of the intervals built this way would contain the true value. It does **not** mean \"95% of users fall in this range\". Report intervals, not bare averages.", hl: [12, 13, 14], s: { t: "arr", a: ["lower", "sample mean", "upper"], hi: [1], idx: false, lab: "mean ± 1.96 × SE; the true mean (≈ 50) should sit inside about 19 times in 20" } },
    { t: "A/B test", k: "Hypothesis test", x: "Variant A converts 200 of 2,000 (10.0%), B converts 236 of 2,000 (11.8%). Real improvement or luck? Assume the **null hypothesis**: no difference. Under it, compute how many standard errors the observed gap is from zero (the **z-score**, 1.83) and the probability of a gap at least that large (the **p-value**, 0.068). Above the usual 0.05 threshold: not convincing yet. The same rates with ten times the traffic give z = 5.8: beyond doubt.", hl: [16, 17, 18, 19, 20, 21, 22, 23, 24], s: { t: "grid", g: [["2,000 each", "+1.8 pts", "1.83", "0.068"], ["20,000 each", "+1.8 pts", "5.78", "< 0.0001"]], cl: ["sample", "lift", "z", "p-value"], c: { "0,3": "bad", "1,3": "ok" } } },
    { t: "What a p-value is not", k: "Traps", x: "A p-value is P(data this extreme | no real effect). It is **not** the probability that the effect is real, nor the size of the effect. With a 0.05 threshold, **1 in 20 tests of nothing** comes out \"significant\": the simulation of 200 identical-vs-identical tests flags several. So: decide the sample size in advance, do not stop the moment p dips below 0.05 (**peeking**), correct for testing many metrics at once, and look at the **effect size and its interval**, since with enough data a trivial difference becomes \"significant\".", hl: [26, 27, 28, 29], s: { t: "arr", a: ["peeking", "many metrics", "tiny effect, huge n", "p ≠ P(effect is real)"], bad: [0, 1, 2, 3], idx: false } },
    { t: "In machine learning", k: "Application", x: "The same reasoning governs model evaluation. Accuracy on a 500-example test set has a standard error of about 2 points, so a 1-point gain between two models is noise. Results vary with the random seed; report the mean and spread over several runs. Keep a **held-out test set** untouched during development: every decision made by looking at it leaks information and inflates the score.", s: { t: "bars", a: [2.2, 1.0, 0.5, 0.22], labs: ["n = 500", "2,500", "10,000", "50,000"], lab: "standard error of a 50% accuracy estimate, in points" } },
    { t: "Recap", k: "Recap", x: "Sample statistics vary. Averages are approximately normal with spread σ/√n. An estimate ± 1.96 SE is a 95% interval. A p-value measures surprise under \"no effect\", nothing more. Fix the plan before looking, and report effect sizes with intervals.", n: ["say", "\"The uncertainty of an average falls with the square root of the sample size, so I'd compute the interval before calling a 1-point difference a win.\""], s: { t: "arr", a: ["sample", "CLT", "SE = σ/√n", "95% interval", "p-value", "no peeking"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
