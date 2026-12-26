// The rules of DecaStep, the same as in the iPhone app (Store, Recurrence, PlanIndex, PlanYears, FolderGoals).
// Pure functions over a state S = {t: notes, d: folders, g: goals, m: shared settings}; no DOM, tested with node.
export const pad = n => String(n).padStart(2, "0");
let nowFn = () => new Date();
export const setNow = f => { nowFn = f };
export const now = () => nowFn();
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(now());
export const parts = s => s.split("-").map(Number);
export const num = s => { const [y, m, d] = parts(s); return Math.round(Date.UTC(y, m - 1, d) / 864e5) };
export const fromNum = n => new Date(n * 864e5).toISOString().slice(0, 10);
export const addDays = (s, n) => fromNum(num(s) + n);
export const daysBetween = (a, b) => num(b) - num(a);
export const dow = s => new Date(num(s) * 864e5).getUTCDay();
export const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const addMonths = (s, n) => { let [y, m, d] = parts(s); m += n; while (m > 12) { m -= 12; y++ } while (m < 1) { m += 12; y-- } return `${y}-${pad(m)}-${pad(Math.min(d, daysIn(y, m)))}` };
export const monthEnd = (y, m) => `${y}-${pad(m)}-${pad(daysIn(y, m))}`;
export const toMin = t => { if (!t) return null; const [h, m] = t.split(":").map(Number); return h * 60 + m };
export const fromMin = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const isoNow = () => now().toISOString().replace(/\.\d+Z$/, "Z");
export const localDay = s => !s ? "" : s.length <= 10 ? s : isNaN(new Date(s)) ? s.slice(0, 10) : ymd(new Date(s));
export const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 4294967295).toString(36);
export const monday = s => addDays(s, -((dow(s) + 6) % 7));

// ---- new things, with the fields the iPhone writes
export const newNote = o => ({ id: uid("t_"), title: "", note: "", priority: 0, tags: [], subtasks: [], reminder: false, done: false, history: [], live: false, alarm: false, created: isoNow(), src: "web", moved: 0, attachments: [], voice: false, ...o });
export const newFolder = o => ({ id: uid("d_"), name: "", kind: "proiect", archived: false, pinned: false, sections: [], created: isoNow(), src: "web", ...o });
export const newGoal = o => ({ id: uid("g_"), parent: "root", kind: "node", title: "", note: "", metric: "", status: "todo", priority: 0, order: 999, src: "web", values: [], ...o });

// ---- repeat
const BY = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
export const CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
export function nextOcc(date, r) {
  if (!r) return null;
  const iv = Math.max(1, r.interval ?? 1); let d;
  if (r.freq === "daily") d = addDays(date, iv);
  else if (r.freq === "weekly") {
    const days = (r.byday || []).map(x => BY[x.slice(-2)]).filter(x => x !== undefined);
    if (!days.length) d = addDays(date, 7 * iv);
    else {
      const start = (dow(date) + 6) % 7;
      for (let i = 1; i <= 7 * iv + 7; i++) { const c = addDays(date, i), wk = Math.floor((i + start) / 7); if (days.includes(dow(c)) && (iv === 1 || wk % iv === 0)) { d = c; break } }
      d ??= addDays(date, 7 * iv);
    }
  } else if (r.freq === "monthly") {
    let [y, m, dd] = parts(date); dd = r.mday ?? dd; m += iv; while (m > 12) { m -= 12; y++ }
    d = `${y}-${pad(m)}-${pad(Math.min(dd, daysIn(y, m)))}`;
  } else if (r.freq === "yearly") {
    let [y, m, dd] = parts(date); y += iv; if (m === 2 && dd >= 28 && r.mday === 29) dd = 29;
    d = `${y}-${pad(m)}-${pad(Math.min(dd, daysIn(y, m)))}`;
  } else return null;
  return r.until && d > r.until ? null : d;
}
export const withMonthDay = t => { const r = t.repeat; if (!r || r.mday != null || !t.date) return t; if (r.freq === "monthly" || (r.freq === "yearly" && t.date.endsWith("-02-29"))) return { ...t, repeat: { ...r, mday: parts(t.date)[2] } }; return t };
export const goesOn = r => r?.goOn === true || r?.fromDone === true;
const occMemo = new Map();
export function occursOn(t, day) {
  const r = t.repeat; if (!r || !t.date || day <= t.date || r.fromDone) return false;
  const left = r.count != null ? r.count - (t.history || []).length - 1 : Infinity; if (left <= 0) return false;
  const k = t.id + t.date + JSON.stringify(r) + (t.history || []).length;
  if (occMemo.size > 3000) occMemo.clear();
  let e = occMemo.get(k); if (!e) occMemo.set(k, e = { set: new Set(), last: t.date, end: false });
  for (let i = 0; !e.end && e.last < day && i < 5000; i++) { if (e.set.size >= left) { e.end = true; break } const n = nextOcc(e.last, r); if (n) { e.set.add(n); e.last = n } else e.end = true }
  return e.set.has(day);
}
export function nextAfterDone(t, occ) {
  let r = t.repeat; if (!r) return null; if (r.count != null && t.history.length >= r.count) return null;
  const t0 = today();
  if (r.fromDone) { r = { ...r, byday: null, mday: null }; return nextOcc(t0, r) ?? (r.until ? null : addDays(t0, 1)) }
  let n = nextOcc(t.date ?? occ, r); while (n && (n <= occ || n < t0 || (t.skips || []).includes(n))) n = nextOcc(n, r); return n;
}
export function pin(t) { const r = t.repeat; if (!r || !t.date) return r; const x = { ...r }; if (x.freq === "weekly" && !(x.byday || []).length) x.byday = [CODES[dow(t.date)]]; if (x.freq === "monthly" && x.mday == null) x.mday = parts(t.date)[2]; return x }
export function stopped(t, day) {
  const t0 = today(), n = { ...t, done: true, doneAt: isoNow(), live: false }, d = day ?? t.date;
  if (d) n.date = d < t0 ? d : t0; n.history = (t.history || []).filter(x => x <= t0 && x !== n.date); return n;
}
/** what a tick does to the notes: {id: note | null} */
export function tick(S, id, day) {
  const t = S.t[id], out = {};
  if (!t.done && t.serie) {
    const s = S.t[t.serie];
    if (s && !s.deleted && s.repeat && !s.done && !goesOn(s.repeat)) {
      const n = stopped(s, t.date); out[s.id] = { ...n, title: t.title, note: t.note, subtasks: t.subtasks, time: t.time, attachments: [...s.attachments, ...t.attachments] }; out[id] = null; return out;
    }
  }
  const hist = t.history || [];
  if (t.repeat && day && hist.includes(day) && t.date !== day) {          // untick an earlier day of a repeating note
    out[id] = { ...t, history: hist.filter(x => x !== day), done: false, doneAt: undefined, date: t.done || day < (t.date ?? "9") ? day : t.date }; return out;
  }
  if (t.repeat && !t.done && !goesOn(t.repeat)) out[id] = stopped(t, day);
  else if (t.repeat && !t.done) {
    const occ = day ?? t.date ?? today(), n = { ...t, history: [...hist, occ] }, x = nextAfterDone(n, occ);
    out[id] = x ? { ...n, date: x } : { ...n, done: true, doneAt: isoNow(), live: false };
  } else out[id] = { ...t, done: !t.done, doneAt: t.done ? undefined : isoNow(), live: t.done ? t.live : false };
  return out;
}
/** move to a day (and hour); one occurrence of a repeating note moves the whole note, like on the iPhone */
export function moved(t, day, time) {
  const n = { ...t, repeat: pin(t) }; if (day > (t.date ?? "")) n.moved = (t.moved || 0) + 1;
  if (t.date && n.repeat && t.date !== day) n.history = (t.history || []).filter(x => x !== t.date);
  n.date = day; if (time !== undefined) { n.time = time || undefined; if (time && !t.time) n.reminder = true; if (!time) n.reminder = false } return n;
}

// ---- lists
export const live = S => Object.values(S.t).filter(t => !t.deleted);
const byTime = (a, b) => (a.time || "") < (b.time || "") ? -1 : (a.time || "") > (b.time || "") ? 1 : (b.priority || 0) - (a.priority || 0) || (a.created < b.created ? -1 : 1);
export function onDay(S, day) {
  const out = [];
  for (const t of live(S)) {
    if (t.date === day) out.push({ ...t, _day: day });
    else if (!t.done && !(t.skips || []).includes(day) && occursOn(t, day)) out.push({ ...t, _day: day, _virtual: true });
    if (t.repeat && (t.history || []).includes(day) && t.date !== day) out.push({ ...t, _day: day, done: true, _virtual: true });
  }
  return out.sort(byTime);
}
export const overdue = S => { const d = today(); return live(S).filter(t => !t.done && t.date && t.date < d).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : byTime(a, b)) };
export const inboxId = S => Object.values(S.d).find(d => d.kind === "inbox")?.id;
const folderOf = (S, t) => t.dosar && S.d[t.dosar] && S.d[t.dosar].kind !== "inbox" ? t.dosar : null;
export const notesOf = (S, did) => live(S).filter(t => folderOf(S, t) === (did || null)).sort((a, b) => a.done - b.done || (a.order != null) !== (b.order != null) && (a.order != null ? -1 : 1) || (a.order ?? 0) - (b.order ?? 0) || ((a.date || "9") < (b.date || "9") ? -1 : (a.date || "9") > (b.date || "9") ? 1 : byTime(a, b)));
export const kids = (S, id) => Object.values(S.d).filter(d => (d.parent && S.d[d.parent] ? d.parent : null) === (id || null) && !d.archived && d.kind !== "inbox").sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
export const level = (S, id) => { let n = 1, c = S.d[id]?.parent, k = 0; while (c && S.d[c] && k++ < 50) { n++; c = S.d[c].parent } return n };
export const height = (S, id, k = 0) => k > 50 ? 1 : 1 + Math.max(0, ...Object.values(S.d).filter(d => d.parent === id).map(d => height(S, d.id, k + 1)));
export const tree = (S, id) => { const out = [id]; for (let i = 0; i < out.length; i++) for (const d of Object.values(S.d)) if (d.parent === out[i] && !out.includes(d.id)) out.push(d.id); return out };
export const canMove = (S, id, under) => under ? !tree(S, id).includes(under) && level(S, under) + height(S, id) <= 3 : height(S, id) <= 3;
export const fpath = (S, id) => { const o = []; let k = 0; while (id && S.d[id] && k++ < 10) { o.unshift(S.d[id]); id = S.d[id].parent } return o };
export const mentions = s => [...(s || "").matchAll(/(^|[\s(,;])@(\p{L}[\p{L}\d_-]{1,30})/gu)].map(m => m[2]);

// ---- the folder decides the goal
export const gkids = (S, id) => Object.values(S.g).filter(g => g.parent === id && g.id !== "root" && g.kind !== "year").sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
export const gsub = (S, id) => { const o = [id]; for (let i = 0; i < o.length; i++) for (const k of gkids(S, o[i])) if (!o.includes(k.id)) o.push(k.id); return o };
export const gpath = (S, id) => { const o = []; let k = 0; while (id && id !== "root" && S.g[id] && k++ < 20) { o.unshift(S.g[id]); id = S.g[id].parent } return o };
export function folderGoal(S, did) {
  let d = S.d[did], f = null, n = 0; if (!d || d.kind === "inbox") return null;
  while (d && n++ < 10) { if (d.goal && S.g[d.goal]) { if (f && f !== d.goal) break; f = d.goal } d = d.parent && S.d[d.parent] }
  return f;
}
export function fitGoal(S, goal, did) {
  if (!did || !S.d[did] || S.d[did].kind === "inbox") return goal;
  const f = folderGoal(S, did); if (f) return goal && gsub(S, f).includes(goal) ? goal : f;
  return S.m.settled === false ? goal : undefined;
}
/** notes whose goal does not follow their folder → the corrected ones */
export function align(S) {
  const out = {}, memo = {};
  for (const t of live(S)) { const d = folderOf(S, t); if (!d) continue; const m = memo[d] ??= (() => { const f = folderGoal(S, d); return { f, set: f && new Set(gsub(S, f)) } })();
    const want = m.f ? (t.goal && m.set.has(t.goal) ? t.goal : m.f) : S.m.settled === false ? t.goal : undefined;
    if ((t.goal || undefined) !== want) out[t.id] = { ...t, goal: want } }
  return out;
}

// ---- the 10-year plan
export const branches = S => gkids(S, "root").filter(g => !(S.m.hiddenGoals || []).includes(g.id));
export const domainOf = (S, id) => gpath(S, id)[0];
const numNow = g => [...(g.values || [])].reverse().find(v => v.num != null)?.num ?? g.numStart;
export { numNow };
export function plan(S) {
  const day = today(), own = {}, memo = {}, paces = {};
  for (const t of live(S)) if (t.goal) (own[t.goal] ??= []).push(t);
  const P = {
    own: id => own[id] || [], steps: id => gsub(S, id).flatMap(x => own[x] || []),
    count(id) { const a = P.steps(id).filter(t => t.done || !t.repeat); return [a.filter(t => t.done).length, a.length] },
    open: ts => ts.filter(t => !t.done).sort((a, b) => { const x = (a.date || "9999") + (a.time || "99"), y = (b.date || "9999") + (b.time || "99"); return x < y ? -1 : x > y ? 1 : a.created < b.created ? -1 : 1 }),
    progress(id, k = 0) {
      if (id in memo) return memo[id]; const g = S.g[id]; if (!g || k > 20) return 0; let v;
      if (g.status === "done") v = 1;
      else if (g.numTarget != null) { const s = g.numStart ?? 0, n = numNow(g) ?? s; v = g.numTarget === s ? +(n >= g.numTarget) : Math.max(0, Math.min(1, (n - s) / (g.numTarget - s))) }
      else { const p = gkids(S, id).filter(x => x.status !== "gap").map(x => P.progress(x.id, k + 1)), m = P.own(id).filter(t => t.done || !t.repeat); if (m.length) p.push(m.filter(t => t.done).length / m.length); v = p.length ? p.reduce((a, b) => a + b, 0) / p.length : 0 }
      return memo[id] = v;
    },
    percent(id) { const v = P.progress(id); return v <= 0 ? 0 : v >= 1 ? 100 : Math.min(99, Math.max(1, Math.round(v * 100))) },
    measurable: id => S.g[id]?.numTarget != null || gkids(S, id).some(x => x.status !== "gap") || P.own(id).some(t => t.done || !t.repeat),
    start: g => g.start || P.steps(g.id).map(t => localDay(t.created)).filter(Boolean).sort()[0],
    pace(g) { return paces[g.id] ??= (() => {
      if (g.status === "done") return { k: "done" }; const ms = P.measurable(g.id); if (!g.due) return { k: ms ? "far" : "empty" };
      if (g.due < day) return { k: "overdue", late: true, n: daysBetween(g.due, day) }; if (!ms) return { k: "empty" };
      if (g.numTarget == null && +g.due.slice(0, 4) > +day.slice(0, 4) + 1) return { k: "far" };
      const s = P.start(g); if (!s || s >= g.due) return { k: "ok" };
      const total = daysBetween(s, g.due), late = (Math.max(0, Math.min(1, daysBetween(s, day) / total)) - P.progress(g.id)) * total;
      return late >= Math.max(14, total * .05) ? { k: "behind", late: true, n: Math.round(late) } : { k: "ok" } })() },
  };
  P.results = branches(S).flatMap(b => gsub(S, b.id).slice(1).map(x => S.g[x])).filter(g => g.status !== "gap");
  const st = S.m.planStart || day, y0 = +st.slice(0, 4) + (+st.slice(5, 7) >= 11 ? 1 : 0), yN = S.m.planYear || +st.slice(0, 4) + 10;
  const ys = new Set(); for (let y = Math.min(y0, yN); y <= yN; y++) ys.add(y); P.results.forEach(g => g.due && ys.add(+g.due.slice(0, 4))); P.years = [...ys].sort();
  P.inYear = y => P.results.filter(g => (g.due ? +g.due.slice(0, 4) : null) === y).map((g, i) => [dueHasMonth(g) ? g.due : "9", i, g]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]).map(x => x[2]);
  return P;
}
export const dueHasMonth = g => !!g.due && (!g.due.endsWith("-12-31") || g.dueExact === true);
/** what is written by itself on a goal: when it was added, finished, first put off */
export function stamp(g, old) {
  const x = { ...g }; if (!old && !x.start) x.start = today();
  if (x.status === "done") { if (old?.status !== "done" || !x.doneAt) x.doneAt = today() } else delete x.doneAt;
  if (!x.due) { delete x.due0; delete x.dueExact } else if (old?.due && x.due > old.due && !x.due0) x.due0 = old.due;
  if (x.due0 && x.due && x.due <= x.due0) delete x.due0; return x;
}

// ---- limits (free / Premium), the same numbers as on the iPhone
export const LIM = { free: { folders: 9, notes: 99, goals: 10, domains: 5 }, premium: { folders: 299, notes: 999, goals: 299, domains: 29 } };
export function over(S, what, folder) {
  const L = LIM[S.m.premium ? "premium" : "free"];
  if (what === "notes") return live(S).filter(t => !t.done && folderOf(S, t) === (folder || null)).length >= L.notes;
  if (what === "folders") return kids(S, null).length >= L.folders;
  if (what === "domains") return gkids(S, "root").length >= L.domains;
  return Object.values(S.g).filter(g => g.kind !== "year" && g.id !== "root" && g.parent && g.parent !== "root").length >= L.goals;
}
