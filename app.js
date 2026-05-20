const RELATIONSHIPS = [
  "Complementary",
  "Supplementary",
  "Vertical",
  "Corresponding",
  "Alternate Interior",
  "Alternate Exterior"
];

const EXPLANATIONS = {
  Complementary: "Complementary angles add to 90 degrees. Look for a right angle split into two pieces.",
  Supplementary: "Supplementary angles add to 180 degrees. A linear pair on a straight line is the classic clue.",
  Vertical: "Vertical angles sit opposite each other when two lines intersect, and their measures are equal.",
  Corresponding: "Corresponding angles occupy the same relative position at two intersections of a transversal.",
  "Alternate Interior": "Alternate interior angles are between the parallel lines and on opposite sides of the transversal.",
  "Alternate Exterior": "Alternate exterior angles are outside the parallel lines and on opposite sides of the transversal."
};

const state = {
  roundLength: 16,
  questionIndex: 0,
  score: 0,
  streak: 0,
  attempts: 0,
  correctParts: 0,
  current: null,
  relationshipAnswered: false,
  measureAnswered: false,
  sessionRows: []
};

const els = {
  studentName: document.querySelector("#studentName"),
  roundLength: document.querySelector("#roundLength"),
  startBtn: document.querySelector("#startBtn"),
  animateBtn: document.querySelector("#animateBtn"),
  score: document.querySelector("#score"),
  streak: document.querySelector("#streak"),
  questionCount: document.querySelector("#questionCount"),
  accuracy: document.querySelector("#accuracy"),
  standardTag: document.querySelector("#standardTag"),
  diagramTitle: document.querySelector("#diagramTitle"),
  diagramDesc: document.querySelector("#diagramDesc"),
  diagramLayer: document.querySelector("#diagramLayer"),
  promptTitle: document.querySelector("#promptTitle"),
  promptText: document.querySelector("#promptText"),
  choiceGrid: document.querySelector("#choiceGrid"),
  relationshipBlock: document.querySelector("#relationshipBlock"),
  relationshipStep: document.querySelector("#relationshipStep"),
  measureStep: document.querySelector("#measureStep"),
  measureBlock: document.querySelector("#measureBlock"),
  measureInput: document.querySelector("#measureInput"),
  submitMeasureBtn: document.querySelector("#submitMeasureBtn"),
  feedback: document.querySelector("#feedback"),
  hintBtn: document.querySelector("#hintBtn"),
  nextBtn: document.querySelector("#nextBtn"),
  resetResultsBtn: document.querySelector("#resetResultsBtn"),
  resultsBody: document.querySelector("#resultsBody")
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sample(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function makeQuestion(type = sample(RELATIONSHIPS)) {
  if (type === "Complementary") {
    const known = randInt(18, 72);
    return {
      type,
      standard: "7.G.B.5",
      diagram: "complementary",
      known,
      answer: 90 - known,
      title: "Split the right angle",
      prompt: `Angle A is ${known}\u00b0. Identify the relationship, then find angle B.`,
      hint: "The small square marks 90\u00b0. Both pieces together fill that right angle."
    };
  }

  if (type === "Supplementary") {
    const known = randInt(42, 138);
    return {
      type,
      standard: "7.G.B.5",
      diagram: "supplementary",
      known,
      answer: 180 - known,
      title: "Linear pair challenge",
      prompt: `Angle A is ${known}\u00b0. The two highlighted angles form a straight line. Find angle B.`,
      hint: "A straight line measures 180\u00b0. Subtract the known angle."
    };
  }

  if (type === "Vertical") {
    const known = randInt(35, 145);
    return {
      type,
      standard: "7.G.B.5",
      diagram: "vertical",
      known,
      answer: known,
      title: "Opposite at the intersection",
      prompt: `Angle A is ${known}\u00b0. The highlighted angle across the vertex is angle B.`,
      hint: "Opposite angles made by intersecting lines match exactly."
    };
  }

  const known = randInt(38, 142);
  const titles = {
    Corresponding: "Same position, new intersection",
    "Alternate Interior": "Inside and across",
    "Alternate Exterior": "Outside and across"
  };
  return {
    type,
    standard: "8.G.A.5 connection",
    diagram: "parallel",
    known,
    answer: known,
    title: titles[type],
    prompt: `The parallel lines stay the same distance apart while the transversal crosses them. Angle A is ${known}\u00b0. Find angle B.`,
    hint: EXPLANATIONS[type]
  };
}

function buildChoices(correct) {
  const distractors = shuffle(RELATIONSHIPS.filter(item => item !== correct)).slice(0, 3);
  return shuffle([correct, ...distractors]);
}

function svgEl(name, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  return el;
}

function line(x1, y1, x2, y2, className) {
  return svgEl("line", { x1, y1, x2, y2, class: className });
}

function animatedHorizontalLine(x1, x2, fromY, toY, className) {
  const node = line(x1, toY, x2, toY, className);
  const y1Animation = svgEl("animate", {
    attributeName: "y1",
    from: fromY,
    to: toY,
    dur: "850ms",
    fill: "freeze"
  });
  const y2Animation = svgEl("animate", {
    attributeName: "y2",
    from: fromY,
    to: toY,
    dur: "850ms",
    fill: "freeze"
  });
  node.append(y1Animation, y2Animation);
  return node;
}

function ray(cx, cy, length, deg, className) {
  const end = polar(cx, cy, length, deg);
  return line(cx, cy, end.x, end.y, className);
}

function text(x, y, value, className = "angle-label") {
  const node = svgEl("text", { x, y, class: className, "text-anchor": "middle" });
  node.textContent = value;
  return node;
}

function arcPath(cx, cy, radius, startDeg, endDeg) {
  const points = [];
  const span = endDeg - startDeg;
  const steps = Math.max(8, Math.ceil(Math.abs(span) / 5));

  for (let i = 0; i <= steps; i += 1) {
    const deg = startDeg + (span * i) / steps;
    points.push(polar(cx, cy, radius, deg));
  }

  return points.map((point, index) => {
    const command = index === 0 ? "M" : "L";
    return `${command} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ");
}

function polar(cx, cy, radius, deg) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad)
  };
}

function arc(cx, cy, radius, startDeg, endDeg, className = "angle-arc pulse") {
  return svgEl("path", { d: arcPath(cx, cy, radius, startDeg, endDeg), class: className });
}

function clearDiagram() {
  els.diagramLayer.replaceChildren();
}

function drawDiagram(question) {
  clearDiagram();
  if (question.diagram === "complementary") drawComplementary(question);
  if (question.diagram === "supplementary") drawSupplementary(question);
  if (question.diagram === "vertical") drawVertical(question);
  if (question.diagram === "parallel") drawParallel(question);
}

function drawComplementary(question) {
  const g = els.diagramLayer;
  g.append(
    line(160, 365, 560, 365, "axis-line"),
    line(160, 365, 160, 95, "axis-line"),
    ray(160, 365, 335, question.known, "transversal fade-pop"),
    svgEl("rect", { x: 160, y: 325, width: 40, height: 40, class: "right-box fade-pop" }),
    arc(160, 365, 92, 0, question.known, "angle-arc pulse"),
    arc(160, 365, 125, question.known, 90, "angle-arc secondary pulse"),
    text(...labelPoint(160, 365, 120, question.known / 2), `A = ${question.known}\u00b0`),
    text(...labelPoint(160, 365, 155, (question.known + 90) / 2), "B = ?"),
    text(445, 428, "90\u00b0 total", "math-label")
  );
}

function drawSupplementary(question) {
  const g = els.diagramLayer;
  g.append(
    line(105, 290, 615, 290, "axis-line"),
    ray(360, 290, 245, question.known, "transversal fade-pop"),
    arc(360, 290, 88, 0, question.known, "angle-arc pulse"),
    arc(360, 290, 125, question.known, 180, "angle-arc secondary pulse"),
    text(...labelPoint(360, 290, 116, question.known / 2), `A = ${question.known}\u00b0`),
    text(...labelPoint(360, 290, 156, (question.known + 180) / 2), "B = ?"),
    text(360, 342, "straight line = 180\u00b0", "math-label")
  );
}

function drawVertical(question) {
  const g = els.diagramLayer;
  g.append(
    line(130, 390, 590, 105, "axis-line"),
    line(130, 105, 590, 390, "axis-line"),
    arc(360, 248, 78, 34, 146, "angle-arc pulse"),
    arc(360, 248, 112, 214, 326, "angle-arc secondary pulse"),
    text(360, 145, `A = ${question.known}\u00b0`),
    text(360, 382, "B = ?"),
    text(360, 255, "opposite angles", "math-label")
  );
}

function drawParallel(question) {
  const g = els.diagramLayer;
  const topY = 208;
  const bottomY = 292;
  const geometry = parallelGeometry(question, topY, bottomY);

  g.append(
    line(geometry.transversalStart.x, geometry.transversalStart.y, geometry.transversalEnd.x, geometry.transversalEnd.y, "transversal fade-pop"),
    animatedHorizontalLine(105, 615, 250, topY, "parallel-line"),
    animatedHorizontalLine(105, 615, 250, bottomY, "parallel-line"),
    line(105, 250, 615, 250, "helper-line fade-pop"),
    text(360, 121, "parallel lines move apart evenly", "diagram-note")
  );

  const [arcA, arcB] = geometry.arcs;
  g.append(
    arc(...arcA, "angle-arc pulse"),
    arc(...arcB, "angle-arc secondary pulse"),
    text(geometry.aLabel[0], geometry.aLabel[1], `A = ${question.known}\u00b0`),
    text(geometry.bLabel[0], geometry.bLabel[1], "B = ?")
  );
}

function labelPoint(cx, cy, radius, deg) {
  const point = polar(cx, cy, radius, deg);
  return [point.x, point.y];
}

function parallelGeometry(question, topY, bottomY) {
  const knownIsAcute = question.known <= 90;
  const transversalAngle = knownIsAcute ? 180 - question.known : question.known;
  const rad = (transversalAngle * Math.PI) / 180;
  const topIntersection = { x: 330, y: topY };
  const bottomIntersection = {
    x: topIntersection.x + (bottomY - topY) * (-Math.cos(rad) / Math.sin(rad)),
    y: bottomY
  };
  const unit = { x: Math.cos(rad), y: -Math.sin(rad) };
  const center = {
    x: (topIntersection.x + bottomIntersection.x) / 2,
    y: (topIntersection.y + bottomIntersection.y) / 2
  };
  const length = 205;
  const transversalStart = {
    x: center.x + unit.x * length,
    y: center.y + unit.y * length
  };
  const transversalEnd = {
    x: center.x - unit.x * length,
    y: center.y - unit.y * length
  };

  const sectors = parallelSectors(transversalAngle);
  const pair = parallelPair(question.type, knownIsAcute, sectors);
  const a = sectorAt(topIntersection, pair.top);
  const b = sectorAt(bottomIntersection, pair.bottom);

  return {
    transversalStart,
    transversalEnd,
    arcs: [a.arc, b.arc],
    aLabel: a.label,
    bLabel: b.label
  };
}

function parallelSectors(transversalAngle) {
  return {
    upperLeft: [transversalAngle, 180],
    upperRight: [0, transversalAngle],
    lowerLeft: [180, transversalAngle + 180],
    lowerRight: [transversalAngle + 180, 360]
  };
}

function parallelPair(type, knownIsAcute, sectors) {
  if (type === "Corresponding") {
    return knownIsAcute
      ? { top: sectors.upperLeft, bottom: sectors.upperLeft }
      : { top: sectors.upperRight, bottom: sectors.upperRight };
  }

  if (type === "Alternate Interior") {
    return knownIsAcute
      ? { top: sectors.lowerRight, bottom: sectors.upperLeft }
      : { top: sectors.lowerLeft, bottom: sectors.upperRight };
  }

  return knownIsAcute
    ? { top: sectors.upperLeft, bottom: sectors.lowerRight }
    : { top: sectors.upperRight, bottom: sectors.lowerLeft };
}

function sectorAt(intersection, sector) {
  const [start, end] = sector;
  const mid = (start + end) / 2;
  return {
    arc: [intersection.x, intersection.y, 50, start, end],
    label: labelPoint(intersection.x, intersection.y, 86, mid)
  };
}

function renderChoices() {
  els.choiceGrid.replaceChildren();
  buildChoices(state.current.type).forEach(choice => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = choice;
    btn.addEventListener("click", () => answerRelationship(choice, btn));
    els.choiceGrid.append(btn);
  });
}

function startRound() {
  state.roundLength = Number(els.roundLength.value);
  state.questionIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.attempts = 0;
  state.correctParts = 0;
  state.sessionRows = [];
  els.nextBtn.disabled = true;
  nextQuestion();
  updateScoreboard();
}

function nextQuestion() {
  if (state.questionIndex >= state.roundLength) {
    finishRound();
    return;
  }

  const forcedOrder = RELATIONSHIPS[state.questionIndex % RELATIONSHIPS.length];
  state.current = makeQuestion(forcedOrder);
  state.relationshipAnswered = false;
  state.measureAnswered = false;
  state.questionIndex += 1;

  els.standardTag.textContent = state.current.standard;
  els.diagramTitle.textContent = state.current.title;
  els.diagramDesc.textContent = state.current.prompt;
  els.promptTitle.textContent = state.current.title;
  els.promptText.textContent = state.current.prompt;
  els.measureInput.value = "";
  els.measureInput.disabled = true;
  els.submitMeasureBtn.disabled = true;
  els.nextBtn.disabled = true;
  els.nextBtn.textContent = state.questionIndex >= state.roundLength ? "Finish" : "Next";
  updateStepState("relationship");
  setFeedback("Step 1: choose the angle relationship. Step 2 unlocks after you answer.", "");
  renderChoices();
  drawDiagram(state.current);
  updateScoreboard();
}

function answerRelationship(choice, btn) {
  if (state.relationshipAnswered) return;
  state.relationshipAnswered = true;
  state.attempts += 1;

  const correct = choice === state.current.type;
  if (correct) {
    addPoints(10);
    state.correctParts += 1;
    btn.classList.add("correct");
    setFeedback(`Correct: ${EXPLANATIONS[state.current.type]}`, "good");
  } else {
    btn.classList.add("incorrect");
    state.streak = 0;
    [...els.choiceGrid.children].forEach(child => {
      if (child.textContent === state.current.type) child.classList.add("correct");
    });
    setFeedback(`Not quite. This is ${state.current.type}: ${EXPLANATIONS[state.current.type]}`, "bad");
  }

  [...els.choiceGrid.children].forEach(child => child.disabled = true);
  els.measureInput.disabled = false;
  els.submitMeasureBtn.disabled = false;
  els.measureInput.focus();
  updateStepState("measure");
  updateScoreboard();
  maybeEnableNext();
}

function answerMeasure() {
  if (!state.current || state.measureAnswered) return;
  const value = Number(els.measureInput.value);
  if (!Number.isFinite(value) || els.measureInput.value.trim() === "") {
    setFeedback("Enter a degree measure before checking.", "warn");
    return;
  }

  state.measureAnswered = true;
  state.attempts += 1;
  const correct = Math.abs(value - state.current.answer) <= 0.01;

  if (correct) {
    addPoints(10 + Math.min(state.streak * 2, 10));
    state.correctParts += 1;
    state.streak += 1;
    setFeedback(`Yes. Angle B is ${state.current.answer}\u00b0. ${EXPLANATIONS[state.current.type]}`, "good");
  } else {
    state.streak = 0;
    setFeedback(`Close look: angle B is ${state.current.answer}\u00b0. ${state.current.hint}`, "bad");
  }

  els.measureInput.disabled = true;
  els.submitMeasureBtn.disabled = true;
  updateStepState("done");
  updateScoreboard();
  maybeEnableNext();
}

function addPoints(points) {
  state.score += points;
}

function maybeEnableNext() {
  els.nextBtn.disabled = !(state.relationshipAnswered && state.measureAnswered);
}

function setFeedback(message, kind) {
  els.feedback.textContent = message;
  els.feedback.className = `feedback ${kind}`.trim();
}

function updateScoreboard() {
  els.score.textContent = state.score;
  els.streak.textContent = state.streak;
  els.questionCount.textContent = `${Math.min(state.questionIndex, state.roundLength)}/${state.roundLength}`;
  els.accuracy.textContent = state.attempts ? `${Math.round((state.correctParts / state.attempts) * 100)}%` : "--";
}

function updateStepState(step) {
  els.relationshipStep.className = "";
  els.measureStep.className = "";
  els.relationshipBlock.classList.toggle("active-step", step === "relationship");
  els.measureBlock.classList.toggle("locked-step", step === "relationship");
  els.measureBlock.classList.toggle("active-step", step === "measure");

  if (step === "relationship") {
    els.relationshipStep.classList.add("active");
  }

  if (step === "measure") {
    els.relationshipStep.classList.add("done");
    els.measureStep.classList.add("active");
  }

  if (step === "done") {
    els.relationshipStep.classList.add("done");
    els.measureStep.classList.add("done");
    els.measureBlock.classList.remove("active-step");
  }
}

function finishRound() {
  const student = els.studentName.value.trim() || "Anonymous";
  const accuracy = state.attempts ? Math.round((state.correctParts / state.attempts) * 100) : 0;
  const result = {
    student,
    score: state.score,
    accuracy,
    roundLength: state.roundLength,
    date: new Date().toLocaleString()
  };
  const results = loadResults();
  results.unshift(result);
  localStorage.setItem("angleQuestResults", JSON.stringify(results.slice(0, 80)));
  renderResults();
  els.promptTitle.textContent = "Round complete";
  els.promptText.textContent = `${student} scored ${state.score} with ${accuracy}% accuracy. Start another round when ready.`;
  setFeedback("Results saved on this device. This is ready for a local SQL save hook when you connect the backend.", "good");
  els.nextBtn.disabled = true;
}

function loadResults() {
  try {
    return JSON.parse(localStorage.getItem("angleQuestResults") || "[]");
  } catch {
    return [];
  }
}

function renderResults() {
  const results = loadResults();
  els.resultsBody.replaceChildren();
  if (!results.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No completed rounds yet.";
    row.append(cell);
    els.resultsBody.append(row);
    return;
  }

  results.forEach(result => {
    const row = document.createElement("tr");
    [result.student, result.score, `${result.accuracy}%`, result.roundLength, result.date].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });
    els.resultsBody.append(row);
  });
}

function resetResults() {
  localStorage.removeItem("angleQuestResults");
  renderResults();
  setFeedback("Stored class results cleared on this device.", "warn");
}

function replayAnimation() {
  if (!state.current) return;
  drawDiagram(state.current);
}

els.startBtn.addEventListener("click", startRound);
els.nextBtn.addEventListener("click", nextQuestion);
els.submitMeasureBtn.addEventListener("click", answerMeasure);
els.measureInput.addEventListener("keydown", event => {
  if (event.key === "Enter") answerMeasure();
});
els.hintBtn.addEventListener("click", () => {
  if (!state.current) {
    setFeedback("Start a round and I'll give hints tied to the diagram.", "warn");
    return;
  }
  setFeedback(state.current.hint, "warn");
});
els.animateBtn.addEventListener("click", replayAnimation);
els.resetResultsBtn.addEventListener("click", resetResults);

renderResults();
drawDiagram(makeQuestion("Corresponding"));
