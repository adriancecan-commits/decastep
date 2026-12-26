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
    pth="".join(f'<li><b>{e(lab(i))}</b> {e(v[k])}</li>' for i,v in G[0][1].items())
    btn="".join(f'<button type="button" aria-pressed="{"true" if n==0 else "false"}">{e(b[k])}</button>' for n,(b,_) in enumerate(G))
    gc=("#476255","#535D6C","#8A5A44"); hours=("07:00","09:00","11:00","13:30","15:30","18:00"); base=((2,7),(2,4),(3,5))
    order=[(1,0),(0,1),(0,0),(2,0),(2,1),(1,1)]
    tasks="".join(f'<button type="button" aria-pressed="false" data-g="{g}" style="--g:{gc[g]}"><time>{h}</time><i></i><span>{e((G[g][1][0] if n==0 else D2[g])[k])}</span></button>' for h,(g,n) in zip(hours,order))
    ofs=S["of"][k]
    res="".join(f'<div data-a="{a}" data-b="{b}" style="--g:{gc[g]};--v:{a/b:.3f}"><b>{e(G[g][1][1][k])}</b><span>{e(ofs.format(a=a,b=b))}</span><em></em></div>' for g,(a,b) in enumerate(base))
    imps="".join(f'<li style="--i:{i}" data-ok="{t("imp")}">{x}</li>' for i,x in enumerate(["TickTick","Todoist","Google Tasks","Notion","Evernote","CSV"]))
    tr=[e(x[k]) for x in TREE]
    data=json.dumps({"lang":l,"goals":[{i:v[k] for i,v in g.items()} for _,g in G],"today":S["today"][k],"next":S["next"][k],"of":ofs,"won":S["won"][k],"type":P[k]},ensure_ascii=False).replace("<","\\u003c")
    f3="".join(f"<div><dt>{e(F[i][0][k])}</dt><dd>{e(F[i][1][k])}</dd></div>" for i in (0,1,5))
    ft=lambda i:f"<h3>{e(F[i][0][k])}</h3><p>{e(F[i][1][k])}</p>"
    scr="".join(f'<article data-i="{i}"><h2>{t(h)}</h2><p>{t(q)}</p><img src="/assets/{im}.webp" width="640" height="1369" alt="{t(al)}" loading="lazy"></article>' for i,(h,q,im,al) in enumerate((("s1h","s1p","timeline","alt_t"),("s2h","s2p","year","alt_y"),("s3h","s3p","plan","alt_p"))))
    dev="".join(f'<img src="/assets/{im}.webp" width="640" height="1369" alt="" loading="lazy"{" class=on" if i==0 else ""}>' for i,im in enumerate(("timeline","year","plan")))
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
<meta name="theme-color" content="#0B0D10">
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
<link rel="stylesheet" href="/assets/site.css?v=5">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#demo">{t("skip")}</a>
<header class="top">
<a class="brand" href="{path(l)}"><img src="/assets/icon-180.png" width="36" height="36" alt="">
<span>DecaStep</span></a>
<nav><a href="#plan">{t("n_plan")}</a><a href="#pricing">{t("n_price")}</a><a href="#support">{t("sh")}</a></nav>
<details class="lang"><summary aria-label="{t("lang")}: {NAMES[l]}"><span class="full">{NAMES[l]}</span><span class="code">{l.upper()}</span></summary><div>{langs}</div></details>
<a class="login" href="/app/?lang={l}">{t("login")}</a>
<a class="get" href="{APP}">{t("get")}</a>
</header>
<main id="main">
<section class="climb"><div class="stage">
<canvas aria-hidden="true"></canvas>
<div class="intro"><h1><span>{t("h1a")}</span> <span>{t("h1b")}</span></h1>
<p class="lead">{t("lead")}</p><a class="btn" href="{APP}">{t("cta")}</a><p class="req">{t("req")}</p></div>
<div class="cap" aria-hidden="true"><div class="yr"></div><div class="what"></div></div>
<div class="goals" role="group" aria-labelledby="pick"><p id="pick">{t("pick")}</p><div>{btn}</div></div>
<ol class="path" aria-live="polite">{pth}</ol>
<p class="hint" aria-hidden="true">{t("hint")}</p>
</div></section>
<section class="demo" id="demo">
<div><h2>{t("dh")}</h2><p class="p">{t("dp")}</p><button type="button" class="again">{t("again")}</button></div>
<div class="play"><div class="today"><h3>{t("today")}</h3>{tasks}</div><div class="res" aria-live="polite">{res}</div></div>
</section>
<section class="walk" id="plan"><div>{scr}</div><div class="hold" aria-hidden="true"><div class="dev">{dev}</div></div></section>
<section class="quick"><h2>{t("qh")}</h2><p class="p">{t("qp")}</p>
<p class="sr">{e(" ".join(x for x,_ in P[k][0]))}</p><div class="type" aria-hidden="true"></div><div class="chips" aria-hidden="true"></div></section>
<section class="more"><div class="trio">
<div class="lock"><div class="vis" aria-hidden="true"><div class="clock">9:41</div><div class="act"><strong>{e(G[0][1][0][k])}</strong><output>24:59</output><small>{t("left")}</small><em></em></div></div>{ft(2)}</div>
<div class="nest"><div class="vis" aria-hidden="true"><div>{tr[0]}<div>{tr[1]}<div>{tr[2]}</div></div></div></div>{ft(3)}</div>
<div class="bring"><div class="vis" aria-hidden="true"><ul style="list-style:none;margin:0;padding:0">{imps}</ul></div>{ft(4)}</div>
</div><dl class="rest">{f3}</dl></section>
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
<script type="application/json" id="data">{data}</script>
<script type="module" src="/assets/site.js?v=4"></script>
</body>
</html>
'''
for v in S: assert len(S[v])==6,v
for k,l in enumerate(L):
    d=OUT if l=="en" else os.path.join(OUT,l); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,"index.html"),"w").write(page(k,l))
os.makedirs(OUT+"/assets",exist_ok=True)
open(OUT+"/assets/site.css","w").write(css)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),"site.js"),OUT+"/assets/site.js")
open(OUT+"/sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{BASE.rstrip('/')}{path(l)}</loc></url>" for l in L)+f"<url><loc>{BASE}privacy.html</loc></url></urlset>\n")
open(OUT+"/robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n")
