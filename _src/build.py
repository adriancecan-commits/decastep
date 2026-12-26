import os,sys,json,html,shutil
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from strings import *
OUT=sys.argv[1]; APP="https://apps.apple.com/app/id6849960491"; BASE="https://decastep.com/"
MAIL="decastep.support@gmail.com"; EULA="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
e=html.escape
def path(l): return "/" if l=="en" else f"/{l}/"
def mix(a,b,t): return "#%02X%02X%02X"%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
sl,pi,sa,gr=map(rgb,("#383D4E","#2F4B40","#B8AB90","#E4E7EA"))
def col(i):
    if i==0: return '#FFFFFF'
    t=(i-1)/9 if i else 0
    return mix(sl,pi,t*2) if t<=.5 else mix(pi,sa,(t-.5)*2)
def off(i): return mix(gr,rgb(col(i)),.17)
def txt(i): return "#14161A" if i>=9 or i==0 else "#fff"
css=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"site.css")).read()
def page(k,l):
    t=lambda x:e(S[x][k],quote=True)
    alt="".join(f'<link rel="alternate" hreflang="{m}" href="{BASE.rstrip("/")}{path(m)}">\n' for m in L)+f'<link rel="alternate" hreflang="x-default" href="{BASE}">'
    lab=lambda i:S["today"][k] if i==0 else str(2026+i)
    g0=G[0][1]
    stairs="".join(f'<li style="--i:{i};--c:{col(i)};--t:{txt(i)};--off:{off(i)}"{" class=on" if i in g0 else ""}><b>'+(e(lab(0)) if i==0 else f'<i class="cc" style="font-style:normal">20</i>{26+i}')+f'</b><span>{e(g0[i][k]) if i in g0 else ""}</span></li>' for i in range(11))
    pth="".join(f'<li><b>{e(lab(i))}</b>{e(v[k])}</li>' for i,v in g0.items())
    btn="".join(f'<button type="button" aria-pressed="{"true" if n==0 else "false"}">{e(b[k])}</button>' for n,(b,_) in enumerate(G))
    data=json.dumps([{i:v[k] for i,v in g.items()} for _,g in G],ensure_ascii=False)
    feats="".join(f"<dt>{e(a[k])}</dt><dd>{e(b[k])}</dd>" for a,b in F)
    faq="".join(f"<details><summary>{e(a[k])}</summary><p>{e(b[k])}</p></details>" for a,b in Q)
    langs="".join(f'<a href="{path(m)}" lang="{m}" hreflang="{m}"{" aria-current=page" if m==l else ""}>{NAMES[m]}</a>' for m in L)
    img=lambda f,a,lazy=True:f'<figure><img src="/assets/{f}.webp" width="640" height="1365" alt="{t(a)}"{" loading=lazy" if lazy else ""}></figure>'
    row=lambda r,a,b:f"<tr><th scope=row>{t(r)}</th><td>{a}</td><td>{b}</td></tr>"
    ld=json.dumps({"@context":"https://schema.org","@type":"SoftwareApplication","name":"DecaStep","operatingSystem":"iOS 17.0+","applicationCategory":"ProductivityApplication","url":BASE.rstrip("/")+path(l),"downloadUrl":APP,"image":BASE+"assets/icon-180.png","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"author":{"@type":"Person","name":"Andrian Cecan"}},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t("title")}</title>
<meta name="description" content="{t("desc")}">
<meta name="apple-itunes-app" content="app-id=6849960491">
<meta name="theme-color" content="#E4E7EA">
<link rel="canonical" href="{BASE.rstrip("/")}{path(l)}">
{alt}
<link rel="icon" href="/assets/icon-64.png" sizes="64x64" type="image/png">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<meta property="og:type" content="website">
<meta property="og:title" content="{t("title")}">
<meta property="og:description" content="{t("desc")}">
<meta property="og:url" content="{BASE.rstrip("/")}{path(l)}">
<meta property="og:image" content="{BASE}assets/share.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#main">{t("skip")}</a>
<header class="top">
<a class="brand" href="{path(l)}"><img src="/assets/icon-180.png" width="38" height="38" alt="">DecaStep</a>
<nav><a href="#plan">{t("n_plan")}</a><a href="#pricing">{t("n_price")}</a><a href="#support">{t("sh")}</a></nav>
<details class="lang"><summary aria-label="{t("lang")}: {NAMES[l]}">{NAMES[l]}</summary><div>{langs}</div></details>
</header>
<main id="main">
<section class="hero">
<div class="pitch">
<h1><span>{t("h1a")}</span><span>{t("h1b")}</span></h1>
<p class="lead">{t("lead")}</p>
<a class="btn" href="{APP}">{t("cta")}</a>
<p class="req">{t("req")}</p>
<div class="goals" role="group" aria-labelledby="pick"><p id="pick">{t("pick")}</p><div>{btn}</div></div>
<ol class="path">{pth}</ol>
</div>
<ol class="stairs">{stairs}</ol>
</section>
<div class="slabs" id="plan">
<section class="slab s1"><div class="txt"><h2>{t("s1h")}</h2><p>{t("s1p")}</p></div>{img("timeline","alt_t")}</section>
<section class="slab s2"><div class="txt"><h2>{t("s2h")}</h2><p>{t("s2p")}</p></div>{img("year","alt_y")}</section>
<section class="slab s3"><div class="txt"><h2>{t("s3h")}</h2><p>{t("s3p")}</p></div>{img("plan","alt_p")}</section>
</div>
<section class="notes">
<div class="pair">{img("note","alt_n")}{img("folders","alt_f")}</div>
<div class="words"><h2>{t("nh")}</h2><p class="sub">{t("np")}</p><dl>{feats}</dl></div>
</section>
<section class="priv"><h2>{t("ph")}</h2><p>{t("pp")}</p><a href="/privacy.html">{t("pl")}</a></section>
<section class="price" id="pricing">
<div><h2>{t("prh")}</h2><p>{t("prp")}</p><p class="fine">{t("prn")}</p></div>
<table><thead><tr><td></td><th scope="col">{t("free")}</th><th scope="col">Premium</th></tr></thead>
<tbody>{row("r1",9,299)}{row("r2",99,999)}{row("r3",10,299)}{row("r4",5,29)}{row("r5","0 $" if l!="en" else "$0",t("price"))}</tbody></table>
</section>
<section class="support" id="support">
<div><h2>{t("sh")}</h2><p>{t("sp")}</p><p><a class="mail" href="mailto:{MAIL}">{MAIL}</a></p></div>
<div>{faq}</div>
</section>
<section class="end"><div><h2>{t("eh")}</h2><a class="btn" href="{APP}">{t("cta")}</a></div>
<div class="qr"><img src="/assets/qr.svg" width="132" height="132" alt="" loading="lazy"><p>{t("qr")}</p></div></section>
</main>
<footer><span>© 2026 Andrian Cecan, {t("place")}</span><a href="/privacy.html">{t("privacy")}</a><a href="{EULA}">{t("terms")}</a><a href="mailto:{MAIL}">{MAIL}</a></footer>
<script>
(()=>{{const G={data},T={json.dumps(S["today"][k],ensure_ascii=False)},s=[...document.querySelectorAll(".stairs li")],p=document.querySelector(".path"),b=[...document.querySelectorAll(".goals button")];
b.forEach((x,n)=>x.onclick=()=>{{b.forEach(y=>y.setAttribute("aria-pressed",y===x));
s.forEach((li,i)=>{{li.classList.toggle("on",i in G[n]);li.lastChild.textContent=G[n][i]||""}});
p.replaceChildren(...Object.entries(G[n]).map(([i,v])=>{{const li=document.createElement("li"),y=document.createElement("b");y.textContent=+i?2026+ +i:T;li.append(y,v);return li}}))}});
const d=document.querySelector(".lang");document.addEventListener("click",ev=>{{if(!d.contains(ev.target))d.open=false}});document.addEventListener("keydown",ev=>{{if(ev.key==="Escape")d.open=false}})}})();
</script>
</body>
</html>
'''
for v in S: assert len(S[v])==6,v
for k,l in enumerate(L):
    d=OUT if l=="en" else os.path.join(OUT,l); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,"index.html"),"w").write(page(k,l))
os.makedirs(OUT+"/assets",exist_ok=True)
open(OUT+"/assets/site.css","w").write(css)
open(OUT+"/sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{BASE.rstrip('/')}{path(l)}</loc></url>" for l in L)+f"<url><loc>{BASE}privacy.html</loc></url></urlset>\n")
open(OUT+"/robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n")
