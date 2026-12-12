/* Auto-checked exercises. `check` runs after the learner's code in the same namespace;
   a failing assert's message is shown to the learner as the hint. */
window.EXERCISES = {
  2: {
    task: 'You study 2.5 hours a day for 90 days. Store those in <code>hours_per_day</code> and <code>days</code>, compute <code>total_hours</code>, and build a sentence in <code>message</code> using an f-string that includes the total.',
    starter: 'hours_per_day = \ndays = \ntotal_hours = \nmessage = f""\nprint(message)',
    check: `assert 'total_hours' in dir(), "Create a variable called total_hours."
assert total_hours == 225, f"total_hours should be 2.5 × 90 = 225, but it is {total_hours}."
assert isinstance(message, str) and '225' in message, "message should be a string that contains the total (225)."`
  },
  3: {
    task: 'Find the student with the highest score and store their name in <code>top_name</code>. Then store how many students scored 80 or more in <code>count_80</code>.',
    starter: 'students = [\n    {"name": "Asha", "score": 78},\n    {"name": "Ben", "score": 91},\n    {"name": "Priya", "score": 95},\n    {"name": "Leo", "score": 64},\n    {"name": "Mei", "score": 88},\n]\n\ntop_name = \ncount_80 = \nprint(top_name, count_80)',
    check: `assert top_name == "Priya", f"The top scorer is Priya (95), but top_name is {top_name!r}."
assert count_80 == 3, f"Ben, Priya and Mei scored 80+, so count_80 should be 3, not {count_80}."`
  },
  4: {
    task: 'Write <code>fizzbuzz(n)</code> that returns a <b>list</b> for the numbers 1 to n: "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, otherwise the number itself.',
    starter: 'def fizzbuzz(n):\n    result = []\n    for i in range(1, n + 1):\n        # your code here\n        pass\n    return result\n\nprint(fizzbuzz(15))',
    check: `r = fizzbuzz(15)
assert isinstance(r, list) and len(r) == 15, "fizzbuzz(15) should return a list of 15 items."
assert r[2] == "Fizz" and r[4] == "Buzz", "3 should be 'Fizz' and 5 should be 'Buzz'."
assert r[14] == "FizzBuzz", "15 is a multiple of both, so it should be 'FizzBuzz'. Check that case first."
assert r[0] == 1 and r[6] == 7, "Plain numbers should stay as numbers (1, 2, 4, 7...)."`
  },
  5: {
    task: 'Write <code>word_stats(text)</code> that returns a dict with keys <code>"words"</code> (count), <code>"unique"</code> (count of different words, ignoring case) and <code>"most_common"</code> (the most frequent word, lowercase).',
    starter: 'def word_stats(text: str) -> dict:\n    words = text.lower().split()\n    # your code here\n    return {}\n\nprint(word_stats("the cat and the dog and the bird"))',
    check: `r = word_stats("The cat and the dog and the bird")
assert isinstance(r, dict), "Return a dictionary."
assert r.get("words") == 8, f"There are 8 words, got {r.get('words')}."
assert r.get("unique") == 5, f"There are 5 different words (the, cat, and, dog, bird), got {r.get('unique')}."
assert r.get("most_common") == "the", f"'the' appears 3 times, got {r.get('most_common')!r}."`
  },
  8: {
    task: 'Rows are students, columns are subjects. Compute <code>student_avg</code> (one average per student), <code>subject_avg</code> (one per subject), and <code>scaled</code>: all scores rescaled to 0–1 using (x − min) / (max − min).',
    starter: 'import numpy as np\nscores = np.array([[70, 80, 90],\n                   [60, 75, 85],\n                   [95, 85, 75],\n                   [50, 65, 80],\n                   [88, 92, 79]])\n\nstudent_avg = \nsubject_avg = \nscaled = \nprint(student_avg, subject_avg, scaled.round(2), sep="\\n")',
    check: `import numpy as np
assert np.shape(student_avg) == (5,), f"student_avg should have shape (5,), got {np.shape(student_avg)}. Hint: axis=1 averages across a row."
assert np.allclose(student_avg, scores.mean(axis=1)), "student_avg values are off. Use scores.mean(axis=1)."
assert np.shape(subject_avg) == (3,), "subject_avg should have shape (3,). Hint: axis=0."
assert np.allclose(subject_avg, scores.mean(axis=0)), "subject_avg values are off."
assert np.isclose(scaled.min(), 0) and np.isclose(scaled.max(), 1), "scaled should go from exactly 0 to exactly 1."`
  },
  9: {
    task: 'Write <code>length(v)</code> that returns a vector\'s length using Pythagoras (no <code>np.linalg</code>), and <code>normalize(v)</code> that returns a vector pointing the same way with length 1.',
    starter: 'import numpy as np\n\ndef length(v):\n    pass\n\ndef normalize(v):\n    pass\n\nv = np.array([3.0, 4.0])\nprint(length(v), normalize(v))',
    check: `import numpy as np
assert np.isclose(length(np.array([3.0, 4.0])), 5), "length([3, 4]) should be 5: √(3² + 4²)."
assert np.isclose(length(np.array([1.0, 2.0, 2.0])), 3), "length should work for any number of dimensions."
u = normalize(np.array([3.0, 4.0]))
assert np.allclose(u, [0.6, 0.8]), f"normalize([3, 4]) should be [0.6, 0.8], got {u}. Divide by the length."`
  },
  10: {
    task: 'Write <code>cos_sim(a, b)</code>. Then use it to set <code>most_similar</code> to the pair of animals that are most alike, as a tuple like <code>("cat", "dog")</code>.',
    starter: 'import numpy as np\ncat = np.array([1.0, 0.9, 0.0])\ndog = np.array([0.9, 1.0, 0.1])\ncar = np.array([0.0, 0.1, 1.0])\n\ndef cos_sim(a, b):\n    pass\n\nprint(cos_sim(cat, dog), cos_sim(cat, car), cos_sim(dog, car))\nmost_similar = ',
    check: `import numpy as np
assert np.isclose(cos_sim(np.array([1.0, 0]), np.array([2.0, 0])), 1), "Same direction should give 1."
assert np.isclose(cos_sim(np.array([1.0, 0]), np.array([0, 1.0])), 0), "Perpendicular vectors should give 0."
assert set(most_similar) == {"cat", "dog"}, "cat and dog have the highest cosine similarity."`
  },
  11: {
    task: 'Write <code>matmul(A, B)</code> using plain loops (no <code>@</code> or <code>np.dot</code>). Each output cell is the dot product of a row of A with a column of B. Raise a <code>ValueError</code> if the shapes don\'t fit.',
    starter: 'def matmul(A, B):\n    # A is a list of rows, B is a list of rows\n    pass\n\nA = [[1, 2], [3, 4], [5, 6]]\nB = [[7, 8, 9], [10, 11, 12]]\nprint(matmul(A, B))',
    check: `import numpy as np
A = [[1, 2], [3, 4], [5, 6]]; B = [[7, 8, 9], [10, 11, 12]]
r = matmul(A, B)
assert r is not None, "matmul should return the result."
assert np.allclose(np.array(r), np.array(A) @ np.array(B)), f"Result is wrong. Expected {(np.array(A) @ np.array(B)).tolist()}."
try:
    matmul([[1, 2, 3]], [[1, 2, 3]])
    raise AssertionError("A (1×3) times B (1×3) doesn't fit: the inner sizes 3 and 1 differ. Raise ValueError.")
except ValueError:
    pass`
  },
  16: {
    task: 'Write <code>derivative(f, x)</code> that estimates the slope of any function at x with (f(x + h) − f(x − h)) / 2h, using a tiny h like 1e-5.',
    starter: 'def derivative(f, x, h=1e-5):\n    pass\n\nprint(derivative(lambda x: x**2, 3))   # should be about 6\nprint(derivative(lambda x: 3*x**2 + 2*x + 1, 2))  # about 14',
    check: `import math
assert abs(derivative(lambda x: x**2, 3) - 6) < 1e-4, "The slope of x² at 3 should be 6."
assert abs(derivative(lambda x: 3*x**2 + 2*x + 1, 2) - 14) < 1e-4, "The slope of 3x² + 2x + 1 at 2 should be 14."
assert abs(derivative(math.sin, 0) - 1) < 1e-4, "The slope of sin at 0 should be 1."`
  },
  18: {
    task: 'Use gradient descent to find the lowest point of f(x, y) = (x − 1)² + (y + 2)². Start at x = 0, y = 0. The gradients are 2(x − 1) and 2(y + 2). End with your answer in <code>x</code> and <code>y</code>.',
    starter: 'x, y = 0.0, 0.0\nlr = 0.1\nfor step in range(100):\n    # compute both gradients, then step downhill\n    pass\nprint(round(x, 3), round(y, 3))',
    check: `assert abs(x - 1) < 0.01 and abs(y + 2) < 0.01, f"The minimum is at x=1, y=-2. You ended at x={x:.3f}, y={y:.3f}. Update with x -= lr * grad_x."`
  },
  20: {
    task: 'Write <code>softmax(z)</code> and <code>cross_entropy(z, correct)</code>, where <code>correct</code> is the index of the right class. Subtract the max inside softmax so large numbers don\'t overflow.',
    starter: 'import numpy as np\n\ndef softmax(z):\n    pass\n\ndef cross_entropy(z, correct):\n    pass\n\nz = np.array([2.0, 1.0, 0.1])\nprint(softmax(z), cross_entropy(z, 0))',
    check: `import numpy as np
p = softmax(np.array([2.0, 1.0, 0.1]))
assert np.isclose(np.sum(p), 1), "Softmax outputs must add up to 1."
assert np.allclose(p, [0.659, 0.242, 0.099], atol=1e-3), f"Expected about [0.659, 0.242, 0.099], got {np.round(p, 3)}."
assert np.all(np.isfinite(softmax(np.array([1000.0, 1000.0])))), "softmax([1000, 1000]) overflowed. Subtract z.max() before np.exp."
assert np.isclose(cross_entropy(np.array([2.0, 1.0, 0.1]), 0), 0.417, atol=1e-3), "cross_entropy should be −log(p[correct]) ≈ 0.417 here."`
  },
  21: {
    task: 'Fit <code>w</code> and <code>b</code> for price = w·size + b with gradient descent on mean squared error. The true values are near w = 3, b = 7. Plot the data and your line.',
    starter: 'import numpy as np\nimport matplotlib.pyplot as plt\nrng = np.random.default_rng(0)\nX = rng.random(100) * 10\ny = 3 * X + 7 + rng.normal(0, 1, 100)\n\nw, b, lr = 0.0, 0.0, 0.01\nfor epoch in range(2000):\n    pred = w * X + b\n    err = pred - y\n    # update w and b here\n\nprint(w, b)\nplt.scatter(X, y, alpha=0.5)\nplt.plot([0, 10], [b, 10 * w + b], color="crimson")\nplt.show()',
    check: `assert abs(w - 3) < 0.3 and abs(b - 7) < 0.6, f"Got w={w:.2f}, b={b:.2f}. Use w -= lr * 2 * (err * X).mean() and b -= lr * 2 * err.mean()."`
  },
  24: {
    task: 'Write <code>mse(y, pred)</code> and <code>mae(y, pred)</code>. Then see which one jumps more when you add one huge outlier.',
    starter: 'import numpy as np\n\ndef mse(y, pred):\n    pass\n\ndef mae(y, pred):\n    pass\n\ny = np.array([3.0, 5.0, 7.0])\npred = np.array([2.5, 5.0, 8.0])\nprint(mse(y, pred), mae(y, pred))',
    check: `import numpy as np
y = np.array([3.0, 5.0, 7.0]); p = np.array([2.5, 5.0, 8.0])
assert np.isclose(mse(y, p), 0.41667, atol=1e-4), "mse should average the squared errors: (0.25 + 0 + 1) / 3."
assert np.isclose(mae(y, p), 0.5), "mae should average the absolute errors: (0.5 + 0 + 1) / 3."`
  },
  36: {
    task: 'Write <code>neuron(x, w, b)</code> returning sigmoid(w·x + b). Then choose <code>w_and</code> and <code>b_and</code> so the neuron acts like an AND gate: output above 0.5 only when both inputs are 1.',
    starter: 'import numpy as np\n\ndef neuron(x, w, b):\n    pass\n\nw_and = np.array([0.0, 0.0])\nb_and = 0.0\nfor x in [(0, 0), (0, 1), (1, 0), (1, 1)]:\n    print(x, round(float(neuron(np.array(x), w_and, b_and)), 3))',
    check: `import numpy as np
assert np.isclose(neuron(np.array([0.0, 0.0]), np.array([1.0, 1.0]), 0.0), 0.5), "sigmoid(0) should be 0.5."
outs = [neuron(np.array(x, dtype=float), w_and, b_and) for x in [(0, 0), (0, 1), (1, 0), (1, 1)]]
assert outs[3] > 0.5 and max(outs[:3]) < 0.5, "Only (1, 1) should give more than 0.5. Try equal positive weights and a negative bias between them."`
  },
  53: {
    task: 'Write <code>attention(Q, K, V, causal=True)</code>: softmax(Q·Kᵀ / √d) · V, with a causal mask so a token never looks at later tokens. Use NumPy only.',
    starter: 'import numpy as np\n\ndef attention(Q, K, V, causal=True):\n    d = Q.shape[-1]\n    scores = Q @ K.T / np.sqrt(d)\n    # 1. if causal, set scores above the diagonal to -inf (hint: np.triu)\n    # 2. softmax across each row\n    # 3. multiply by V\n    pass\n\nrng = np.random.default_rng(0)\nQ, K, V = (rng.normal(size=(4, 8)) for _ in range(3))\nprint(attention(Q, K, V).shape)',
    check: `import numpy as np
rng = np.random.default_rng(1)
Q, K, V = (rng.normal(size=(5, 8)) for _ in range(3))
def ref(Q, K, V, causal=True):
    s = Q @ K.T / np.sqrt(Q.shape[-1])
    if causal: s = np.where(np.triu(np.ones_like(s), 1) == 1, -np.inf, s)
    e = np.exp(s - s.max(-1, keepdims=True)); return (e / e.sum(-1, keepdims=True)) @ V
out = attention(Q, K, V)
assert out is not None and out.shape == (5, 8), f"Output should keep the shape (5, 8), got {None if out is None else out.shape}."
assert np.allclose(out[0], V[0]), "With the causal mask, token 0 can only see itself, so its output must equal V[0]."
assert np.allclose(out, ref(Q, K, V)), "Values don't match. Check the mask and that softmax runs along each row (axis=-1)."
assert np.allclose(attention(Q, K, V, causal=False), ref(Q, K, V, False)), "With causal=False there should be no mask."`
  }
};
