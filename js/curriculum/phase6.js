/* Phase 6 — Production, Research & Career (Days 78–90) */
addPhase({
  id: 6, name: 'Production & Career', color: '#8C3B6E', tagline: 'Ship, go deeper, get hired',
  outcome: 'You can deploy and monitor AI services, explain inference optimization, distributed training, interpretability and alignment, and you have a capstone, portfolio and interview practice aimed at top labs.',
  days: [
    {
      day: 78, title: 'Deploying AI services', tags: ['production'],
      goal: 'Turn a notebook into a real service.',
      steps: [
        { t: 'From script to service', viz: { type: 'flow', nodes: ['Python code', 'FastAPI', 'Docker', 'Cloud', 'Users'], desc: ['your model / LLM logic', 'HTTP endpoints with validation', 'package everything in a container', 'Render, Fly.io, AWS, GCP', 'call your API from apps'] } },
        { t: 'FastAPI endpoint', viz: { type: 'flow', nodes: ['POST /ask', 'Validate input', 'rag_answer()', 'JSON response'], desc: ['the client sends a question', 'Pydantic rejects bad requests', 'your RAG + Claude logic', '{"answer": "..."}'] }, code: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\napp = FastAPI()\n\nclass Ask(BaseModel):\n    question: str\n\n@app.post("/ask")\ndef ask(req: Ask):\n    return {"answer": rag_answer(req.question)}\n\n# run: uvicorn main:app --reload' },
        { t: 'Docker in one minute', viz: { type: 'flow', nodes: ['Dockerfile', 'docker build', 'Image', 'docker run', 'Container'], desc: ['the recipe', 'follow the recipe', 'a frozen snapshot of your app + Python + packages', 'start it anywhere', 'your app running, identical on every machine'] }, code: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]', p: ['A container runs the same everywhere — no "works on my machine".'] },
        { t: 'Secrets & config', viz: { type: 'cards', items: [['🙅', 'Never', 'API keys in code or Git'], ['🌱', 'Environment variables', 'ANTHROPIC_API_KEY set on the server'], ['🔐', 'Secret managers', 'for teams and production'], ['🔄', 'Leaked a key?', 'Revoke it immediately and make a new one']] }, p: ['API keys via environment variables / secret managers. Never commit them.'] }
      ],
      practice: '<p>Containerize your Day 70 RAG app with FastAPI + Docker and deploy it. Add a /health endpoint.</p>'
    },
    {
      day: 79, title: 'Observability & monitoring', tags: ['production'],
      goal: 'Know what your AI system is doing in production.',
      steps: [
        { t: 'Log everything (safely)', p: ['Inputs, outputs, tool calls, latency, tokens, cost, errors — with user privacy respected (redact personal data).'], viz: { type: 'flow', nodes: ['Request', 'Trace spans', 'Metrics', 'Dashboard', 'Alerts'], desc: ['user message', 'each LLM call & tool call timed', 'latency p50/p95, cost, error rate', 'see trends', 'page someone when things break'] } },
        { t: 'Online evals', viz: { type: 'evals' }, p: ['Sample production traffic and grade it continuously. Catch regressions when models or prompts change.'] },
        { t: 'Feedback loops', viz: { type: 'flow', loop: true, nodes: ['Users', 'Feedback', 'New test cases', 'Improve'], desc: ['real traffic', 'thumbs down, edits, escalations', 'failures join your eval set', 'ship a fix and measure it'] }, p: ['Thumbs up/down, edits, escalations → new eval cases → better system.'] }
      ],
      practice: '<p>Add structured logging and a tiny dashboard (latency, cost, thumbs-up rate) to your deployed app.</p>'
    },
    {
      day: 80, title: 'Inference optimization', tags: ['production', 'systems'],
      goal: 'Understand how labs serve huge models fast and cheaply.',
      steps: [
        { t: 'Two phases of generation', p: ['<b>Prefill</b>: read the whole prompt in parallel (compute-bound). <b>Decode</b>: generate one token at a time (memory-bound).'], viz: { type: 'flow', nodes: ['Prompt', 'Prefill', 'Decode token', 'Decode token', '…'], desc: ['1000 tokens', 'process all at once', 'one forward pass per token', 'reuses cached work', 'until done'] } },
        { t: 'KV cache', viz: { type: 'kvcache' }, p: ['Keys and values of past tokens never change, so cache them instead of recomputing. Huge speedup, but uses lots of GPU memory.'] },
        { t: 'Quantization', p: ['Store weights in 8 or 4 bits instead of 16 → less memory, faster, small quality loss.'], viz: { type: 'cards', items: [['🟦', 'fp32', '4 bytes / weight'], ['🟩', 'bf16', '2 bytes — standard'], ['🟨', 'int8', '1 byte'], ['🟧', 'int4', '0.5 byte — runs 7B models on a laptop']] } },
        { t: 'Batching & speculative decoding', viz: { type: 'flow', nodes: ['Small model drafts', 'Big model checks', 'Keep correct tokens', 'Repeat'], desc: ['guess 4 tokens quickly', 'verify all 4 in one forward pass', 'accept the matching prefix', 'often 2–3× faster with identical output'] }, p: ['Continuous batching serves many users per GPU. Speculative decoding: a small model drafts tokens, the big model verifies several at once.'] }
      ],
      practice: '<p>Run a model with llama.cpp or Ollama at different quantization levels; measure tokens/sec and compare answer quality on 5 prompts.</p>',
      interview: 'What is the KV cache and why does it matter for LLM inference cost?',
      terms: [['KV cache', 'Stored attention keys/values for past tokens to speed up generation.'], ['Quantization', 'Representing weights with fewer bits to save memory and time.']]
    },
    {
      day: 81, title: 'Distributed training basics', tags: ['systems', 'research'],
      goal: 'Picture how models too big for one GPU are trained.',
      steps: [
        { t: 'Why distribute', viz: { type: 'gpumem' }, p: ['A 70B model in bf16 needs 140GB just for weights — plus gradients and optimizer states (~4× more). One GPU has ~80GB.'] },
        { t: 'Kinds of parallelism', viz: { type: 'cards', items: [['📦', 'Data parallel', 'each GPU has a full model copy, different data; average gradients'], ['🧩', 'Tensor parallel', 'split each matrix multiply across GPUs'], ['🚇', 'Pipeline parallel', 'different layers on different GPUs'], ['🗂️', 'FSDP / ZeRO', 'shard weights, grads & optimizer states across GPUs']] } },
        { t: 'Communication is the bottleneck', p: ['GPUs must exchange gradients (all-reduce). Fast interconnects and overlapping compute with communication matter enormously.'], viz: { type: 'flow', loop: true, nodes: ['GPU 1', 'GPU 2', 'GPU 3', 'GPU 4'], desc: ['compute gradients on batch 1', 'batch 2', 'batch 3', 'ring all-reduce: everyone gets the average'] } }
      ],
      practice: '<p>Read the PyTorch DDP tutorial. Calculate memory needed to train a 7B model with AdamW in bf16 (weights + grads + 2 optimizer states).</p>',
      resources: [['Hugging Face — The Ultra-Scale Playbook', 'https://huggingface.co/spaces/nanotron/ultrascale-playbook']]
    },
    {
      day: 82, title: 'Interpretability', tags: ['research', 'safety'],
      goal: 'Peek inside neural networks to understand what they compute.',
      steps: [
        { t: 'Opening the black box', viz: { type: 'network', layers: [4, 6, 6, 3] }, p: ['Mechanistic interpretability tries to reverse-engineer networks into understandable parts: features and circuits. A major research area at Anthropic.'] },
        { t: 'Superposition', p: ['Networks pack more concepts than they have neurons, so single neurons are messy mixtures ("polysemantic").'], viz: { type: 'embed' }, cap: 'Many concepts share a small space as different directions.' },
        { t: 'Sparse autoencoders', p: ['Train an autoencoder to rewrite activations as a sparse combination of many features. Features turn out to be interpretable: "Golden Gate Bridge", "code bugs", "deception".'], viz: { type: 'flow', nodes: ['Model activations', 'Encoder (wide, sparse)', 'Features', 'Decoder', 'Reconstruction'], desc: ['e.g. 4096 numbers per token', 'expands to ~millions of features, few active', 'each = one human-understandable concept (hopefully)', 'maps back', 'should match the original activations'] } },
        { t: 'Why labs care', viz: { type: 'cards', items: [['🔍', 'Detect deception', 'see if internal reasoning matches what the model says'], ['⚠️', 'Find dangerous knowledge', 'before deployment'], ['🔧', 'Steer behaviour', 'turn specific features up or down'], ['✅', 'Verify safety', 'evidence instead of hope']] }, p: ['If we can see what a model is "thinking", we can detect deception or dangerous capabilities — a path to verifying safety.'] }
      ],
      practice: '<p>Read Anthropic\'s "Scaling Monosemanticity" (look at the feature examples). Try the TransformerLens library on GPT-2 small and visualize attention patterns.</p>',
      resources: [['Anthropic — Scaling Monosemanticity', 'https://transformer-circuits.pub/2024/scaling-monosemanticity/'], ['TransformerLens', 'https://github.com/TransformerLensOrg/TransformerLens']],
      terms: [['Superposition', 'Networks representing more features than they have dimensions.'], ['Sparse autoencoder', 'A model that decomposes activations into sparse, interpretable features.']]
    },
    {
      day: 83, title: 'AI safety & alignment', tags: ['safety', 'research'],
      goal: 'Understand the problems top labs are organized around.',
      steps: [
        { t: 'The core problem', viz: { type: 'flow', nodes: ['What we want', 'What we can measure', 'What the model learns', 'The gap'], desc: ['helpful, honest, harmless behaviour', 'ratings, tests, reward models', 'whatever scores well on the measurement', 'alignment research works to close this gap'] }, p: ['As AI systems become more capable, we need them to reliably do what we intend, even in situations we didn\'t anticipate — and to be honest about what they\'re doing.'] },
        { t: 'Key concepts', viz: { type: 'cards', items: [['🎯', 'Specification gaming', 'optimizing the measurable proxy, not the real goal'], ['🎭', 'Deceptive behaviour', 'appearing aligned during training/testing only'], ['📈', 'Scalable oversight', 'supervising systems smarter than the supervisors'], ['🧯', 'Responsible scaling', 'capability thresholds trigger stronger safeguards'], ['🔍', 'Evaluations for danger', 'test for cyber, bio, autonomy risks before release']] } },
        { t: 'How labs respond', viz: { type: 'flow', nodes: ['Research', 'Evals', 'Safeguards', 'Policy'], desc: ['interpretability, alignment training, oversight', 'dangerous-capability and alignment evals before deployment', 'classifiers, monitoring, access controls', 'responsible scaling policies, collaboration with governments'] } },
        { t: 'Have a real opinion', viz: { type: 'ladder', items: [['Read', 'papers & posts'], ['Summarize', 'in your words'], ['Question', 'find weak points'], ['Discuss', 'with others'], ['Your view', 'keep updating']] }, p: ['Interviewers at Anthropic will ask what you think about AI risk. Read, think, and form a reasoned view — not a memorized one.'] }
      ],
      practice: '<p>Read Anthropic\'s Responsible Scaling Policy overview and "Core Views on AI Safety". Write a 1-page reflection: which problem do you find most important and why?</p>',
      interview: 'Why do you want to work on AI at a safety-focused lab? What do you think are the most important risks?',
      resources: [['Anthropic — Core Views on AI Safety', 'https://www.anthropic.com/news/core-views-on-ai-safety'], ['BlueDot Impact — AI Safety Fundamentals', 'https://bluedot.org']]
    },
    {
      day: 84, title: 'Capstone: plan', project: true, tags: ['capstone'],
      goal: 'Design a capstone project that shows lab-level engineering judgment.',
      steps: [
        { t: 'What a great capstone has', viz: { type: 'cards', items: [['🧠', 'Real problem', 'something people would actually use'], ['🛠️', 'Depth', 'RAG/agents/fine-tuning — not just one API call'], ['📏', 'Evals', 'a measured baseline and improvements'], ['🛡️', 'Safety', 'red-team section + mitigations'], ['🚀', 'Deployed', 'live demo link + clean README']] } },
        { t: 'Example ideas', viz: { type: 'cards', items: [['🔬', 'Eval toolkit', 'open-source harness for testing agents on a niche task'], ['📄', 'Paper-QA agent', 'answers questions across arXiv papers with citations, evaluated'], ['🧑‍🏫', 'Visual tutor', 'an AI that explains concepts with generated diagrams'], ['🔎', 'Interpretability probe', 'find a feature/circuit in a small model and write it up']] } },
        { t: 'Write a design doc', viz: { type: 'flow', nodes: ['Problem', 'Users', 'Architecture', 'Eval plan', 'Risks', 'Timeline'], desc: ['what pain are you solving?', 'who uses it and how?', 'boxes and arrows', 'how you will measure success', 'what could go wrong, including safety', 'milestones for Days 85–86'] }, p: ['Problem, users, architecture diagram, eval plan, risks, timeline. Labs work from design docs — practice now.'] }
      ],
      practice: '<p>Write a 2-page design doc for your capstone and share it for feedback (a friend, an online community, or ask Claude to critique it).</p>'
    },
    {
      day: 85, title: 'Capstone: build', project: true, tags: ['capstone'],
      goal: 'Build the core system end to end.',
      steps: [
        { t: 'Thin slice first', p: ['Get the simplest end-to-end version working today, even if ugly. Then improve the weakest link.'], viz: { type: 'ladder', items: [['Hello world E2E', 'today'], ['Baseline eval', ''], ['Improve #1', ''], ['Improve #2', ''], ['Polish', 'Day 86']] } },
        { t: 'Commit often', viz: { type: 'ladder', items: [['init', 'skeleton'], ['ingest', 'data in'], ['baseline', 'E2E works'], ['eval', 'numbers'], ['improve', 'better numbers'], ['polish', 'README']] }, p: ['Small commits with clear messages. Your GitHub history is part of your portfolio.'] }
      ],
      practice: '<p>Working end-to-end version + baseline eval numbers by the end of the day.</p>'
    },
    {
      day: 86, title: 'Capstone: evaluate, harden & ship', project: true, tags: ['capstone'],
      goal: 'Prove it works and put it in front of people.',
      steps: [
        { t: 'Results table', p: ['Baseline → each improvement → final, with sample sizes. Include failure analysis: what still breaks and why.'], viz: { type: 'confusion' } },
        { t: 'Ship it', viz: { type: 'flow', nodes: ['Deploy', 'README', 'Demo video', 'Blog post', 'Share'], desc: ['live URL', 'problem, architecture diagram, results, how to run', '2 minutes, show it working', 'what you learned, what failed', 'LinkedIn, X, Hacker News, Discords'] } }
      ],
      practice: '<p>Publish the capstone with all five items above.</p>'
    },
    {
      day: 87, title: 'Portfolio, GitHub & résumé', tags: ['career'],
      goal: 'Package 90 days of work so recruiters instantly see your skills.',
      steps: [
        { t: 'Your portfolio', viz: { type: 'ladder', items: [['Linear reg. from scratch', 'math'], ['Kaggle ML', 'classic ML'], ['Mini-GPT', 'transformers'], ['LoRA fine-tune', 'LLM training'], ['RAG app', 'applied'], ['Agent + evals', 'agents'], ['Capstone', 'flagship']] } },
        { t: 'Résumé rules', viz: { type: 'cards', items: [['📏', 'Impact + numbers', '"Improved RAG answer accuracy from 62% → 84% via reranking"'], ['🔗', 'Links', 'GitHub, live demos, blog'], ['📄', 'One page', 'projects above coursework'], ['🎯', 'Tailor', 'mirror the job description\'s language (honestly)']] } },
        { t: 'Be visible', viz: { type: 'cards', items: [['✍️', 'Blog posts', 'explain what you built and what failed'], ['🔧', 'Open source', 'fix an issue in a library you used'], ['💬', 'Communities', 'answer questions, share demos'], ['🤝', 'Network', 'talk to engineers at labs; ask good questions']] }, p: ['Write blog posts, contribute to open source (Hugging Face, eval libraries, MCP servers), answer questions in communities. Many lab hires come from visible work.'] }
      ],
      practice: '<p>Pin your 6 best repos on GitHub, each with a great README. Rewrite your résumé with quantified bullet points. Read 5 AI-engineer job posts at top labs and list the skills you still need.</p>',
      resources: [['Anthropic careers', 'https://www.anthropic.com/careers'], ['OpenAI careers', 'https://openai.com/careers']]
    },
    {
      day: 88, title: 'ML & LLM system design interviews', tags: ['career', 'interview'],
      goal: 'Answer open-ended design questions with a clear framework.',
      steps: [
        { t: 'The framework', viz: { type: 'flow', nodes: ['Clarify', 'Metrics', 'Data', 'Architecture', 'Evals', 'Risks & scale'], desc: ['users, scale, constraints, success criteria', 'offline metrics + online/business metrics', 'sources, labeling, privacy', 'draw the boxes: retrieval, models, tools, caching', 'how you\'ll know it works, before and after launch', 'failure modes, safety, cost, latency, monitoring'] } },
        { t: 'Practice prompts', viz: { type: 'cards', items: [['💬', 'Customer support assistant', 'for 10M users — design it'], ['🧑‍💻', 'Coding agent', 'that fixes failing tests in a repo'], ['🔎', 'Semantic search', 'over a company\'s 50M documents'], ['🛡️', 'Abuse detection', 'for an LLM API'], ['📏', 'Eval platform', 'for comparing model versions']] } },
        { t: 'Think out loud', viz: { type: 'cards', items: [['🗣️', 'Narrate', 'say what you\'re considering and why'], ['⚖️', 'Trade-offs', 'compare at least two options'], ['📏', 'Evals unprompted', 'always say how you\'d measure it'], ['🛡️', 'Safety unprompted', 'mention failure modes and misuse']] }, p: ['Interviewers grade your reasoning and trade-offs, not a single right answer. State assumptions, discuss alternatives, mention evals and safety unprompted.'] }
      ],
      practice: '<p>Do two practice designs out loud (record yourself, 40 min each). Draw diagrams. Then ask Claude to play interviewer and critique you.</p>',
      interview: 'Design an LLM-powered customer support system for a large e-commerce company.'
    },
    {
      day: 89, title: 'Coding & behavioural interviews', tags: ['career', 'interview'],
      goal: 'Prepare for practical coding rounds and values interviews.',
      steps: [
        { t: 'Coding rounds at AI labs', p: ['Often practical, not puzzle-heavy: implement something real in 60–90 minutes (an LRU cache, a tokenizer, a small agent, data processing), with clean, tested code.'], viz: { type: 'cards', items: [['🧩', 'Data structures', 'dicts, heaps, queues, trees, graphs'], ['🐍', 'Clean Python', 'functions, classes, tests, edge cases'], ['🧠', 'ML coding', 'attention, softmax, training loop, BPE from scratch'], ['⚡', 'Concurrency', 'async calls to APIs, rate limits']] } },
        { t: 'Behavioural: the STAR method', viz: { type: 'flow', nodes: ['Situation', 'Task', 'Action', 'Result'], desc: ['context, briefly', 'your responsibility', 'what YOU did, specifically', 'outcome with numbers + what you learned'] } },
        { t: 'Values fit', viz: { type: 'cards', items: [['🤝', 'Honesty', 'say "I don\'t know" and "I was wrong"'], ['🌱', 'Low ego', 'credit others, welcome feedback'], ['🌍', 'Care about impact', 'why AI going well matters to you'], ['📖', 'True stories only', 'never invent examples']] }, p: ['Labs like Anthropic care about honesty, low ego, collaboration, and genuine care about AI going well. Prepare true stories that show these — never invent them.'] }
      ],
      practice: '<p>Solve 3 practical problems timed (e.g., implement BPE, an LRU cache, a rate-limited async API caller). Write 5 STAR stories from your projects.</p>',
      interview: 'Tell me about a time you were wrong about something technical. What did you do?'
    },
    {
      day: 90, title: 'Mock interview & your next 90 days', tags: ['career'],
      goal: 'Run a full mock loop and plan how to keep growing.',
      steps: [
        { t: 'Full mock loop', viz: { type: 'flow', nodes: ['Recruiter chat', 'Coding', 'System design', 'ML depth', 'Values'], desc: ['your story in 2 minutes', 'practical problem, 60 min', 'LLM system design, 45 min', 'explain attention, RLHF, evals in depth', 'why this lab, real stories'] } },
        { t: 'Look how far you came', viz: { type: 'ladder', items: [['Day 1', 'print("hello")'], ['Day 21', 'gradient descent'], ['Day 42', 'neural nets'], ['Day 56', 'your own GPT'], ['Day 77', 'agents + evals'], ['Day 90', 'job-ready']] } },
        { t: 'Keep compounding', viz: { type: 'ladder', items: [['Weekly', 'read 1 paper'], ['Monthly', 'ship 1 project'], ['Always', 'apply & network'], ['Year 1', 'deep in one area'], ['Year 2', 'expert & mentor']] }, p: ['Read one paper a week, ship one small project a month, keep applying and networking. "2 years of experience" comes from depth of real projects — keep building.'] }
      ],
      practice: '<p>Do a full mock loop with a friend or with Claude as interviewer. Then write your next-90-days plan: target roles, 3 projects, papers to read, people to reach out to. Start applying. 🎓 Course complete!</p>',
      interview: 'Why should we hire you as an AI engineer? (Use your projects as evidence.)'
    }
  ]
});
