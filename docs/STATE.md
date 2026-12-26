# STATE — taules

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-25)

Prototype complete from start to end. **The user has not seen it yet; not published.**

| Part | State |
|---|---|
| Scheduler, hints, code (`js/motor/`) | done, 30 checks and a simulation |
| Home, session, end, storage, code in and out | done |
| Student texts | draft, not reviewed |

Verified in Chrome at 360 px with the CSP of `_headers` (`tests/navegador/prova.py`): 25 questions with mistakes and hints, the three forms, end,
code copied into a wiped browser, no console errors, no horizontal scroll. Not verified: a real phone or Chromebook, a screen reader, Safari,
any student. The constants of the scheduler come from the simulation, not from data.

## Decisions of the user (binding, 2026-12-25)

The idea as it is in `docs/SPEC.md` §1. Its own repository. Every project gets started now and other sessions finish them.

## Decisions of the agent (he can change any of them)

- Progress is kept in the browser **and** offered as a code. He was promised a question about this: see point 1.
- The table shows a product only from box 4; a half-filled cell means «on its way», a dashed one, «it is costing you».
- Products from 2 to 9 only: neither 1 nor 10.
- When nothing is due, the student cannot do more until the next day.
- No teacher view: the site does not report anything to anybody.

## What to do next, in order

1. **Show it to the user** (artifact made with `tools/un_fitxer.py`) and ask him, in one dialog: is the code useful, or is it enough that the
   progress lives in that computer?; can a student who has finished do more the same day?; should 1 and 10 be in?; is three minutes right?
   Done when he has tried a whole session and answered.
2. **Review of the texts**, sentence by sentence (`js/ui/textos.js`; skill `artifact-revisio`, type `frases`, with real numbers in the functions).
3. **Publish.** Repository `step-quiz/taules`, Cloudflare Pages without build command, `taules.step-quiz.net`. With his permission: a card in
   `ins/index.html` and a row in the profile README of the organisation.
4. **Try it for two weeks with one group** and look at the constants again with what he sees: do they finish early?, do the same products
   come back too often?, is anybody marked as slow because of typing?

Ideas for later, not approved: the squares and cubes that 3r and 4t need; divisions with remainder; a version for `a` (aula d'acollida),
where this needs almost no language.

## History

- **2026-12-25** — Prototype.
