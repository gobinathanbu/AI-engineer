/* Phase 3 — Deep Learning (Days 36–49) */
addPhase({
  id: 3, name: 'Deep Learning', color: '#2C6E8F', tagline: 'Neural networks & PyTorch',
  outcome: 'You understand neurons, backprop and optimizers visually, and can build, train and debug neural networks in PyTorch on a GPU.',
  days: [
    {
      day: 36, title: 'The artificial neuron', tags: ['deep learning'],
      goal: 'Understand the tiny unit that all neural networks are made of.',
      steps: [
        { t: 'Inputs × weights + bias', p: ['A neuron takes inputs, multiplies each by a weight (how important it is), adds a bias, then applies an activation. Drag the sliders.'], viz: { type: 'neuron' } },
        { t: 'It is a dot product!', p: ['z = w · x + b — exactly Day 10. Green lines = positive weights, red = negative, thickness = strength.'] },
        { t: 'Learning = adjusting weights', p: ['Training nudges each weight with gradient descent so the output gets closer to the right answer.'], a: 'A mixing desk: each slider (weight) sets how loud each input is in the final sound.' },
        { t: 'Code it', code: 'import numpy as np\nx = np.array([1.0, 0.5, -1.0])\nw = np.array([0.8, -0.4, 0.6])\nb = 0.1\nz = w @ x + b\nprint(1 / (1 + np.exp(-z)))' }
      ],
      practice: '<p>Hand-pick weights so one neuron behaves like an AND gate on inputs (0/1, 0/1). Then an OR gate. Try XOR — why is it impossible with one neuron?</p>',
      quiz: [{ q: 'A neuron computes…', o: ['activation(w·x + b)', 'x²', 'a sorted list'], a: 0 }],
      terms: [['Neuron', 'Unit computing activation(w·x + b).'], ['Bias', 'A learned constant that shifts the neuron\'s output.']]
    },
    {
      day: 37, title: 'Activation functions', tags: ['deep learning'],
      goal: 'See why networks need non-linear "bends".',
      steps: [
        { t: 'Without them, depth is useless', p: ['Stacking linear layers is still just one linear layer. Activations add bends, letting networks model curvy, complex patterns.'] },
        { t: 'Meet the family', p: ['Click each one.'], viz: { type: 'activation' } },
        { t: 'Vanishing gradients', p: ['Sigmoid is flat at both ends → slope ≈ 0 → gradients shrink layer after layer → early layers stop learning. ReLU/GELU fixed this for deep networks.'] }
      ],
      practice: '<p>Plot ReLU, sigmoid, tanh, GELU and their derivatives with Matplotlib. Where is each derivative near zero?</p>',
      quiz: [{ q: 'Which activation is used in most transformers?', o: ['Step function', 'GELU', 'Linear'], a: 1 }],
      terms: [['Activation function', 'Non-linear function applied after a neuron\'s weighted sum.'], ['Vanishing gradient', 'Gradients shrinking toward zero in deep networks, stalling learning.']]
    },
    {
      day: 38, title: 'Neural networks & the forward pass', tags: ['deep learning'],
      goal: 'Picture layers of neurons transforming data step by step.',
      steps: [
        { t: 'Layers of neurons', p: ['Input layer → hidden layers → output layer. Each layer = matrix multiply + activation.'], viz: { type: 'network' } },
        { t: 'Forward pass in matrices', p: ['h = relu(W₁x + b₁); y = W₂h + b₂. A whole batch at once = matrix × matrix.'], code: 'import numpy as np\nx = np.random.randn(4, 3)          # batch of 4, 3 features\nW1 = np.random.randn(3, 5); b1 = np.zeros(5)\nW2 = np.random.randn(5, 2); b2 = np.zeros(2)\nh = np.maximum(0, x @ W1 + b1)     # (4,5)\ny = h @ W2 + b2                    # (4,2)\nprint(y.shape)' },
        { t: 'Each layer learns features', p: ['Early layers learn simple patterns (edges), later layers combine them (eyes, faces). Depth = hierarchy of concepts.'], viz: { type: 'flow', nodes: ['Pixels', 'Edges', 'Shapes', 'Parts', 'Cat!'], desc: ['raw numbers', 'layer 1 detects lines', 'layer 2 combines lines', 'layer 3: ears, eyes', 'output layer decides'] } },
        { t: 'Universal approximation', p: ['A big enough network can approximate almost any function. The hard part is <i>finding</i> the weights — that\'s training.'] }
      ],
      practice: '<p>Implement a 2-layer forward pass in NumPy for a batch of 8 inputs with 4 features → 3 classes, ending with softmax. Print shapes at every step.</p>',
      quiz: [{ q: 'Batch (32,10) through W (10,64) gives…', o: ['(32,64)', '(10,64)', '(64,32)'], a: 0 }]
    },
    {
      day: 39, title: 'Backpropagation', tags: ['deep learning', 'core'],
      goal: 'See how the error signal flows backward to teach every weight.',
      steps: [
        { t: 'Forward, then backward', p: ['Forward pass makes a prediction. The loss measures error. Backward pass uses the chain rule to compute how each weight affected that error.'], viz: { type: 'network', layers: [3, 4, 4, 2] }, cap: 'Click "← backpropagation" to see the error flow back.' },
        { t: 'Computational graph', p: ['Every operation is a node. Each node knows its local derivative. Multiply them backward (chain rule) to get gradients.'], viz: { type: 'flow', nodes: ['x, w', 'z = w·x', 'a = relu(z)', 'loss'], desc: ['inputs & weights', 'local grad: ∂z/∂w = x', 'local grad: 1 if z>0 else 0', 'start here: ∂loss/∂loss = 1, then go backward ←'] } },
        { t: 'Build a mini autograd', p: ['Andrej Karpathy\'s <b>micrograd</b> builds backprop in ~100 lines. Doing this once makes everything click — highly recommended.'], code: 'class Value:\n    def __init__(self, data, parents=()):\n        self.data, self.grad = data, 0.0\n        self._parents, self._backward = parents, lambda: None\n    def __mul__(self, other):\n        out = Value(self.data * other.data, (self, other))\n        def _backward():\n            self.grad += other.data * out.grad\n            other.grad += self.data * out.grad\n        out._backward = _backward\n        return out' },
        { t: 'Then update', p: ['With gradients known: w -= lr × grad, for every weight. One forward + backward + update = one training step.'] }
      ],
      practice: '<p>Watch Karpathy\'s micrograd video and code along. Train your micrograd MLP to classify a toy 2D dataset.</p>',
      quiz: [{ q: 'Backprop computes…', o: ['Predictions', 'Gradients of the loss w.r.t. every weight', 'The dataset'], a: 1 }],
      interview: 'Explain backpropagation step by step for a 2-layer network.',
      resources: [['Karpathy — micrograd (Neural Networks: Zero to Hero)', 'https://www.youtube.com/watch?v=VMj-3S1tku0'], ['3Blue1Brown — Backpropagation', 'https://www.youtube.com/watch?v=Ilg3gGewQ5U']]
    },
    {
      day: 40, title: 'PyTorch tensors & autograd', tags: ['pytorch'],
      goal: 'Use the framework the AI labs use.',
      steps: [
        { t: 'Tensors = NumPy arrays that can run on GPUs', code: 'import torch\nx = torch.randn(3, 4)\nprint(x.shape, x.dtype)\nx = x.to("cuda" if torch.cuda.is_available() else "cpu")', p: ['Same ideas: shape, indexing, broadcasting, <code>@</code>.'] },
        { t: 'Autograd does backprop for you', p: ['Mark tensors with <code>requires_grad=True</code>, compute a loss, call <code>.backward()</code>. Gradients appear in <code>.grad</code>.'], viz: { type: 'network', layers: [2, 3, 1] }, code: 'w = torch.randn(3, requires_grad=True)\nx = torch.tensor([1.0, 2.0, 3.0])\nloss = (w @ x - 5) ** 2\nloss.backward()\nprint(w.grad)' },
        { t: 'nn.Module', p: ['Build models as classes (remember Day 6!).'], code: 'import torch.nn as nn\nclass MLP(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.net = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))\n    def forward(self, x):\n        return self.net(x)' }
      ],
      practice: '<p>Redo Day 21 linear regression in PyTorch using autograd instead of hand-written gradients. Then use <code>nn.Linear</code> and <code>torch.optim.SGD</code>.</p>',
      resources: [['PyTorch 60-minute blitz', 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html']],
      terms: [['Tensor', 'Multi-dimensional array; PyTorch\'s core data type.'], ['Autograd', 'Automatic computation of gradients.']]
    },
    {
      day: 41, title: 'The PyTorch training loop', tags: ['pytorch', 'core'],
      goal: 'Memorize the 5-line loop that trains every model.',
      steps: [
        { t: 'The sacred loop', viz: { type: 'flow', loop: true, nodes: ['Forward', 'Loss', 'zero_grad', 'backward', 'step'], desc: ['preds = model(x)', 'loss = loss_fn(preds, y)', 'clear old gradients', 'compute new gradients', 'update weights'] }, code: 'opt = torch.optim.Adam(model.parameters(), lr=1e-3)\nloss_fn = nn.CrossEntropyLoss()\nfor epoch in range(5):\n    for x, y in train_loader:\n        preds = model(x)\n        loss = loss_fn(preds, y)\n        opt.zero_grad()\n        loss.backward()\n        opt.step()\n    print(epoch, loss.item())' },
        { t: 'Datasets & DataLoaders', p: ['A DataLoader serves shuffled mini-batches. Batches give stable, efficient gradient estimates (mini-batch SGD).'] },
        { t: 'Epochs, batches, steps', p: ['<b>Epoch</b>: one pass over all data. <b>Batch</b>: a chunk (e.g. 64). <b>Step</b>: one update. 60,000 images / 64 = ~938 steps per epoch.'] },
        { t: 'Train vs eval mode', p: ['<code>model.eval()</code> + <code>torch.no_grad()</code> for validation — turns off dropout and saves memory.'] }
      ],
      practice: '<p>Write the loop from memory (no peeking) for a tiny model on random data. Add a validation loop and print both losses each epoch.</p>',
      quiz: [{ q: 'Why call opt.zero_grad()?', o: ['Gradients accumulate by default', 'To reset weights', 'To save the model'], a: 0 }]
    },
    {
      day: 42, title: 'Project: MNIST digit classifier', project: true, tags: ['project', 'pytorch'],
      goal: 'Train a neural network that reads handwritten digits with 97%+ accuracy.',
      steps: [
        { t: 'The task', p: ['28×28 grayscale images of digits 0–9. Flatten to 784 numbers → MLP → 10 class scores.'], viz: { type: 'network', layers: [6, 5, 5, 4], names: ['784 pixels', '256', '128', '10 digits'] } },
        { t: 'Load data', code: 'from torchvision import datasets, transforms\nfrom torch.utils.data import DataLoader\ntf = transforms.ToTensor()\ntrain = datasets.MNIST(".", train=True, download=True, transform=tf)\ntest = datasets.MNIST(".", train=False, download=True, transform=tf)\ntrain_loader = DataLoader(train, batch_size=64, shuffle=True)' },
        { t: 'Look at the mistakes', p: ['Plot the misclassified test images. Understanding failures is the most important research skill.'] }
      ],
      practice: '<p>Reach ≥97% test accuracy. Plot loss curves and 16 mistakes. Push to GitHub with results in the README.</p>'
    },
    {
      day: 43, title: 'Optimizers: SGD, Momentum, Adam', tags: ['deep learning'],
      goal: 'See why Adam is the default optimizer for LLMs.',
      steps: [
        { t: 'The race', p: ['Same loss valley, three optimizers. Plain SGD zig-zags; momentum builds speed; Adam adapts step size per weight.'], viz: { type: 'optim' } },
        { t: 'Momentum', p: ['Keep a running velocity: like a ball that remembers its direction, smoothing out zig-zags.'], a: 'A heavy bowling ball rolls straight through small bumps a ping-pong ball would bounce off.' },
        { t: 'Adam', p: ['Momentum + a per-parameter scale based on recent gradient sizes. AdamW (Adam + weight decay) trains almost every transformer.'] },
        { t: 'Learning rate schedules', p: ['Warmup (start small), then cosine decay. Standard in LLM training.'], viz: { type: 'gd' } }
      ],
      practice: '<p>Train your MNIST model with SGD, SGD+momentum, and AdamW. Plot all three loss curves on one chart.</p>',
      quiz: [{ q: 'The standard optimizer for transformers is…', o: ['Plain SGD', 'AdamW', 'k-means'], a: 1 }],
      terms: [['Adam', 'Optimizer combining momentum with per-parameter adaptive step sizes.'], ['Warmup', 'Starting training with a small, increasing learning rate.']]
    },
    {
      day: 44, title: 'Regularization for deep nets', tags: ['deep learning'],
      goal: 'Keep big networks from memorizing.',
      steps: [
        { t: 'Dropout', p: ['Randomly switch off neurons during training so no neuron can rely on another. Turned off at eval time.'], viz: { type: 'network', layers: [4, 6, 6, 2] } },
        { t: 'Weight decay & early stopping', p: ['Weight decay = L2 penalty. Early stopping = stop when validation loss starts rising.'], viz: { type: 'overfit' } },
        { t: 'Normalization layers', p: ['BatchNorm / <b>LayerNorm</b> keep activations in a healthy range so training is stable. Transformers use LayerNorm (or RMSNorm).'] },
        { t: 'Data augmentation', p: ['Flip, crop, rotate images → more varied training data for free.'] }
      ],
      practice: '<p>Deliberately overfit MNIST with a huge model on 1,000 samples. Then add dropout, weight decay and early stopping; compare test accuracy.</p>',
      terms: [['Dropout', 'Randomly zeroing activations during training to reduce overfitting.'], ['LayerNorm', 'Normalizes each example\'s activations; used in transformers.']]
    },
    {
      day: 45, title: 'Convolutional neural networks', tags: ['deep learning', 'vision'],
      goal: 'Understand how networks see images.',
      steps: [
        { t: 'A sliding filter', p: ['A small kernel slides over the image, multiplying and summing. It lights up where its pattern appears.'], viz: { type: 'conv' } },
        { t: 'Many filters, many layers', p: ['Each layer learns dozens of filters: edges → textures → object parts. Pooling shrinks the image between layers.'], viz: { type: 'flow', nodes: ['Image', 'Conv+ReLU', 'Pool', 'Conv+ReLU', 'Classifier'], desc: ['3×224×224 pixels', 'learn edge detectors', 'downsample 2×', 'learn shapes/parts', 'Linear → class scores'] } },
        { t: 'In PyTorch', code: 'model = nn.Sequential(\n    nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Flatten(), nn.Linear(64*7*7, 10))' },
        { t: 'Today: vision transformers', p: ['Modern vision models (and Claude\'s image understanding) use transformers on image patches. But CNN intuition still matters.'] }
      ],
      practice: '<p>Replace your MNIST MLP with the CNN above. Then train on CIFAR-10 and aim for 70%+.</p>',
      quiz: [{ q: 'A convolution kernel…', o: ['Slides over the input computing weighted sums', 'Sorts pixels', 'Is a learning rate'], a: 0 }]
    },
    {
      day: 46, title: 'Sequences & RNNs', tags: ['deep learning', 'nlp'],
      goal: 'See how networks handled text before transformers — and why they were replaced.',
      steps: [
        { t: 'Order matters', p: ['"Dog bites man" ≠ "Man bites dog". Text needs models that read in sequence.'] },
        { t: 'RNN: a loop with memory', p: ['Read one token, update a hidden state, pass it to the next step.'], viz: { type: 'flow', nodes: ['"The"', 'h₁', '"cat"', 'h₂', '"sat"', 'h₃'], desc: ['token 1', 'memory after token 1', 'token 2', 'memory updated', 'token 3', 'memory holds a summary of everything so far'] } },
        { t: 'The two big problems', p: ['1) Sequential = slow, can\'t parallelize on GPUs. 2) Memory fades over long texts (vanishing gradients). LSTMs helped, but…'] },
        { t: '…attention solved both', p: ['Transformers (2017) let every token look at every other token directly, all in parallel. Phase 4 is all about this.'], viz: { type: 'attention' } }
      ],
      practice: '<p>Train a character-level RNN (or LSTM) in PyTorch on a small text (e.g. Shakespeare) and sample text from it. Notice how it loses coherence over long ranges.</p>',
      interview: 'Why did transformers replace RNNs for language modeling?'
    },
    {
      day: 47, title: 'Embeddings', tags: ['deep learning', 'nlp', 'core'],
      goal: 'Turn words into meaningful vectors.',
      steps: [
        { t: 'One-hot is dumb', p: ['A vocabulary of 50,000 words as one-hot vectors: every word is equally far from every other. "cat" isn\'t closer to "dog" than to "rocket".'] },
        { t: 'Learned embeddings', p: ['An embedding table maps each token ID to a dense vector (e.g. 768 numbers) learned during training. Similar words end up close.'], viz: { type: 'embed' }, code: 'emb = nn.Embedding(num_embeddings=50000, embedding_dim=768)\nids = torch.tensor([42, 1337])\nprint(emb(ids).shape)   # (2, 768)' },
        { t: 'Meaning as direction', p: ['king − man + woman ≈ queen. Directions in embedding space encode concepts like gender, tense, country→capital.'] },
        { t: 'Embeddings everywhere', p: ['Token embeddings (input to LLMs), sentence embeddings (search/RAG), image embeddings (CLIP). Same idea.'] }
      ],
      practice: '<p>Load pretrained GloVe or use <code>sentence-transformers</code>. Find nearest neighbours for 5 words and test 3 analogies.</p>',
      quiz: [{ q: 'An embedding layer is essentially…', o: ['A lookup table of vectors', 'A sorting algorithm', 'A loss function'], a: 0 }]
    },
    {
      day: 48, title: 'GPUs, batching & debugging training', tags: ['deep learning', 'engineering'],
      goal: 'Train efficiently and fix training that goes wrong.',
      steps: [
        { t: 'Why GPUs', p: ['Thousands of small cores doing matrix multiplies in parallel. Training on CPU vs GPU can be 50× slower.'], viz: { type: 'matmul' }, cap: 'Every cell can be computed in parallel — perfect for GPUs.' },
        { t: 'Use free GPUs', p: ['Google Colab or Kaggle notebooks give free GPUs. Move model and data: <code>.to("cuda")</code>.'] },
        { t: 'Mixed precision', p: ['Use 16-bit floats (bf16) for ~2× speed and half the memory. Standard for LLMs.'], code: 'with torch.autocast("cuda", dtype=torch.bfloat16):\n    loss = loss_fn(model(x), y)' },
        { t: 'Debugging checklist', viz: { type: 'cards', items: [['🔬', 'Overfit one batch first', 'If loss won\'t go to ~0 on 1 batch, there\'s a bug.'], ['📉', 'Loss is NaN', 'Learning rate too high, or log(0).'], ['😴', 'Loss is flat', 'LR too low, dead ReLUs, or forgot zero_grad.'], ['📐', 'Shape errors', 'Print shapes at every layer.'], ['🎲', 'Check the data', 'Visualize inputs & labels — are they aligned?']] } }
      ],
      practice: '<p>Run your CIFAR-10 CNN on a Colab GPU, timing CPU vs GPU. Then deliberately break training 3 ways (huge LR, no zero_grad, shuffled labels) and observe each failure.</p>',
      interview: 'Your training loss is not decreasing. How do you debug it?'
    },
    {
      day: 49, title: 'Project: image classifier with transfer learning', project: true, tags: ['project', 'pytorch'],
      goal: 'Fine-tune a pretrained model on your own images — the same idea as fine-tuning LLMs.',
      steps: [
        { t: 'Stand on giants\' shoulders', p: ['Take a ResNet pretrained on millions of images, replace the last layer, and train on a small custom dataset.'], viz: { type: 'flow', nodes: ['Pretrained ResNet', 'Freeze layers', 'New head', 'Fine-tune'], desc: ['already knows edges, textures, objects', 'keep its knowledge', 'Linear layer for YOUR classes', 'train a few epochs on your data'] } },
        { t: 'Code sketch', code: 'from torchvision.models import resnet18, ResNet18_Weights\nmodel = resnet18(weights=ResNet18_Weights.DEFAULT)\nfor p in model.parameters():\n    p.requires_grad = False\nmodel.fc = nn.Linear(model.fc.in_features, num_classes)' },
        { t: 'Ship a demo', p: ['Wrap it in a <b>Gradio</b> app so anyone can upload an image. Demos get interviews.'] }
      ],
      practice: '<p>Collect ~100 images of 3 classes (e.g., your own photos). Fine-tune ResNet18, build a Gradio demo, push to GitHub and Hugging Face Spaces. 🎉 Phase 3 complete!</p>',
      resources: [['Gradio quickstart', 'https://www.gradio.app/guides/quickstart']]
    }
  ]
});
