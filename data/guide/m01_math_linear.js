(function () {
  const M = "Maths: Notation & Linear Algebra";

  G("ml", M, "math-notation", "Reading maths notation", "Every symbol in a machine-learning paper is a loop, a set or a function you already know.", { mins: 8, level: "Beginner",
    learn: ["Sets, membership and set-builder notation as Python sets and comprehensions", "Σ and Π as loops; ∀ and ∃ as all() and any()", "argmax, functions and index conventions"],
    code: `
import math

A, B = {1, 2, 3, 4}, {3, 4, 5}
print(3 in A, A | B, A & B, A - B, {1, 2} <= A)            # ∈  ∪  ∩  \\  ⊆
evens = {x for x in A if x % 2 == 0}                        # { x ∈ A | x is even }
print(evens, len(A))                                        # |A| = 4

xs = [2, 5, 1, 4]
print(sum(x * x for x in xs))                               # Σᵢ xᵢ²
print(math.prod(xs))                                        # Πᵢ xᵢ
print(sum(xs) / len(xs))                                    # x̄ = (1/n) Σᵢ xᵢ

print(all(x > 0 for x in xs), any(x > 4 for x in xs))       # ∀x: x > 0     ∃x: x > 4

f = lambda x: -(x - 3) ** 2 + 10                            # f : ℝ → ℝ
grid = [i / 2 for i in range(13)]
print(max(f(x) for x in grid), max(grid, key=f))            # max f(x) = 10,  argmax f(x) = 3

pairs = [(a, b) for a in (1, 2) for b in "xy"]              # Cartesian product {1,2} × {x,y}
print(pairs)
total = sum(i * j for i in range(1, 4) for j in range(1, 3))    # ΣᵢΣⱼ i·j  (i = 1..3, j = 1..2)
print(total)` }, [
    { t: "Why this first", k: "Motivation", x: "Papers and textbooks compress ideas into symbols. Nearly all of them translate directly to code you can already write: a **set** is a `set`, **Σ** is a `for` loop that adds, **∀** is `all()`. Once each symbol maps to a line of Python, a formula stops being a wall and becomes a small program you can run and check.", s: { t: "grid", g: [["x ∈ A", "x in A"], ["Σᵢ xᵢ", "sum(xs)"], ["∀x P(x)", "all(P(x) for x in xs)"], ["argmax f", "max(xs, key=f)"]], cl: ["symbol", "Python"] } },
    { t: "Sets", k: "Sets", x: "A **set** is a collection of distinct things with no order. `x ∈ A` reads \"x is in A\". **Union** A ∪ B is everything in either; **intersection** A ∩ B is what both share; **difference** A \\ B is what A has that B does not; A ⊆ B means every element of A is in B. |A| is the number of elements. Common named sets: ℕ (counting numbers), ℤ (integers), ℝ (real numbers), and ℝⁿ (lists of n real numbers: vectors).", hl: [3, 4], s: [{ t: "arr", a: [1, 2, 3, 4], ok: [2, 3], lab: "A", idx: false }, { t: "arr", a: [3, 4, 5], ok: [0, 1], lab: "B     A ∩ B = {3, 4}", idx: false }] },
    { t: "Set-builder notation", k: "Sets", x: "`{ x ∈ A | x is even }` reads \"the set of all x in A **such that** x is even\". The bar (sometimes a colon) means \"such that\". It is exactly a **set comprehension**: where the values come from on the left, the filter on the right. A × B, the Cartesian product, is all ordered pairs: a nested loop.", hl: [5, 6, 19, 20], s: { t: "arr", a: [1, 2, 3, 4], ok: [1, 3], dim: [0, 2], idx: false, lab: "{ x ∈ A | x even } = {2, 4}" } },
    { t: "Σ and Π are loops", k: "Sums", x: "**Σ** (capital sigma) means add up. The line below gives the loop variable and its start, the line above gives the end, the expression to the right is the loop body. **Π** (capital pi) is the same with multiplication. Two sigmas are two nested loops. The mean x̄ is a sum divided by a count.", hl: [8, 9, 10, 11, 21, 22], s: [{ t: "arr", a: [2, 5, 1, 4], lab: "xᵢ", p: { i: 1 } }, { t: "arr", a: [4, 25, 1, 16], hi: [1], lab: "xᵢ²  →  Σ = 46", idx: false }] },
    { t: "Indices and subscripts", k: "Convention", x: "xᵢ is element i of a list; Aᵢⱼ is row i, column j of a table. **Maths usually counts from 1, Python from 0**: Σ from i = 1 to n is `range(n)` over the same n items. A superscript in brackets, x⁽ⁱ⁾, is usually \"the i-th training example\", not a power. Bold lower-case (**x**) is a vector, upper-case (X) a matrix, plain italic a single number.", s: { t: "grid", g: [["x₁", "x[0]"], ["xₙ", "x[n-1]"], ["Aᵢⱼ", "A[i-1][j-1]"], ["x⁽ⁱ⁾", "X[i-1]  (example i)"]], cl: ["paper", "Python"] } },
    { t: "For all, there exists", k: "Logic", x: "**∀** (\"for all\") claims something holds for every element: `all(...)`. **∃** (\"there exists\") claims at least one element satisfies it: `any(...)`. ¬ is not, ∧ is and, ∨ is or, ⇒ is \"implies\" (if the left is true, the right must be). To **disprove** a ∀ statement you need one counter-example; to prove an ∃ statement you need one example.", hl: [13], s: { t: "arr", a: [2, 5, 1, 4], ok: [1], idx: false, lab: "∀x: x > 0 is True · ∃x: x > 4 is True (x = 5)" } },
    { t: "Functions, max and argmax", k: "Functions", x: "`f : ℝ → ℝ` says f takes a real number and returns one; `f : ℝⁿ → ℝ` takes a vector and returns a number (a loss function has this shape). **max** is the largest *output*; **argmax** is the *input* that produces it. Training a model is an argmin: find the parameters θ that make the loss smallest, written θ* = argmin L(θ).", hl: [15, 16, 17], s: { t: "bars", a: [1, 6, 9, 10, 9, 6, 1], labs: ["0", "1", "2", "3", "4", "5", "6"], ok: [3], lab: "f(x) = −(x−3)² + 10:  max = 10,  argmax = 3" } },
    { t: "Recap", k: "Recap", x: "Read a formula left to right as code: identify the sets (where values live), the loops (Σ, Π), the conditions (|, ∀, ∃) and the function being applied. If it is still unclear, plug in three small numbers and compute it by hand.", n: ["say", "\"Sigma is a for-loop with a running total; argmax returns the input, max returns the output.\""], s: { t: "arr", a: ["sets", "{ | } filter", "Σ Π loops", "∀ ∃", "argmax"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "vectors", "Vectors, dot product and similarity", "A list of numbers with a direction and a length; the dot product measures agreement.", { mins: 9, level: "Beginner",
    learn: ["Vectors as points and arrows; adding and scaling", "Length (norm), distance, and the dot product", "Cosine similarity, the measure behind embeddings search"],
    code: `
import math

def add(u, v): return [a + b for a, b in zip(u, v)]
def scale(c, v): return [c * a for a in v]
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def norm(v): return math.sqrt(dot(v, v))
def dist(u, v): return norm(add(u, scale(-1, v)))
def cosine(u, v): return dot(u, v) / (norm(u) * norm(v))

a, b = [3, 1], [1, 2]
print(add(a, b), scale(2, a))
print(norm([3, 4]), round(dist(a, b), 3))
print(dot(a, b), round(cosine(a, b), 3), round(math.degrees(math.acos(cosine(a, b))), 1), "degrees")
print(dot([1, 0], [0, 1]), round(cosine([1, 2], [2, 4]), 9), round(cosine([1, 2], [-1, -2]), 9))

unit = scale(1 / norm(a), a)
print([round(x, 3) for x in unit], round(norm(unit), 6))

# words as vectors: axes = (royalty, gender, fruitiness)
E = {"king": [0.9, 0.9, 0.0], "queen": [0.9, -0.9, 0.0], "man": [0.1, 0.9, 0.0],
     "woman": [0.1, -0.9, 0.0], "apple": [0.0, 0.0, 1.0]}
q = add(add(E["king"], scale(-1, E["man"])), E["woman"])         # king − man + woman
print(max(E, key=lambda w: cosine(E[w], q)))
print(sorted(((round(cosine(E["king"], E[w]), 2), w) for w in E if w != "king"), reverse=True))` }, [
    { t: "What a vector is", k: "Idea", x: "A **vector** is an ordered list of numbers: [3, 1]. Picture it two ways: as a **point** (go 3 right, 1 up) or as an **arrow** from the origin to that point. In machine learning a vector describes one thing by its features: a house as [area, rooms, age], a word as 768 learned numbers. The number of entries is the **dimension**; the picture stops at 3 but the arithmetic is identical in 768.", s: { t: "graph", n: { O: [1, 4], a: [5.5, 2.5], b: [2.5, 1] }, e: [["O", "a"], ["O", "b"]], dir: true, hi: ["a"], badge: { a: "a = [3, 1]", b: "b = [1, 2]", O: "origin" } } },
    { t: "Adding and scaling", k: "Operations", x: "**Add** two vectors entry by entry: walk along a, then along b. **Scale** by a number: multiply every entry, stretching the arrow (a negative number flips it). Every other operation in linear algebra is built from these two. A sum of scaled vectors, such as 2a + 0.5b, is a **linear combination**.", hl: [3, 4, 10, 11], s: { t: "graph", n: { O: [1, 4.2], a: [4, 3.2], s: [5, 1.2], b: [2, 2.2] }, e: [["O", "a"], ["a", "s"], ["O", "s"], ["O", "b"]], dir: true, ok: ["s"], eh: [["O", "s"]], badge: { a: "a", b: "b", s: "a + b = [4, 3]" } } },
    { t: "Length and distance", k: "Norm", x: "The **length** (norm) of v, written ‖v‖, is the Pythagorean distance from the origin: √(v₁² + v₂² + …). So ‖[3, 4]‖ = 5. The **distance** between two points is the length of their difference, ‖u − v‖. Dividing a vector by its length gives a **unit vector**: same direction, length 1.", hl: [6, 7, 12, 16, 17], s: { t: "graph", n: { O: [1, 4.2], x: [4, 4.2], v: [4, .8] }, e: [["O", "x", 3], ["x", "v", 4], ["O", "v", 5]], eh: [["O", "v"]], hi: ["v"], badge: { v: "[3, 4]" }, lab: "3² + 4² = 5²" } },
    { t: "The dot product", k: "Dot product", x: "Multiply matching entries and add: a·b = a₁b₁ + a₂b₂ + …. One number comes out. Geometrically a·b = ‖a‖ ‖b‖ cos θ, where θ is the angle between the arrows. So it is **large and positive** when they point the same way, **zero** when they are perpendicular (orthogonal), and **negative** when they point in opposite directions. A neuron computes exactly this: weights · inputs.", hl: [5, 13, 14], s: [{ t: "arr", a: [3, 1], lab: "a", idx: false }, { t: "arr", a: [1, 2], lab: "b", idx: false }, { t: "arr", a: ["3×1", "1×2", "= 5"], ok: [2], lab: "a · b", idx: false }] },
    { t: "Cosine similarity", k: "Similarity", x: "The dot product grows with length, so a long vector looks similar to everything. Divide by both lengths and only the **angle** remains: cos θ = a·b / (‖a‖‖b‖), from −1 (opposite) through 0 (unrelated) to 1 (same direction). [1, 2] and [2, 4] score exactly 1. This is the standard way to compare **embeddings**; if vectors are stored as unit vectors, cosine similarity is just the dot product.", hl: [8, 13, 14], s: { t: "bars", a: [1, 0.71, 0, -1], labs: ["same way", "45°", "90°", "opposite"], ok: [0], bad: [3], lab: "cosine by angle" } },
    { t: "Meaning as direction", k: "Embeddings", x: "A model that learns word vectors places related words in related directions. With three hand-made axes (royalty, gender, fruitiness), **king − man + woman** lands on **queen**: subtracting \"man\" removes the male direction, adding \"woman\" adds the female one, and royalty is untouched. Real embeddings have hundreds of axes with no names, but the same arithmetic works approximately.", hl: [19, 20, 21, 22, 23, 24], s: { t: "grid", g: [["king", "0.9", "0.9", "0.0"], ["− man", "0.1", "0.9", "0.0"], ["+ woman", "0.1", "−0.9", "0.0"], ["= ", "0.9", "−0.9", "0.0"]], cl: ["", "royalty", "gender", "fruit"], c: { "3,1": "ok", "3,2": "ok", "3,3": "ok" }, lab: "the result is exactly queen's vector" } },
    { t: "Why high dimensions feel odd", k: "Intuition", x: "With hundreds of dimensions, two random vectors are almost always **nearly perpendicular** (cosine near 0), and all points are roughly the same distance apart. That is why a cosine of 0.4 between embeddings is a strong signal, and why nearest-neighbour search needs special indexes: there is no helpful \"nearby region\" to prune as there is in 2-D.", s: { t: "bars", a: [0.62, 0.21, 0.07, 0.02], labs: ["d = 2", "d = 20", "d = 200", "d = 2000"], lab: "typical |cosine| between two random vectors" } },
    { t: "Recap", k: "Recap", x: "Vector = list of numbers = arrow. Add and scale entrywise. Norm is length; distance is the norm of a difference. Dot product measures agreement; divided by lengths it becomes the cosine of the angle.", n: ["say", "\"Cosine similarity is the dot product of the two vectors after scaling each to length one, so it compares direction and ignores magnitude.\""], s: { t: "arr", a: ["add", "scale", "norm", "dot", "cosine"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "matrices", "Matrices as transformations", "A matrix is a function that moves every vector; multiplying matrices chains the moves.", { mins: 9, level: "Beginner",
    learn: ["Matrix × vector as a weighted mix of columns", "Matrix × matrix, shapes, and why order matters", "Transpose, identity and a neural-network layer"],
    code: `
def matvec(A, x): return [sum(a * b for a, b in zip(row, x)) for row in A]
def matmul(A, B): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
def T(A): return [list(col) for col in zip(*A)]
def shape(A): return (len(A), len(A[0]))

A = [[2, 0],
     [0, 1]]                          # stretch x by 2
R = [[0, -1],
     [1,  0]]                         # rotate 90° anticlockwise
x = [1, 1]
print(matvec(A, x), matvec(R, x))
print(matvec(A, [1, 0]), matvec(A, [0, 1]), "<- the columns of A are where the axes land")

print(matmul(R, A), matmul(A, R), "<- order matters")
print(matvec(matmul(R, A), x), matvec(R, matvec(A, x)), "<- RA means: A first, then R")

W = [[1, 0, -1],
     [2, 1,  0]]                      # 2×3: maps 3 inputs to 2 outputs
print(shape(W), shape(T(W)), T(W))
print(matvec(W, [3, 4, 5]))

I = [[1, 0], [0, 1]]
print(matmul(A, I) == A)

def layer(W, b, x): return [max(0.0, z + bi) for z, bi in zip(matvec(W, x), b)]     # relu(Wx + b)
print(layer(W, [0.5, -20], [3, 4, 5]))` }, [
    { t: "A table of numbers that acts", k: "Idea", x: "A **matrix** is a grid of numbers with m rows and n columns (\"m × n\"). It can store data (rows = examples, columns = features), but its real role is as a **function**: multiply it by a vector and a new vector comes out. Every layer of a neural network is a matrix applied to a vector.", s: { t: "grid", g: [["2", "0"], ["0", "1"]], rl: ["row 1", "row 2"], cl: ["col 1", "col 2"], lab: "A is 2 × 2" } },
    { t: "Matrix times vector", k: "Operation", x: "Two views of Ax, both worth holding. **Row view**: each output entry is the dot product of one row with x. **Column view**: Ax is a mix of A's columns, weighted by the entries of x. The column view explains what the matrix *does*: the first column is where [1, 0] lands, the second where [0, 1] lands, and everything else follows.", hl: [1, 6, 7, 10, 11, 12], s: [{ t: "grid", g: [["2", "0"], ["0", "1"]], c: { "0,0": "hi", "0,1": "hi" }, lab: "A" }, { t: "arr", a: [1, 1], lab: "x", idx: false }, { t: "arr", a: ["2·1 + 0·1 = 2", "0·1 + 1·1 = 1"], ok: [0], lab: "Ax = [2, 1]", idx: false }] },
    { t: "Seeing the transformation", k: "Geometry", x: "A = [[2, 0], [0, 1]] doubles the x-direction and leaves y alone: a stretch. R = [[0, −1], [1, 0]] turns every arrow a quarter turn. Matrices can stretch, rotate, reflect, shear and flatten, but grid lines stay straight, parallel and evenly spaced and the origin stays put. That is what **linear** means.", hl: [8, 9, 11], s: { t: "graph", n: { O: [1.5, 3.6], x: [3, 2.1], Ax: [4.5, 2.1], Rx: [0, 2.1] }, e: [["O", "x"], ["O", "Ax"], ["O", "Rx"]], dir: true, hi: ["x"], ok: ["Ax"], badge: { x: "x = [1, 1]", Ax: "Ax = [2, 1]", Rx: "Rx = [−1, 1]" } } },
    { t: "Matrix times matrix", k: "Composition", x: "Applying A and then R is itself a linear transformation, with matrix **RA** (read right to left: the matrix nearest the vector acts first). Entry (i, j) of the product is row i of the left matrix dotted with column j of the right. **Order matters**: stretch-then-rotate differs from rotate-then-stretch, so AB ≠ BA in general.", hl: [2, 14, 15], s: [{ t: "grid", g: [["0", "−1"], ["2", "0"]], lab: "RA" }, { t: "grid", g: [["0", "−2"], ["1", "0"]], c: { "0,1": "bad", "1,0": "bad" }, lab: "AR: different" }] },
    { t: "Shapes must line up", k: "Shapes", x: "An m × n matrix takes a vector of length **n** and returns one of length **m**. For a product AB the **inner sizes must match**: (m × n)(n × p) gives m × p. Most bugs in ML code are shape mismatches, so write the shapes beside each line. The **transpose** Aᵀ swaps rows and columns, turning m × n into n × m.", hl: [3, 4, 17, 18, 19, 20], s: { t: "arr", a: ["(2 × 3)", "(3 × 1)", "→ (2 × 1)"], hi: [0, 1], ok: [2], idx: false, lab: "inner 3s match; outer sizes give the result" } },
    { t: "Identity and inverse", k: "Special matrices", x: "The **identity** I has ones on the diagonal and zeros elsewhere; it changes nothing: AI = IA = A. The **inverse** A⁻¹ undoes A: A⁻¹A = I. Only square matrices that do not flatten space have one. A matrix that squashes the plane onto a line has lost information and cannot be undone; such a matrix is called **singular**.", hl: [22, 23], s: { t: "grid", g: [["1", "0"], ["0", "1"]], c: { "0,0": "ok", "1,1": "ok" }, lab: "I: every vector stays where it is" } },
    { t: "A neural-network layer", k: "Application", x: "A layer computes **relu(Wx + b)**: multiply the input by a weight matrix, add a bias vector, and pass each entry through a simple non-linear function (relu keeps positives and replaces negatives with 0). Without the non-linear step, stacking layers would collapse into one matrix (a product of matrices is a matrix), so depth would add nothing.", hl: [25, 26], s: [{ t: "arr", a: [3, 4, 5], lab: "x (3 inputs)", idx: false }, { t: "arr", a: [-2, 10], lab: "Wx", idx: false }, { t: "arr", a: [-1.5, -10], lab: "Wx + b", bad: [0, 1], idx: false }, { t: "arr", a: [0, 0], lab: "relu → both negative, both switched off", idx: false }] },
    { t: "Recap", k: "Recap", x: "Matrix × vector: rows dot the vector, or equivalently a mix of the columns. Columns show where the axes land. Products compose transformations right to left and do not commute. Shapes: inner sizes match, outer sizes remain.", n: ["say", "\"The columns of a matrix are the images of the basis vectors, so reading the columns tells me what the transformation does.\""], s: { t: "arr", a: ["Ax", "columns", "AB ≠ BA", "shapes", "Aᵀ, I, A⁻¹", "relu(Wx + b)"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);

  G("ml", M, "linear-systems", "Solving linear systems", "Several equations, several unknowns: eliminate, back-substitute, and know when no answer exists.", { mins: 9, level: "Intermediate",
    learn: ["Writing equations as Ax = b", "Gaussian elimination with pivoting", "One, none or infinitely many solutions; rank"],
    code: `
def solve(A, b):
    n = len(A)
    M = [row[:] + [bi] for row, bi in zip(A, b)]                 # augmented matrix [A | b]
    for col in range(n):
        piv = max(range(col, n), key=lambda r: abs(M[r][col]))   # partial pivoting: largest entry
        if abs(M[piv][col]) < 1e-12: return None                 # no unique solution
        M[col], M[piv] = M[piv], M[col]
        for r in range(col + 1, n):                              # make zeros below the pivot
            f = M[r][col] / M[col][col]
            M[r] = [a - f * p for a, p in zip(M[r], M[col])]
    x = [0.0] * n
    for i in reversed(range(n)):                                 # back-substitution
        x[i] = (M[i][n] - sum(M[i][j] * x[j] for j in range(i + 1, n))) / M[i][i]
    return [round(v, 6) for v in x]

A = [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]
b = [8, -11, -3]
x = solve(A, b)
print(x, [sum(a * v for a, v in zip(row, x)) for row in A])

print(solve([[1, 2], [2, 4]], [3, 6]), solve([[1, 2], [2, 4]], [3, 7]))     # same line / parallel lines

def rank(A):
    M, r = [row[:] for row in A], 0
    for col in range(len(M[0])):
        piv = next((i for i in range(r, len(M)) if abs(M[i][col]) > 1e-12), None)
        if piv is None: continue
        M[r], M[piv] = M[piv], M[r]
        for i in range(r + 1, len(M)): 
            f = M[i][col] / M[r][col]; M[i] = [a - f * p for a, p in zip(M[i], M[r])]
        r += 1
    return r
print(rank(A), rank([[1, 2], [2, 4]]), rank([[1, 2, 3], [2, 4, 6], [1, 0, 1]]))` }, [
    { t: "Equations as Ax = b", k: "Idea", x: "Three equations in three unknowns, such as 2x + y − z = 8, stack into one statement: **Ax = b**. A holds the coefficients, x the unknowns, b the right-hand sides. In words: \"which mix of A's columns produces b?\" Fitting a model, balancing a network and inverting a transformation all reduce to this.", s: { t: "grid", g: [["2", "1", "−1", "8"], ["−3", "−1", "2", "−11"], ["−2", "1", "2", "−3"]], cl: ["x", "y", "z", "= b"], c: { "0,3": "hi", "1,3": "hi", "2,3": "hi" }, lab: "the augmented matrix [A | b]" } },
    { t: "Elimination", k: "Algorithm", x: "Three moves never change the solution: swap two rows, multiply a row by a non-zero number, add a multiple of one row to another. **Gaussian elimination** uses them to create zeros below the diagonal, one column at a time. The entry used to clear a column is the **pivot**. The result is an upper-triangular system.", hl: [2, 3, 4, 8, 9, 10], s: { t: "grid", g: [["−3", "−1", "2", "−11"], ["0", "1.67", "0.67", "4.33"], ["0", "0", "0.2", "−0.2"]], cl: ["x", "y", "z", "= b"], c: { "0,0": "ok", "1,1": "ok", "2,2": "ok", "1,0": "dim", "2,0": "dim", "2,1": "dim" }, lab: "after elimination: zeros below the pivots" } },
    { t: "Back-substitution", k: "Algorithm", x: "The last row now has one unknown: 0.2 z = −0.2, so z = −1. Put that into the row above to get y, then into the first to get x. The whole method costs about n³/3 multiplications: 1,000 unknowns take a third of a billion operations, a fraction of a second.", hl: [11, 12, 13, 14, 16, 17, 18, 19], s: { t: "arr", a: ["z = −1", "y = 3", "x = 2"], ok: [0, 1, 2], idx: false, lab: "check: 2·2 + 3 − (−1) = 8 ✓" } },
    { t: "Pivoting", k: "Numerics", x: "If the pivot is 0 the division fails; if it is tiny, rounding errors explode. **Partial pivoting** swaps in the row with the largest entry in that column before eliminating. Computers store about 16 significant digits, so numerical methods always choose the order of operations that loses the least precision. In practice call a library (`numpy.linalg.solve`) and never compute an explicit inverse just to solve a system.", hl: [5, 6, 7], s: { t: "grid", g: [["0.0001", "1", "1"], ["1", "1", "2"]], c: { "0,0": "bad", "1,0": "ok" }, lab: "swap rows so the pivot is 1, not 0.0001" } },
    { t: "One, none, or infinitely many", k: "Existence", x: "Two lines in a plane cross once, never (parallel), or everywhere (the same line). Systems behave the same way. x + 2y = 3 and 2x + 4y = 6 are one equation written twice: infinitely many solutions. Change 6 to 7 and they contradict: none. In both cases elimination meets a **zero pivot**: the second row carried no new information.", hl: [6, 21], s: { t: "grid", g: [["1", "2", "3"], ["0", "0", "0"]], cl: ["x", "y", "= b"], c: { "1,0": "bad", "1,1": "bad" }, lab: "row 2 vanished: 0 = 0 (many solutions); 0 = 1 would mean none" } },
    { t: "Rank", k: "Rank", x: "The **rank** is the number of pivots: how many rows (equivalently columns) are genuinely independent. A square matrix with full rank has an inverse and Ax = b has exactly one solution for every b. Lower rank means the matrix flattens space onto fewer dimensions. Low rank is also useful: \"low-rank\" methods (such as LoRA fine-tuning) store a big matrix as a product of two thin ones.", hl: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33], s: { t: "grid", g: [["1", "2", "3"], ["2", "4", "6"], ["1", "0", "1"]], c: { "1,0": "dim", "1,1": "dim", "1,2": "dim" }, lab: "row 2 = 2 × row 1 → rank 2, not 3" } },
    { t: "Recap", k: "Recap", x: "Stack equations as Ax = b. Eliminate below each pivot, swapping rows for stability, then back-substitute. A zero pivot signals dependence: no solution or infinitely many. Rank counts the independent directions.", n: ["say", "\"I'd solve the system by elimination with partial pivoting, O(n³), and I wouldn't form the inverse explicitly because it is slower and less accurate.\""], s: { t: "arr", a: ["Ax = b", "eliminate", "pivot", "back-substitute", "rank"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "least-squares", "Projection and linear regression", "When no exact answer exists, find the closest one: the idea behind fitting a line.", { mins: 9, level: "Intermediate",
    learn: ["Projecting one vector onto another", "Least squares as a projection; the normal equations", "Fitting, residuals and R²"],
    code: `
def dot(u, v): return sum(a * b for a, b in zip(u, v))

def project(b, a):
    c = dot(a, b) / dot(a, a)                    # how much of b lies along a
    return [c * x for x in a], c
p, c = project([2, 3], [4, 0])
print(p, c, dot([2 - p[0], 3 - p[1]], [4, 0]))  # the leftover is perpendicular to a

xs = [1, 2, 3, 4, 5]
ys = [2.2, 4.1, 6.2, 7.9, 9.6]                   # roughly y = 2x

n, sx, sy = len(xs), sum(xs), sum(ys)
sxx, sxy = dot(xs, xs), dot(xs, ys)
# normal equations (AᵀA)w = Aᵀy with columns [1, x]:  [[n, sx], [sx, sxx]] [b, m] = [sy, sxy]
det = n * sxx - sx * sx
m = (n * sxy - sx * sy) / det
b = (sy * sxx - sx * sxy) / det
print(round(m, 3), round(b, 3))

pred = [m * x + b for x in xs]
res = [y - p for y, p in zip(ys, pred)]
print([round(r, 2) for r in res], round(sum(res), 9), round(dot(res, xs), 9))   # residuals ⟂ both columns
mean = sy / n
r2 = 1 - dot(res, res) / sum((y - mean) ** 2 for y in ys)
print(round(r2, 4), "predict x=6:", round(m * 6 + b, 2))` }, [
    { t: "No exact solution", k: "Problem", x: "Five measurements, a line with two parameters (slope m and intercept b). That is five equations in two unknowns: more constraints than freedom, and noisy data means **no line passes through every point**. So change the question from \"solve exactly\" to \"get as close as possible\": minimise the total squared miss.", s: { t: "bars", a: [2.2, 4.1, 6.2, 7.9, 9.6], labs: ["x=1", "2", "3", "4", "5"], lab: "y values: nearly, but not exactly, on a line" } },
    { t: "Projection onto a line", k: "Geometry", x: "The closest point to b on the line through a is its **projection** (its shadow): p = (a·b / a·a) a. The leftover b − p is **perpendicular** to a. That right angle is the whole idea: if the leftover leaned along a at all, you could slide p and get closer.", hl: [3, 4, 5, 6, 7], s: { t: "graph", n: { O: [1, 3.8], a: [6, 3.8], b: [3.5, .6], p: [3.5, 3.8] }, e: [["O", "a"], ["O", "b"], ["b", "p"]], dir: true, hi: ["b"], ok: ["p"], eh: [["b", "p"]], badge: { a: "a = [4, 0]", b: "b = [2, 3]", p: "p = [2, 0]" } } },
    { t: "Least squares is a projection", k: "Key idea", x: "Stack the data as a matrix A with a column of ones and a column of x values. Every possible line gives predictions Aw, and all such predictions form a plane inside 5-dimensional space. The data y is off that plane. The best w makes Aw the **projection of y onto the plane**, so the error y − Aw is perpendicular to every column: **Aᵀ(y − Aw) = 0**, which rearranges to the **normal equations AᵀA w = Aᵀy**.", hl: [12, 13, 14, 15], s: { t: "grid", g: [["1", "1", "2.2"], ["1", "2", "4.1"], ["1", "3", "6.2"], ["1", "4", "7.9"], ["1", "5", "9.6"]], cl: ["ones", "x", "y"], c: { "0,2": "hi", "1,2": "hi", "2,2": "hi", "3,2": "hi", "4,2": "hi" }, lab: "A has two columns; y is the target" } },
    { t: "Solve the small system", k: "Compute", x: "AᵀA is only 2 × 2 here regardless of how many data points there are: it holds n, Σx, Σx². Solving gives slope **m = 1.86** and intercept **b = 0.42**. With many features the same equations are solved by a library using more stable factorizations (QR or SVD), or approximately by gradient descent when the data is too large.", hl: [16, 17, 18, 20], s: { t: "bars", a: [2.28, 4.14, 6.0, 7.86, 9.72], labs: ["x=1", "2", "3", "4", "5"], ok: [0, 1, 2, 3, 4], lab: "fitted values 1.86x + 0.42" } },
    { t: "Residuals", k: "Check", x: "A **residual** is actual minus predicted. For a least-squares fit they sum to zero and have zero dot product with x: the perpendicularity from the projection, visible in the numbers. Always look at residuals: a curve or a funnel shape in them means a straight line is the wrong model, whatever the score says.", hl: [20, 21, 22], s: { t: "bars", a: [-0.08, -0.04, 0.2, 0.04, -0.12], labs: ["x=1", "2", "3", "4", "5"], hi: [2], lab: "residuals: small, mixed signs, sum to 0" } },
    { t: "How good is the fit?", k: "Metric", x: "**R²** = 1 − (squared error of the model) / (squared error of always guessing the mean). 1 is perfect, 0 is no better than the mean. Here 0.998. Why squares and not absolute values? Squaring gives a smooth function with one minimum and a closed-form solution, and corresponds to assuming normally distributed noise. Its weakness: one wild outlier is squared too and can drag the line.", hl: [23, 24, 25], s: { t: "arr", a: ["R² = 0.998", "predict x = 6 → 11.58"], ok: [0], idx: false } },
    { t: "Recap", k: "Recap", x: "Too many equations: minimise squared error. The minimiser is a projection, the error is perpendicular to the columns, and that gives AᵀA w = Aᵀy. Check residuals, then report R².", n: ["say", "\"Linear regression projects the target onto the column space of the features; the normal equations just say the residual is orthogonal to every feature.\""], s: { t: "arr", a: ["Aw ≈ y", "project", "AᵀAw = Aᵀy", "residuals ⟂", "R²"], ok: [0, 1, 2, 3, 4], idx: false } },
  ]);

  G("ml", M, "eigen-svd", "Eigenvectors, SVD and PCA", "The directions a matrix only stretches, and how they compress data.", { mins: 10, level: "Advanced",
    learn: ["Eigenvalues and eigenvectors, found by power iteration", "PCA: the directions of greatest variance", "SVD and low-rank approximation"],
    code: `
import math

def matvec(A, x): return [sum(a * b for a, b in zip(r, x)) for r in A]
def norm(v): return math.sqrt(sum(a * a for a in v))

A = [[2, 1],
     [1, 2]]
print(matvec(A, [1, 1]), matvec(A, [1, -1]), matvec(A, [1, 0]))   # 3×[1,1]   1×[1,-1]   not a multiple

def power_iteration(A, steps=50):
    v = [1.0, 0.0]
    for _ in range(steps):
        w = matvec(A, v); n = norm(w); v = [x / n for x in w]     # apply, renormalise, repeat
    lam = sum(a * b for a, b in zip(v, matvec(A, v)))             # vᵀAv
    return round(lam, 6), [round(x, 4) for x in v]
print(power_iteration(A))

pts = [(2.5, 2.4), (0.5, 0.7), (2.2, 2.9), (1.9, 2.2), (3.1, 3.0), (2.3, 2.7), (2.0, 1.6), (1.0, 1.1), (1.5, 1.6), (1.1, 0.9)]
mx, my = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
C = [[0, 0], [0, 0]]
for x, y in pts:
    dx, dy = x - mx, y - my
    C[0][0] += dx * dx; C[0][1] += dx * dy; C[1][0] += dx * dy; C[1][1] += dy * dy
C = [[v / (len(pts) - 1) for v in row] for row in C]                # covariance matrix
lam, pc1 = power_iteration(C)
total = C[0][0] + C[1][1]
print(pc1, round(lam / total, 3), "of the variance on one axis")
print([round((x - mx) * pc1[0] + (y - my) * pc1[1], 2) for x, y in pts[:4]])   # 2 numbers -> 1 number each

def outer(u, v, s): return [[round(s * a * b, 2) for b in v] for a in u]
print(outer([0.6, 0.8], [1, 1, 1], 5))          # rank 1: 6 numbers described by 2 + 3 + 1` }, [
    { t: "Directions that only stretch", k: "Idea", x: "Most vectors change direction when a matrix is applied. A few special ones do not: they come out as the same arrow, only longer or shorter. Such a vector is an **eigenvector**, and the stretch factor is its **eigenvalue**: Av = λv. For A = [[2, 1], [1, 2]], the direction [1, 1] is stretched by 3 and [1, −1] by 1. Along its eigenvectors a matrix behaves like plain multiplication by a number.", hl: [6, 7, 8], s: { t: "graph", n: { O: [3, 3.2], v: [4, 2.2], Av: [6, .2], u: [4, 4.2], x: [1.6, 3.2], Ax: [.2, 2.2] }, e: [["O", "v"], ["v", "Av"], ["O", "u"], ["O", "x"], ["O", "Ax"]], dir: true, ok: ["v", "Av"], hi: ["u"], badge: { v: "[1, 1]", Av: "A[1,1] = 3·[1,1]", u: "[1, −1] ×1", x: "[1, 0]", Ax: "A[1,0]: turned" } } },
    { t: "Finding them: power iteration", k: "Algorithm", x: "Apply A to any starting vector again and again, rescaling to length 1 each time. Every application multiplies the part along each eigenvector by its eigenvalue, so the part with the **largest eigenvalue** outgrows the rest and the vector swings toward that eigenvector. This simple loop is how PageRank was computed: the ranking is the top eigenvector of the web's link matrix.", hl: [10, 11, 12, 13, 14, 15, 16], s: { t: "bars", a: [0, 0.45, 0.62, 0.68, 0.7, 0.707], labs: ["start", "1", "2", "3", "4", "∞"], ok: [5], lab: "second coordinate of v after each step → 0.707 (the direction [1, 1])" } },
    { t: "Why symmetric matrices are friendly", k: "Fact", x: "A **symmetric** matrix (A = Aᵀ) always has real eigenvalues and eigenvectors that are **perpendicular** to one another. So it is just stretches along a set of perpendicular axes. Covariance matrices and AᵀA are symmetric, which is why this theory fits data analysis so well. Eigenvalues also tell you how training behaves: the ratio of largest to smallest (the condition number) controls how slowly gradient descent zig-zags.", s: { t: "grid", g: [["2", "1"], ["1", "2"]], c: { "0,1": "hi", "1,0": "hi" }, lab: "mirror image across the diagonal → eigenvectors [1, 1] ⟂ [1, −1]" } },
    { t: "PCA: where the data varies", k: "PCA", x: "Ten points lie roughly along a diagonal. Subtract the mean, then build the **covariance matrix** (how each pair of coordinates varies together). Its top eigenvector is the direction along which the data is most spread out: the **first principal component**. Its eigenvalue is the variance in that direction. Here one direction holds **96%** of the total variance.", hl: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27], s: { t: "graph", n: { a: [.6, 3.9], b: [1.4, 3.5], c: [2, 3.2], d: [2.6, 2.6], e: [3.2, 2.9], f: [3.8, 2], g: [4.4, 1.6], h: [5, 1.5], i: [5.6, .8], j: [6.2, .7] }, e: [["a", "j"]], eh: [["a", "j"]], dir: true, hi: ["a", "j"], lab: "first principal component: the long axis of the cloud" } },
    { t: "Reducing dimensions", k: "PCA", x: "Project each point onto the first component (a dot product) and you keep **one number in place of two**, losing only the 4% of variance across the diagonal. With 768-dimensional embeddings, keeping the top 50 components often preserves most of the structure: smaller storage, faster search, and something you can plot in 2-D. Always centre the data first, and scale features measured in different units.", hl: [28], s: [{ t: "arr", a: ["(2.5, 2.4)", "(0.5, 0.7)", "(2.2, 2.9)", "(1.9, 2.2)"], lab: "before: 2 numbers each", idx: false }, { t: "arr", a: [0.83, -1.78, 0.99, 0.27], ok: [0, 1, 2, 3], lab: "after: 1 number each", idx: false }] },
    { t: "SVD", k: "SVD", x: "The **singular value decomposition** works for *any* matrix, square or not: A = U Σ Vᵀ. In words: rotate (Vᵀ), stretch along the axes by the **singular values** in Σ, rotate again (U). Equivalently, A is a **sum of rank-1 pieces**, each an outer product of two vectors scaled by a singular value, ordered from most to least important. PCA is the SVD of the centred data matrix.", hl: [30, 31], s: { t: "grid", g: [["3", "3", "3"], ["4", "4", "4"]], lab: "5 · [0.6, 0.8] ⊗ [1, 1, 1]: a 2 × 3 matrix of rank 1" } },
    { t: "Low-rank approximation", k: "Compression", x: "Keep only the k largest singular values and you get the **best possible rank-k approximation** of the matrix. An m × n matrix becomes k(m + n + 1) numbers. Uses: image compression, recommender systems (users × items ≈ user factors × item factors), and **LoRA**, which fine-tunes a large model by learning a low-rank update to each weight matrix and leaving the original frozen.", s: { t: "bars", a: [100, 38, 9, 3, 1, 0.4], labs: ["σ₁", "σ₂", "σ₃", "σ₄", "σ₅", "σ₆"], ok: [0, 1], dim: [3, 4, 5], lab: "singular values usually fall fast: keep the first few" } },
    { t: "Recap", k: "Recap", x: "Av = λv: eigenvectors keep their direction. Power iteration finds the largest. For a covariance matrix, eigenvectors are the principal components and eigenvalues their variances. SVD generalises this to any matrix and gives the best low-rank approximation.", n: ["say", "\"PCA takes the top eigenvectors of the covariance matrix; projecting onto them keeps the most variance for a given number of dimensions.\""], s: { t: "arr", a: ["Av = λv", "power iteration", "covariance", "PCA", "SVD", "low rank"], ok: [0, 1, 2, 3, 4, 5], idx: false } },
  ]);
})();
