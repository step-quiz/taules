# taules

Static site (`taules.step-quiz.net`): the multiplication tables, three minutes a day. It asks only the products that the student gets
wrong or finds slow, and spaces them out once he knows them. For 1r d'ESO, and for whoever still struggles later. Catalan UI.

**Status: prototype, complete from start to end.** The user has approved the idea, not yet this design. What is left: `docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what the site does and why, the scheduler, the hints, the code |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/planificador.js` | the 36 facts, spaced repetition, what to ask now and how |
| `js/motor/pistes.js` | which known product the student can lean on |
| `js/motor/codi.js` | the whole progress in 44 characters |
| `js/motor/atzar.js` | seeded random numbers |
| `js/ui/textos.js` | every string a student sees |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/app.js` | controller: home, session, end |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours, common layout, what is only of this site |
| `tools/versio.py`, `tools/un_fitxer.py` | `?v=` of CSS and JS; everything in one HTML, to show it as an artifact |

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                  # engine, repository rules, ?v=
node tests/motor.test.js --taula       # the simulated students, week by week
python3 tests/navegador/prova.py       # a whole session in Chrome (needs Playwright)
```

Storage: `taules:v1:estat` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
