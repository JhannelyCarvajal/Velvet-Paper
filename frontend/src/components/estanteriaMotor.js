import {planes} from "../datos/planes.js";
export function iniciarEstanteria(root,{onBack,whatsapp,configPlanes=[]}){
const ac=new AbortController(),sg=ac.signal;let alive=true,wto;
const addEventListener=(t,f,o)=>window.addEventListener(t,f,{...(typeof o==="object"?o:{capture:!!o}),signal:sg});
const on=(el,t,f,o)=>el.addEventListener(t,f,{...o,signal:sg});
const D=structuredClone(planes);
for(const row of (configPlanes||[])){try{const meta=JSON.parse(row.description);const p=D[meta.index];if(p){p[0]=row.name;p[1]=meta.materialLabel;p[2]=meta.stickerLabel;p[7]=meta.summary;p[8]=meta.materials}}catch{}}
const N=D.length,TABS=["Todo","Cuero","Papel","Tela","Cartón duro"];
const $=s=>root.querySelector(s),RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ss=x=>x*x*(3-2*x),EZ="cubic-bezier(.2,.8,.2,1)",SH="cubic-bezier(.76,0,.18,1)";
const BAT='<path d="M50 14c3 0 4 4 5 6 4-3 9-8 17-8 8 0 15 4 28 3-6 3-9 7-9 12-4-3-9-3-12 0-3-3-8-3-11 2-3-2-5 4-7 9-1 3-3 4-4 3-1 1-3 0-4-3-2-5-4-11-7-9-3-5-8-5-11-2-3-3-8-3-12 0 0-5-3-9-9-12 13 1 20-3 28-3 8 0 13 5 17 8 1-2 2-6 5-6z"/>';
root.insertAdjacentHTML("afterbegin",`<svg id="vp-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="vp-rose" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="currentColor"/><g fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3.5" stroke-linecap="round"><path d="M50 52c-9-9 5-16 13-7 7 11-9 22-20 13-13-13 2-32 20-27 22 6 22 36 0 43"/><path d="M12 50c3-22 26-40 48-35M90 58c-5 22-26 34-48 30"/></g><path d="M30 30c10-10 25-12 38-6" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/></symbol>
<symbol id="vp-heart" viewBox="0 0 100 90"><path d="M50 86C10 56 2 36 10 20 20 2 44 6 50 26 56 6 80 2 90 20c8 16 0 36-40 66z" fill="currentColor"/></symbol>
<symbol id="vp-key" viewBox="0 0 40 120"><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="20" cy="20" r="5" fill="currentColor"/><path d="M20 34v78M20 96h14M20 108h10" stroke="currentColor" stroke-width="6" fill="none"/></symbol>
<symbol id="vp-castle" viewBox="0 0 100 100"><path d="M0 100V62h9V40l5-14 5 14v22h9V50h7V30l7-20 7 20v20h7v12h9V42l5-14 5 14v20h9v38z" fill="currentColor"/></symbol>
<symbol id="vp-moon" viewBox="0 0 100 100"><path d="M62 6a46 46 0 1 0 32 74A38 38 0 0 1 62 6z" fill="currentColor"/></symbol>
<symbol id="vp-feather" viewBox="0 0 60 140"><path d="M30 2C6 30 2 80 30 134 58 80 54 30 30 2z" fill="currentColor"/><path d="M30 14v124" stroke="#000" stroke-opacity=".5" stroke-width="2" fill="none"/></symbol>
<symbol id="vp-drop" viewBox="0 0 100 120"><path d="M50 4C32 40 14 56 14 80a36 36 0 0 0 72 0C86 56 68 40 50 4z" fill="currentColor"/></symbol>
<symbol id="vp-bat" viewBox="0 0 100 50"><path d="M50 14c3 0 4 4 5 6 4-3 9-8 17-8 8 0 15 4 28 3-6 3-9 7-9 12-4-3-9-3-12 0-3-3-8-3-11 2-3-2-5 4-7 9-1 3-3 4-4 3-1 1-3 0-4-3-2-5-4-11-7-9-3-5-8-5-11-2-3-3-8-3-12 0 0-5-3-9-9-12 13 1 20-3 28-3 8 0 13 5 17 8 1-2 2-6 5-6z" fill="currentColor"/></symbol>
<symbol id="vp-moth" viewBox="0 0 100 70"><path d="M50 30C30 0 4 4 4 24c0 16 20 22 46 14zM50 30c20-30 46-26 46-6 0 16-20 22-46 14zM50 38c-16 6-30 18-20 30 10 6 18-8 20-20 2 12 10 26 20 20 10-12-4-24-20-30z" fill="currentColor"/><path d="M50 22v40" stroke="#000" stroke-opacity=".5" stroke-width="3"/></symbol>
<symbol id="vp-star" viewBox="0 0 20 20"><path d="M10 0l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="currentColor"/></symbol>
<symbol id="vp-fl" viewBox="0 0 60 60"><path d="M4 4h30c10 0 14 8 8 14-5 5-12 1-9-4M4 4v30c0 10 8 14 14 8 5-5 1-12-4-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></symbol>
</defs></svg>`);
const U=(s,x,y,w,h,c,t="")=>`<use href="#vp-${s}" x="${x}" y="${y}" width="${w}" height="${h}" color="${c}" ${t}/>`;
const EMB=["rose","heart","key","moon","key","moon","feather","drop","star","rose","bat","moth"];
const STARS=(g,n,o=0)=>[...Array(n)].map((_,q)=>`<circle cx="${60+(q*137+o)%354}" cy="${110+(q*89+o)%340}" r="${1+q%3}" fill="${g}" opacity=".8"/>`).join("");
const M=[
(g)=>`<ellipse cx="237" cy="285" rx="124" ry="176" fill="#e6d8d4"/>${U("rose",172,190,130,130,"#141414")}<path d="M237 310q-16 64 8 132" stroke="#141414" stroke-width="6" fill="none"/><path d="M243 400q44-34 64-12-30 34-64 12z" fill="#141414"/><ellipse cx="237" cy="285" rx="132" ry="184" fill="none" stroke="${g}" stroke-width="14" stroke-dasharray="3 7" stroke-linecap="round"/><ellipse cx="237" cy="285" rx="140" ry="192" fill="none" stroke="${g}" stroke-width="3"/>`,
(g)=>`<rect x="92" y="90" width="54" height="400" fill="#5a1626"/><rect x="92" y="90" width="12" height="400" fill="#fff" opacity=".08"/><rect x="40" y="262" width="394" height="48" fill="#5a1626"/>${[...Array(11)].map((_,n)=>`<circle cx="119" cy="${110+n*36}" r="5" fill="#efe3df"/>`).join("")}${U("heart",186,208,116,104,g)}${U("heart",198,222,92,82,"#7a1d2e")}<path d="M119 286c-40-34-72-12-62 14 8 20 40 8 62-14zM119 286c40-34 72-12 62 14-8 20-40 8-62-14z" fill="#76263A"/><circle cx="119" cy="286" r="12" fill="#4a1020"/><circle cx="352" cy="420" r="46" fill="#76263A" stroke="#76263A" stroke-width="8" stroke-dasharray="7 5"/><circle cx="352" cy="420" r="32" fill="none" stroke="#3B0F1A" stroke-width="3"/>${U("rose",330,398,44,44,"#4a1020")}${U("key",350,96,36,108,g,'transform="rotate(25 368 150)"')}`,
(g,k)=>`<ellipse cx="237" cy="285" rx="150" ry="190" fill="${k}" stroke="${g}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="237" cy="285" r="112" fill="#e8d9c8"/><circle cx="237" cy="285" r="112" fill="none" stroke="${g}" stroke-width="8" stroke-opacity=".7"/>${[...Array(12)].map((_,n)=>{const a=n*Math.PI/6;return `<line x1="${237+Math.sin(a)*92}" y1="${285-Math.cos(a)*92}" x2="${237+Math.sin(a)*104}" y2="${285-Math.cos(a)*104}" stroke="#2a1018" stroke-width="3"/>`}).join("")}<g font-family="Cormorant Garamond" font-size="24" fill="#2a1018" text-anchor="middle"><text x="237" y="222">XII</text><text x="237" y="362">VI</text><text x="160" y="294">IX</text><text x="314" y="294">III</text></g><path d="M237 285V215M237 285l55 25" stroke="#2a1018" stroke-width="5" stroke-linecap="round"/><circle cx="237" cy="285" r="8" fill="#2a1018"/>${U("moth",56,110,84,60,g)}${U("moth",340,420,84,60,g)}${U("key",376,200,34,102,g)}`,
(g)=>`<circle cx="237" cy="210" r="92" fill="${g}" opacity=".85"/>${U("castle",92,190,290,230,"#0b0b0b")}${U("bat",60,120,70,35,"#000")}${U("bat",340,150,56,28,"#000")}${U("bat",290,96,40,20,"#000")}${[...Array(13)].map((_,n)=>`<circle cx="${50+n*31}" cy="450" r="13" fill="none" stroke="${g}" stroke-opacity=".6" stroke-width="2"/>`).join("")}`,
(g)=>`<rect x="204" y="100" width="66" height="380" fill="#5E1D2D"/><rect x="204" y="100" width="10" height="380" fill="#fff" opacity=".08"/><path d="M237 190c-60-50-96-10-84 26 10 26 54 14 84-26 30 40 74 52 84 26 12-36-24-76-84-26z" fill="#76263A"/><circle cx="237" cy="190" r="16" fill="#4a1020"/>${U("key",314,250,40,120,g)}<text x="237" y="456" text-anchor="middle" font-family="Cormorant Garamond" font-size="70" font-weight="600" fill="${g}">2027</text>`,
(g,k)=>`${[0,-12,-24,-34,-44].map((o,n)=>`<circle cx="${87+n*75}" cy="150" r="28" fill="${g}"/><circle cx="${87+n*75-o}" cy="150" r="26" fill="${k}"/>`).join("")}${U("moon",122,215,230,230,g)}${U("star",70,260,22,22,g)}${U("star",390,300,18,18,g)}${U("star",96,420,16,16,g)}${U("star",380,440,24,24,g)}`,
(g)=>`<circle cx="237" cy="285" r="172" fill="none" stroke="${g}" stroke-opacity=".45" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><g transform="rotate(35 237 285)">${U("feather",162,110,150,350,g)}</g><g transform="rotate(-25 237 285)" opacity=".5">${U("feather",190,160,100,240,g)}</g>${U("star",80,130,22,22,g)}${U("star",380,430,20,20,g)}`,
(g)=>`<rect x="110" y="110" width="254" height="350" rx="127" fill="none" stroke="${g}" stroke-opacity=".5" stroke-width="3"/>${U("drop",157,150,160,190,"#8E3A4A")}<ellipse cx="205" cy="270" rx="10" ry="26" fill="#fff" opacity=".25"/><circle cx="130" cy="400" r="8" fill="#8E3A4A"/><circle cx="355" cy="372" r="12" fill="#8E3A4A"/><circle cx="325" cy="420" r="5" fill="#8E3A4A"/><circle cx="160" cy="430" r="4" fill="#8E3A4A"/>`,
(g)=>`${STARS(g,28)}${U("moon",140,170,190,190,g)}${U("bat",70,360,90,45,"#000")}${U("bat",320,130,70,35,"#000")}`,
(g)=>`<circle cx="237" cy="285" r="138" fill="#76263A" stroke="#76263A" stroke-width="18" stroke-dasharray="9 6"/><circle cx="237" cy="285" r="110" fill="none" stroke="#3B0F1A" stroke-width="5"/>${U("rose",177,225,120,120,"#4a1020")}<path d="M120 400c-10 40 20 60 8 90M350 410c8 30-14 50-4 80" stroke="#76263A" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M150 200a110 110 0 0 1 90-62" stroke="#fff" stroke-opacity=".2" stroke-width="6" fill="none" stroke-linecap="round"/>`,
(g)=>`<path d="M110 480V230a127 127 0 0 1 254 0v250z" fill="#0b0710" stroke="${g}" stroke-width="5"/><path d="M237 104V480M110 330H364" stroke="${g}" stroke-opacity=".4" stroke-width="3"/>${U("moon",172,180,130,130,g)}${[[60,120,70],[350,110,60],[40,300,50],[400,330,56],[90,440,64],[330,430,70],[220,60,40]].map(b=>U("bat",b[0],b[1],b[2],b[2]/2,"#000")).join("")}`,
(g)=>[...Array(9)].map((_,n)=>{const r=Math.floor(n/3),c=n%3,s=["rose","moon","bat"][(r+c)%3];return U(s,64+c*118+(r%2)*59,110+r*125,s==="bat"?86:78,s==="bat"?43:78,g)}).join("")];
function art(i,p){const d=D[i],g=d[6],k=d[4],w=d[5],L=d[0].split(" "),fs=Math.max(...L.map(x=>x.length))>8?62:78,y1=538+L.length*fs*.95;
 return `<defs><linearGradient id="g${p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k}"/><stop offset="1" stop-color="${w}"/></linearGradient><radialGradient id="v${p}" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>
 <rect width="474" height="846" fill="url(#g${p})"/>${M[i](g,k,w)}<rect width="474" height="846" fill="url(#v${p})"/>
 <rect x="16" y="16" width="442" height="814" fill="none" stroke="${g}" stroke-opacity=".7" stroke-width="2"/><rect x="28" y="28" width="418" height="790" fill="none" stroke="${g}" stroke-opacity=".5" stroke-dasharray="5 6"/>
 <g color="${g}"><use href="#vp-fl" x="22" y="22" width="64" height="64"/><use href="#vp-fl" x="22" y="22" width="64" height="64" transform="translate(474 0) scale(-1 1)"/><use href="#vp-fl" x="22" y="22" width="64" height="64" transform="translate(0 846) scale(1 -1)"/><use href="#vp-fl" x="22" y="22" width="64" height="64" transform="translate(474 846) scale(-1 -1)"/></g>
 <text x="237" y="82" text-anchor="middle" fill="${g}" font-family="Montserrat" font-weight="600" font-size="12" letter-spacing="6">VELVET PAPER</text>
 ${L.map((x,q)=>`<text x="237" y="${538+q*fs*.95}" text-anchor="middle" fill="${g}" font-family="Cormorant Garamond" font-size="${fs}" font-weight="600">${x}</text>`).join("")}
 <line x1="150" x2="324" y1="${y1}" y2="${y1}" stroke="${g}" stroke-opacity=".6"/><text x="237" y="${y1+30}" text-anchor="middle" fill="${g}" fill-opacity=".85" font-family="Cormorant Garamond" font-style="italic" font-size="21">${d[1]}</text>
 <text x="237" y="796" text-anchor="middle" fill="${g}" font-family="Montserrat" font-weight="600" font-size="14" letter-spacing="3">PLAN ${String(i+1).padStart(2,"0")}</text>`}
function spine(i){const d=D[i],g=d[6],t=d[0],fs=Math.min(64,500/(t.length*.5)),
 pe=[...Array(19)].map((_,n)=>`<circle cx="20" cy="${50+n*50}" r="3.5"/><circle cx="170" cy="${50+n*50}" r="3.5"/>`).join("");
 return `<svg viewBox="0 0 190 1000" preserveAspectRatio="none"><defs><linearGradient id="s${i}" x1="0" x2="1"><stop offset="0" stop-color="${d[4]}"/><stop offset=".5" stop-color="${d[5]}"/><stop offset="1" stop-color="${d[4]}"/></linearGradient></defs><rect width="190" height="1000" fill="url(#s${i})"/><rect x="8" y="8" width="174" height="984" fill="none" stroke="${g}" stroke-opacity=".7" stroke-width="3"/><g fill="${g}" opacity=".6">${pe}</g><path d="M30 150H160M30 160H160M30 840H160M30 850H160" stroke="${g}" stroke-width="3" fill="none"/>${U(EMB[i],55,190,80,100,g)}<text transform="translate(108 520) rotate(-90)" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="${fs}" fill="${g}">${t}</text><text transform="translate(100 930) rotate(-90)" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="18" letter-spacing="5" fill="${g}">VELVET</text></svg>`}
let W,Hh,H,ws,d,gap,s=N,T=s,hover=-1,last=0,mx=-999,my=-999,cx=-999,cy=-999,tiltX=0,tiltY=0,isOpen=false,drag=null,dragged=false,wt=0,act=-1,dirPrev=1;
const stage=$("#stage"),els=[],lift=Array(3*N).fill(0),R=Array(3*N).fill(99);
for(let v=0;v<3*N;v++){const i=v%N,e=document.createElement("div");e.className="tape";e.dataset.v=v;e.style.cssText=`--c1:${D[i][4]};--c2:${D[i][5]};--tx:${D[i][6]}`;
 e.innerHTML=`<div class="f sp">${spine(i)}</div><div class="f cv"><svg viewBox="0 0 474 846" preserveAspectRatio="none">${art(i,"c"+v)}</svg></div><div class="f tp"></div>`;
 e.addEventListener("pointerenter",()=>hover=v);e.addEventListener("pointerleave",()=>{if(hover===v)hover=-1});stage.appendChild(e);els.push(e)}
const tabs=$("#tabs"),ind=$("#ind");
TABS.forEach((t,k)=>{const b=document.createElement("button");b.className="lbl";b.textContent=t;b.dataset.k=k?t:"all";b.onclick=()=>goTab(b.dataset.k);tabs.appendChild(b)});
const probe=document.createElement("div");probe.style.cssText="position:absolute;visibility:hidden;width:1px;height:var(--H)";root.appendChild(probe);
function measure(){if(!alive)return;W=innerWidth;Hh=innerHeight;H=probe.offsetHeight;ws=H*.19;d=H*.56;gap=H*.03;stage.style.setProperty("--ws",ws+"px");stage.style.setProperty("--d",d+"px");root.style.setProperty("--ws",ws+"px");root.style.setProperty("--d",d+"px");moveInd()}
function moveInd(){const key=act<0?"all":D[act][3],b=[...tabs.querySelectorAll("button")].find(x=>x.dataset.k===key)||tabs.querySelector("button");
 tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b&&key!=="all"));ind.style.width=b.offsetWidth+"px";ind.style.transform=`translateX(${b.offsetLeft}px)`}
function sw(box,txt,dir){const old=[...box.children],n=document.createElement("span");n.textContent=txt;
 old.forEach(o=>{o.style.cssText="position:absolute;left:0;right:0;top:0";if(!dir)return o.remove();o.animate([{transform:"translateY(0)"},{transform:`translateY(${-dir*105}%)`}],{duration:RM?1:650,easing:EZ,fill:"both"}).onfinish=()=>o.remove()});
 box.appendChild(n);if(dir&&!RM)n.animate([{transform:`translateY(${dir*105}%)`},{transform:"translateY(0)"}],{duration:650,easing:EZ,fill:"both"})}
function setActive(i,dir){act=i;const x=D[i];sw($("#c1"),x[0],dir);sw($("#c2"),x[1].toUpperCase(),dir);sw($("#c3"),"Plan "+String(i+1).padStart(2,"0"),dir);moveInd()}
function goTab(k){const c=Math.round(T);let i=k==="all"?0:D.findIndex(x=>x[3]===k);let dl=((i-c)%N+N)%N;if(dl>N/2)dl-=N;T=c+dl}
function frame(now){if(!alive)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;
 const k=RM?1:(drag?18:5.2);s+=(T-s)*(1-Math.exp(-k*dt));if(Math.abs(T-s)<1e-4)s=T;
 if(Math.abs(s)>3*N*4){const sh=Math.round(s/(3*N))*3*N;s-=sh;T-=sh}
 const ai=((Math.round(s)%N)+N)%N;if(ai!==act)setActive(ai,act<0?0:(Math.sign(T-s)||dirPrev)),dirPrev=Math.sign(T-s)||dirPrev;
 const onC=!isOpen&&Math.abs(mx-W/2)<.55*d&&Math.abs(my-Hh/2)<.55*H&&Math.abs(T-s)<.3;
 const ty=onC?(mx-W/2)/(.55*d)*9:(mx-W/2)/W*5,tx=onC?-(my-Hh/2)/(H/2)*6:0,tk=RM?1:1-Math.exp(-7*dt);
 tiltY+=(ty-tiltY)*tk;tiltX+=(tx-tiltX)*tk;
 for(let v=0;v<3*N;v++){let r=(((v-s)%(3*N))+3*N)%(3*N);if(r>1.5*N)r-=3*N;R[v]=r;
  const B=Math.abs(r)<1?(r+Math.sin(Math.PI*r)/Math.PI)/2:Math.sign(r)*.5,x=r*(ws+gap)+(d-ws+1.6*gap)*B,e=els[v];
  if(Math.abs(x)>W/2+1.5*d){e.style.visibility="hidden";continue}e.style.visibility="visible";
  const o=ss(Math.max(0,1-Math.abs(r))),tg=(hover===v&&Math.abs(r)>.5)?1:0;lift[v]+=(tg-lift[v])*(RM?1:1-Math.exp(-12*dt));
  e.style.transform=`translate3d(${x}px,${-o*.025*H-lift[v]*.045*H}px,${o*.2*H}px) rotateZ(${-4.5*o}deg) rotateX(${tiltX*o}deg) rotateY(${-90*o+tiltY*o}deg)`;
  e.style.zIndex=Math.round(100-Math.abs(r)*4);e.style.setProperty("--a",o*.55);e.style.setProperty("--b",(1-o)*.5)}
 const rs=isOpen?0:ss(Math.max(0,1-Math.abs(T-s)*3)),rg=$("#ring");rg.style.left=W/2-.5*d-6+"px";rg.style.top=Hh/2+.36*H+"px";rg.style.transform=`scale(${rs})`;rg.style.pointerEvents=rs>.5?"auto":"none";
 const ck=1-Math.exp(-16*dt);cx+=(mx-cx)*ck;cy+=(my-cy)*ck;const c=$("#cur");c.style.transform=`translate3d(${cx}px,${cy}px,0)`;
 const t=document.elementFromPoint(mx,my),tp=t&&t.closest?t.closest(".tape"):null;
 c.classList.toggle("open",onC);c.classList.toggle("spine",!onC&&!isOpen&&!!tp&&Math.abs(R[+tp.dataset.v])>.5);
 c.classList.toggle("btn",!onC&&!!t&&!!t.closest&&!!t.closest("button,a")&&!tp);
 requestAnimationFrame(frame)}
addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;if(cx<-900){cx=mx;cy=my}if(drag&&e.pointerType){const dx=e.clientX-drag.x;if(Math.abs(dx)>5)dragged=true;if(dragged)T=drag.T-dx/(ws+gap)}});
on($("#shelf"),"pointerdown",e=>{drag={x:e.clientX,T};dragged=false});
addEventListener("pointerup",()=>{if(drag&&dragged)T=Math.round(T);drag=null;setTimeout(()=>dragged=false,0)});
on($("#stage"),"click",e=>{if(dragged||isOpen)return;const t=e.target.closest(".tape");if(!t)return;const r=R[+t.dataset.v];Math.abs(r)<.5?openD():T=Math.round(T+r)});
$("#pv").onclick=()=>T=Math.round(T)-1;$("#nx").onclick=()=>T=Math.round(T)+1;$("#ring").onclick=openD;
addEventListener("keydown",e=>{if(e.key==="Escape"&&isOpen)closeD();else if(!isOpen){if(e.key==="ArrowLeft")T=Math.round(T)-1;if(e.key==="ArrowRight")T=Math.round(T)+1;if(e.key==="Enter"&&(document.activeElement===document.body||document.activeElement===root))openD()}});
addEventListener("wheel",e=>{if(isOpen)return;e.preventDefault();const dl=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;T+=dl/(ws+gap)*.5;clearTimeout(wto);wto=setTimeout(()=>T=Math.round(T),160)},{passive:false});
// detalle
const sel={size:"A4",pages:80},clamp=v=>Math.min(150,Math.max(50,Math.round(Number(v))||50)),pg=$("#pg");
function setSize(v){sel.size=v;root.querySelectorAll("#sz button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));root.querySelectorAll("#sz button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v))}
function setPages(v){sel.pages=clamp(v);pg.value=sel.pages}
root.querySelectorAll("#sz button").forEach(b=>b.onclick=()=>setSize(b.dataset.v));
$("#pm").onclick=()=>setPages(clamp(pg.value)-10);$("#pp").onclick=()=>setPages(clamp(pg.value)+10);
pg.onchange=()=>setPages(pg.value);pg.onkeydown=e=>{if(e.key==="Enter"){setPages(pg.value);e.preventDefault()}e.stopPropagation()};
$("#buy").onclick=async()=>{setPages(pg.value);const x=D[act],
 msg=`Hola Velvet Paper, quiero un cuaderno personalizado.\n\nPlan: ${x[0]} (${x[3]})\nTamaño: ${sel.size}\nHojas: ${sel.pages}\n\nTe cuento mi idea y te mando fotos de referencia por aquí.`;
 const number=String(whatsapp||"").replace(/\D/g,"");
 const tab=window.open("about:blank","_blank");
 if(tab)tab.opener=null;
 try {
  const response=await fetch("/api/planes-cuaderno",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({plan:x[0],size:sel.size,sheets:sel.pages})});
  if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||"No se pudo registrar la solicitud.");}
  const url=`https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
  if(tab)tab.location.href=url;else window.location.href=url;
 } catch(error){if(tab)tab.close();$("#buy").querySelector("span").textContent=error.message+" Intenta de nuevo."}};
const det=$("#det"),blobs=[[150,310,0],[340,564,120],[250,113,220],[90,714,300],[400,235,360],[260,808,420],[230,442,180]];
$("#blobs").innerHTML=blobs.map(b=>`<circle cx="${b[0]}" cy="${b[1]}" r="0"/>`).join("");
const cs=[...$("#blobs").children],lines=[...det.querySelectorAll(".m>*")];
function frect(){const v=R.findIndex(r=>Math.abs(r)<.5),r=els[v].querySelector(".cv").getBoundingClientRect();return r}
function inset(r){return `inset(${r.top}px ${W-r.right}px ${Hh-r.bottom}px ${r.left}px round 3px)`}
function openD(){if(isOpen)return;isOpen=true;T=Math.round(T);const i=act,x=D[i],r=frect();
 $("#dsub span").textContent=x[1];$("#dn").textContent=x[0];$("#dm span").textContent=`Plan ${String(i+1).padStart(2,"0")} · ${x[3]}`;$("#dd").textContent="Materiales: "+x[8];
 $("#dst").textContent=x[2];$("#dchips").innerHTML=x[9].map(k=>`<span><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#vp-${k}" width="100" height="100" color="currentColor"/></svg></span>`).join("");
 setSize("A4");setPages(80);$("#art").innerHTML=art(i,"d");cs.forEach(c=>c.setAttribute("r",0));
 det.style.visibility="visible";setTimeout(()=>alive&&isOpen&&$("#cl").focus({preventScroll:true}),1000);det.style.transformOrigin=`${(r.left+r.right)/2}px ${(r.top+r.bottom)/2}px`;
 det.animate([{clipPath:inset(r),transform:"rotate(-4.5deg)"},{clipPath:"inset(0px 0px 0px 0px round 0px)",transform:"rotate(0deg)"}],{duration:RM?1:1050,easing:SH,fill:"both"});
 lines.forEach((l,k)=>{l.animate([{transform:"translateY(110%)"},{transform:"translateY(0)"}],{duration:RM?1:900,delay:RM?0:620+k*75,easing:EZ,fill:"both"})});
 const t0=performance.now()+(RM?-5000:520);(function ink(n){let go=false;cs.forEach((c,k)=>{const p=Math.min(1,Math.max(0,(n-t0-blobs[k][2])/1250));c.setAttribute("r",720*(1-Math.pow(1-p,3)));if(p<1)go=true});if(go&&isOpen||n-t0<2400)requestAnimationFrame(ink)})(performance.now())}
function closeD(){if(!isOpen)return;const r=frect();
 const a=det.animate([{clipPath:"inset(0px 0px 0px 0px round 0px)",transform:"rotate(0deg)"},{clipPath:inset(r),transform:"rotate(-4.5deg)"}],{duration:RM?1:850,easing:SH,fill:"both"});
 a.onfinish=()=>{det.style.visibility="hidden";det.getAnimations().forEach(x=>x.cancel());isOpen=false}}
$("#cl").onclick=closeD;
$("#back").onclick=e=>{e.preventDefault();onBack&&onBack()};
addEventListener("resize",measure);measure();
document.fonts&&document.fonts.ready.then(measure);
requestAnimationFrame(frame);
return()=>{alive=false;clearTimeout(wto);ac.abort();probe.remove();root.querySelector("#vp-defs")?.remove();stage.innerHTML="";tabs.querySelectorAll("button").forEach(b=>b.remove());$("#art").innerHTML="";$("#blobs").innerHTML="";det.getAnimations().forEach(a=>a.cancel());root.querySelectorAll("#cap .m").forEach(m=>m.innerHTML="")}
}
