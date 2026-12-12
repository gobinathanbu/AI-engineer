/* Phase 4 — Transformers & LLMs (Days 50–63) */
addPhase({
  id: 4, name: 'Transformers & LLMs', color: '#4A5AA8', tagline: 'How Claude & GPT work inside',
  outcome: 'You can explain tokenization, attention, the transformer block, pretraining, sampling, fine-tuning, LoRA and RLHF — and you have built a mini-GPT from scratch.',
  days: [
    {
      day: 50, title: 'Tokenization', tags: ['llm', 'core'],
      goal: 'See how text becomes the numbers an LLM reads.',
      steps: [
        { t: 'Text → tokens → IDs', p: ['Models can\'t read letters. A tokenizer splits text into pieces and maps each to an integer ID. Type below.'], viz: { type: 'tokens' }, cap: 'Simplified demo tokenizer — real ones are learned from data.' },
        { t: 'Why sub-words?', viz: { type: 'cards', items: [['🧱', 'Whole words', 'Huge vocabulary, and new words become "unknown"'], ['🔤', 'Single characters', 'Tiny vocabulary, but very long sequences'], ['🧩', 'Sub-words (BPE)', 'Common words stay whole, rare words split into pieces']] }, p: ['Whole words → huge vocabulary and unknown words. Single characters → very long sequences. Sub-words (BPE) balance both: common words are one token, rare words split.'] },
        { t: 'Byte-Pair Encoding (BPE)', p: ['Start with characters. Repeatedly merge the most frequent adjacent pair into a new token. Stop at the vocab size (~100k).'], viz: { type: 'bpe' } },
        { t: 'Why it matters for engineers', viz: { type: 'tokens', text: 'How many r in strawberry? 12345 + 67890 = 80235' }, p: ['You pay per token, context windows are measured in tokens, and odd LLM failures (counting letters, arithmetic) often come from tokenization.'], code: 'import tiktoken  # pip install tiktoken\nenc = tiktoken.get_encoding("cl100k_base")\nids = enc.encode("Tokenization is fun!")\nprint(ids, [enc.decode([i]) for i in ids])' }
      ],
      practice: '<p>Implement a tiny BPE trainer in Python on a paragraph (count pairs, merge top pair, repeat 20 times). Then compare token counts for English vs another language you know.</p>',
      quiz: [{ q: 'Why can LLMs struggle to count letters in "strawberry"?', o: ['They see tokens, not letters', 'They are lazy', 'Too few parameters'], a: 0 }],
      interview: 'What is BPE tokenization and what trade-offs does vocabulary size involve?',
      terms: [['BPE', 'Byte-Pair Encoding: builds a sub-word vocabulary by merging frequent pairs.'], ['Context window', 'Max number of tokens a model can read at once.']],
      resources: [['Karpathy — Let\'s build the GPT Tokenizer', 'https://www.youtube.com/watch?v=zduSFxRajkE']]
    },
    {
      day: 51, title: 'From static to contextual meaning', tags: ['llm'],
      goal: 'Understand why a word\'s meaning depends on its neighbours.',
      steps: [
        { t: 'One word, many meanings', p: ['"bank" in "river bank" vs "bank account". A fixed embedding can\'t capture both.'], viz: { type: 'embed', words: [['bank (river)', 2, 6, 0], ['river', 1.5, 7, 0], ['shore', 2.6, 7.4, 0], ['bank (money)', 7.5, 3, 1], ['account', 8.2, 2.2, 1], ['loan', 7, 2, 1]] } },
        { t: 'Mixing in context', viz: { type: 'attention', words: ['I', 'sat', 'by', 'the', 'river', 'bank'], links: { 5: { 4: 0.6, 1: 0.12 }, 1: { 0: 0.5 }, 4: { 3: 0.3, 5: 0.3 } } }, p: ['The fix: update each token\'s vector by blending in information from the other tokens around it. How much to blend from each? That\'s <b>attention</b>.'], a: 'At a party you hear everyone, but you pay most attention to the people relevant to your conversation.' },
        { t: 'Layer by layer', p: ['Each transformer layer refines every token\'s vector with more context. By the last layer, the vector for "it" knows what "it" refers to.'], viz: { type: 'flow', nodes: ['Token embeddings', 'Layer 1', 'Layer 2', '… Layer N', 'Contextual vectors'], desc: ['same vector for "bank" everywhere', 'mix nearby words', 'resolve meaning', 'deep, abstract features', 'each vector now depends on the whole sentence'] } }
      ],
      practice: '<p>Using Hugging Face <code>bert-base-uncased</code>, get the vector for "bank" in 3 sentences and compare cosine similarities.</p>'
    },
    {
      day: 52, title: 'Attention: the intuition', tags: ['llm', 'core'],
      goal: 'See attention as "each word decides which other words to look at".',
      steps: [
        { t: 'Who does "it" refer to?', p: ['Hover over words. Thicker lines = more attention. "it" looks strongly at "animal".'], viz: { type: 'attention' } },
        { t: 'Query, Key, Value', viz: { type: 'qkv' }, p: ['Each token makes three vectors: <b>Query</b> (what am I looking for?), <b>Key</b> (what do I offer?), <b>Value</b> (what info I pass on).'], a: 'A library: your Query is your question, each book\'s Key is its title, its Value is its content. Matching titles gets you the content you need.' },
        { t: 'Score, normalize, blend', p: ['score = Query · Key (dot product!). Softmax turns scores into weights that sum to 1. Output = weighted sum of Values.'], viz: { type: 'flow', nodes: ['Q · K', 'scale √d', 'softmax', '× V'], desc: ['how well each pair matches', 'keep numbers stable', 'weights that sum to 1', 'blend the information'] } },
        { t: 'Everything at once', viz: { type: 'matmul', A: [[1, 0, 2], [0, 1, 1], [2, 1, 0]], B: [[1, 2, 0], [0, 1, 1], [1, 0, 2]] }, p: ['All tokens attend to all tokens in parallel with matrix multiplication — fast on GPUs. That\'s why transformers scale.'] }
      ],
      practice: '<p>Use <code>bertviz</code> on a pretrained model to visualize real attention heads for "The animal didn\'t cross the street because it was too tired".</p>',
      quiz: [{ q: 'Attention weights for one query are produced by…', o: ['ReLU', 'Softmax over Q·K scores', 'Sorting'], a: 1 }],
      terms: [['Attention', 'Mechanism letting each token take a weighted mix of information from other tokens.'], ['Query/Key/Value', 'Three learned projections of each token used to compute attention.']],
      resources: [['3Blue1Brown — Attention in transformers, visually explained', 'https://www.youtube.com/watch?v=eMlx5fFNoYc'], ['Jay Alammar — The Illustrated Transformer', 'https://jalammar.github.io/illustrated-transformer/']]
    },
    {
      day: 53, title: 'Self-attention: the math', tags: ['llm', 'math'],
      goal: 'Write attention in one line and implement it.',
      steps: [
        { t: 'The formula', p: ['<code>Attention(Q,K,V) = softmax(Q·Kᵀ / √d) · V</code>. You know every piece: matmul (Day 11), transpose, softmax (Day 20).'], viz: { type: 'matmul', A: [[1, 0], [0, 1], [1, 1]], B: [[1, 2, 0], [0, 1, 1]] }, cap: 'Q·Kᵀ gives a (tokens × tokens) score table.' },
        { t: 'Shapes walk-through', viz: { type: 'flow', nodes: ['X (T×d)', 'Q, K, V (T×d)', 'Q·Kᵀ (T×T)', 'softmax (T×T)', '× V (T×d)'], desc: ['T tokens, each d numbers', 'three learned projections, same shape', 'one score for every pair of tokens', 'each row becomes weights summing to 1', 'back to one vector per token'] }, p: ['X: (T, d). Q = X·W_q, K = X·W_k, V = X·W_v, each (T, d). Q·Kᵀ: (T, T). softmax row-wise. × V: (T, d). Same shape in and out!'] },
        { t: 'Causal mask', p: ['For generation, a token must not peek at future tokens. Set those scores to −∞ before softmax → weight 0.'], viz: { type: 'cards', items: [['1️⃣', 'Token 1 sees', 'token 1'], ['2️⃣', 'Token 2 sees', 'tokens 1–2'], ['3️⃣', 'Token 3 sees', 'tokens 1–3 (never the future)']] } },
        { t: 'Code', viz: { type: 'qkv' }, code: 'import torch, torch.nn.functional as F\nT, d = 5, 16\nx = torch.randn(T, d)\nWq, Wk, Wv = (torch.randn(d, d) for _ in range(3))\nq, k, v = x @ Wq, x @ Wk, x @ Wv\nscores = q @ k.T / d ** 0.5\nmask = torch.tril(torch.ones(T, T))\nscores = scores.masked_fill(mask == 0, float("-inf"))\nout = F.softmax(scores, dim=-1) @ v\nprint(out.shape)  # (5, 16)' }
      ],
      practice: '<p>Implement a <code>SelfAttention(nn.Module)</code> with causal masking. Verify the output for token 0 only depends on token 0 by changing later tokens.</p>',
      quiz: [{ q: 'Why divide by √d?', o: ['Keep scores from getting too large so softmax isn\'t saturated', 'Make it faster', 'No reason'], a: 0 }],
      interview: 'Write scaled dot-product attention and explain the purpose of each part, including the causal mask.'
    },
    {
      day: 54, title: 'Multi-head attention & positions', tags: ['llm'],
      goal: 'Understand why we use many attention heads and how order is encoded.',
      steps: [
        { t: 'Many heads, many relationships', p: ['One head may track grammar, another coreference ("it" → "animal"), another nearby words. Run h heads in parallel, concatenate, project.'], viz: { type: 'attention', words: ['She', 'gave', 'him', 'the', 'book', 'she', 'loved'], links: { 5: { 0: .7 }, 2: { 1: .5 }, 6: { 4: .55, 5: .2 }, 4: { 3: .5 } } } },
        { t: 'Attention has no sense of order', viz: { type: 'cards', items: [['🐕', '"dog bites man"', 'Without positions, attention sees the same bag of words…'], ['🧍', '"man bites dog"', '…as this sentence. Very different news!'], ['📍', 'Fix', 'Add position information to every token']] }, p: ['Shuffle the words and attention gives the same result. We must inject position information.'] },
        { t: 'Positional encodings', p: ['Original transformer: add sine/cosine patterns. Modern LLMs use <b>RoPE</b> (rotary embeddings) which rotate Q and K by an angle that depends on position.'], viz: { type: 'vector' }, cap: 'RoPE intuition: each position rotates the vector by a different angle.' }
      ],
      practice: '<p>Extend your SelfAttention into MultiHeadAttention (reshape to (heads, T, d/heads)). Add learned positional embeddings.</p>',
      terms: [['Multi-head attention', 'Several attention operations in parallel, each learning different relationships.'], ['RoPE', 'Rotary Position Embedding: encodes position by rotating query/key vectors.']]
    },
    {
      day: 55, title: 'The transformer block', tags: ['llm', 'core'],
      goal: 'Assemble the full building block of every modern LLM.',
      steps: [
        { t: 'The block', viz: { type: 'flow', nodes: ['Input', 'LayerNorm', 'Attention', '+ residual', 'LayerNorm', 'MLP', '+ residual'], desc: ['token vectors (T, d)', 'normalize', 'tokens share information', 'add input back (skip connection)', 'normalize again', 'each token thinks on its own (4× wider, GELU)', 'add back again → output (T, d)'] }, p: ['Attention = communication between tokens. MLP = computation within each token.'] },
        { t: 'Residual connections', viz: { type: 'residual' }, p: ['x + f(x): the original signal flows straight through, so gradients reach early layers easily. Enables 100+ layer networks.'], a: 'A highway with exits: information can take the express lane or get processed at each exit.' },
        { t: 'Stack N blocks', p: ['GPT-2 small: 12 blocks, d=768. Frontier models: ~100+ blocks, d in the tens of thousands. Same block repeated.'], viz: { type: 'network', layers: [4, 4, 4, 4, 4], names: ['embed', 'block 1', 'block 2', 'block N', 'logits'] } },
        { t: 'The output head', viz: { type: 'softmax', labels: ['mat', 'sofa', 'roof', 'moon'], logits: [2.6, 1.9, 0.8, -0.5] }, p: ['Final vectors × embedding matrix → logits over the whole vocabulary → softmax → next-token probabilities.'] }
      ],
      practice: '<p>Implement <code>Block(nn.Module)</code> with pre-LayerNorm, multi-head attention, MLP and residuals. Count its parameters for d=768.</p>',
      interview: 'Draw a transformer decoder block and explain the role of each component.'
    },
    {
      day: 56, title: 'Project: build a mini-GPT', project: true, tags: ['project', 'llm'],
      goal: 'Train your own small GPT from scratch on text.',
      steps: [
        { t: 'The plan', viz: { type: 'flow', nodes: ['Text', 'Tokenize', 'Embed + pos', 'N blocks', 'Logits', 'Generate'], desc: ['e.g. tiny Shakespeare (1MB)', 'character-level to start', 'token + position embeddings', 'your Block × 6', 'next-character scores', 'sample one char at a time'] } },
        { t: 'Follow Karpathy', viz: { type: 'ladder', items: [['Bigram model', 'baseline'], ['Self-attention', 'tokens talk'], ['Multi-head', 'many views'], ['Blocks + residuals', 'go deep'], ['LayerNorm, dropout', 'stable'], ['Scale up', '~10M params']] }, p: ['"Let\'s build GPT: from scratch, in code, spelled out" — the best 2 hours you\'ll spend this course. Code along, pause often.'] },
        { t: 'Generation loop', viz: { type: 'sampling', prompt: 'To be, or not to', cands: [['be', 3.4], ['see', 1.6], ['go', 1.2], ['sleep', 0.9], ['dream', 0.7], ['love', 0.4], ['fly', -0.6], ['code', -1.4]] }, code: 'idx = torch.zeros((1, 1), dtype=torch.long)\nfor _ in range(500):\n    logits = model(idx[:, -block_size:])[:, -1, :]\n    probs = F.softmax(logits / temperature, dim=-1)\n    nxt = torch.multinomial(probs, 1)\n    idx = torch.cat([idx, nxt], dim=1)\nprint(decode(idx[0].tolist()))' }
      ],
      practice: '<p>Train a ~10M-parameter GPT on a Colab GPU. Show samples at step 0, 1000 and 5000 in your README. This project alone impresses interviewers.</p>',
      resources: [['Karpathy — Let\'s build GPT from scratch', 'https://www.youtube.com/watch?v=kCc8FmEb1nY'], ['nanoGPT repo', 'https://github.com/karpathy/nanoGPT']]
    },
    {
      day: 57, title: 'Pretraining: next-token prediction at scale', tags: ['llm'],
      goal: 'Understand how a base model is born.',
      steps: [
        { t: 'One simple objective', p: ['Show the model trillions of tokens. At every position predict the next token. Loss = cross-entropy. That\'s it.'], viz: { type: 'flow', nodes: ['The', 'cat', 'sat', 'on', '?'], desc: ['predict "cat"', 'predict "sat"', 'predict "on"', 'predict "the"', 'every position is a training example'] } },
        { t: 'Why it creates intelligence', viz: { type: 'cards', items: [['📖', '"The capital of France is …"', 'Predicting this needs facts'], ['🧮', '"17 × 3 = …"', 'Predicting this needs arithmetic'], ['🕵️', '"…so the butler was the …"', 'Predicting this needs reasoning'], ['💻', '"def fibonacci(n): …"', 'Predicting this needs coding skill']] }, p: ['To predict the next word in a physics textbook, code, or a mystery novel well, the model must learn grammar, facts, reasoning and world models.'] },
        { t: 'The data', viz: { type: 'flow', nodes: ['Crawl the web', 'Filter quality', 'Remove duplicates', 'Mix sources', 'Tokenize'], desc: ['billions of pages', 'drop spam and low-quality text', 'repeated text wastes compute and causes memorizing', 'web, books, code, papers in chosen ratios', 'trillions of tokens, ready to train'] }, p: ['Web text filtered for quality, books, code, papers. Deduplication and filtering matter hugely. Data quality is a major research area.'] },
        { t: 'Base model vs assistant', p: ['A base model just continues text. It becomes a helpful assistant only after post-training (Days 60–61).'], viz: { type: 'ladder', items: [['Random weights', 'gibberish'], ['Pretrained base', 'continues text'], ['SFT', 'follows instructions'], ['RLHF / RLAIF', 'helpful, honest, harmless']] } }
      ],
      practice: '<p>Use a small base model (e.g. GPT-2 via Hugging Face) and an instruct model. Give both "What is the capital of France?" and compare. Explain the difference.</p>',
      terms: [['Pretraining', 'Training on huge unlabelled text to predict the next token.'], ['Base model', 'A pretrained model before instruction tuning.']]
    },
    {
      day: 58, title: 'Decoding & sampling', tags: ['llm'],
      goal: 'Control how a model picks each next token.',
      steps: [
        { t: 'A distribution every step', p: ['The model outputs a probability for every token. How we choose = decoding strategy. Play with it.'], viz: { type: 'sampling' } },
        { t: 'Greedy vs sampling', viz: { type: 'sampling' }, p: ['Greedy: always the top token → repetitive. Sampling: random according to probabilities → varied.'] },
        { t: 'Temperature, top-k, top-p', viz: { type: 'softmax', labels: ['build', 'read', 'start', 'dance'], logits: [3, 2.2, 1.9, -0.5] }, p: ['Temperature reshapes the distribution. Top-k keeps the k best tokens. Top-p (nucleus) keeps the smallest set whose probabilities add up to p.'] },
        { t: 'Choosing settings', viz: { type: 'cards', items: [['🧊', 'Code, extraction, math', 'Low temperature (0–0.3): be precise'], ['💬', 'Chat, explanations', 'Medium (~0.7)'], ['🎨', 'Brainstorming, stories', 'Higher (~1.0) for variety'], ['📏', 'Evals', 'Fix the settings so runs are comparable']] }, p: ['Code/extraction: low temperature. Brainstorming/creative: higher. Evals: fix settings to be reproducible.'] }
      ],
      practice: '<p>Add top-k and top-p sampling to your mini-GPT. Generate with temperature 0.2, 1.0, 1.8 and describe the differences.</p>',
      quiz: [{ q: 'Top-p = 0.9 means…', o: ['Keep the 90% least likely tokens', 'Keep the smallest set of top tokens whose probability sums to 0.9', 'Temperature 0.9'], a: 1 }]
    },
    {
      day: 59, title: 'Scaling laws & compute', tags: ['llm', 'research'],
      goal: 'Understand why bigger models + more data keep getting better.',
      steps: [
        { t: 'Smooth, predictable improvement', p: ['Loss falls as a power law in parameters, data and compute. Labs use this to predict a model\'s performance before training it.'], viz: { type: 'scaling' }, cap: 'Think of loss steadily decreasing as compute grows (log scale in real plots).' },
        { t: 'Chinchilla: balance params and data', viz: { type: 'cards', items: [['🐘', 'Huge model, little data', 'Undertrained: wasted parameters'], ['🐜', 'Tiny model, lots of data', 'It can\'t absorb it all: wasted compute'], ['⚖️', 'Balanced', 'Roughly 20 training tokens per parameter']] }, p: ['For a fixed compute budget, scale parameters and tokens together (~20 tokens per parameter as a rough rule).'] },
        { t: 'Compute math', viz: { type: 'gpumem' }, p: ['Training FLOPs ≈ 6 × parameters × tokens. A 7B model on 2T tokens ≈ 8.4×10²² FLOPs.'], code: 'params, tokens = 7e9, 2e12\nflops = 6 * params * tokens\nprint(f"{flops:.2e} FLOPs")' },
        { t: 'Emergent capabilities', viz: { type: 'ladder', items: [['Small', 'grammar'], ['Medium', 'facts'], ['Large', 'multi-step reasoning'], ['Larger', 'tool use, coding'], ['Next?', 'forecast & test early']] }, p: ['Some abilities seem to appear suddenly at scale. Understanding and forecasting them is key for AI safety planning.'] }
      ],
      practice: '<p>Train your mini-GPT at 3 sizes for the same steps, plot final validation loss vs parameters on log-log axes. Do you see a line?</p>',
      interview: 'What are scaling laws and how do they influence how labs plan training runs?',
      resources: [['Kaplan et al. — Scaling Laws for Neural Language Models', 'https://arxiv.org/abs/2001.08361']]
    },
    {
      day: 60, title: 'Fine-tuning, SFT & LoRA', tags: ['llm'],
      goal: 'Teach a pretrained model new behaviour cheaply.',
      steps: [
        { t: 'Supervised fine-tuning (SFT)', p: ['Continue training on (instruction, ideal response) pairs. The model learns to follow instructions in a format.'], viz: { type: 'flow', nodes: ['Base model', 'Instruction data', 'Fine-tune', 'Assistant model'], desc: ['knows language & facts', 'thousands of good examples', 'a few epochs, small LR', 'follows instructions'] } },
        { t: 'LoRA: tiny add-on weights', p: ['Freeze the giant weight matrix W. Learn two small matrices A (d×r) and B (r×d) with r≈8. New W = W + B·A. Train 0.1% of the parameters.'], viz: { type: 'lora' }, cap: 'A tall-thin × short-wide matrix = a full-size (but low-rank) update.' },
        { t: 'When to fine-tune vs prompt', viz: { type: 'tree', tree: { l: 'Need better results?', c: [{ l: 'Better prompt', e: 'try first' }, { l: 'What is missing?', e: 'still bad', c: [{ l: 'RAG', e: 'knowledge' }, { l: 'Fine-tune', e: 'style/skill' }] }] } }, p: ['Try prompting + RAG first. Fine-tune for consistent format/style, specific skills, or smaller/cheaper models.'] }
      ],
      practice: '<p>Read the Hugging Face PEFT docs. Calculate: a 4096×4096 layer with LoRA rank 8 — how many trainable parameters vs full fine-tuning?</p>',
      quiz: [{ q: 'LoRA trains…', o: ['All weights', 'Small low-rank matrices added to frozen weights', 'Only the tokenizer'], a: 1 }],
      terms: [['SFT', 'Supervised fine-tuning on example input–output pairs.'], ['LoRA', 'Low-Rank Adaptation: fine-tuning via small added matrices.']]
    },
    {
      day: 61, title: 'RLHF, Constitutional AI & DPO', tags: ['llm', 'alignment'],
      goal: 'Understand how models become helpful, honest and harmless.',
      steps: [
        { t: 'RLHF in 3 stages', viz: { type: 'flow', nodes: ['SFT model', 'Humans compare', 'Reward model', 'RL (PPO)'], desc: ['generates 2+ answers per prompt', 'people pick the better answer', 'learns to score answers like humans', 'optimize the model to get high reward without drifting too far (KL penalty)'] } },
        { t: 'Constitutional AI (Anthropic)', p: ['Instead of only human labels, the model critiques and revises its own answers using a written set of principles, and AI feedback trains the preference model (RLAIF).'], viz: { type: 'flow', loop: true, nodes: ['Answer', 'Critique vs principles', 'Revise', 'Prefer better'], desc: ['model writes a response', '"Is this harmful or dishonest?"', 'model improves the answer', 'train on the preferred version'] } },
        { t: 'DPO: simpler alternative', viz: { type: 'flow', nodes: ['Preference pairs', 'DPO loss', 'Updated model'], desc: ['(prompt, better answer, worse answer)', 'raise the probability of the better answer, lower the worse one, relative to the original model', 'no reward model and no RL loop needed'] }, p: ['Direct Preference Optimization learns from preference pairs directly — no separate reward model or RL loop.'] },
        { t: 'Reward hacking', viz: { type: 'cards', items: [['📏', 'Longer = better?', 'The judge liked long answers, so the model rambles'], ['🥰', 'Flattery', 'Agreeing with the user scores well, even when the user is wrong'], ['🧪', 'Gaming tests', 'Code that special-cases the tests instead of solving the task'], ['🛡️', 'Defense', 'Better reward models, KL penalty, human spot checks']] }, p: ['Models can exploit the reward model (e.g., overly long or flattering answers). Recognizing this is a core alignment concern.'] }
      ],
      practice: '<p>Read Anthropic\'s Constitutional AI paper abstract & figures. Write a one-page summary in your own words with a diagram.</p>',
      interview: 'Compare RLHF, Constitutional AI and DPO. What are the strengths and failure modes of each?',
      resources: [['Constitutional AI paper (Anthropic)', 'https://arxiv.org/abs/2212.08073'], ['Hugging Face — Illustrating RLHF', 'https://huggingface.co/blog/rlhf']]
    },
    {
      day: 62, title: 'The Hugging Face ecosystem', tags: ['llm', 'tools'],
      goal: 'Use open models, datasets and tools quickly.',
      steps: [
        { t: 'The hub', viz: { type: 'cards', items: [['🤗', 'Models', 'Llama, Qwen, Mistral, Gemma… download in one line'], ['📚', 'Datasets', 'load_dataset("...")'], ['🧰', 'Transformers', 'tokenizers + models + pipelines'], ['🪶', 'PEFT / TRL', 'LoRA, SFT, DPO training'], ['🚀', 'Spaces', 'host demos for free']] } },
        { t: 'Run a model locally', viz: { type: 'flow', nodes: ['pipeline()', 'Download weights', 'Tokenize', 'Generate', 'Decode'], desc: ['one line picks a model and task', 'from the Hugging Face hub, cached locally', 'text → token IDs', 'predict tokens one at a time', 'IDs → text'] }, code: 'from transformers import pipeline\ngen = pipeline("text-generation", model="Qwen/Qwen2.5-0.5B-Instruct")\nprint(gen("Explain attention in one sentence:", max_new_tokens=60))' },
        { t: 'Under the hood', viz: { type: 'tokens', text: 'Hello, transformers!' }, code: 'from transformers import AutoTokenizer, AutoModelForCausalLM\ntok = AutoTokenizer.from_pretrained(name)\nmodel = AutoModelForCausalLM.from_pretrained(name)\nids = tok("Hello", return_tensors="pt")\nout = model.generate(**ids, max_new_tokens=20)\nprint(tok.decode(out[0]))' }
      ],
      practice: '<p>Run 2 small open models on the same 5 prompts and compare. Load a dataset from the hub and inspect 5 examples.</p>'
    },
    {
      day: 63, title: 'Project: fine-tune a small LLM with LoRA', project: true, tags: ['project', 'llm'],
      goal: 'Fine-tune an open model for a specific task and prove it improved.',
      steps: [
        { t: 'Pick a narrow task', viz: { type: 'cards', items: [['✅', 'Narrow & measurable', '"Turn meeting notes into JSON with owner + deadline"'], ['❌', 'Too broad', '"Make the model smarter at everything"'], ['📏', 'Test', 'Can you write 100 examples with clear right answers?']] }, p: ['E.g., turn messy notes into structured JSON, or answer in a specific style. Narrow = measurable.'] },
        { t: 'Pipeline', viz: { type: 'flow', nodes: ['Build dataset', 'Baseline eval', 'LoRA SFT', 'Re-evaluate', 'Publish'], desc: ['500–2000 examples (can be generated with Claude, then checked)', 'measure the base model first', 'TRL SFTTrainer + PEFT on Colab', 'same eval set, compare numbers', 'push adapter to the HF hub + README'] } },
        { t: 'Evaluation is the point', viz: { type: 'evals' }, p: ['A before/after table with a clear metric is what makes this a strong portfolio piece.'] }
      ],
      practice: '<p>Fine-tune Qwen2.5-0.5B (or similar) with LoRA. Show baseline vs fine-tuned accuracy on 100 held-out examples. 🎉 Phase 4 complete!</p>',
      resources: [['TRL SFTTrainer docs', 'https://huggingface.co/docs/trl/sft_trainer']]
    }
  ]
});
