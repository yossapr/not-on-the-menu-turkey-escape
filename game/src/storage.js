// The best score and furthest run, kept in localStorage when the browser allows it and in memory
// when it does not (a private window, blocked storage).
const KEY = 'not-on-the-menu.records.v1';
let memory = { best: 0, furthest: 0, escapes: 0, runs: 0 };

export function loadRecords() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) memory = { ...memory, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable: keep the in-memory records */
  }
  return { ...memory };
}

export function saveRun(score, metres, escaped) {
  const isBest = score > memory.best;
  memory = {
    best: Math.max(memory.best, score),
    furthest: Math.max(memory.furthest, metres),
    escapes: memory.escapes + (escaped ? 1 : 0),
    runs: memory.runs + 1,
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* storage unavailable */
  }
  return { ...memory, isBest };
}
