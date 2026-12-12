/* More auto-checked exercises: machine learning, deep learning and transformers, all in NumPy. */
Object.assign(window.EXERCISES, {
  25: {
    task: 'Train a logistic regression with gradient descent. Write <code>sigmoid(z)</code>, then fill in the two update lines. The gradient of the loss is <code>X.T @ (p − y) / n</code> for <code>w</code> and <code>mean(p − y)</code> for <code>b</code>. Reach at least 90% accuracy.',
    starter: 'import numpy as np\nrng = np.random.default_rng(0)\nX = np.vstack([rng.normal(-1.5, 1, (100, 2)), rng.normal(1.5, 1, (100, 2))])\ny = np.array([0] * 100 + [1] * 100)\n\ndef sigmoid(z):\n    pass\n\nw, b, lr = np.zeros(2), 0.0, 0.1\nfor step in range(500):\n    p = sigmoid(X @ w + b)\n    # w = ...\n    # b = ...\n\nacc = ((sigmoid(X @ w + b) > 0.5) == y).mean()\nprint("accuracy:", acc)',
    check: `import numpy as np
assert np.isclose(sigmoid(0), 0.5) and sigmoid(10) > 0.99 and sigmoid(-10) < 0.01, "sigmoid(z) should be 1 / (1 + np.exp(-z))."
acc = ((sigmoid(X @ w + b) > 0.5) == y).mean()
assert acc >= 0.9, f"Accuracy is {acc:.0%}. Update with w -= lr * X.T @ (p - y) / len(y) and b -= lr * (p - y).mean()."`
  },
  26: {
    task: 'Write your own <code>train_test_split(X, y, test_size, seed)</code>. Shuffle the row order with <code>np.random.default_rng(seed).permutation</code>, put the first <code>test_size</code> fraction into the test set, and keep each X row paired with its y.',
    starter: 'import numpy as np\n\ndef train_test_split(X, y, test_size=0.2, seed=0):\n    n = len(X)\n    idx = np.random.default_rng(seed).permutation(n)\n    n_test = int(n * test_size)\n    # use idx to pick test rows and train rows\n    pass\n\nX = np.arange(100).reshape(50, 2)\ny = np.arange(50)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y)\nprint(X_tr.shape, X_te.shape)',
    check: `import numpy as np
X = np.arange(100).reshape(50, 2); y = np.arange(50)
r = train_test_split(X, y, 0.2, 0)
assert r is not None and len(r) == 4, "Return four things: X_train, X_test, y_train, y_test."
X_tr, X_te, y_tr, y_te = r
assert len(X_te) == 10 and len(X_tr) == 40, f"With 50 rows and test_size=0.2 you need 10 test rows and 40 train rows, got {len(X_te)} and {len(X_tr)}."
assert np.all(X_tr[:, 0] // 2 == y_tr) and np.all(X_te[:, 0] // 2 == y_te), "Rows got unpaired: use the same indices for X and y."
assert set(y_tr) | set(y_te) == set(range(50)) and not set(y_tr) & set(y_te), "Every row must land in exactly one set, with no overlap."
assert not np.array_equal(y_te, np.arange(10)), "The test set is just the first 10 rows. Shuffle with the permutation first."`
  },
  29: {
    task: 'Write <code>gini(labels)</code> = 1 − Σ pᵢ² (how mixed a group is), and <code>best_threshold(x, y)</code> that tries every value t in x, splits into x ≤ t and x &gt; t, and returns the t with the lowest <b>weighted</b> Gini of the two groups. This is how a decision tree picks a question.',
    starter: 'import numpy as np\n\ndef gini(labels):\n    labels = np.asarray(labels)\n    if len(labels) == 0:\n        return 0.0\n    # proportion of each class, then 1 - sum of squares\n    pass\n\ndef best_threshold(x, y):\n    x, y = np.asarray(x), np.asarray(y)\n    best_t, best_score = None, float("inf")\n    for t in np.unique(x):\n        left, right = y[x <= t], y[x > t]\n        # weighted gini = (len(left) * gini(left) + len(right) * gini(right)) / len(y)\n        pass\n    return best_t\n\nprint(gini([0, 0, 1, 1]), best_threshold([1, 2, 3, 10, 11, 12], [0, 0, 0, 1, 1, 1]))',
    check: `import numpy as np
assert np.isclose(gini([0, 0, 1, 1]), 0.5), "A 50/50 group has Gini 0.5."
assert np.isclose(gini([1, 1, 1]), 0), "A pure group has Gini 0."
assert np.isclose(gini([0, 1, 2]), 2 / 3), "Three equal classes: 1 - 3 × (1/3)² = 0.667."
assert best_threshold([1, 2, 3, 10, 11, 12], [0, 0, 0, 1, 1, 1]) == 3, "Splitting at 3 makes two pure groups, so it should win."
assert best_threshold([5, 1, 4, 2], [1, 0, 1, 0]) == 2, "It should also work when x is not sorted."`
  },
  31: {
    task: 'Write the two steps of k-means. <code>assign(points, centers)</code> returns the index of the nearest center for each point. <code>update(points, labels, k)</code> returns each cluster\'s mean as the new centers.',
    starter: 'import numpy as np\n\ndef assign(points, centers):\n    # distances: shape (n_points, k). Hint: points[:, None, :] - centers[None, :, :]\n    pass\n\ndef update(points, labels, k):\n    pass\n\npts = np.array([[0, 0], [0, 1], [10, 10], [10, 11]], dtype=float)\nlabels = assign(pts, np.array([[0, 0], [10, 10]], dtype=float))\nprint(labels, update(pts, labels, 2))',
    check: `import numpy as np
pts = np.array([[0, 0], [0, 1], [10, 10], [10, 11]], dtype=float)
lab = assign(pts, np.array([[0, 0], [10, 10]], dtype=float))
assert lab is not None and list(np.asarray(lab)) == [0, 0, 1, 1], f"Expected labels [0, 0, 1, 1], got {lab}."
assert list(np.asarray(assign(pts, np.array([[10, 10], [0, 0]], dtype=float)))) == [1, 1, 0, 0], "Labels must follow the order of the centers."
c = update(pts, np.array([0, 0, 1, 1]), 2)
assert np.allclose(c, [[0, 0.5], [10, 10.5]]), f"New centers should be the means [[0, 0.5], [10, 10.5]], got {c}."`
  },
  32: {
    task: 'Write <code>precision(y_true, y_pred)</code>, <code>recall(y_true, y_pred)</code> and <code>f1(y_true, y_pred)</code> for 0/1 labels, without scikit-learn. Count TP, FP and FN first.',
    starter: 'import numpy as np\n\ndef precision(y_true, y_pred):\n    y_true, y_pred = np.asarray(y_true), np.asarray(y_pred)\n    tp = np.sum((y_true == 1) & (y_pred == 1))\n    pass\n\ndef recall(y_true, y_pred):\n    pass\n\ndef f1(y_true, y_pred):\n    pass\n\nt = [1, 1, 1, 0, 0, 0, 0, 1]\np = [1, 0, 1, 0, 1, 0, 0, 1]\nprint(precision(t, p), recall(t, p), f1(t, p))',
    check: `import numpy as np
t = [1, 1, 1, 0, 0, 0, 0, 1]; p = [1, 0, 1, 0, 1, 0, 0, 1]
assert np.isclose(precision(t, p), 0.75), "TP=3, FP=1, so precision = 3 / 4 = 0.75."
assert np.isclose(recall(t, p), 0.75), "TP=3, FN=1, so recall = 3 / 4 = 0.75."
assert np.isclose(f1([1, 1, 0, 0], [1, 0, 0, 0]), 2 / 3), "F1 = 2PR / (P + R). With P=1 and R=0.5, that's 0.667."`
  },
  37: {
    task: 'Backprop needs each activation\'s slope. Write <code>relu</code>, <code>relu_grad</code> (1 where x &gt; 0, else 0), <code>sigmoid</code> and <code>sigmoid_grad</code> (which equals sigmoid(x) · (1 − sigmoid(x))). All should work on whole arrays.',
    starter: 'import numpy as np\n\ndef relu(x):\n    pass\n\ndef relu_grad(x):\n    pass\n\ndef sigmoid(x):\n    pass\n\ndef sigmoid_grad(x):\n    pass\n\nx = np.array([-2.0, -0.5, 0.5, 2.0])\nprint(relu(x), relu_grad(x), sigmoid_grad(x).round(3))',
    check: `import numpy as np
x = np.array([-2.0, -0.5, 0.5, 2.0])
assert np.allclose(relu(x), [0, 0, 0.5, 2]), "relu should be np.maximum(0, x)."
assert np.allclose(relu_grad(x), [0, 0, 1, 1]), "relu_grad is 1 for positive inputs, 0 otherwise."
h = 1e-5
num = (sigmoid(x + h) - sigmoid(x - h)) / (2 * h)
assert np.allclose(sigmoid_grad(x), num, atol=1e-6), "sigmoid_grad doesn't match the numerical slope. Use s * (1 - s) with s = sigmoid(x)."
assert np.isclose(sigmoid_grad(np.array([0.0]))[0], 0.25), "The sigmoid's slope at 0 is 0.25, its steepest point."`
  },
  38: {
    task: 'Write <code>forward(X, W1, b1, W2, b2)</code> for a 2-layer network: hidden = relu(X·W1 + b1), then logits = hidden·W2 + b2, then softmax over each row. It must work on a whole batch at once.',
    starter: 'import numpy as np\nrng = np.random.default_rng(0)\nW1, b1 = rng.normal(size=(3, 5)), np.zeros(5)\nW2, b2 = rng.normal(size=(5, 2)), np.zeros(2)\n\ndef forward(X, W1, b1, W2, b2):\n    pass\n\nX = rng.normal(size=(4, 3))\nprobs = forward(X, W1, b1, W2, b2)\nprint(probs.shape)\nprint(probs.round(3))',
    check: `import numpy as np
rng = np.random.default_rng(5)
W1, b1, W2, b2 = rng.normal(size=(3, 5)), rng.normal(size=5), rng.normal(size=(5, 2)), rng.normal(size=2)
X = rng.normal(size=(6, 3))
P = forward(X, W1, b1, W2, b2)
assert P is not None and np.shape(P) == (6, 2), f"For 6 inputs and 2 classes the output shape is (6, 2), got {None if P is None else np.shape(P)}."
assert np.allclose(np.sum(P, axis=1), 1), "Each row must sum to 1. Softmax along axis=1, not over the whole batch."
z = np.maximum(0, X @ W1 + b1) @ W2 + b2
ref = np.exp(z - z.max(1, keepdims=True)); ref /= ref.sum(1, keepdims=True)
assert np.allclose(P, ref), "Values are off. Check the ReLU on the hidden layer and adding the biases."`
  },
  39: {
    task: 'Backprop by hand. The network is z1 = x·W1 + b1, h = relu(z1), out = h·W2 + b2, loss = (out − y)². Fill in <code>grads</code> by walking the chain rule backward. The checker compares your answer with a numerical gradient.',
    starter: 'import numpy as np\n\ndef grads(x, y, W1, b1, W2, b2):\n    # forward pass\n    z1 = x @ W1 + b1\n    h = np.maximum(0, z1)\n    out = h @ W2 + b2\n    # backward pass: start at the loss and walk back\n    d_out = 2 * (out - y)\n    dW2 = \n    db2 = \n    dh = \n    dz1 =        # relu passes the gradient only where z1 > 0\n    dW1 =        # hint: np.outer\n    db1 = \n    return {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}\n\nrng = np.random.default_rng(0)\nx, y = rng.normal(size=3), 1.0\nW1, b1, W2, b2 = rng.normal(size=(3, 4)), rng.normal(size=4), rng.normal(size=4), 0.5\nprint({k: np.round(v, 3) for k, v in grads(x, y, W1, b1, W2, b2).items()})',
    check: `import numpy as np
rng = np.random.default_rng(7)
x, y = rng.normal(size=3), 0.3
P = {"W1": rng.normal(size=(3, 4)), "b1": rng.normal(size=4), "W2": rng.normal(size=4), "b2": np.array(0.2)}
def loss(P): return float((np.maximum(0, x @ P["W1"] + P["b1"]) @ P["W2"] + P["b2"] - y) ** 2)
g = grads(x, y, P["W1"], P["b1"], P["W2"], float(P["b2"]))
for k in ["W2", "b2", "b1", "W1"]:
    num = np.zeros_like(P[k], dtype=float); it = np.nditer(P[k], flags=["multi_index"])
    for _ in it:
        i = it.multi_index; old = P[k][i]
        P[k][i] = old + 1e-5; a = loss(P); P[k][i] = old - 1e-5; b = loss(P); P[k][i] = old
        num[i] = (a - b) / 2e-5
    assert np.allclose(g[k], num, atol=1e-4), f"The gradient for {k} doesn't match. Work backward one step at a time: dW2 = d_out * h, dh = d_out * W2, dz1 = dh * (z1 > 0), dW1 = np.outer(x, dz1)."`
  },
  41: {
    task: 'Write a mini-batch training loop for 3-class softmax regression. In each epoch, shuffle, then for every batch of 32 compute probabilities and update <code>W -= lr · Xbᵀ(P − Y)/m</code>, plus the same for <code>b</code>. Reach at least 90% accuracy.',
    starter: 'import numpy as np\nrng = np.random.default_rng(0)\ncenters = np.array([[0, 3], [-3, -2], [3, -2]])\nX = np.vstack([rng.normal(c, 1, (100, 2)) for c in centers])\ny = np.repeat([0, 1, 2], 100)\nY = np.eye(3)[y]            # one-hot labels, shape (300, 3)\n\ndef softmax(z):\n    e = np.exp(z - z.max(1, keepdims=True))\n    return e / e.sum(1, keepdims=True)\n\nW, b, lr = np.zeros((2, 3)), np.zeros(3), 0.1\nfor epoch in range(20):\n    order = rng.permutation(len(X))\n    for start in range(0, len(X), 32):\n        idx = order[start:start + 32]\n        Xb, Yb = X[idx], Y[idx]\n        # forward, then update W and b\n\nacc = (softmax(X @ W + b).argmax(1) == y).mean()\nprint("accuracy:", acc)',
    check: `import numpy as np
acc = (softmax(X @ W + b).argmax(1) == y).mean()
assert acc >= 0.9, f"Accuracy is {acc:.0%}. Inside the batch loop: P = softmax(Xb @ W + b); W -= lr * Xb.T @ (P - Yb) / len(Xb); b -= lr * (P - Yb).mean(0)."`
  },
  43: {
    task: 'Write one step of two optimizers. <code>momentum_step(w, g, v, lr, beta)</code>: v = beta·v + g, then w = w − lr·v; return (w, v). <code>adam_step(w, g, m, s, t, lr)</code>: m = 0.9m + 0.1g, s = 0.999s + 0.001g², bias-correct both by dividing by (1 − βᵗ), then w = w − lr · m̂ / (√ŝ + 1e-8); return (w, m, s).',
    starter: 'import numpy as np\n\ndef momentum_step(w, g, v, lr=0.1, beta=0.9):\n    pass\n\ndef adam_step(w, g, m, s, t, lr=0.01, b1=0.9, b2=0.999, eps=1e-8):\n    pass\n\nprint(momentum_step(1.0, 0.5, 0.0))\nprint(adam_step(1.0, 0.5, 0.0, 0.0, t=1))',
    check: `import numpy as np
w, v = momentum_step(1.0, 0.5, 0.2)
assert np.isclose(v, 0.68) and np.isclose(w, 0.932), f"With v=0.2, g=0.5: v = 0.9 × 0.2 + 0.5 = 0.68 and w = 1 − 0.1 × 0.68 = 0.932. Got w={w}, v={v}."
w, m, s = adam_step(1.0, 0.5, 0.0, 0.0, t=1)
assert np.isclose(m, 0.05) and np.isclose(s, 0.00025), "m should be 0.1 × g = 0.05, and s should be 0.001 × g² = 0.00025."
assert np.isclose(w, 0.99, atol=1e-6), f"After bias correction the first Adam step moves w by exactly lr, so w should be 0.99. Got {w}."
w2, m2, s2 = adam_step(np.array([1.0, 1.0]), np.array([100.0, 0.01]), np.zeros(2), np.zeros(2), t=1)
assert np.allclose(w2, [0.99, 0.99], atol=1e-5), "Adam scales each weight separately, so a huge and a tiny gradient give the same first step."`
  },
  44: {
    task: 'Write <code>dropout(x, p, rng)</code> using inverted dropout: zero each value with probability p and divide the survivors by (1 − p), so the average stays the same. Then write <code>layer_norm(x)</code>: for each row, subtract its mean and divide by √(variance + 1e-5).',
    starter: 'import numpy as np\n\ndef dropout(x, p, rng):\n    mask = rng.random(x.shape) >= p\n    pass\n\ndef layer_norm(x, eps=1e-5):\n    # mean and variance along the last axis, keepdims=True\n    pass\n\nrng = np.random.default_rng(0)\nx = np.ones((2, 10))\nprint(dropout(x, 0.5, rng))\nprint(layer_norm(np.array([[1.0, 2.0, 3.0], [10.0, 20.0, 60.0]])).round(3))',
    check: `import numpy as np
x = np.ones((200, 200))
d = dropout(x, 0.3, np.random.default_rng(0))
zero = np.mean(d == 0)
assert abs(zero - 0.3) < 0.02, f"About 30% of values should be zero, got {zero:.0%}."
assert abs(d.mean() - 1) < 0.02, f"The mean should stay about 1, got {d.mean():.3f}. Divide the kept values by (1 - p)."
z = layer_norm(np.random.default_rng(1).normal(5, 3, (4, 16)))
assert np.allclose(z.mean(-1), 0, atol=1e-6), "Each row should have mean 0. Use axis=-1 with keepdims=True."
assert np.allclose(z.std(-1), 1, atol=1e-3), "Each row should have standard deviation 1."`
  },
  45: {
    task: 'Write <code>conv2d(img, kernel)</code>: slide the kernel over the image (no padding, stride 1), multiply the overlapping numbers and sum them. A 6×6 image with a 3×3 kernel gives a 4×4 output.',
    starter: 'import numpy as np\n\ndef conv2d(img, kernel):\n    H, W = img.shape\n    kh, kw = kernel.shape\n    out = np.zeros((H - kh + 1, W - kw + 1))\n    # two loops over output positions\n    return out\n\nimg = np.zeros((6, 6)); img[:, 3:] = 1          # left dark, right bright\nedge = np.array([[-1, 0, 1]] * 3)               # vertical edge detector\nprint(conv2d(img, edge))',
    check: `import numpy as np
rng = np.random.default_rng(3)
img = rng.integers(0, 5, (6, 7)).astype(float); k = rng.integers(-2, 3, (3, 2)).astype(float)
out = conv2d(img, k)
assert np.shape(out) == (4, 6), f"A 6×7 image with a 3×2 kernel gives a 4×6 output, got {np.shape(out)}."
ref = np.array([[np.sum(img[i:i+3, j:j+2] * k) for j in range(6)] for i in range(4)])
assert np.allclose(out, ref), "Values are off. out[i, j] = sum(img[i:i+kh, j:j+kw] * kernel)."`
  },
  47: {
    task: 'You have a small embedding table. Write <code>embed(words)</code>, which returns the matrix of their vectors, and <code>nearest(word, k)</code>, which returns the k most similar other words by cosine similarity.',
    starter: 'import numpy as np\nvocab = ["king", "queen", "man", "woman", "apple", "banana"]\nword_to_id = {w: i for i, w in enumerate(vocab)}\nE = np.array([[0.9, 0.8, 0.1], [0.85, 0.9, 0.15], [0.7, 0.2, 0.0],\n              [0.65, 0.3, 0.05], [0.0, 0.1, 0.95], [0.05, 0.0, 0.9]])\n\ndef embed(words):\n    pass\n\ndef nearest(word, k=2):\n    pass\n\nprint(embed(["king", "apple"]))\nprint(nearest("king"), nearest("apple", 1))',
    check: `import numpy as np
e = embed(["queen", "banana"])
assert np.shape(e) == (2, 3) and np.allclose(e, E[[1, 5]]), "embed should return the rows of E for those words. Use word_to_id."
assert list(nearest("king", 1)) == ["queen"], f"king's nearest word should be queen, got {nearest('king', 1)}."
assert list(nearest("apple", 1)) == ["banana"], "apple's nearest word should be banana."
assert "king" not in nearest("king", 3), "Leave out the word itself."`
  },
  50: {
    task: 'Build the core of BPE. <code>pair_counts(tokens)</code> counts each adjacent pair. <code>merge(tokens, pair)</code> replaces every occurrence of that pair, scanning left to right, with one joined token. Then run 3 merges on the text.',
    starter: 'from collections import Counter\n\ndef pair_counts(tokens):\n    pass\n\ndef merge(tokens, pair):\n    out, i = [], 0\n    while i < len(tokens):\n        # if tokens[i], tokens[i+1] is the pair: join them and skip 2, else keep 1\n        pass\n    return out\n\ntokens = list("aaabdaaabac")\nfor _ in range(3):\n    counts = pair_counts(tokens)\n    best = max(counts, key=counts.get)\n    tokens = merge(tokens, best)\n    print(best, "->", tokens)',
    check: `c = pair_counts(list("aaabdaaabac"))
assert c is not None and c[("a", "a")] == 4, "('a', 'a') appears 4 times in 'aaabdaaabac'."
assert c[("a", "b")] == 2 and c[("d", "a")] == 1, "Count every adjacent pair: zip(tokens, tokens[1:])."
m = merge(list("aaabdaaabac"), ("a", "a"))
assert m == ["aa", "a", "b", "d", "aa", "a", "b", "a", "c"], f"Merge left to right without overlapping. Got {m}."
assert merge(["lo", "w", "lo", "w"], ("lo", "w")) == ["low", "low"], "Merging should join the two strings."`
  },
  54: {
    task: 'Write <code>positional_encoding(T, d)</code> from the original transformer: PE[pos, 2i] = sin(pos / 10000^(2i/d)) and PE[pos, 2i+1] = cos(the same angle). Then write <code>split_heads(x, h)</code>, which turns a (T, d) matrix into (h, T, d/h) for multi-head attention.',
    starter: 'import numpy as np\n\ndef positional_encoding(T, d):\n    pos = np.arange(T)[:, None]          # (T, 1)\n    i = np.arange(0, d, 2)[None, :]      # (1, d/2)\n    angle = pos / (10000 ** (i / d))\n    PE = np.zeros((T, d))\n    # fill even columns with sin, odd columns with cos\n    return PE\n\ndef split_heads(x, h):\n    # hint: reshape to (T, h, d/h), then transpose\n    pass\n\nprint(positional_encoding(4, 6).round(2))\nprint(split_heads(np.arange(24).reshape(4, 6), 2).shape)',
    check: `import numpy as np
PE = positional_encoding(10, 8)
pos = np.arange(10)[:, None]; i = np.arange(0, 8, 2)[None, :]; a = pos / (10000 ** (i / 8))
assert np.allclose(PE[:, 0::2], np.sin(a)), "Even columns (0, 2, 4...) should be sin(angle). Use PE[:, 0::2] = np.sin(angle)."
assert np.allclose(PE[:, 1::2], np.cos(a)), "Odd columns should be cos(angle)."
x = np.arange(24).reshape(4, 6)
s = split_heads(x, 3)
assert s is not None and s.shape == (3, 4, 2), f"(4, 6) split into 3 heads should be (3, 4, 2), got {None if s is None else s.shape}."
assert np.array_equal(s[1], x[:, 2:4]), "Head 1 should hold columns 2–3 of every token. Reshape to (T, h, d/h), then transpose(1, 0, 2)."`
  },
  57: {
    task: 'Build a tiny character language model. <code>bigram_matrix(text, chars)</code> counts how often each character follows another, adds 1 to every count (smoothing), and normalizes each row into probabilities. <code>avg_loss(text, P, chars)</code> is the mean of −log P[current, next]: the same loss used to train LLMs.',
    starter: 'import numpy as np\ntext = "the cat sat on the mat. the cat ate the hat."\nchars = sorted(set(text))\nidx = {c: i for i, c in enumerate(chars)}\n\ndef bigram_matrix(text, chars):\n    V = len(chars)\n    counts = np.ones((V, V))          # add-one smoothing\n    # count each (current, next) pair\n    pass\n\ndef avg_loss(text, P, chars):\n    pass\n\nP = bigram_matrix(text, chars)\nprint("loss:", avg_loss(text, P, chars), " uniform guess:", np.log(len(chars)))',
    check: `import numpy as np
text = "the cat sat on the mat. the cat ate the hat."
chars = sorted(set(text)); ix = {c: i for i, c in enumerate(chars)}
P = bigram_matrix(text, chars)
assert P is not None and np.allclose(P.sum(1), 1), "Each row of P must sum to 1 (a probability distribution over the next character)."
C = np.ones((len(chars), len(chars)))
for a, b in zip(text, text[1:]): C[ix[a], ix[b]] += 1
assert np.allclose(P, C / C.sum(1, keepdims=True)), "P doesn't match the smoothed counts. Count pairs with zip(text, text[1:])."
ref = -np.mean([np.log(P[ix[a], ix[b]]) for a, b in zip(text, text[1:])])
assert np.isclose(avg_loss(text, P, chars), ref), "avg_loss should average -log P[current, next] over every pair."
assert ref < np.log(len(chars)), "The model should beat uniform guessing."`
  },
  58: {
    task: 'Write the two sampling filters. <code>top_k_filter(probs, k)</code> keeps the k highest probabilities. <code>top_p_filter(probs, p)</code> keeps the smallest set of top tokens whose total reaches p. Both set the rest to 0 and renormalize so everything sums to 1.',
    starter: 'import numpy as np\n\ndef top_k_filter(probs, k):\n    pass\n\ndef top_p_filter(probs, p):\n    order = np.argsort(probs)[::-1]       # highest first\n    cum = np.cumsum(probs[order])\n    # keep tokens up to and including the one where cum first reaches p\n    pass\n\nprobs = np.array([0.5, 0.2, 0.15, 0.1, 0.05])\nprint(top_k_filter(probs, 2))\nprint(top_p_filter(probs, 0.8))',
    check: `import numpy as np
probs = np.array([0.1, 0.5, 0.05, 0.2, 0.15])
k = top_k_filter(probs, 2)
assert np.allclose(k, [0, 0.5 / 0.7, 0, 0.2 / 0.7, 0]), f"Top-2 keeps 0.5 and 0.2, renormalized to [0, 0.714, 0, 0.286, 0]. Got {np.round(k, 3)}."
p = top_p_filter(probs, 0.8)
assert np.allclose(p, [0, 0.5 / 0.85, 0, 0.2 / 0.85, 0.15 / 0.85]), f"0.5 + 0.2 = 0.7 is below 0.8, so 0.15 joins too (total 0.85). Got {np.round(p, 3)}."
assert np.allclose(top_p_filter(probs, 0.3), [0, 1, 0, 0, 0]), "If the top token alone reaches p, keep only it."`
  },
  59: {
    task: 'Do the compute math labs use to plan training runs. <code>train_flops(params, tokens)</code> = 6 × params × tokens. <code>chinchilla_tokens(params)</code> = 20 × params. <code>gpu_days(flops, n_gpus)</code> assumes each GPU sustains 400 TFLOP/s (4e14 FLOPs per second).',
    starter: 'def train_flops(params, tokens):\n    pass\n\ndef chinchilla_tokens(params):\n    pass\n\ndef gpu_days(flops, n_gpus=1):\n    pass\n\nN = 7e9\nT = chinchilla_tokens(N)\nF = train_flops(N, T)\nprint(f"tokens {T:.2e}  flops {F:.2e}  days on 1,000 GPUs: {gpu_days(F, 1000):.1f}")',
    check: `import math
assert math.isclose(train_flops(1e9, 1e10), 6e19), "6 × 1e9 × 1e10 = 6e19."
assert math.isclose(chinchilla_tokens(7e9), 1.4e11), "20 tokens per parameter: 7e9 × 20 = 1.4e11."
assert math.isclose(gpu_days(4e14 * 86400, 1), 1), "4e14 FLOPs per second for one day is exactly one GPU-day."
assert math.isclose(gpu_days(4e14 * 86400 * 10, 10), 1), "Ten GPUs share the work, so divide by n_gpus."`
  },
  60: {
    task: 'Write <code>lora_params(d_in, d_out, r)</code>, the number of trainable LoRA parameters (A is r × d_in, B is d_out × r), and <code>lora_update(W, A, B, alpha, r)</code> = W + (alpha / r) · B·A. The checker also confirms the update is low-rank.',
    starter: 'import numpy as np\n\ndef lora_params(d_in, d_out, r):\n    pass\n\ndef lora_update(W, A, B, alpha, r):\n    pass\n\nfull = 4096 * 4096\nlora = lora_params(4096, 4096, 8)\nprint(f"full: {full:,}  LoRA: {lora:,}  ({lora / full:.2%})")',
    check: `import numpy as np
assert lora_params(4096, 4096, 8) == 65536, "r × (d_in + d_out) = 8 × 8192 = 65,536."
assert lora_params(100, 50, 4) == 600, "A has 4 × 100 values and B has 50 × 4: 600 in total."
rng = np.random.default_rng(0)
W = rng.normal(size=(6, 5)); A = rng.normal(size=(2, 5)); B = rng.normal(size=(6, 2))
U = lora_update(W, A, B, alpha=4, r=2)
assert U is not None and U.shape == W.shape, "The updated weight keeps W's shape (d_out, d_in)."
assert np.allclose(U, W + 2 * B @ A), "Expected W + (alpha / r) * B @ A."
assert np.linalg.matrix_rank(U - W) <= 2, "The change to W should have rank at most r."`
  }
});
