// The Romanian text is the key, like in the iPhone app; the other languages are in lang/<code>.json (made by build_app.py).
export const LANGS = {en: "English", ro: "Română", de: "Deutsch", fr: "Français", es: "Español", ru: "Русский"};
let l = "ro", D = {t: {}, n: {}};
export const L = () => l;
export async function setLang(x) { l = LANGS[x] ? x : "en"; D = await (await fetch(new URL(`lang/${l}.json?v=1`, import.meta.url))).json() }
export const T = k => D.t[k] ?? k;
export const F = (k, ...a) => { let i = 0; return T(k).replace(/%@/g, () => a[i++] ?? "") };
/** „3 notițe”: [one, few (Russian), many] */
export const N = (n, k) => { const f = D.n[k] || [k, k, k]; let w; if (l === "ru") { const a = n % 10, b = n % 100; w = a === 1 && b !== 11 ? f[0] : a > 1 && a < 5 && !(b > 11 && b < 15) ? f[1] : f[2] } else w = l === "fr" && n === 0 || n === 1 ? f[0] : f[2]; return `${n} ${l === "ro" && n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? "de " : ""}${w}` };
