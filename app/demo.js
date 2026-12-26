// Example data for „demo” and for the tests; nothing leaves the page.
import {newNote as N, newFolder as F, newGoal as G, today, addDays, monthEnd} from "./core.js";
export function demo(T) {
  const d = n => addDays(today(), n), y = +today().slice(0, 4) + 1, S = {t: {}, d: {}, g: {}, m: {premium: true, planStart: `${y - 1}-12-01`, planYear: y + 9, tags: [], hiddenGoals: [], settled: true}};
  const g = (id, parent, title, o) => { S.g[id] = G({id, parent, title, start: d(-4), ...o}) }, f = (id, name, o) => { S.d[id] = F({id, name, ...o}) }, n = (title, o) => { const t = N({title, ...o}); if (t.time) t.reminder = true; S.t[t.id] = t };
  g("root", "", T("Viziunea mea"), {kind: "root", note: T("Liber financiar, sănătos și prezent pentru familie, cu o muncă de care sunt mândru.")});
  [["f", "Familie"], ["c", "Carieră"], ["s", "Sănătate"], ["b", "Bani"]].forEach(([i, t], k) => g("b" + i, "root", T(t), {kind: "branch", order: k + 1}));
  const R = (id, p, t, due, o) => g(id, p, T(t), {due, ...o});
  R("cl", "bc", "Primii 5 clienți", monthEnd(y, 6)); R("si", "bc", "Site-ul e online", monthEnd(y, 3)); R("an", "bc", "Primul angajat", monthEnd(y + 1, 9)); R("st", "bc", "Lansez studioul de design", `${y + 4}-12-31`); R("so", "bc", "Studio propriu, 10 oameni", `${y + 9}-12-31`);
  R("se", "bs", "Semimaraton", monthEnd(y, 9)); R("ma", "bs", "Alerg un maraton", `${y + 1}-12-31`);
  R("av", "bf", "Strâng avansul", monthEnd(y, 11), {numStart: 0, numTarget: 40000, unit: "€", values: [{date: d(-10), value: "8000", num: 8000}]}); R("ca", "bf", "Cumpăr casa la mare", `${y + 5}-12-31`);
  R("fo", "bb", "Fond pentru 6 luni", monthEnd(y, 12), {dueExact: true, numStart: 0, numTarget: 8000, unit: "€", values: [{date: d(-5), value: "3200", num: 3200}]}); R("ap", "bb", "Primul apartament închiriat", `${y + 3}-12-31`);
  f("studio", T("Studio de design"), {icon: "🎨", goal: "cl", order: 1}); f("cli", T("Clienți"), {parent: "studio", order: 1}); f("anna", "Anna", {parent: "cli", kind: "persoana"}); f("brand", T("Brand și site"), {parent: "studio", order: 2, goal: "si"});
  f("casa", T("Casă și familie"), {icon: "🏡", goal: "bf", order: 2}); f("it", T("Vacanța în Italia"), {parent: "casa"}); f("san", T("Sănătate"), {icon: "🏃", goal: "bs", order: 3}); f("mar", T("Antrenament maraton"), {parent: "san", goal: "se"}); f("bani", T("Bani"), {icon: "💶", goal: "bb", order: 4});
  n(T("Alergare de dimineață, 8 km"), {date: d(0), time: "07:00", duration: 50, dosar: "mar", done: true}); n(T("Trimite oferta către Anna"), {date: d(0), time: "09:00", duration: 30, dosar: "cli", done: true, tags: [T("ofertă")]});
  n(T("Alege culorile brandului"), {date: d(0), time: "11:00", duration: 60, dosar: "brand", priority: 2, note: T("Aleg paleta finală și export setul de logo-uri."), subtasks: [["Compară cele trei palete", true], ["Verifică contrastul pe mobil", true], ["Exportă logo-ul în SVG și PNG", false]].map(([t, x], i) => ({id: "s" + i, title: T(t), done: x}))});
  n(T("Prânz cu familia"), {date: d(0), time: "13:00", duration: 60, dosar: "casa"}); n(T("Sună la bancă pentru credit"), {date: d(0), time: "15:30", duration: 20, dosar: "casa", goal: "av", priority: 1}); n(T("Planifică săptămâna"), {date: d(0)});
  n(T("Reînnoire pașaport"), {date: d(-1), dosar: "it", priority: 1}); n(T("Alergare lungă, 18 km"), {date: d(1), time: "07:00", duration: 110, dosar: "mar"}); n(T("Factura pentru proiectul din martie"), {date: d(1), time: "10:00", dosar: "cli"}); n(T("Revino cu un mesaj despre logo"), {date: d(2), time: "10:00", dosar: "anna"});
  n(T("Buget lunar"), {date: d(3), time: "18:00", duration: 45, dosar: "bani", repeat: {freq: "monthly", interval: 1, goOn: true, mday: +d(3).slice(8)}}); n(T("Studiu de caz pentru portofoliu"), {date: d(1), time: "16:00", duration: 90, dosar: "brand"});
  n(T("Alege numele studioului"), {dosar: "studio"}); n(T("Model de contract"), {dosar: "cli", done: true}); n(T("Listă de hoteluri în Florența"), {dosar: "it"}); n(T("Pantofi noi de alergare"), {dosar: "mar"}); n(T("Cumpără un caiet"), {});
  return S;
}
