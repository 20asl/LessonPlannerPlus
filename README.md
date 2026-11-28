# Lesson Planner+

AI-assisted English planning for **Year 6**, built on the **National Curriculum for England**.
Describe a unit, get a lesson-by-lesson sequence, then generate ready-to-teach lesson plans in a click.

## What it does

- **Unit planning (medium-term):** give a topic, text type, class text and lesson count. You get a coherent
  sequence (immersion → analysis → grammar in context → plan → draft → edit → final outcome).
- **Lesson planning (short-term):** each lesson has a learning objective, "I can…" success criteria, key
  vocabulary, teacher subject knowledge and misconceptions, timed phases (teacher / pupils), an original model text
  (WAGOLL), support / core / greater depth, SEND and EAL adaptations, a hinge question, an exit ticket and resources.
- **Curriculum-locked:** all 91 Year 6 English objectives (Upper KS2 programme of study plus Appendix 1 and 2) are
  stored with stable codes (`GP-02`, `RC-11`…). The AI can only reference these, and any invented code is dropped.
- **Class-aware:** a short class profile (attainment, SEND, EAL, interests, lesson length) shapes every plan.
- **Reflection loop:** mark a lesson as taught ("too hard", "ran out of time", notes) and later lessons in the
  unit are adapted to it.
- **Edit and rewrite:** edit any section inline, or ask for a rewrite ("more drama", "45 minutes").
- **Coverage tracker:** see which objectives are planned, taught or not yet covered.
- **Export:** print or save as PDF, or download a `.doc` that opens in Word.

## Getting started

Requires Node.js 20+ and an Anthropic API key.

```bash
npm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY
npm run dev                  # open http://localhost:3000
```

Optional settings in `.env.local`:

| Variable | Default | Notes |
|---|---|---|
| `LESSON_PLANNER_MODEL` | `claude-opus-5-5` | Claude model used for planning |
| `LESSON_PLANNER_EFFORT` | `medium` | `low` is faster; `high` is more thorough but slower |

A unit takes about a minute to plan, and each lesson about a minute to write.

## Data and privacy

- Plans and the class profile are stored **in your browser only** (localStorage). Use **My class → Download
  backup** regularly, or to move to another computer.
- The class profile and unit details are sent to the Anthropic API to generate plans. **Don't include pupils'
  names or identifying details.** The app tells the model never to invent or use them.

## Project layout

```
app/                     Next.js pages and API routes
  api/units/route.ts     POST: plan a unit
  api/lessons/route.ts   POST: write or rewrite one lesson
src/lib/curriculum.ts    Year 6 English objectives (the source of truth)
src/lib/schemas.ts       Zod schemas for AI output and API requests
src/lib/prompts.ts       System prompt (cached) and per-request prompts
src/lib/claude.ts        Claude API call with structured output
src/lib/storage.ts       Local-first storage (swap for a database later)
tests/                   Unit tests (npm test)
```

## Roadmap ideas

- Year-long overview: suggest units across the three terms to cover every objective
- Resource generation: slides, worksheets, word mats
- Regenerate a single section instead of the whole lesson
- Upload the school's planning template and house style
- Accounts and cloud sync, then other year groups, other subjects and a whole-school coverage view for subject leads

## Licence notes

Curriculum content: contains public sector information licensed under the
[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)
(DfE, *National Curriculum in England: English programmes of study*).
