const D=JSON.parse(document.getElementById("data").textContent),$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=t=>t*t*(3-2*t);
const see=(els,f,o)=>{const io=new IntersectionObserver(es=>es.forEach(f),o);els.forEach(e=>io.observe(e))};

// language menu
const lang=$(".lang");addEventListener("click",e=>{if(!lang.contains(e.target))lang.open=false});addEventListener("keydown",e=>{if(e.key==="Escape")lang.open=false});

// the climb
const climb=$(".climb"),yr=$(".yr"),what=$(".what"),path=$(".path"),rel=new Intl.RelativeTimeFormat(D.lang,{numeric:"always"});
let goal=0,scene=null,shown="",s=-1;
const keys=()=>Object.keys(D.goals[goal]).map(Number);
function caption(n){
  const id=goal+"-"+n;if(id===shown)return;shown=id;const g=D.goals[goal],nx=keys().find(k=>k>n);
  const y=n?String(2026+n):D.today;yr.classList.toggle("w",y.length>4);yr.textContent=y;what.replaceChildren();
  const t=document.createElement("div");t.className="in";
  if(g[n])t.textContent=g[n];else if(nx){const m=document.createElement("small");m.textContent=D.next+", "+rel.format(nx-n,"year");t.append(m,g[nx])}
  what.append(t);
}
$$(".goals button").forEach((b,n,all)=>b.onclick=()=>{goal=n;all.forEach(x=>x.setAttribute("aria-pressed",x===b));scene?.goals(keys());
  path.replaceChildren(...keys().map(i=>{const li=document.createElement("li"),y=document.createElement("b");y.textContent=i?2026+i:D.today;li.append(y," "+D.goals[goal][i]);return li}));
  if(scene)caption(Math.round(cl(s,0,10)))});
function target(){const r=climb.getBoundingClientRect(),p=cl(-r.top/(r.height-innerHeight));if(p<.1)return -1+p/.1;const q=cl((p-.1)/.86)*10,i=Math.floor(q);return i+sm(cl((q-i-.2)/.8))}
async function climbOn(){
  if(still||!window.WebGL2RenderingContext)throw 0;
  const [m]=await Promise.all([import("/assets/scene.min.js?v=4"),document.fonts.load("600 100px Geologica","2036 Сăș")]);
  scene=m.start($("canvas",climb),[D.today,...Array.from({length:10},(_,i)=>String(2027+i))]);scene.goals(keys());
  let on=true,last=0,slow=0;see([climb],e=>{if(e.isIntersecting&&!on){on=true;requestAnimationFrame(tick)}else on=e.isIntersecting});
  s=target();
  function tick(t){if(!on)return;const g=target(),dt=Math.min(60,t-last||16);last=t;s+=(g-s)*(1-Math.exp(-dt/110));if(Math.abs(g-s)<.0005)s=g;
    const d=scene.draw(s,t,false);climb.classList.toggle("up",s>-.72);climb.classList.toggle("day",d>.79);if(s>-.72)caption(Math.round(cl(s,0,10)));requestAnimationFrame(tick)}
  requestAnimationFrame(t=>{tick(t);root.classList.add("live")});addEventListener("resize",scene.size);
}
climbOn().catch(()=>root.classList.add("flat"));

// the demo: today's notes move the results
const h=$(".today h3");h.textContent=new Intl.DateTimeFormat(D.lang,{weekday:"long",day:"numeric",month:"long"}).format(new Date());
const res=$$(".res div"),count=res.map(r=>+r.dataset.a);
function paint(g,hit){const r=res[g],b=+r.dataset.b,w=count[g]>=b;r.style.setProperty("--v",count[g]/b);$("span",r).textContent=w?D.won:D.of.replace("{a}",count[g]).replace("{b}",b);r.classList.toggle("won",w);if(hit){r.classList.remove("hit");void r.offsetWidth;r.classList.add("hit")}}
const notes=$$(".today button");
notes.forEach(b=>b.onclick=()=>{const g=+b.dataset.g,on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);count[g]+=on?1:-1;
  if(!on||still)return paint(g,on);
  const a=$("i",b).getBoundingClientRect(),z=res[g].getBoundingClientRect(),f=document.createElement("div");f.className="fly";f.style.setProperty("--g",getComputedStyle(b).getPropertyValue("--g"));f.style.left=a.left+"px";f.style.top=a.top-6+"px";document.body.append(f);
  const x=z.left+z.width*.5-a.left,y=z.top+z.height*.6-a.top;
  f.animate([{transform:"none",opacity:0},{transform:`translate(${x*.45}px,${Math.min(0,y)*.6-70}px) rotate(-14deg) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y}px) rotate(5deg) scale(.4)`,opacity:.9}],{duration:620,easing:"cubic-bezier(.4,.1,.4,1)"}).finished.finally(()=>{f.remove();paint(g,true)})});
$(".again").onclick=()=>{notes.forEach(b=>b.setAttribute("aria-pressed",false));res.forEach((r,g)=>{count[g]=+r.dataset.a;paint(g)})};

// real screens beside the text
const dev=$(".dev"),hold=$(".hold"),shots=$$("img",dev),slab=["#383D4E","#476255","#B8AB90"];
see($$(".walk article"),e=>{e.target.classList.toggle("on",e.isIntersecting);if(!e.isIntersecting)return;const i=+e.target.dataset.i;shots.forEach((m,n)=>m.classList.toggle("on",n===i));hold.style.setProperty("--slab",slab[i]);hold.style.setProperty("--sx",[-10,10,-10][i]+"%")},{rootMargin:"-50% 0px -50% 0px"});
if(!still){const walk=$(".walk");let q=false;addEventListener("scroll",()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;const r=walk.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const p=cl(-r.top/(r.height-innerHeight));dev.style.setProperty("--ry",-20*Math.cos(p*Math.PI*2)+"deg");dev.style.setProperty("--rx",6-8*p+"deg")})},{passive:true})}

// quick entry
const box=$(".type"),chips=$(".chips"),wait=t=>new Promise(r=>setTimeout(r,t)),fmtD=new Intl.DateTimeFormat(D.lang,{weekday:"short",day:"numeric",month:"long"}),K={d:"#2F6FE4",t:"#2F4B40",p:"#D9B45F"};
function value(x,k){if(k==="t")return x.match(/\d+:\d+/)[0];if(k==="p")return x.slice(1);const d=new Date();d.setDate(d.getDate()+(k==="d"?1:((5-d.getDay()+7)%7||7)));return fmtD.format(d)}
let typing=false,vis=false;
async function phrase(p,fast){box.replaceChildren();chips.replaceChildren();
  for(const[x,k]of p){const el=document.createElement("span"),c=k==="f"?"d":k;el.className=c;box.append(el);
    if(fast)el.textContent=x;else for(const ch of x){el.textContent+=ch;await wait(48+Math.random()*45)}
    if(c){el.classList.add("k");const z=document.createElement("span");z.style.setProperty("--k",K[c]);z.textContent=value(x,k);chips.append(z)}
    box.append(" ");if(!fast)await wait(170)}}
async function loop(){if(typing)return;typing=true;let i=0;while(vis){await phrase(D.type[i++%2]);await wait(3200)}typing=false}
if(still)phrase(D.type[0],true);else see([box],e=>{vis=e.isIntersecting;if(vis)loop()});

// lock screen clock, folders, import
const clock=$(".clock"),out=$(".act output"),act=$(".act"),t0=Date.now(),span=1500;
function sec(){const n=new Date();clock.textContent=n.getHours()+":"+String(n.getMinutes()).padStart(2,"0");const l=span-1-Math.floor((Date.now()-t0)/1000)%span;out.textContent=Math.floor(l/60)+":"+String(l%60).padStart(2,"0");act.style.setProperty("--v",l/span)}
sec();setInterval(sec,1000);
see($$(".nest .vis,.bring .vis"),e=>{if(e.isIntersecting)e.target.classList.add("seen")},{threshold:.45});
