# AI Engineer 90: build roadmap

A visual, offline app for learning AI engineering in 90 days. It uses plain HTML, CSS and JS, with no build step and no dependencies.

## Run it

```bash
cd /Users/gobinath/Documents/AI/AI-Engineer && python3 -m http.server 8090
```

Then open http://localhost:8090. Your progress is saved in the browser (localStorage).

## Structure

| File | What it holds |
|---|---|
| `index.html` | The page shell. It loads every script. Bump `?v=N` after edits so browsers reload. |
| `css/style.css` | The dark theme, lesson layout and responsive rules |
| `js/app.js` | The router (dashboard, lesson, roadmap, glossary), the stepper, quizzes, progress and streak |
| `js/runner.js` | The in-browser Python runner: Pyodide in a Web Worker, editable cells, plots, Stop, friendly error hints |
| `js/exercises.js`, `js/exercises2.js` | Auto-checked exercises: `{ task, starter, check }` per day, where `check` is Python asserts. The first file covers Phase 1; the second covers ML, deep learning and transformers. |
| `js/viz.js` | 30 animated, interactive SVG widgets (`VIZ.name(box, opts, color)`) |
| `js/curriculum/phase1..6.js` | Lesson data, one phase per file |

### Lesson data format

```js
{ day, title, goal, tags, project?, steps: [{ t, p, a /*analogy*/, code, viz: { type, ...opts }, cap }],
  practice, quiz: [{ q, o: [], a, why }], interview, terms: [[term, def]], resources: [[name, url]] }
```

## Status (v1, 2026-12-12)

- [x] App shell, progress tracking, streak, keyboard arrows (← →)
- [x] All 90 days written: 328 baby steps, 161 of them with an animated visual
- [x] 30 widgets: layers, flow, cards, boxes, list, machine, vector, dot, matmul, tangent, chain, gd, softmax, normal, regression, classify, overfit, kmeans, confusion, tree, neuron, activation, network, optim, conv, embed, tokens, attention, sampling, ladder
- [x] Quizzes, interview drills, glossary (83 terms), resource links
- [x] Smoke test: every step of every day renders with no JS errors

## Design (v2, 2026-12-12)

The redesign follows Anthropic's frontend-design skill.

- **Concept:** the 90 days are a trail map you climb. The dashboard hero is that map: it draws itself once on load, puts a "You are here" marker on your current day, and plants a summit flag at "Job-ready".
- **Palette:**
  - lichen paper `#E8EDE4` and slate ink `#1E2B2F`
  - teal `#0F6E6E` for actions and sun yellow `#F2B134` for "you are here" and rewards
  - a dark board `#1B2540` behind the visuals
  - phase colors run like elevation bands: `#4F7F3A`, `#2F7D6D`, `#2C6E8F`, `#4A5AA8`, `#7A4FA0`, `#8C3B6E`
- **Type:** Bricolage Grotesque for headings and Atkinson Hyperlegible for body text. Both load from Google Fonts and fall back to system fonts offline.
- **Motion:** only two moments: the trail drawing on load, and a flag going up when you mark a day done. Reduced-motion settings are respected.
- **Already tried:** a dark theme with identical cards (v1), which read as a generic template.

## Next build phases

1. ~~**Run Python in the browser.**~~ Done. 53 code steps are runnable, and **34 exercises are auto-checked**: Days 2–5, 8–11, 16, 18, 20, 21, 24–26, 29, 31, 32, 36–39, 41, 43–45, 47, 50, 53, 54, 57–60. Every checker was tested with a correct answer (it passes) and the starter code (it fails with a hint).
   - Ideas for later: exercises for Phase 5, such as cosine top-k search (Day 67), recall@k (Day 69) and eval confidence intervals (Day 74).
2. ~~**More depth in Phases 4 to 6.**~~ Done. Every step in Phases 4–6 now has a visual (232 of 328 steps overall). `js/viz2.js` adds 11 widgets:
   - `bpe`, a step-by-step BPE merge animator
   - `qkv`, a 6-stage self-attention walkthrough
   - `lora`, a rank slider with parameter counts
   - `kvcache`, generation with and without the cache
   - `rag`, live retrieval with top-k and a chunk-context toggle
   - `agent`, a trace replayer with a guardrail example
   - `evals`, pass/fail grids with confidence intervals
   - `residual`, `scaling`, `stream` and `gpumem`
3. ~~**Spaced repetition.**~~ Done. `js/review.js` adds the `#/review` page, a nav badge and a dashboard card. Every quiz question and glossary term from a finished day becomes a card (136 in total). Cards move through Leitner boxes with intervals of 1, 3, 7, 14, 30 and 60 days; a miss drops a card to box 1 and repeats it once at the end of the round. Sessions are capped at 20 cards. Practice rounds don't change the schedule. Reviewing counts toward the streak. Data is stored as `state.rev[id] = {b, due}` and `state.revDays`.
4. ~~**Notes and project tracker.**~~ Done. `js/notebook.js`: every lesson has an autosaving "My notes" box. Project days have a status control (Not started, Building, Shipped) plus GitHub and demo links, which must start with https://. Days 84–86 share one capstone project. The `#/notebook` page shows a 12-project board, a progress meter, searchable notes, and a "Copy as Markdown" portfolio list. Data is stored as `state.notes[day]` and `state.proj[day] = {status, repo, demo}`.
5. ~~**Interview mode.**~~ Done. The question bank lives in `js/interview-data.js`: all 30 lesson drills plus 8 extras, each with a 5–6 point "strong answer covers" checklist.
   - `js/interview.js`, `#/interview`: pick a round (mixed, ML, LLMs, apps/design, behavioural) and a length (3, 5 or 8). Each question gets 15 s to think plus a 2-minute countdown ring (5 minutes for design questions). You tick the points you covered to get a score. History is stored in `state.iv.hist`; the latest score per question in `state.iv.best`, and anything under 60% is offered as a "weak answer" retry.
   - `#/interview/board`: an SVG whiteboard with 16 component types. Drag boxes, connect them with animated arrows, rename and delete. It has a 30-minute clock, an interviewer checklist, and reference designs for RAG, customer support and an eval pipeline. Boards are saved per prompt in `state.boards`.
6. ~~**Polish.**~~ Done.
   - **Dark theme:** the toggle sits in the top bar; with no choice saved, the app follows the system setting. Every surface uses CSS variables, overridden under `:root[data-theme=dark]`, and the trail SVG uses `style="fill:var(--…)"`. An inline script in `<head>` applies the saved theme before first paint. The choice is stored in `ai90-theme`.
   - **Backup, restore and reset** on the Notebook page. A backup is `{app:'ai90', version:1, exported, data}`; restore validates the file and asks before replacing anything.
   - **Installable offline app:** `manifest.webmanifest`, `icons/` (generated with Pillow), and `sw.js`. App files load network-first with the cache as the offline fallback (`ignoreSearch`, so the `?v=` versions don't matter). Fonts and Pyodide from jsDelivr are cache-first, so Python works offline once it has run once. Bump `SHELL` in `sw.js` when adding new app files.
   - **Mobile:** the top bar switches to a logo row plus a full-width menu below 820px.
