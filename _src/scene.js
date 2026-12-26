import {Scene,PerspectiveCamera,WebGLRenderer,Color,Fog,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,PlaneGeometry,BoxGeometry,InstancedMesh,Object3D,CanvasTexture,SRGBColorSpace,RepeatWrapping,DirectionalLight,HemisphereLight,PointLight,PCFShadowMap,ACESFilmicToneMapping,Sprite,SpriteMaterial,AdditiveBlending,Vector3} from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const N=11,A=Math.PI*2/11.5,H=.74,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=t=>t*t*(3-2*t);
export function start(canvas,labels){
  const small=innerWidth<760, r=new WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
  r.toneMapping=ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;
  const sc=new Scene(),cam=new PerspectiveCamera(34,1,.1,90);
  sc.background=new Color("#0B0D10");sc.fog=new Fog("#0B0D10",9,30);
  // stone grain, drawn once
  const g=document.createElement("canvas");g.width=g.height=256;const c=g.getContext("2d"),im=c.createImageData(256,256);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<im.data.length;i+=4){const v=150+rnd()*75-(rnd()>.985?70:0);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  c.putImageData(im,0,0);const grain=new CanvasTexture(g);grain.wrapS=grain.wrapT=RepeatWrapping;grain.repeat.set(1.3,1.3);
  const cols=["#ECEBE6","#565B6C","#535D6C","#4E5F68","#4A6060","#476255","#58705F","#727C68","#8D8B72","#A99D80","#CDBD98"].map(x=>new Color(x)),dark=new Color("#23272E");
  const geo=new RoundedBoxGeometry(3.3,.56,2.05,3,.035),steps=[],root=new Group();sc.add(root);
  const numTex=t=>{const k=document.createElement("canvas");k.width=512;k.height=140;const x=k.getContext("2d");x.fillStyle="#fff";x.font="600 "+(t.length>5?86:116)+"px Geologica,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(t,256,76,490);const m=new CanvasTexture(k);m.colorSpace=SRGBColorSpace;m.anisotropy=8;return m};
  for(let i=0;i<N;i++){
    const G=new Group(),m=new MeshStandardMaterial({color:dark.clone(),roughness:.78,metalness:.06,bumpMap:grain,bumpScale:1.1,roughnessMap:grain}),b=new Mesh(geo,m);
    b.position.x=2.2;b.castShadow=b.receiveShadow=true;G.add(b);
    const tm=new MeshBasicMaterial({map:numTex(labels[i]),transparent:true,opacity:.35,toneMapped:false}),t=new Mesh(new PlaneGeometry(1.75,.478),tm);
    t.position.set(3.853,0,0);t.rotation.y=Math.PI/2;G.add(t);
    const em=new MeshBasicMaterial({color:"#FFE2A6",transparent:true,opacity:0,toneMapped:false}),e=new Mesh(new BoxGeometry(.02,.022,1.98),em);e.position.set(3.86,.262,0);G.add(e);
    G.rotation.y=-i*A;G.position.y=i*H;root.add(G);steps.push({G,m,tm,em,k:0,on:0})
  }
  // finished notes stay on the steps
  const per=5,notes=new InstancedMesh(new BoxGeometry(.5,.028,.36),new MeshStandardMaterial({color:"#F4F1E8",roughness:.6}),N*per),o=new Object3D();notes.castShadow=true;root.add(notes);
  const spots=[];for(let i=0;i<N*per;i++)spots.push([1.15+rnd()*.35,(rnd()-.5)*.5,rnd()*1.2-.6]);
  // the travelling note
  const nk=document.createElement("canvas");nk.width=256;nk.height=180;const nx=nk.getContext("2d");nx.fillStyle="#fff";nx.fillRect(0,0,256,180);nx.lineWidth=9;nx.strokeStyle="#2F6FE4";nx.strokeRect(26,30,38,38);nx.beginPath();nx.moveTo(34,50);nx.lineTo(43,59);nx.lineTo(58,39);nx.stroke();nx.fillStyle="#14161A";nx.fillRect(84,40,142,15);nx.fillStyle="#A7ADB6";nx.fillRect(28,96,190,11);nx.fillRect(28,124,130,11);
  const nt=new CanvasTexture(nk);nt.colorSpace=SRGBColorSpace;const w=new MeshBasicMaterial({color:"#fff",toneMapped:false}),f=new MeshBasicMaterial({map:nt,toneMapped:false});
  const note=new Mesh(new BoxGeometry(.92,.65,.045),[w,w,w,w,f,w]);note.castShadow=true;root.add(note);
  const glow=new PointLight("#FFE3B0",7,5,1.7);root.add(glow);
  const hemi=new HemisphereLight("#AFC3DD","#15181c",.75),sun=new DirectionalLight("#FFE6BF",1.4);sc.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
  const sg=document.createElement("canvas");sg.width=sg.height=256;const sx=sg.getContext("2d"),gr=sx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,"rgba(255,246,222,1)");gr.addColorStop(.24,"rgba(255,232,186,.85)");gr.addColorStop(.32,"rgba(255,220,160,.28)");gr.addColorStop(1,"rgba(255,210,140,0)");sx.fillStyle=gr;sx.fillRect(0,0,256,256);
  const disc=new Sprite(new SpriteMaterial({map:new CanvasTexture(sg),transparent:true,blending:AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));disc.scale.setScalar(15);sc.add(disc);
  const sky=["#0B0D10","#10191A","#1E3029","#5E6A56","#CDBE9B"].map(x=>new Color(x)),bg=new Color(),v=new Vector3(),look=new Vector3();
  let W=0,Hh=0,mx=0,my=0,px=0,py=0,goals=new Set([0]),cur=null;
  function size(){W=canvas.clientWidth;Hh=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,small?1.6:1.75));r.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()}
  // s: -1 (whole stair) … 0 (today) … 10 (last year)
  function draw(s,time,still){
    const q=cl(s,0,10),i=Math.floor(q),fr=q-i,intro=sm(cl(-s)),tall=W<Hh*.95,wide=cl((W/Hh-.95)/.7);
    const u=q/10*(sky.length-1),k=Math.min(sky.length-2,Math.floor(u));bg.copy(sky[k]).lerp(sky[k+1],u-k);sc.background.copy(bg);sc.fog.color.copy(bg);sc.fog.near=mix(tall?13:8,tall?28:15,intro);sc.fog.far=mix(tall?32:24,tall?62:42,intro);
    const a=-q*A,y=q*H;
    px+=(mx-px)*.06;py+=(my-py)*.06;
    // three.js: rotation.y=-i*A puts the outer end of step i at angle +i*A in xz
    const th=q*A-.42+intro*1.25+(still?0:px*.09),R=mix(tall?14.5:9.3,tall?36:19.5,intro);
    v.set(Math.cos(th)*R,y+mix(2.05,4.2,intro)+py*-.25,Math.sin(th)*R);cam.position.copy(v);
    look.set(Math.cos(q*A)*1.7*(1-intro),mix(y+.35,3.6,intro),Math.sin(q*A)*1.7*(1-intro));cam.lookAt(look);
    const ox=tall?0:-mix(.2,.235,intro)*W*wide,oy=tall?mix(.02,-.277,intro)*Hh:0;cam.setViewOffset(W,Hh,ox,oy,W,Hh);
    steps.forEach((S,n)=>{const gs=tall?Math.max(.001,mix(sm(cl((q+1.75-n)*1.6)),1,sm(cl(intro*1.6)))):1;S.G.scale.setScalar(gs);const on=cl(q-n+1.02)*1,K=intro>0?mix(on,n/10*.4+.6,intro):on;S.m.color.copy(dark).lerp(cols[n],sm(K));S.tm.opacity=mix(.28,1,K);S.tm.color.set((n===0||n>8)&&K>.5?"#14161A":"#ffffff");const gl=goals.has(n)?1:0;S.on+=(gl-S.on)*(still?1:.12);S.em.opacity=S.on*mix(.5,1,on)});
    for(let n=0;n<N;n++)for(let j=0;j<per;j++){const d=cl((q-n-.12-j*.13)*5),[x,z,ro]=spots[n*per+j],an=n*A,rr=x+j*.02,lz=z;o.position.set(Math.cos(an)*rr-Math.sin(an)*lz,n*H+.3+j*.03+(1-d)*1.1,Math.sin(an)*rr+Math.cos(an)*lz);o.rotation.set(0,ro-an,0);o.scale.setScalar(Math.max(d,.0001));o.updateMatrix();notes.setMatrixAt(n*per+j,o.matrix)}notes.instanceMatrix.needsUpdate=true;
    const hop=Math.sin(Math.PI*fr)*.75,bob=still?0:Math.sin(time*.0016)*.035,na=q*A;
    note.position.set(Math.cos(na)*2.75,y-fr*0+hop+.78+bob,Math.sin(na)*2.75);note.rotation.set(0,Math.PI/2-na+.28+fr*Math.PI*2,0);note.rotation.z=Math.sin(Math.PI*fr)*.2;
    glow.position.copy(note.position);glow.position.y+=.3;glow.intensity=mix(8,3,q/10);
    const d=q/10;hemi.intensity=mix(.62,2.1,d)+intro*1.5;sun.intensity=mix(1.9,3.7,d)+intro*1.3;sun.color.set("#B9CBE8").lerp(new Color("#FFDFA8"),sm(d));
    sun.position.set(Math.cos(th+.95)*9,y+mix(8,6,d),Math.sin(th+.95)*9);sun.target.position.set(0,y,0);if(intro>.5){sun.target.position.y=3.6;sun.position.y=12}
    disc.position.set(-Math.cos(th-.12)*22,y+mix(-9,3.6,sm(cl((d-.45)/.55))),-Math.sin(th-.12)*22);disc.material.opacity=sm(cl((d-.5)/.4));
    r.render(sc,cam);return d
  }
  addEventListener("pointermove",e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  size();return{draw,size,goals:x=>{goals=new Set(x)}}
}
