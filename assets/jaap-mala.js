/* OmKiran Bhakti jaap mala: a mala drawn from a gomukhi; each tap moves one bead past the thumb.
   Keeps the old counter's saved keys (okb-count, okb-malas, okb-total, okb-mantra). */
(function(){
const TRACK=[[[190,352],[186,290],[184,220],[190,178]],[[190,178],[193,155],[195,138],[197,127]],[[197,127],[215,116],[247,138],[259,184]],[[259,184],[271,230],[264,295],[252,352]]];
const BEADS={rud:{r:12.5,gap:27.5,sym:'b-rud'},tul:{r:9.5,gap:21,sym:'b-tul'},sph:{r:11,gap:24.5,sym:'b-sph'}};
const RING=109,SUM=0;
function bez(s,t){const u=1-t;return[0,1].map(k=>u*u*u*s[0][k]+3*u*u*t*s[1][k]+3*u*t*t*s[2][k]+t*t*t*s[3][k]);}
const PTS=[];let L=0,SA=0;
TRACK.forEach((s,i)=>{for(let n=(i?1:0);n<=200;n++){const p=bez(s,n/200);if(PTS.length){const q=PTS[PTS.length-1];L+=Math.hypot(p[0]-q[0],p[1]-q[1]);}PTS.push([p[0],p[1],L]);}if(i===1)SA=L;});
function at(s){s=Math.max(0,Math.min(L,s));let lo=0,hi=PTS.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(PTS[m][2]<s)lo=m;else hi=m;}const a=PTS[lo],b=PTS[hi],f=(s-a[2])/((b[2]-a[2])||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI];}
function wrap(d){d=((d%RING)+RING)%RING;return d>RING/2?d-RING:d;}
/* layout: for continuous pointer pA and direction, list beads (j, x, y, angle, back?) */
function layout(type,pA,dir){const B=BEADS[type],out=[];for(let j=0;j<RING;j++){const d=wrap(dir*(j-pA));const s=SA+d*B.gap;const sum=j===SUM;const lim=sum?B.r*1.4:B.r;if(s<lim*.4||s>L-lim*.4)continue;const p=at(s);out.push({j,x:p[0],y:p[1],a:p[2],back:s>SA+B.gap*.45,sum,kd:wrap(dir*(j-pA)+.5)});}return out;}
const G={TRACK,BEADS,RING,SUM,layout,at,get L(){return L},get SA(){return SA},trackD:'M'+TRACK.map((s,i)=>(i?'':s[0].join(',')+'C')+[s[1],s[2],s[3]].map(p=>p.join(',')).join(' ')).join(' C')};

const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id),scene=$('jm-scene');
if(!scene)return;
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let type=st.get('okb-bead')||'rud';if(!BEADS[type])type='rud';
let count=parseInt(st.get('okb-count'))||0,malas=parseInt(st.get('okb-malas'))||0,total=parseInt(st.get('okb-total'))||0;
if(count<0||count>=108)count=0;
let dir=st.get('okb-jm-dir')==='-1'?-1:1,p=parseInt(st.get('okb-jm-p'));if(isNaN(p))p=1+count;let pA=p,busy=false,anim=null;
const backL=$('jm-back'),frontL=$('jm-front'),toast=$('jm-toast'),thumb=$('jm-thumb'),sel=$('mantra'),custom=$('custom');
const turn=on=>{backL.classList.toggle('turning',on);frontL.classList.toggle('turning',on)};
const layers={back:{g:backL,beads:[]},front:{g:frontL,beads:[]}};
backL.style.filter='brightness(.68)';
function mk(n,a){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e}
for(const side of ['back','front']){const Lr=layers[side];
 Lr.th=mk('path',{d:G.trackD,fill:'none',stroke:'#B8321F','stroke-width':'2.2'});Lr.g.appendChild(Lr.th);
 for(let j=0;j<RING;j++){const k=mk('ellipse',{rx:'2.3',ry:'1.9',fill:'#9E2A18',visibility:'hidden'});const u=mk('use',{visibility:'hidden'});Lr.g.appendChild(k);Lr.g.appendChild(u);Lr.beads.push({u,k})}
 Lr.tas=mk('use',{href:'#tassel',visibility:'hidden'});Lr.g.appendChild(Lr.tas);}
function setSym(){const s='#'+BEADS[type].sym;for(const side in layers)for(const b of layers[side].beads)b.u.setAttribute('href',s);
 layers.front.th.setAttribute('stroke-dasharray',SA+' '+L);layers.back.th.setAttribute('stroke-dasharray','0 '+SA+' '+L);}
function render(){const B=BEADS[type],lay=layout(type,pA,dir),seen={};
 for(const side in layers)layers[side].tas.setAttribute('visibility','hidden');
 for(const o of lay){const side=o.back?'back':'front',b=layers[side].beads[o.j],sc=o.sum?1.38:1;seen[side+o.j]=1;
  b.u.setAttribute('transform','translate('+o.x.toFixed(1)+' '+o.y.toFixed(1)+') rotate('+o.a.toFixed(1)+') scale('+sc+')');b.u.setAttribute('visibility','visible');
  const ks=SA+o.kd*B.gap;if(ks>3&&ks<L-3){const kp=at(ks);b.k.setAttribute('cx',kp[0].toFixed(1));b.k.setAttribute('cy',kp[1].toFixed(1));b.k.setAttribute('visibility',(ks>SA+1)===o.back?'visible':'hidden')}else b.k.setAttribute('visibility','hidden');
  if(o.sum){const t=layers[side].tas;t.setAttribute('transform','translate('+o.x.toFixed(1)+' '+(o.y+B.r*sc-1).toFixed(1)+')');t.setAttribute('visibility','visible')}}
 for(const side in layers)layers[side].beads.forEach((b,j)=>{if(!seen[side+j]){b.u.setAttribute('visibility','hidden');b.k.setAttribute('visibility','hidden')}});}
const savedM=st.get('okb-mantra');if(savedM){if([].some.call(sel.options,o=>o.value===savedM))sel.value=savedM;else{sel.value='custom';custom.value=savedM}}
function mantra(){return sel.value==='custom'?(custom.value.trim()||'अपना मंत्र लिखें'):sel.value}
function draw(){$('jm-count').textContent=count;$('malas').textContent=malas;$('total').textContent=total;$('jm-mshow').textContent=mantra();custom.parentNode.hidden=sel.value!=='custom'}
function save(){st.set('okb-count',count);st.set('okb-malas',malas);st.set('okb-total',total);st.set('okb-jm-p',((p%RING)+RING)%RING);st.set('okb-jm-dir',dir);st.set('okb-bead',type);st.set('okb-mantra',mantra())}
function go(to){if(anim)cancelAnimationFrame(anim);if(reduce){pA=to;render();return}const from=pA,t0=performance.now(),D=210;
 const step=t=>{const f=Math.min(1,(t-t0)/D),e=1-Math.pow(1-f,3);pA=from+(to-from)*e;render();anim=f<1?requestAnimationFrame(step):null};anim=requestAnimationFrame(step)}
function say(msg,ms){toast.textContent=msg;toast.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('on'),ms||2200)}
function tap(){if(busy)return;count++;total++;p+=dir;go(p);
 thumb.classList.add('press');setTimeout(()=>thumb.classList.remove('press'),120);
 if(count>=108){malas++;busy=true;if(navigator.vibrate)navigator.vibrate([80,60,80]);draw();save();
  say('माला पूरी हुई। सुमेरु आ गया, अब माला पलटते हैं',2400);
  setTimeout(()=>{turn(true);setTimeout(()=>{dir=-dir;p=p+dir;pA=p;count=0;render();draw();save();turn(false);busy=false},200)},reduce?400:1300);return}
 if(navigator.vibrate)navigator.vibrate(12);draw();save()}
scene.addEventListener('click',tap);
document.addEventListener('keydown',e=>{if((e.code==='Space'||e.key==='Enter')&&e.target===document.body){e.preventDefault();tap()}});
document.querySelectorAll('.jm-beads button').forEach(b=>b.addEventListener('click',()=>{type=b.dataset.b;document.querySelectorAll('.jm-beads button').forEach(x=>x.setAttribute('aria-pressed',x===b));setSym();render();save()}));
sel.addEventListener('change',()=>{draw();save()});custom.addEventListener('input',()=>{draw();save()});
$('reset').addEventListener('click',()=>{count=0;dir=1;p=1;pA=1;render();draw();save()});
document.querySelectorAll('.jm-beads button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===type));
setSym();render();draw();
})();
