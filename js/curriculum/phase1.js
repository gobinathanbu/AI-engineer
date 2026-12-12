/* Phase 1 — Foundations: Python + the math AI runs on (Days 1–21) */
addPhase({
  id: 1, name: 'Foundations', color: '#4F7F3A', tagline: 'Python + the math behind AI',
  outcome: 'You can write clean Python, use NumPy/Pandas, and you understand vectors, matrices, derivatives, gradient descent and probability — visually, not just as formulas.',
  days: [
    {
      day: 1, title: 'The big picture: what is AI?', tags: ['mindset', 'map'],
      goal: 'See the whole map of AI so every later day has a place to fit.',
      steps: [
        { t: 'AI is a set of nested ideas', p: ['<b>Artificial Intelligence</b> is any program that does something "smart". Inside it lives <b>Machine Learning</b> — programs that learn patterns from data instead of following hand-written rules.', 'Inside ML lives <b>Deep Learning</b> (neural networks with many layers), and inside that live <b>LLMs</b> like Claude and ChatGPT.'], a: 'Russian nesting dolls. Each doll is a more specific kind of the one around it.', viz: { type: 'layers' }, cap: 'Each ring is a subset of the ring outside it.' },
        { t: 'Rules vs. learning', p: ['Old way: a programmer writes rules — <code>if email contains "free money": spam</code>. Rules break when the world changes.', 'ML way: show the computer 10,000 emails labelled spam / not spam, and it <b>finds the rules itself</b>.'], viz: { type: 'flow', nodes: ['Examples (data)', 'Learning algorithm', 'Model', 'Predictions'], desc: ['Lots of examples with the right answers', 'Adjusts numbers until the model gets answers right', 'The learned pattern, stored as numbers (weights)', 'Use the model on brand-new inputs'] } },
        { t: 'How an LLM works in one picture', p: ['An LLM reads text, chops it into <b>tokens</b>, turns them into numbers, pushes them through a <b>transformer</b>, and predicts the most likely <b>next token</b>. Repeat — and you get a full answer.', 'Everything in this course builds toward understanding and building with this loop.'], viz: { type: 'flow', nodes: ['Your text', 'Tokens', 'Embeddings', 'Transformer', 'Next token'], desc: ['"What is AI?"', 'Text chopped into pieces: "What", " is", " AI", "?"', 'Each token becomes a list of numbers', 'Layers of attention mix the meaning of all tokens', 'Pick a likely next word, append it, repeat'] } },
        { t: 'What does an AI engineer actually do?', p: ['Two kinds of jobs at labs like Anthropic and OpenAI: <b>research engineers</b> (train and improve models) and <b>AI/applied engineers</b> (build products, agents, evals and infrastructure around models).', 'This course gives you the foundations of both, then makes you strongest at building real AI systems.'], viz: { type: 'cards', items: [['🐍', 'Write code', 'Python every day — data, models, APIs, services.'], ['🧪', 'Run experiments', 'Train, fine-tune, measure. Change one thing, compare.'], ['🧩', 'Build systems', 'RAG, agents, tool use, evaluation pipelines.'], ['📏', 'Evaluate', 'Prove a model is better/safer with numbers, not vibes.'], ['🛡️', 'Think about safety', 'Labs care deeply that you understand risks & alignment.']] } },
        { t: 'Your 90-day route', p: ['Six phases. Each ends with a project you can put on GitHub. By Day 90 you will have a portfolio + interview practice.', '<b>Rule of the course:</b> never skip the hands-on part. Watching is not learning; typing is.'], viz: { type: 'ladder', items: [['Python & Math', 'Days 1–21'], ['Machine Learning', '22–35'], ['Deep Learning', '36–49'], ['Transformers & LLMs', '50–63'], ['Building AI apps', '64–77'], ['Production & Jobs', '78–90']] } }
      ],
      practice: '<ol><li>Install <b>Python 3.12+</b> (python.org) and <b>VS Code</b> with the Python extension.</li><li>Open a terminal, type <code>python3 --version</code>.</li><li>Create a folder <code>ai90</code> and a GitHub account. You will commit every project there.</li><li>Write 3 sentences: why you want this job. Pin it somewhere visible.</li></ol>',
      quiz: [
        { q: 'An LLM is a kind of…', o: ['Rule-based system', 'Deep learning model', 'Database'], a: 1, why: 'LLMs are deep neural networks (transformers) trained on huge text data.' },
        { q: 'The core thing an LLM predicts is…', o: ['The next token', 'The whole answer at once', 'A search result'], a: 0, why: 'It predicts one token at a time, then repeats.' }
      ],
      interview: 'Explain the difference between AI, machine learning and deep learning to a non-technical person.',
      terms: [['Machine Learning', 'Programs that learn patterns from examples instead of hand-written rules.'], ['LLM', 'Large Language Model — a huge neural network trained to predict the next token of text.'], ['Token', 'A chunk of text (word or word-piece) that a language model reads and writes.']],
      resources: [['3Blue1Brown — But what is a neural network?', 'https://www.youtube.com/watch?v=aircAruvnKk'], ['Anthropic careers page (see what roles exist)', 'https://www.anthropic.com/careers']]
    },
    {
      day: 2, title: 'Python: variables & types', tags: ['python'],
      goal: 'Store and use data in Python: numbers, text, True/False.',
      steps: [
        { t: 'A variable is a labelled box', p: ['<code>age = 25</code> puts the value 25 into a box called <code>age</code>. Later, <code>age</code> gives you the value back.', 'The <code>=</code> means "put into", not "equals".'], viz: { type: 'boxes', items: [['age', '25', 'int'], ['name', '"Gobi"', 'str'], ['height', '1.75', 'float'], ['is_ready', 'True', 'bool']] }, code: 'age = 25\nname = "Gobi"\nheight = 1.75\nis_ready = True\nprint(name, age)' },
        { t: 'The four basic types', p: ['<b>int</b> whole numbers, <b>float</b> decimals, <b>str</b> text in quotes, <b>bool</b> True/False. <code>type(x)</code> tells you which one.'], a: 'Different-shaped containers: a jar for liquids, a box for books. Python picks the right one automatically.', viz: { type: 'cards', items: [['🔢', 'int', '42, -7, 0 — counting things'], ['📏', 'float', '3.14, 0.001 — measurements, AI weights!'], ['🔤', 'str', '"hello" — text, prompts, tokens'], ['✅', 'bool', 'True / False — decisions']] }, code: 'print(type(42))      # <class \'int\'>\nprint(type(3.14))    # <class \'float\'>\nprint(type("hi"))    # <class \'str\'>' },
        { t: 'Doing math & combining text', p: ['<code>+ - * /</code> work like a calculator. <code>**</code> is power, <code>//</code> whole division, <code>%</code> remainder.', 'f-strings put variables inside text: <code>f"Hi {name}"</code>. You\'ll use these constantly to build prompts.'], code: 'price = 20\ntax = price * 0.18\nprint(f"Total: {price + tax:.2f}")\n\nprompt = f"Summarize this for a {age}-year-old."' },
        { t: 'Changing a variable', p: ['Boxes can be refilled: <code>score = score + 1</code> reads the old value, adds 1, stores it back. Shortcut: <code>score += 1</code>.'], viz: { type: 'machine', name: 'score + 1', pairs: [['0', '1'], ['1', '2'], ['2', '3']] } }
      ],
      practice: '<p>Create <code>day2.py</code>. Store your name, age, and a learning goal. Print: <i>"I am Gobi, 25, and in 90 days I will be an AI engineer."</i> using an f-string. Then compute how many hours you\'ll study if you do 2.5 h/day for 90 days.</p>',
      quiz: [{ q: 'What type is 0.5?', o: ['int', 'float', 'str'], a: 1, why: 'Any number with a decimal point is a float.' }, { q: 'After x = 3; x += 2, x is…', o: ['3', '5', '32'], a: 1 }],
      interview: 'What is the difference between an int and a float, and why do neural networks mostly use floats?',
      terms: [['Variable', 'A named box that stores a value.'], ['f-string', 'Python text with {variables} inside: f"Hi {name}".']],
      resources: [['Python official tutorial', 'https://docs.python.org/3/tutorial/introduction.html']]
    },
    {
      day: 3, title: 'Python: lists & dictionaries', tags: ['python'],
      goal: 'Hold many values at once — the basis of all datasets.',
      steps: [
        { t: 'Lists: a row of boxes', p: ['<code>scores = [90, 72, 85, 60]</code> — one name, many values, in order. Get one with its <b>index</b>; counting starts at <b>0</b>.'], viz: { type: 'list', items: ['90', '72', '85', '60', '99'], label: 'scores[i]  → the box at position i' }, code: 'scores = [90, 72, 85, 60, 99]\nprint(scores[0])   # 90 (first)\nprint(scores[-1])  # 99 (last)\nprint(len(scores)) # 5' },
        { t: 'Slicing & changing lists', p: ['<code>scores[1:3]</code> = boxes 1 and 2 (stop is excluded). <code>.append(x)</code> adds to the end.'], code: 'scores.append(77)\nprint(scores[1:3])  # [72, 85]\nscores[0] = 95' },
        { t: 'Dictionaries: label → value', p: ['A dict looks things up by a <b>key</b> instead of a position. API responses (like Claude\'s) come back as dictionaries/JSON.'], a: 'A real dictionary: look up a word (key) → get its meaning (value).', viz: { type: 'boxes', items: [['"role"', '"user"'], ['"content"', '"Hi!"'], ['"tokens"', '12']] }, code: 'message = {"role": "user", "content": "Hi!", "tokens": 12}\nprint(message["content"])\nmessage["tokens"] = 15' },
        { t: 'Lists of dicts = a dataset', p: ['Combine them: a list where each item is a dict. That\'s exactly how a chat conversation is sent to an LLM API.'], code: 'conversation = [\n  {"role": "user", "content": "What is AI?"},\n  {"role": "assistant", "content": "AI is..."},\n]\nfor m in conversation:\n    print(m["role"], ":", m["content"])' }
      ],
      practice: '<p>Make a list of 5 dicts, each a "student" with <code>name</code> and <code>score</code>. Print the name of the student with the highest score (hint: <code>max(students, key=lambda s: s["score"])</code>).</p>',
      quiz: [{ q: 'nums = [4,8,15]; nums[1] is…', o: ['4', '8', '15'], a: 1, why: 'Index 0 is the first item, so index 1 is the second.' }, { q: 'Best structure to look up a price by product name?', o: ['list', 'dict', 'int'], a: 1 }],
      terms: [['List', 'Ordered collection: [a, b, c], accessed by index from 0.'], ['Dictionary', 'Key → value mapping: {"name": "Gobi"}.'], ['JSON', 'Text format for dicts/lists used by almost every web API.']]
    },
    {
      day: 4, title: 'Python: loops & conditions', tags: ['python'],
      goal: 'Make the computer repeat work and make decisions.',
      steps: [
        { t: 'if / elif / else: decisions', p: ['Code runs only when a condition is True. Indentation (4 spaces) shows what belongs inside.'], viz: { type: 'tree', tree: { l: 'score >= 90?', c: [{ l: '"A"', e: 'yes' }, { l: 'score >= 75?', e: 'no', c: [{ l: '"B"', e: 'yes' }, { l: '"C"', e: 'no' }] }] } }, code: 'score = 82\nif score >= 90:\n    grade = "A"\nelif score >= 75:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)' },
        { t: 'for loops: do it for each item', p: ['<code>for x in list:</code> runs the indented block once per item. Training a model = a loop over data, many times.'], viz: { type: 'list', items: ['"cat"', '"dog"', '"owl"', '"fox"'] }, code: 'animals = ["cat", "dog", "owl", "fox"]\nfor a in animals:\n    print(a.upper())\n\nfor i in range(3):   # 0, 1, 2\n    print("epoch", i)' },
        { t: 'while loops & stopping', p: ['<code>while condition:</code> repeats until the condition becomes False. <code>break</code> exits early. Agents run in a while-loop until the task is done!'], code: 'loss = 10.0\nsteps = 0\nwhile loss > 1.0:\n    loss = loss * 0.7\n    steps += 1\nprint(steps, "steps to get loss under 1")' },
        { t: 'List comprehensions', p: ['A one-line loop that builds a list: <code>[x*2 for x in nums if x > 0]</code>. Very common in AI code.'], code: 'nums = [-2, 3, 5, -1]\npositives_doubled = [x * 2 for x in nums if x > 0]\nprint(positives_doubled)  # [6, 10]' }
      ],
      practice: '<p>FizzBuzz (a classic interview warm-up): print 1–30, but "Fizz" for multiples of 3, "Buzz" for 5, "FizzBuzz" for both. Then: count how many words in a sentence are longer than 4 letters.</p>',
      quiz: [{ q: 'range(4) produces…', o: ['1,2,3,4', '0,1,2,3', '0,1,2,3,4'], a: 1 }, { q: 'Which loop fits "repeat until the loss is small"?', o: ['for', 'while', 'if'], a: 1 }]
    },
    {
      day: 5, title: 'Python: functions', tags: ['python'],
      goal: 'Package code into reusable machines with inputs and outputs.',
      steps: [
        { t: 'A function is a machine', p: ['Give it inputs (<b>arguments</b>), it does work, and <code>return</code>s an output. Write once, use everywhere.'], viz: { type: 'machine', name: 'square(x)', pairs: [['2', '4'], ['3', '9'], ['-4', '16']] }, code: 'def square(x):\n    return x * x\n\nprint(square(3))  # 9' },
        { t: 'Multiple & default arguments', p: ['Defaults make arguments optional. Named arguments make calls readable — the Claude API uses this style everywhere: <code>max_tokens=1024</code>.'], code: 'def make_prompt(topic, level="beginner", words=100):\n    return f"Explain {topic} to a {level} in {words} words."\n\nprint(make_prompt("attention"))\nprint(make_prompt("attention", level="expert", words=50))' },
        { t: 'Scope: what a function can see', p: ['Variables created inside a function live only inside it. Pass data in with arguments; get data out with <code>return</code>.'], a: 'A kitchen: ingredients come in through the door, the dish goes out. What happens inside stays inside.' },
        { t: 'Type hints & docstrings', p: ['Professional AI code labels its inputs/outputs. It\'s also how <b>tool use</b> works later: an LLM reads a function\'s description to decide when to call it.'], code: 'def average(nums: list[float]) -> float:\n    """Return the mean of a list of numbers."""\n    return sum(nums) / len(nums)' }
      ],
      practice: '<p>Write <code>word_stats(text) -> dict</code> that returns the number of words, unique words and the most common word. Test it on a paragraph. Bonus: add type hints and a docstring.</p>',
      quiz: [{ q: 'What does a function give back to the caller?', o: ['What it prints', 'What it returns', 'Its arguments'], a: 1, why: 'print shows text on screen; return hands a value back to code.' }],
      terms: [['Function', 'Reusable named block: def f(x): return ...'], ['Argument', 'A value passed into a function.']]
    },
    {
      day: 6, title: 'Python: classes, files & packages', tags: ['python'],
      goal: 'Read the object-oriented code you will see in PyTorch and AI libraries.',
      steps: [
        { t: 'Classes: blueprints for objects', p: ['A class bundles data (attributes) and actions (methods). <code>__init__</code> runs when you create one. PyTorch models are classes!'], a: 'A cookie cutter (class) makes many cookies (objects), each with its own sprinkles (data).', code: 'class Chatbot:\n    def __init__(self, name):\n        self.name = name\n        self.history = []\n\n    def reply(self, msg):\n        self.history.append(msg)\n        return f"{self.name}: you said \'{msg}\'"\n\nbot = Chatbot("Ava")\nprint(bot.reply("hello"))' },
        { t: 'Inheritance', p: ['A class can extend another and reuse its code. In PyTorch you write <code>class MyNet(nn.Module)</code> and get tons of features for free.'], viz: { type: 'tree', tree: { l: 'nn.Module', c: [{ l: 'Linear' }, { l: 'Conv2d' }, { l: 'MyNet (yours!)' }] } } },
        { t: 'Reading & writing files', p: ['<code>with open(...)</code> opens a file and closes it automatically. Datasets are often <code>.txt</code>, <code>.csv</code> or <code>.jsonl</code> (one JSON object per line).'], code: 'import json\nwith open("data.jsonl") as f:\n    rows = [json.loads(line) for line in f]\n\nwith open("out.txt", "w") as f:\n    f.write("done!")' },
        { t: 'pip, virtual environments & imports', p: ['<code>python -m venv .venv</code> makes an isolated environment per project; <code>pip install numpy</code> installs packages. <code>import</code> loads them.'], viz: { type: 'flow', nodes: ['venv', 'pip install', 'import', 'use'], desc: ['A clean, separate box of packages for this project', 'Download a library (numpy, torch, anthropic...)', 'Load the library into your script', 'Call its functions'] }, code: 'python3 -m venv .venv\nsource .venv/bin/activate\npip install numpy pandas matplotlib' }
      ],
      practice: '<p>Build a <code>BankAccount</code> class with <code>deposit</code>, <code>withdraw</code> (refuse if not enough money) and <code>history</code>. Save the history to a JSON file and load it back.</p>',
      quiz: [{ q: 'self in a method refers to…', o: ['The class itself', 'The specific object', 'The module'], a: 1 }],
      terms: [['Class', 'A blueprint that bundles data and methods.'], ['Virtual environment', 'An isolated folder of Python packages for one project.']]
    },
    {
      day: 7, title: 'Project: rule-based chatbot', project: true, tags: ['project', 'python'],
      goal: 'Combine everything from Week 1 into a working program — and feel why ML is needed.',
      steps: [
        { t: 'What we\'ll build', p: ['A terminal chatbot with a class, a dict of keyword → response rules, a while loop, and saving conversation history to a file.'], viz: { type: 'flow', loop: true, nodes: ['Read input', 'Match rules', 'Reply', 'Save history'], desc: ['input("You: ")', 'Look for keywords in a dict', 'Print a response', 'Append to a JSON file'] } },
        { t: 'Starter code', p: ['Type it yourself — don\'t paste. Then extend it.'], code: 'import json\n\nRULES = {\n    "hello": "Hi! What do you want to learn today?",\n    "ai": "AI = programs that learn patterns from data.",\n    "bye": "See you tomorrow!",\n}\n\nclass RuleBot:\n    def __init__(self):\n        self.history = []\n\n    def reply(self, text: str) -> str:\n        for key, answer in RULES.items():\n            if key in text.lower():\n                return answer\n        return "I don\'t understand yet..."\n\n    def run(self):\n        while True:\n            msg = input("You: ")\n            ans = self.reply(msg)\n            print("Bot:", ans)\n            self.history.append({"user": msg, "bot": ans})\n            if "bye" in msg.lower():\n                break\n        with open("history.json", "w") as f:\n            json.dump(self.history, f, indent=2)\n\nRuleBot().run()' },
        { t: 'Feel the limitation', p: ['Try "hey there" or "tell me about artificial intelligence". It fails! Rules can\'t cover every phrasing. This pain is exactly why we learn <b>machine learning</b> — and later, LLMs that understand meaning.'] }
      ],
      practice: '<ul><li>Add 10 more rules and a "help" command.</li><li>Count how many times each rule fired and print stats at exit.</li><li>Push to GitHub as <code>ai90/week1-rulebot</code> with a README explaining what it does and its limits.</li></ul>',
      interview: 'Why do rule-based systems fail to scale, and how does machine learning address that?'
    },
    {
      day: 8, title: 'NumPy: arrays', tags: ['python', 'numpy'],
      goal: 'Work with whole grids of numbers at once — how all AI math is done.',
      steps: [
        { t: 'Why NumPy?', p: ['Python lists are slow for math. A NumPy <b>array</b> stores numbers tightly and does math on all of them at once (vectorization) — 10–100× faster.'], code: 'import numpy as np\na = np.array([1, 2, 3, 4])\nprint(a * 10)     # [10 20 30 40]  no loop!\nprint(a.mean(), a.max())' },
        { t: 'Shape: the most important idea', p: ['An array has a <b>shape</b>. A 1D array of 4 = <code>(4,)</code>. A table of 3 rows × 4 cols = <code>(3, 4)</code>. Most AI bugs are shape bugs!'], viz: { type: 'matmul', A: [[1, 2, 3], [4, 5, 6]], B: [[1, 0], [0, 1], [1, 1]] }, cap: 'Preview of Day 11: shapes must line up — (2×3)·(3×2) → (2×2).', code: 'm = np.array([[1, 2, 3],\n              [4, 5, 6]])\nprint(m.shape)    # (2, 3)\nprint(m[1, 2])    # 6  (row 1, col 2)\nprint(m[:, 0])    # first column [1 4]' },
        { t: 'Creating & reshaping', p: ['<code>np.zeros</code>, <code>np.ones</code>, <code>np.random.randn</code>, <code>np.arange</code>. <code>.reshape</code> rearranges the same numbers into a new shape.'], code: 'x = np.arange(12)        # 0..11\nprint(x.reshape(3, 4))\nw = np.random.randn(3, 2) # random weights!' },
        { t: 'Broadcasting', p: ['NumPy stretches smaller arrays to match bigger ones: adding a row <code>(4,)</code> to a matrix <code>(3,4)</code> adds it to every row. That\'s how a <b>bias</b> is added in a neural layer.'], code: 'm = np.ones((3, 4))\nbias = np.array([1, 2, 3, 4])\nprint(m + bias)  # bias added to each of the 3 rows' }
      ],
      practice: '<p>Create a (5, 3) array of random scores 0–100 (<code>np.random.randint</code>). Compute each student\'s average (axis=1), each subject\'s average (axis=0), and normalize all scores to 0–1.</p>',
      quiz: [{ q: 'Shape of np.zeros((2,5))?', o: ['(5,2)', '(2,5)', '(10,)'], a: 1 }, { q: 'Vectorization means…', o: ['Doing math on whole arrays without Python loops', 'Drawing vectors', 'Compressing data'], a: 0 }],
      terms: [['Shape', 'The size of each dimension of an array, e.g. (3, 4).'], ['Broadcasting', 'NumPy automatically expanding smaller arrays to match shapes.']]
    },
    {
      day: 9, title: 'Vectors: arrows made of numbers', tags: ['math', 'linear algebra'],
      goal: 'See a vector as an arrow — and understand why every word in an LLM is one.',
      steps: [
        { t: 'A vector is an arrow', p: ['<code>[4, 2]</code> means "4 steps right, 2 steps up". Drag the dot and watch the numbers change.', 'Its <b>length</b> (magnitude) comes from Pythagoras: √(4²+2²).'], viz: { type: 'vector' } },
        { t: 'Adding vectors', p: ['Put the arrows tip-to-tail. <code>[4,2] + [1,3] = [5,5]</code>. Just add matching positions.'], viz: { type: 'vector', add: true }, code: 'import numpy as np\na = np.array([4, 2]); b = np.array([1, 3])\nprint(a + b, np.linalg.norm(a))' },
        { t: 'Scaling a vector', p: ['Multiply by a number to stretch or shrink: <code>2 * [4,2] = [8,4]</code>. Negative flips it. Gradient descent is literally "move a little in the direction of a vector".'] },
        { t: 'Vectors with many dimensions', p: ['We can\'t draw 768 dimensions, but the math is identical. In Claude/GPT each token becomes a vector of thousands of numbers — its <b>embedding</b>.'], viz: { type: 'embed' }, a: 'A person described by [height, age, income, ...] — each number is one direction.' }
      ],
      practice: '<p>In NumPy: create two 5-D vectors, add them, scale one by 0.5, compute both lengths. Then normalize a vector (divide by its length) and confirm its new length is 1.</p>',
      quiz: [{ q: 'Length of [3, 4]?', o: ['7', '5', '12'], a: 1, why: '√(9+16) = 5' }],
      terms: [['Vector', 'An ordered list of numbers; geometrically an arrow.'], ['Embedding', 'A vector representing the meaning of a token, word or document.']],
      resources: [['3Blue1Brown — Essence of Linear Algebra ep.1', 'https://www.youtube.com/watch?v=fNk_zzaMoSs']]
    },
    {
      day: 10, title: 'Dot product & similarity', tags: ['math', 'linear algebra'],
      goal: 'Measure how similar two vectors are — the core of attention and search.',
      steps: [
        { t: 'Multiply & add', p: ['<code>a·b = a₁b₁ + a₂b₂ + …</code>. One number comes out. Drag the arrows: big positive = same direction, 0 = perpendicular, negative = opposite.'], viz: { type: 'dot' } },
        { t: 'The geometric meaning', p: ['The yellow shadow is the <b>projection</b> of b onto a — "how much of b points along a". a·b = |a|·|b|·cos(angle).'] },
        { t: 'Cosine similarity', p: ['Divide by both lengths to ignore size and keep only direction: a number from −1 to 1. This is how semantic search finds documents similar to your question.'], code: 'import numpy as np\ndef cos_sim(a, b):\n    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\n\nprint(cos_sim(np.array([1, 2]), np.array([2, 4])))  # 1.0' },
        { t: 'Where you will see it', p: ['A neuron = dot product of inputs and weights. Attention = dot product of queries and keys. RAG = cosine similarity between embeddings. One idea, everywhere.'], viz: { type: 'cards', items: [['🧠', 'Neurons', 'output = w · x + b'], ['👀', 'Attention', 'score = q · k'], ['🔎', 'Search / RAG', 'similarity = cos(query, doc)']] } }
      ],
      practice: '<p>Make tiny "embeddings" by hand: cat=[1,0.9,0], dog=[0.9,1,0], car=[0,0.1,1]. Compute all pairwise cosine similarities. Which pair is most similar?</p>',
      quiz: [{ q: '[1,0]·[0,1] = ?', o: ['1', '0', '-1'], a: 1, why: 'Perpendicular vectors have dot product 0.' }],
      interview: 'Why is cosine similarity often preferred over Euclidean distance for comparing text embeddings?',
      terms: [['Dot product', 'Sum of element-wise products; measures alignment of two vectors.'], ['Cosine similarity', 'Dot product divided by both lengths; −1 to 1.']]
    },
    {
      day: 11, title: 'Matrices & matrix multiplication', tags: ['math', 'linear algebra'],
      goal: 'Understand matmul — the single operation that makes up most of an LLM.',
      steps: [
        { t: 'A matrix is a grid', p: ['Rows × columns of numbers. A batch of 32 embeddings of size 768 is a (32, 768) matrix.'] },
        { t: 'Row · column = one cell', p: ['Each output cell is the <b>dot product</b> of a row of A with a column of B. Watch it fill in.'], viz: { type: 'matmul' }, code: 'import numpy as np\nA = np.array([[1,2],[3,4],[5,6]])\nB = np.array([[7,8,9],[10,11,12]])\nprint(A @ B)   # @ means matmul' },
        { t: 'The shape rule', p: ['(m × <b>n</b>) · (<b>n</b> × p) → (m × p). Inner sizes must match. Memorize this; you\'ll debug it weekly.'], a: 'Dominoes: the touching ends must match.' },
        { t: 'A matrix transforms space', p: ['Multiplying vectors by a matrix rotates/stretches/squishes them. A neural network layer is a matrix that transforms data into a more useful shape.'], viz: { type: 'network', layers: [3, 4, 2], names: ['x (3 numbers)', 'W·x (4)', 'output (2)'] } },
        { t: 'Transpose', p: ['<code>A.T</code> flips rows and columns. You\'ll see <code>Q @ K.T</code> in the attention formula on Day 53.'] }
      ],
      practice: '<p>Compute a 2×3 by 3×2 multiplication <b>by hand on paper</b>, then check with NumPy. Then try (2×3)@(2×3) and read the error message.</p>',
      quiz: [{ q: '(4×3)·(3×5) has shape…', o: ['(4×5)', '(3×3)', 'error'], a: 0 }, { q: '(2×3)·(2×3)?', o: ['(2×3)', '(3×3)', 'error'], a: 2 }],
      terms: [['Matrix multiplication', 'Each output cell = dot product of a row and a column.'], ['Transpose', 'Flipping a matrix over its diagonal (rows ↔ columns).']]
    },
    {
      day: 12, title: 'Pandas: tables of data', tags: ['python', 'data'],
      goal: 'Load, explore and clean real datasets.',
      steps: [
        { t: 'DataFrame = smart spreadsheet', p: ['Rows are examples, columns are features. <code>pd.read_csv</code> loads a file in one line.'], code: 'import pandas as pd\ndf = pd.read_csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/titanic.csv")\nprint(df.head())\nprint(df.shape, df.columns)' },
        { t: 'Select & filter', p: ['<code>df["age"]</code> one column. <code>df[df.age > 30]</code> filters rows.'], code: 'adults = df[df["age"] >= 18]\nprint(adults["fare"].mean())' },
        { t: 'Group & summarize', p: ['<code>groupby</code> splits rows into groups and summarizes each — e.g. survival rate by class.'], viz: { type: 'flow', nodes: ['Split', 'Apply', 'Combine'], desc: ['Group rows by a column value (e.g. class)', 'Compute something per group (mean survival)', 'Get a small summary table'] }, code: 'print(df.groupby("class")["survived"].mean())' },
        { t: 'Cleaning: missing values', p: ['Real data is messy. <code>df.isna().sum()</code> finds holes; <code>fillna</code> or <code>dropna</code> fixes them. 80% of ML work is data work.'], code: 'print(df.isna().sum())\ndf["age"] = df["age"].fillna(df["age"].median())' }
      ],
      practice: '<p>With the Titanic dataset: survival rate by sex, by class, and by age group (<code>pd.cut</code>). Write 3 insights in plain English.</p>',
      quiz: [{ q: 'In a DataFrame, a row usually is…', o: ['A feature', 'One example', 'A model'], a: 1 }]
    },
    {
      day: 13, title: 'Visualizing data with Matplotlib', tags: ['python', 'data'],
      goal: 'Turn numbers into pictures to spot patterns (and to show your results in interviews).',
      steps: [
        { t: 'Line plots: watch things change', p: ['Training curves (loss over time) are line plots. You\'ll look at hundreds.'], viz: { type: 'gd' }, code: 'import matplotlib.pyplot as plt\nloss = [2.3, 1.6, 1.1, 0.8, 0.6, 0.5]\nplt.plot(loss); plt.xlabel("epoch"); plt.ylabel("loss")\nplt.show()' },
        { t: 'Histograms: see distributions', p: ['How values are spread out. Many ML problems start with "what does the data look like?"'], viz: { type: 'normal' }, code: 'import numpy as np\nplt.hist(np.random.randn(1000), bins=30); plt.show()' },
        { t: 'Scatter plots: relationships', p: ['Two variables against each other — do they move together?'], viz: { type: 'regression' }, code: 'plt.scatter(df["age"], df["fare"], alpha=0.4); plt.show()' },
        { t: 'Good charts tell one story', p: ['Title, axis labels, units. One message per chart. This matters in research write-ups and interviews.'] }
      ],
      practice: '<p>Make 3 Titanic charts: age histogram, fare vs age scatter, survival-rate bar chart by class. Save them as PNGs.</p>'
    },
    {
      day: 14, title: 'Project: data exploration report', project: true, tags: ['project', 'data'],
      goal: 'Do a complete exploratory data analysis (EDA) like a real data/ML engineer.',
      steps: [
        { t: 'The EDA workflow', p: ['Every ML project starts here.'], viz: { type: 'flow', nodes: ['Load', 'Inspect', 'Clean', 'Visualize', 'Insights'], desc: ['Read the CSV / JSON', 'shape, dtypes, head(), describe()', 'Missing values, duplicates, wrong types', 'Histograms, scatter, groupby bars', 'Write 5 clear findings'] } },
        { t: 'Use a Jupyter notebook', p: ['<code>pip install jupyter</code> then <code>jupyter notebook</code>. Mix code, charts and notes in one document — perfect for EDA.'] },
        { t: 'Pick a dataset you care about', p: ['Kaggle has thousands: movies, football, housing, Spotify songs. Interest = motivation.'] }
      ],
      practice: '<p>Pick a Kaggle dataset. Produce a notebook with: overview, cleaning steps, 5 charts, 5 insights. Push to GitHub with a README and a screenshot.</p>',
      resources: [['Kaggle Datasets', 'https://www.kaggle.com/datasets']]
    },
    {
      day: 15, title: 'Functions & slopes', tags: ['math', 'calculus'],
      goal: 'Picture a function as a curve and understand slope as "steepness".',
      steps: [
        { t: 'A function maps input → output', p: ['<code>f(x) = x²</code> turns 3 into 9. Draw all pairs and you get a curve.'], viz: { type: 'machine', name: 'f(x)=x²', pairs: [['1', '1'], ['2', '4'], ['3', '9'], ['-2', '4']] } },
        { t: 'Slope = rise / run', p: ['For a straight line, slope says how much y changes when x increases by 1. Positive = uphill, negative = downhill.'], viz: { type: 'regression' }, cap: 'The pink line\'s slope is w in y = w·x + b.' },
        { t: 'Slope of a curve changes', p: ['A curve has a different steepness at every point. Move x and watch the pink tangent line.'], viz: { type: 'tangent' } },
        { t: 'Why AI cares', p: ['A model has a <b>loss function</b> — "how wrong am I?". If we know the slope of the loss, we know which way to change the model to be less wrong. That\'s all of training.'] }
      ],
      practice: '<p>Plot f(x)=x², x³, sin(x) with Matplotlib. Estimate the slope of x² at x=3 numerically: <code>(f(3.001)-f(3))/0.001</code>. You should get ≈ 6.</p>',
      quiz: [{ q: 'A slope of 0 on a curve means…', o: ['Steep uphill', 'Flat (possibly a min or max)', 'Error'], a: 1 }]
    },
    {
      day: 16, title: 'Derivatives', tags: ['math', 'calculus'],
      goal: 'Know what a derivative is and compute simple ones.',
      steps: [
        { t: 'Derivative = slope at a point', p: ['Zoom into a curve far enough and it looks straight. That straight line\'s slope is the derivative, written <code>f\'(x)</code> or <code>df/dx</code>.'], viz: { type: 'tangent' } },
        { t: 'The few rules you need', p: ['Power rule: d/dx xⁿ = n·xⁿ⁻¹. Constants vanish. Sums split.'], viz: { type: 'cards', items: [['📐', 'x² → 2x', 'power rule'], ['📐', 'x³ → 3x²', 'power rule'], ['📐', '5x → 5', 'linear'], ['📐', '7 → 0', 'constant'], ['📐', 'eˣ → eˣ', 'its own slope!']] } },
        { t: 'Partial derivatives', p: ['With many inputs f(w, b), take the slope for one while freezing the others: ∂f/∂w. A model with 1 billion weights has 1 billion partial derivatives.'] },
        { t: 'The gradient', p: ['Stack all partial derivatives into a vector: the <b>gradient</b> ∇f. It points uphill — the direction of steepest increase. Go the opposite way to go downhill.'], a: 'Standing on a foggy mountain: feel the ground with your foot to find the steepest downhill direction.' }
      ],
      practice: '<p>Compute by hand: derivative of 3x² + 2x + 1. Then verify numerically in Python at x = 2 (answer: 14). Install <code>sympy</code> and use <code>sympy.diff</code> to check.</p>',
      quiz: [{ q: 'd/dx of x⁴?', o: ['4x³', 'x³', '4x'], a: 0 }],
      terms: [['Derivative', 'Instantaneous slope of a function at a point.'], ['Gradient', 'Vector of all partial derivatives; points uphill.']]
    },
    {
      day: 17, title: 'The chain rule', tags: ['math', 'calculus'],
      goal: 'Understand the rule that makes backpropagation possible.',
      steps: [
        { t: 'Functions inside functions', p: ['y = (3x)². Inner u = 3x, outer y = u². Neural networks are dozens of functions nested like this.'], viz: { type: 'flow', nodes: ['x', 'u = 3x', 'y = u²'], desc: ['the input', 'inner function', 'outer function'] } },
        { t: 'Multiply the rates', p: ['If x nudges u 3× and u nudges y 2u×, then x nudges y 3·2u×. <b>dy/dx = dy/du · du/dx</b>.'], viz: { type: 'chain' } },
        { t: 'Chains of many links', p: ['For 100 layers: multiply 100 local slopes. Computing them from the output backwards, reusing work, is called <b>backpropagation</b>.'], viz: { type: 'network', layers: [2, 3, 3, 1] } },
        { t: 'Let the computer do it', p: ['Libraries like PyTorch do this automatically (autograd). You need the intuition, not hand calculations.'], code: 'import torch\nx = torch.tensor(2.0, requires_grad=True)\ny = (3 * x) ** 2\ny.backward()\nprint(x.grad)  # 36 = 2*(3*2)*3' }
      ],
      practice: '<p>By hand: derivative of (2x + 1)³ at x = 1 (answer: 54). Then check with PyTorch autograd (pip install torch).</p>',
      quiz: [{ q: 'Chain rule: dy/dx = ?', o: ['dy/du + du/dx', 'dy/du · du/dx', 'dy/du ÷ du/dx'], a: 1 }],
      interview: 'Explain why the chain rule is essential for training deep neural networks.',
      terms: [['Chain rule', 'Derivative of nested functions = product of the local derivatives.'], ['Backpropagation', 'Efficiently applying the chain rule from output back to every weight.']]
    },
    {
      day: 18, title: 'Gradient descent', tags: ['math', 'optimization'],
      goal: 'See exactly how a model learns: tiny steps downhill on the loss.',
      steps: [
        { t: 'The recipe', p: ['1) compute loss 2) compute gradient 3) step: <code>w = w − lr × gradient</code> 4) repeat.'], viz: { type: 'flow', loop: true, nodes: ['Predict', 'Measure loss', 'Gradient', 'Update weights'], desc: ['Run the model on data', 'How wrong was it?', 'Which direction makes it worse?', 'Step the opposite way, a little'] } },
        { t: 'Watch the ball roll', p: ['The ball is the current weight. The green arrow is the downhill direction. Each step it moves <code>lr × slope</code>.'], viz: { type: 'gd' } },
        { t: 'Learning rate: the step size', p: ['Too small = painfully slow. Too big = overshoot and bounce, or explode. Try the slider above 4.'], a: 'Walking down a hill blindfolded: baby steps are safe but slow; giant leaps may jump over the valley.' },
        { t: 'Local minima', p: ['Bumpy losses have many valleys. Restart a few times — where you begin changes where you end. (In huge networks this matters less than you\'d think.)'], viz: { type: 'gd', bumpy: true } },
        { t: 'Write it from scratch', code: 'def f(x):  return (x - 3) ** 2\ndef df(x): return 2 * (x - 3)\n\nx, lr = 0.0, 0.1\nfor step in range(30):\n    x -= lr * df(x)\nprint(x)   # ≈ 3.0  (the minimum!)', p: ['Ten lines — and this is the same algorithm that trains Claude, just with billions of x\'s.'] }
      ],
      practice: '<p>Use gradient descent to find the minimum of f(x, y) = (x−1)² + (y+2)². Print the path. Try lr = 0.01, 0.1, 0.9, 1.1 and plot the loss curves together.</p>',
      quiz: [{ q: 'If the gradient is positive, we should…', o: ['Increase w', 'Decrease w', 'Stop'], a: 1, why: 'Positive slope means loss rises as w grows, so move w down.' }, { q: 'A learning rate that is far too high usually causes…', o: ['Very slow progress', 'Bouncing / divergence', 'Perfect training'], a: 1 }],
      interview: 'Walk me through gradient descent. What happens if the learning rate is too high or too low?',
      terms: [['Learning rate', 'Step size used when updating weights.'], ['Loss function', 'A number measuring how wrong the model is.']]
    },
    {
      day: 19, title: 'Probability basics', tags: ['math', 'probability'],
      goal: 'Think in probabilities — LLMs output a probability for every possible next token.',
      steps: [
        { t: 'Probability = how likely', p: ['A number between 0 (never) and 1 (certain). All outcomes add up to 1.'], viz: { type: 'softmax', labels: ['heads', 'tails'], logits: [0, 0] } },
        { t: 'Distributions', p: ['A distribution lists every outcome and its probability. The bell-shaped <b>normal distribution</b> appears everywhere — weights are initialized from it.'], viz: { type: 'normal' } },
        { t: 'Conditional probability', p: ['P(A | B): probability of A given B happened. An LLM computes P(next word | all previous words).'], a: 'P(umbrella) is low; P(umbrella | it\'s raining) is high.' },
        { t: 'Bayes\' rule (intuition)', p: ['Update your belief when new evidence arrives: P(A|B) = P(B|A)·P(A) / P(B). Basis of spam filters and good reasoning.'] },
        { t: 'Expected value & sampling', p: ['Average outcome over many tries. Sampling = drawing random outcomes according to a distribution — exactly how an LLM picks its next word.'], code: 'import numpy as np\nwords = ["build", "read", "dance"]\np = [0.6, 0.3, 0.1]\nprint(np.random.choice(words, size=10, p=p))' }
      ],
      practice: '<p>Simulate 10,000 dice rolls in NumPy; plot the frequency of each face. Then roll two dice and plot the distribution of their sum. Why is 7 most common?</p>',
      quiz: [{ q: 'Probabilities of all outcomes sum to…', o: ['0', '1', '100'], a: 1 }],
      terms: [['Probability distribution', 'All outcomes with their probabilities, summing to 1.'], ['Conditional probability', 'P(A|B): likelihood of A given B.']]
    },
    {
      day: 20, title: 'Softmax, log & cross-entropy', tags: ['math', 'probability'],
      goal: 'Understand how models turn scores into probabilities and how we measure their mistakes.',
      steps: [
        { t: 'Softmax: scores → probabilities', p: ['Raw scores (<b>logits</b>) can be any number. Softmax exponentiates and normalizes so they become positive and sum to 1.'], viz: { type: 'softmax' }, code: 'import numpy as np\ndef softmax(z):\n    e = np.exp(z - z.max())\n    return e / e.sum()\nprint(softmax(np.array([2.0, 1.0, 0.1])))' },
        { t: 'Temperature', p: ['Divide logits by T before softmax. Low T → confident, picks the top choice. High T → flatter, more random/creative. Move the slider.'] },
        { t: 'Logarithms in one minute', p: ['log turns multiplication into addition and tiny probabilities into manageable negative numbers. log(1) = 0, log(0.01) ≈ −4.6.'] },
        { t: 'Cross-entropy loss', p: ['Loss = −log(probability the model gave to the correct answer). Confident & right → ~0. Confident & wrong → huge. <b>This is the exact loss used to train LLMs.</b>'], viz: { type: 'cards', items: [['🎯', 'p(correct)=0.9', 'loss = −log(0.9) = 0.11  ✓ small'], ['😐', 'p(correct)=0.5', 'loss = 0.69'], ['💥', 'p(correct)=0.01', 'loss = 4.6  ✗ big penalty']] } }
      ],
      practice: '<p>Implement softmax and cross-entropy in NumPy. For logits [2, 1, 0.1] and correct class 0, compute the loss. Then make the model "more confident" in class 0 and watch the loss fall.</p>',
      quiz: [{ q: 'Higher temperature makes the distribution…', o: ['Sharper', 'Flatter', 'Unchanged'], a: 1 }, { q: 'Cross-entropy is small when…', o: ['The correct class gets high probability', 'Logits are large', 'The model is uncertain'], a: 0 }],
      interview: 'What is cross-entropy loss and why is it used for classification and language modeling?',
      terms: [['Softmax', 'Turns a vector of scores into probabilities that sum to 1.'], ['Logits', 'Raw, unnormalized scores output by a model.'], ['Cross-entropy', 'Loss = −log p(correct answer).'], ['Temperature', 'Divisor on logits controlling randomness of sampling.']]
    },
    {
      day: 21, title: 'Project: linear regression from scratch', project: true, tags: ['project', 'math'],
      goal: 'Train your first model using only NumPy and gradient descent — no ML library.',
      steps: [
        { t: 'The task', p: ['Predict house price from size. Model: <code>price = w·size + b</code>. Find the best w and b with gradient descent.'], viz: { type: 'regression' }, cap: 'Yellow lines = errors. Training shrinks them.' },
        { t: 'Loss: mean squared error', p: ['MSE = average of (prediction − truth)². Gradients: ∂/∂w = 2·mean(err·x), ∂/∂b = 2·mean(err).'] },
        { t: 'Full code', code: 'import numpy as np\nnp.random.seed(0)\nX = np.random.rand(100) * 10\ny = 3 * X + 7 + np.random.randn(100)\n\nw, b, lr = 0.0, 0.0, 0.01\nfor epoch in range(2000):\n    pred = w * X + b\n    err = pred - y\n    loss = (err ** 2).mean()\n    w -= lr * 2 * (err * X).mean()\n    b -= lr * 2 * err.mean()\n    if epoch % 200 == 0:\n        print(epoch, round(loss, 3))\nprint("learned:", w, b)   # ≈ 3, 7', p: ['You just wrote the training loop that every model — even an LLM — follows.'] }
      ],
      practice: '<ul><li>Plot the loss curve and the fitted line.</li><li>Extend to 2 features (size, rooms) using matrices: <code>pred = X @ w + b</code>.</li><li>Push to GitHub: <code>linear-regression-from-scratch</code> with charts in the README. 🎉 Phase 1 complete!</li></ul>',
      interview: 'Implement linear regression with gradient descent from scratch on a whiteboard.'
    }
  ]
});
