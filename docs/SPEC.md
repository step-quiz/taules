# SPEC — taules

Audience: a Claude (or a developer) with no context. The user approved the idea on 2026-12-25; the choices below are the agent's, except
where it says so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

Lesson 1.2 of the 1r textbook is «Les taules, per fi enteses», and afterwards there is nowhere to practise them: the tool of the adapted
material (`pi`) is only for looking them up. What was promised to the user, and he accepted: three minutes; only the products that the
student fails or finds hard; spaced out once he knows them; when he is stuck, **which one he can lean on** (7 · 8 is 7 · 7 and 7 more); no
clock in sight; also backwards (56 = ? · ?), which is what simplifying and factorising need; and the progress of the 36 products in a code
of about 50 characters, because the school Chromebooks are wiped every night.

## 2. What the student sees

- **Home:** «Comença», his own multiplication table, where **a product appears only when he knows it** (box 4 or 5), and the code.
- **Question:** one at a time, own keypad. Three forms, by how well he knows the product: 7 · 8 = ? · 7 · ? = 56 · 56 = ? · ?. The next one
  comes when he presses Enter; the previous result stays in a line at the top.
- **Mistake or «No ho sé»:** first, what to lean on («Recolza't en 7 · 7 i suma-hi 7»); second, how much that is («7 · 7 fa 49. Ara suma-hi 7»)
  and the rows of dots, with the known part in grey. He always ends by writing the right answer himself. The result is never shown.
- **End:** after three minutes of work, never in the middle of a question, or when nothing is left. The products that cost him today, with
  their results.

## 3. The scheduler (`js/motor/planificador.js`)

The 36 facts are a · b with 2 ≤ a ≤ b ≤ 9. Each one lives in a box from 0 to 5 and comes back after 0, 1, 2, 4, 8 or 16 days.

| Answer | Seen before | First time |
|---|---|---|
| right, quick, no hint | up one box, once a day at most | box 3 |
| right but slow | stays (box 1 at least) | box 1 |
| wrong, or with a hint | box 1 if it was in 3 or more; otherwise box 0 | box 0 |

- **Slow** is personal: more than twice the student's own pace, between 5 and 12 seconds. The time of a question counts up to 30 s.
- **Inside a session**, a failed fact returns after 3 questions and, if it goes well, once more after 6. It ends the day in box 1.
- **What comes next:** a failed fact whose turn has come; then what is due, lowest box first, most overdue first; then a new one, from easy
  to hard (tables of 2, 5, 3, 4, 9, 6, 8, 7), unless 4 failed ones are waiting or 8 have failed today; then whatever is waiting. If there is
  nothing, the session ends.
- 12, 16, 18, 24 and 36 have two factorisations: they are never asked as «? · ?».

`tests/motor.test.js` simulates three students with a memory model for 90 days. With these numbers the first sessions fill the three
minutes, all the facts have appeared by session 5–10, and later sessions get shorter. **It is a sanity check, not evidence about real
students.** Run it with `--taula` after changing any constant.

## 4. The hints (`js/motor/pistes.js`)

For x · y it lists every way of leaning on another product: one row more, one row less (from 10 · y for the 9), the double, half of 10 · y for
the 5. It picks the one whose base this student knows best and, if they tie, the shortest calculation.

## 5. The code (`js/motor/codi.js`)

Of each fact only the box and the days left matter: 38 states. 36 digits in base 38, plus 13 bits for the day (since 2026-09-01) and 15
check bits: 218 bits, 44 characters in base 32, in groups of four. The alphabet has no I, L, O or U; the reader accepts lower case, spaces,
and O, I and L typed by mistake. Any single changed character is detected (tested).

## 6. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- No text or hint contains the result of the question.
- A session never lasts more than three and a half minutes of work.
- With the browser wiped, the code gives back the same boxes and the same dates.
