// The user's own iCloud (private CloudKit database), through Apple's CloudKit JS. Records: see CloudSync.swift.
import {CONFIG} from "./config.js";
const ZONE = {zoneName: "DecaStep"}, SRC = "https://cdn.apple-cloudkit.com/ck/2/cloudkit.js";
export const ready = () => !!CONFIG.apiToken || !!window.CloudKit?.fake;

export function cloud({onUser, onData, onStatus}) {
  let ck, db, token, timer, sending = false, again = false, live = false;
  const tags = new Map(), out = new Map();                       // out: name → {json|null, mod}, not sent yet
  const name = e => e?.ckErrorCode || e?.serverErrorCode || e?._ckErrorCode || "";
  const auth = e => /AUTH|NOT_AUTHENTICATED/.test(name(e)), denied = e => name(e) === "ACCESS_DENIED" || /private db access disabled/i.test(e?.reason || e?._reason || "");
  const fail = e => { if (denied(e)) onStatus("adp"); else if (auth(e)) { stop(); onUser(null) } else if (/ZONE_NOT_FOUND|UNKNOWN_ITEM/.test(name(e))) onStatus("nozone"); else onStatus("offline", name(e)) };
  const stop = () => { live = false; clearInterval(timer); token = null; tags.clear() };

  async function start(persist) {
    if (!window.CloudKit) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = SRC; s.onload = ok; s.onerror = () => no(Error("load")); document.head.append(s) });
    window.CloudKit.configure({containers: [{containerIdentifier: CONFIG.container, environment: CONFIG.environment,
      apiTokenAuth: {apiToken: CONFIG.apiToken, persist, signInButton: {id: "apple-in", theme: "black"}, signOutButton: {id: "apple-out", theme: "white-with-outline"}}}]});
    ck = window.CloudKit.getDefaultContainer(); db = ck.privateCloudDatabase;
    const u = await ck.setUpAuth();
    const inn = async u => { live = true; onUser(u); ck.whenUserSignsOut().then(() => { stop(); out.clear(); onUser(null); ck.whenUserSignsIn().then(inn, fail) }, () => {}); await pull(true); clearInterval(timer); timer = setInterval(() => { if (!document.hidden) sync() }, 10000) };
    if (u) await inn(u); else { onUser(null); ck.whenUserSignsIn().then(inn, fail) }
  }

  async function pull(first) {
    try {
      const put = {}; let more = true;
      while (more) {
        const r = await db.fetchRecordZoneChanges({zoneID: ZONE, ...(token ? {syncToken: token} : {})});
        if (r.hasErrors) throw r.errors[0];
        const z = r.zones[0]; if (z.serverErrorCode || z.ckErrorCode) throw z;
        for (const x of z.records || []) {
          const n = x.recordName, mine = out.get(n);
          if (x.deleted) { tags.delete(n); if (!mine) put[n] = null; continue }
          tags.set(n, x.recordChangeTag); const mod = +(x.fields?.mod?.value ?? 0);
          if (mine && mine.mod > mod) continue; out.delete(n);   // the newest change wins
          try { put[n] = JSON.parse(x.fields.json.value) } catch {}
        }
        token = z.syncToken; more = z.moreComing;
      }
      if (first || Object.keys(put).length) onData(put, first);
      if (!out.size) onStatus("ok"); return true;
    } catch (e) { fail(e); return false }
  }

  async function push() {
    if (sending) { again = true; return } if (!out.size || !live) return;
    sending = true; onStatus("saving");
    try {
      const all = [...out].slice(0, 150), del = all.filter(([, v]) => v.json === null), put = all.filter(([, v]) => v.json !== null); let clash = false;
      if (put.length) {
        const r = await db.saveRecords(put.map(([n, v]) => ({recordName: n, recordType: "Item", ...(tags.has(n) ? {recordChangeTag: tags.get(n)} : {}),
          fields: {kind: {value: n[0]}, json: {value: v.json}, mod: {value: v.mod}, dev: {value: "web"}}})), {zoneID: ZONE});
        for (const x of r.records || []) { if (x.serverErrorCode || !x.recordChangeTag) continue; tags.set(x.recordName, x.recordChangeTag); const v = all.find(a => a[0] === x.recordName)?.[1]; if (out.get(x.recordName) === v) out.delete(x.recordName) }
        for (const e of r.errors || []) { if (/CONFLICT|EXISTS/.test(name(e))) clash = true; else throw e }
      }
      const gone = del.filter(([n]) => tags.has(n)); del.forEach(([n, v]) => { if (!tags.has(n) && out.get(n) === v) out.delete(n) });
      if (gone.length) { const r = await db.deleteRecords(gone.map(([n]) => ({recordName: n, recordChangeTag: tags.get(n)})), {zoneID: ZONE}); for (const e of r.errors || []) if (/CONFLICT/.test(name(e))) clash = true; else if (!/NOT_FOUND|UNKNOWN/.test(name(e))) throw e; if (!clash) gone.forEach(([n, v]) => { tags.delete(n); if (out.get(n) === v) out.delete(n) }) }
      sending = false; if (clash) { if (!await pull()) return } if (out.size || again) { again = false; return push() } onStatus("ok");
    } catch (e) { sending = false; fail(e) }
  }
  const sync = async () => { if (!live) return; if (await pull() && out.size) await push() };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync() }); addEventListener("online", sync);
  addEventListener("beforeunload", e => { if (out.size) e.preventDefault() });
  return {start, sync, waiting: () => out.size,
    commit(ch) { const mod = Date.now(); for (const n in ch) out.set(n, {json: ch[n] === null ? null : JSON.stringify(ch[n]), mod}); push() }};
}
