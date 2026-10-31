# Angle Quest

Angle Quest is a portable Grade 7 geometry game for practicing:

- complementary angles
- supplementary angles
- vertical angles
- corresponding angles
- alternate interior angles
- alternate exterior angles
- missing-angle reasoning from Common Core 7.G.B.5, with an 8.G.A.5 transversal connection

The app is intentionally built as plain HTML, CSS, and JavaScript. Open `index.html` in a browser to run it. No build step, student accounts, or paid service is required.

## Classroom Use

1. Open `index.html`.
2. Enter a student name or team name.
3. Choose the round length.
4. Students identify the angle relationship, then solve the missing measure.
5. Review the class results table on the same device.

Results are stored in `localStorage` on the same device for now. For your classroom setup, the next upgrade is to send completed answers and round summaries to your local SQL server.

## Database Upgrade Path

If you want to use SQL later, keep the browser game as the frontend and add a backend endpoint such as:

```text
POST /api/results
GET /api/results
```

Recommended table shape:

```sql
CREATE TABLE angle_results (
  id INTEGER PRIMARY KEY,
  student_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  accuracy INTEGER NOT NULL,
  round_length INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
```

The current `finishRound()` function in `app.js` is the place to add that API call. If you also want item-level reporting, add a second table for individual answers and record each relationship attempt plus each missing-angle attempt.

## Reusing GitHub Material Safely

The gameplay and diagrams here are original, so the app is safe to modify for class use. If you bring in code from GitHub:

- Prefer projects with explicit MIT, Apache-2.0, BSD, or similarly permissive licenses.
- Treat repositories with no license as inspiration only.
- Use libraries like JSXGraph or CindyJS when you need a larger geometry engine.
- Avoid copying full lessons or worksheets unless their license clearly allows modification and classroom redistribution.

## Privacy and security

Names or aliases and results are saved in localStorage on the current device. Use aliases and clear results before sharing the device; no server receives the results. See [SECURITY.md](SECURITY.md).
