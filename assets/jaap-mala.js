/* OmKiran Bhakti jaap mala: a real hand holds the mala over a gomukhi; each tap or swipe moves one bead past the thumb.
   Keeps the old counter's saved keys (okb-count, okb-malas, okb-total, okb-mantra, okb-bead, okb-jm-p, okb-jm-dir). */
(function(){
"use strict";
const $=id=>document.getElementById(id), scene=$('jm-scene'), cv=$('jm-cv');
if(!scene||!cv||!cv.getContext)return;
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RING=109, BASE=(scene.dataset.base||'assets/jm/'), VER=(scene.dataset.v||'');

/* ---------- saved state ---------- */
const SPR={rud:'rudraksha',tul:'tulsi',sph:'sphatik'}, SIZE={rud:31,tul:25,sph:27};
let type=st.get('okb-bead')||'rud'; if(!SPR[type])type='rud';
let count=parseInt(st.get('okb-count'))||0, malas=parseInt(st.get('okb-malas'))||0, total=parseInt(st.get('okb-total'))||0;
if(count<0||count>=108)count=0;
let dir=st.get('okb-jm-dir')==='-1'?-1:1, p=parseInt(st.get('okb-jm-p')); if(isNaN(p))p=1+count;
const oldMute=st.get('okb-jm-mute')==='1', pref=(k,d)=>{const v=st.get('okb-jm-'+k);return v===null?d:v==='1'};
const opt={tick:pref('tick',!oldMute),warn:pref('warn',true),sig:pref('sig',!oldMute),vib:pref('vib',true),voice:pref('voice',false)};
let days={}; try{days=JSON.parse(st.get('okb-jm-days')||'{}')||{}}catch(e){days={}}

/* ---------- images ---------- */
const IMG={}, names=['plate','hand','thumb','bagfront','rudraksha','tulsi','sphatik']; let loaded=0, ready=false;
names.forEach(n=>{const i=new Image(); i.decoding='async'; i.onload=i.onerror=()=>{if(++loaded===names.length){ready=true;scene.classList.add('ready');kick()}}; i.src=BASE+n+'.webp'+(VER?'?v='+VER:''); IMG[n]=i});
const HIDE_Y=405, HAND_AT=[150,200], THUMB_AT=[380,250], BAG_AT=[153,555];

/* ---------- strand path ---------- */
const F=[[452,672],[456,648],[464,620],[472,590],[478,558],[483,522],[485,486],[486,450],[486,414],[485,380],[482,350],[476,318]];
const B=[[476,318],[462,330],[452,358],[446,392],[443,428],[440,462],[436,496],[430,530],[423,564],[416,596],[411,622],[408,644],[407,662]];
function catmull(pts,steps){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(i-1,0)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(i+2,pts.length-1)];for(let t=0;t<steps;t++){const s=t/steps,s2=s*s,s3=s2*s;out.push([0,1].map(k=>0.5*((2*p1[k])+(-p0[k]+p2[k])*s+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3)))}}out.push(pts[pts.length-1]);return out}
const PATH=catmull(F.concat(B.slice(1)),24), CUM=[0];
for(let i=1;i<PATH.length;i++)CUM.push(CUM[i-1]+Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]));
const L=CUM[CUM.length-1]; let SH=0;{const fp=catmull(F,24);for(let i=1;i<fp.length;i++)SH+=Math.hypot(fp[i][0]-fp[i-1][0],fp[i][1]-fp[i-1][1])}
function at(s){s=Math.max(0,Math.min(L,s));let lo=0,hi=CUM.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(CUM[m]<=s)lo=m;else hi=m}const t=(s-CUM[lo])/((CUM[hi]-CUM[lo])||1),a=PATH[lo],b=PATH[hi];return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}}

/* ---------- drawing ---------- */
const cx=cv.getContext('2d');
let shiftFrom=0, shiftT0=-1e9, swingT0=-1e9, pops=[], glowT0=-1e9, turnT0=-1e9, raf=0, lastBusy=0;
const SHIFT_MS=reduce?1:240;
function off(k){let o=dir>0?(k-p):(p-k);o=((o%RING)+RING)%RING;if(o>54)o-=RING;return o}
function thread(s0,s1){if(s1<=s0)return;cx.save();cx.lineCap='round';cx.lineJoin='round';
 for(const [w,c] of [[3.2,'rgba(40,0,0,.55)'],[2.1,'#a3201f'],[0.8,'rgba(255,140,120,.45)']]){cx.beginPath();let q=at(s0);cx.moveTo(q.x,q.y);for(let s=s0+3;s<s1;s+=3){q=at(s);cx.lineTo(q.x,q.y)}q=at(s1);cx.lineTo(q.x,q.y);cx.lineWidth=w;cx.strokeStyle=c;cx.stroke()}
 cx.restore()}
function bead(k,s,now){
 const q=at(s), sum=k===0, D=SIZE[type]*(sum?1.38:1); let x=q.x;
 if(off(k)===-1){const t=(now-swingT0)/1000;if(t>0&&t<1.2)x+=Math.exp(-t*4)*Math.sin(t*18)*3}
 cx.save();cx.translate(x,q.y);let r=q.ang-Math.PI/2;while(r>Math.PI)r-=2*Math.PI;while(r<-Math.PI)r+=2*Math.PI;if(r>Math.PI/2)r-=Math.PI;else if(r<-Math.PI/2)r+=Math.PI; /* keep the light on top */
 cx.rotate(r);if(!sum&&k%2)cx.scale(-1,1);
 cx.shadowColor='rgba(0,0,0,.5)';cx.shadowBlur=5;cx.shadowOffsetX=2;cx.shadowOffsetY=3;
 const S=D*1.07;cx.drawImage(IMG[SPR[type]],-S/2,-S/2,S,S);cx.restore();
 if(sum){cx.save();cx.translate(x,q.y);
  const g=(now-glowT0)/1000;if(g>0&&g<2.5){const a=1-g/2.5,r=cx.createRadialGradient(0,0,4,0,0,70);r.addColorStop(0,'rgba(255,215,120,'+(0.85*a)+')');r.addColorStop(1,'rgba(255,200,80,0)');cx.fillStyle=r;cx.beginPath();cx.arc(0,0,70,0,7);cx.fill()}
  cx.rotate(0.05*Math.sin(now/900)); /* tassel always hangs down */
  for(let i=-4;i<=4;i++){cx.strokeStyle=i%2?'#b8261f':'#d8a640';cx.lineWidth=1.3;cx.beginPath();cx.moveTo(i*0.8,D*0.55);cx.quadraticCurveTo(i*1.6,D*1.2,i*2.4,D*1.9);cx.stroke()}
  cx.fillStyle='#d8a640';cx.beginPath();cx.ellipse(0,D*0.62,3.2,2.4,0,0,7);cx.fill();cx.restore()}
}
function embroidery(){const T='ओमकिरण भक्ति';cx.save();cx.translate(328,908);cx.rotate(0.255);
 cx.font="600 21px 'Mukta','Noto Sans Devanagari',sans-serif";cx.textAlign='center';cx.textBaseline='middle';
 cx.globalAlpha=0.55;cx.fillStyle='rgba(40,0,10,.7)';cx.fillText(T,1,1.3);
 const g=cx.createLinearGradient(-60,0,60,0);g.addColorStop(0,'#9c7a3a');g.addColorStop(.5,'#e8cd8a');g.addColorStop(1,'#9c7a3a');
 cx.globalAlpha=0.62;cx.fillStyle=g;cx.fillText(T,0,0);
 cx.globalAlpha=0.25;cx.setLineDash([1.2,1.6]);cx.lineWidth=0.6;cx.strokeStyle='#fff2c8';cx.strokeText(T,0,0);cx.restore()}
/* soft shade just inside the gomukhi's front lip, so the beads sink into the opening */
const LIP=[[307,580],[326,592],[363,613],[401,629],[438,644],[476,654],[501,662]];
function lipShade(){cx.save();cx.lineCap='round';cx.lineJoin='round';for(const w of [16,11,6]){cx.beginPath();LIP.forEach((q,i)=>i?cx.lineTo(q[0],q[1]-2):cx.moveTo(q[0],q[1]-2));cx.lineWidth=w;cx.strokeStyle='rgba(12,0,0,.14)';cx.stroke()}cx.restore()}
function frame(now){raf=0;if(!ready)return;
 const t=Math.min(1,(now-shiftT0)/SHIFT_MS), shift=shiftFrom*(1-(1-Math.pow(1-t,3))), press=Math.max(0,1-(now-shiftT0)/180);
 cx.clearRect(0,0,665,945);cx.drawImage(IMG.plate,0,0);
 const G=SIZE[type]*0.98, list=[];
 for(let k=0;k<RING;k++){const o=off(k);if(o<-30||o>30)continue;const s=SH-(o+shift)*G;if(s<-G||s>L+G)continue;list.push([k,s])}
 list.sort((a,b)=>a[1]-b[1]);
 let sh=SH;while(sh<L&&at(sh).y<=HIDE_Y)sh+=2;thread(sh,Math.min(L,SH+30*G));
 list.filter(b=>b[1]>SH+G*0.55&&at(b[1]).y>HIDE_Y).forEach(b=>bead(b[0],b[1],now)); /* beads behind the fingers stay hidden */
 cx.drawImage(IMG.hand,HAND_AT[0],HAND_AT[1]);
 thread(Math.max(0,SH-30*G),SH);
 list.filter(b=>b[1]<=SH+G*0.55).forEach(b=>bead(b[0],b[1],now));
 cx.drawImage(IMG.thumb,THUMB_AT[0]+press*1.5,THUMB_AT[1]+press*2.2);
 lipShade();
 cx.drawImage(IMG.bagfront,BAG_AT[0],BAG_AT[1]);
 embroidery();
 pops=pops.filter(q=>now-q.t<1600);
 pops.forEach(q=>{const a=(now-q.t)/1600;cx.save();cx.globalAlpha=a<.15?a/.15:1-(a-.15)/.85;cx.font='800 40px system-ui,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='rgba(30,12,0,.75)';cx.fillStyle='#ffe7a6';const y=332-a*34,x=532+a*16;cx.strokeText(q.n,x,y);cx.fillText(q.n,x,y);cx.restore()});
 const tt=(now-turnT0)/700;if(tt>0&&tt<1){cx.fillStyle='rgba(0,0,0,'+(0.35*Math.sin(tt*Math.PI))+')';cx.fillRect(0,0,665,945)}
 /* keep animating only while something moves */
 if(now-shiftT0<SHIFT_MS+40||now-swingT0<1300||pops.length||now-glowT0<2600||now-turnT0<760||now<lastBusy)kick();
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}

/* ---------- sound ---------- */
let AC=null;function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC)Object.keys(SND).forEach(dec)}if(AC&&AC.state==='suspended')AC.resume();return AC}
/* recorded bells: ghanti (100) and ghanti + shankh (108) */
const SND={};['ghanti','mala-poorn'].forEach(n=>{SND[n]={};if(!window.fetch)return;fetch(BASE+n+'.mp3'+(VER?'?v='+VER:'')).then(r=>r.ok?r.arrayBuffer():null).then(b=>{SND[n].raw=b;dec(n)}).catch(()=>{})});
function dec(n){const s=SND[n];if(!AC||!s||!s.raw||s.buf||s.busy)return;s.busy=1;try{AC.decodeAudioData(s.raw.slice(0),b=>{s.buf=b},()=>{})}catch(e){}}
function playSnd(n,vol){const a=ac(),s=SND[n];if(!a||!s||!s.buf){dec(n);return false}const src=a.createBufferSource(),g=a.createGain();g.gain.value=vol||1;src.buffer=s.buf;src.connect(g).connect(a.destination);src.start();return true}
function session(t){try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}}
function vib(pat){if(opt.vib&&navigator.vibrate)try{navigator.vibrate(pat)}catch(e){}}
let spoke=false;
function speak(txt){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{const u=new SpeechSynthesisUtterance(txt);u.lang='hi-IN';const v=speechSynthesis.getVoices().find(v=>/^hi/i.test(v.lang));if(v)u.voice=v;u.rate=0.95;u.volume=txt?1:0;speechSynthesis.cancel();speechSynthesis.speak(u);spoke=true}catch(e){}}
function noiseBuf(a){const b=a.createBuffer(1,Math.floor(a.sampleRate*0.08),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);return b}
function click(){if(!opt.tick)return;const a=ac();if(!a)return;const t=a.currentTime;
 if(type==='sph'){[2350,3520,4700].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f*(1+Math.random()*0.01);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.18/(i+1),t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+0.28-i*0.06);o.connect(g).connect(a.destination);o.start(t);o.stop(t+0.3)});return}
 const r=type==='rud',s=a.createBufferSource();s.buffer=noiseBuf(a);const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=r?1900:950;f.Q.value=r?4:2.5;const g=a.createGain();g.gain.value=r?0.9:0.55;s.connect(f).connect(g).connect(a.destination);s.start(t);
 const o=a.createOscillator(),g2=a.createGain();o.frequency.value=r?620:380;g2.gain.setValueAtTime(0.12,t);g2.gain.exponentialRampToValueAtTime(0.0001,t+0.05);o.connect(g2).connect(a.destination);o.start(t);o.stop(t+0.06)}
function shankh(){const a=ac();if(!a)return;const t=a.currentTime,out=a.createGain();out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(0.35,t+0.45);out.gain.setValueAtTime(0.35,t+1.5);out.gain.exponentialRampToValueAtTime(0.0001,t+2.6);
 const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(1600,t+0.8);lp.Q.value=6;lp.connect(out).connect(a.destination);
 const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=5.2;lg.gain.value=2.5;lfo.connect(lg);
 [[233,'sawtooth',0.5],[466,'triangle',0.3],[699,'sine',0.12]].forEach(([f,ty,v])=>{const o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.setValueAtTime(f*0.94,t);o.frequency.linearRampToValueAtTime(f,t+0.35);lg.connect(o.frequency);g.gain.value=v;o.connect(g).connect(lp);o.start(t);o.stop(t+2.7)});lfo.start(t);lfo.stop(t+2.7)}

/* ---------- counting ---------- */
const sel=$('mantra'), custom=$('custom'), toastEl=$('jm-toast'), hint=$('jm-hint2');
const savedM=st.get('okb-mantra');if(savedM){if([].some.call(sel.options,o=>o.value===savedM))sel.value=savedM;else{sel.value='custom';custom.value=savedM}}
function mantra(){return sel.value==='custom'?(custom.value.trim()||'अपना मंत्र लिखें'):sel.value}
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function streak(){let n=0;const d=new Date();if(!days[dayKey(d)])d.setDate(d.getDate()-1);while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function setText(id,v){const el=$(id);if(el)el.textContent=v}
function draw(){setText('jm-count',count);dzDraw();setText('malas',malas);setText('total',total);setText('jm-today',days[dayKey()]||0);setText('jm-streak',streak());setText('jm-mshow',mantra());custom.parentNode.hidden=sel.value!=='custom'}
function save(){const c=pendingTurn?0:count,d=pendingTurn?-dir:dir,pp=pendingTurn?p-dir:p; /* a turn waiting to happen is saved as done */
 st.set('okb-count',c);st.set('okb-malas',malas);st.set('okb-total',total);st.set('okb-jm-p',((pp%RING)+RING)%RING);st.set('okb-jm-dir',d);st.set('okb-bead',type);st.set('okb-mantra',mantra());
 const keep={};Object.keys(days).sort().slice(-400).forEach(k=>keep[k]=days[k]);days=keep;st.set('okb-jm-days',JSON.stringify(days))}
function say(msg,ms){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>toastEl.classList.remove('on'),ms||2200)}
let pendingTurn=false, turnTimer=0;
function doTurn(){if(!pendingTurn)return;pendingTurn=false;clearTimeout(turnTimer);dir=-dir;p=p+dir;count=0;turnT0=performance.now()}
/* no tap is ever dropped: a tap during the turn first finishes the turn, then counts on the new mala */
function tap(){const now=performance.now();if(pendingTurn)doTurn();
 count++;total++;p+=dir;const dk=dayKey();days[dk]=(days[dk]||0)+1;
 shiftFrom=1;shiftT0=now;swingT0=now+SHIFT_MS*0.6;pops.push({n:count,t:now});click();
 if(hint)hint.classList.add('off');
 if(opt.voice&&!spoke)speak('');
 if(count===100&&opt.warn){vib([120,90,120]);playSnd('ghanti',0.75);say('100 जाप · 8 बाकी',1800)}
 else if(count>=108){malas++;lastBusy=now+1500;glowT0=now+SHIFT_MS;dzDone();
  vib([400,150,400,150,700]);
  setTimeout(()=>{if(opt.sig&&!playSnd('mala-poorn',1))shankh();say('1 माला पूर्ण 🙏 ('+malas+')',2400)},SHIFT_MS);
  if(opt.voice){const m=malas;setTimeout(()=>speak('माला पूर्ण। कुल '+m+' मालाएँ।'),opt.sig?3400:SHIFT_MS)}
  pendingTurn=true;turnTimer=setTimeout(()=>{doTurn();draw();save();kick()},reduce?400:1300);
 }else vib(12);
 draw();save();kick()}

/* ---------- input ---------- */
let down=null;
scene.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,used:false};ac()});
scene.addEventListener('pointermove',e=>{if(!down||down.used)return;if(e.clientY-down.y>28&&Math.abs(e.clientX-down.x)<60){down.used=true;tap()}});
scene.addEventListener('pointerup',e=>{if(down&&!down.used&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<12)tap();down=null});
scene.addEventListener('pointercancel',()=>{down=null});
scene.addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter'||e.code==='ArrowDown'){e.preventDefault();ac();tap()}});
document.addEventListener('keydown',e=>{if((e.code==='Space'||e.key==='Enter')&&e.target===document.body){e.preventDefault();ac();tap()}});
/* settings: each switch saves itself and plays a short preview when turned on */
const vibOK=!!navigator.vibrate, iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(!vibOK&&$('jm-vibrow'))$('jm-vibrow').hidden=true;
if(iOS&&$('jm-ionote'))$('jm-ionote').hidden=false;
document.querySelectorAll('.jm-sw input[data-o]').forEach(i=>{const k=i.dataset.o;i.checked=!!opt[k];i.addEventListener('change',()=>{opt[k]=i.checked;st.set('okb-jm-'+k,i.checked?'1':'0');if(!i.checked)return;ac();
 if(k==='tick')click();else if(k==='warn')playSnd('ghanti',0.75);else if(k==='sig'){if(!playSnd('mala-poorn',1))shankh()}else if(k==='vib')vib(200);else if(k==='voice')speak('माला पूर्ण। कुल '+malas+' मालाएँ।')})});

/* ---------- dhyan mode: black screen, tap anywhere, dim count with a ring ---------- */
let dz=null, dzWake=null, dzHint=0;
function dzDraw(){if(!dz||dz.hidden)return;const c=pendingTurn?108:count;dz.querySelector('.jm-dz-n').textContent=c;
 dz.querySelector('.fg').style.strokeDashoffset=String(ringLen*(1-c/108));dz.classList.toggle('near',c>=100);
 dz.querySelector('.jm-dz-m').textContent=mantra();dz.querySelector('.jm-dz-s').textContent='मालाएँ '+malas+' · आज '+(days[dayKey()]||0)}
function dzDone(){if(!dz||dz.hidden)return;dz.classList.remove('done');void dz.offsetWidth;dz.classList.add('done')}
const ringLen=2*Math.PI*96;
async function wake(){try{if(navigator.wakeLock&&dz&&!dz.hidden&&document.visibilityState==='visible')dzWake=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',wake);
function dzBuild(){dz=document.createElement('div');dz.className='jm-dz';dz.hidden=true;dz.setAttribute('role','button');dz.tabIndex=0;dz.setAttribute('aria-label','ध्यान मोड: कहीं भी टैप करें, एक जाप गिना जाएगा');
 dz.innerHTML='<button type="button" class="jm-dz-x" aria-label="ध्यान मोड बंद करें: एक सेकंड दबाकर रखें"><span>✕</span></button><div class="jm-dz-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="96"/><circle class="fg" cx="100" cy="100" r="96" stroke-dasharray="'+ringLen.toFixed(1)+'"/></svg><div class="jm-dz-n" aria-live="off">0</div></div><div class="jm-dz-m"></div><div class="jm-dz-s"></div><div class="jm-dz-h">कहीं भी टैप करें · बाहर आने के लिए ✕ दबाकर रखें</div>';
 document.body.appendChild(dz);
 const x=dz.querySelector('.jm-dz-x');let hold=0;
 const stop=()=>{clearTimeout(hold);x.classList.remove('hold')};
 x.addEventListener('pointerdown',e=>{e.stopPropagation();x.classList.add('hold');hold=setTimeout(()=>{stop();dzClose(true)},1000)});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>x.addEventListener(t,e=>{e.stopPropagation();stop()}));
 x.addEventListener('click',e=>e.stopPropagation());
 let d=null;
 dz.addEventListener('pointerdown',e=>{if(e.target.closest('.jm-dz-x')||d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,used:false};ac()});
 dz.addEventListener('pointermove',e=>{if(!d||d.used||e.pointerId!==d.id)return;if(e.clientY-d.y>28&&Math.abs(e.clientX-d.x)<60){d.used=true;tap()}});
 dz.addEventListener('pointerup',e=>{if(!d||e.pointerId!==d.id)return;if(!d.used&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<24)tap();d=null});
 dz.addEventListener('pointercancel',()=>{d=null});
 dz.addEventListener('contextmenu',e=>e.preventDefault());
 dz.addEventListener('keydown',e=>{if(e.key==='Escape'){dzClose(true);return}if(e.code==='Space'||e.key==='Enter'||e.code==='ArrowDown'){e.preventDefault();ac();tap()}});
 window.addEventListener('popstate',()=>{if(dz&&!dz.hidden)dzClose(false)})}
function dzOpen(){if(!dz)dzBuild();session('playback');ac();dz.hidden=false;document.documentElement.style.overflow='hidden';
 const h=dz.querySelector('.jm-dz-h');h.classList.remove('off');clearTimeout(dzHint);dzHint=setTimeout(()=>h.classList.add('off'),5000);
 try{history.pushState({jmdz:1},'')}catch(e){}
 try{if(dz.requestFullscreen&&!iOS)dz.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(e){}
 wake();dzDraw();dz.focus({preventScroll:true})}
function dzClose(back){if(!dz||dz.hidden)return;dz.hidden=true;document.documentElement.style.overflow='';session('auto');
 try{if(dzWake)dzWake.release()}catch(e){}dzWake=null;
 try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
 if(back&&history.state&&history.state.jmdz)try{history.back()}catch(e){}
 const b=$('jm-dhyan');if(b)b.focus({preventScroll:true})}
if($('jm-dhyan'))$('jm-dhyan').addEventListener('click',dzOpen);
const bbtn=document.querySelectorAll('.jm-beads button');
bbtn.forEach(b=>b.addEventListener('click',()=>{type=SPR[b.dataset.b]?b.dataset.b:'rud';bbtn.forEach(x=>x.setAttribute('aria-pressed',x===b));save();click();kick()}));
bbtn.forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===type));
sel.addEventListener('change',()=>{draw();save()});custom.addEventListener('input',()=>{draw();save()});
$('reset').addEventListener('click',()=>{if(!confirm('इस माला की गिनती शून्य करें? पूरी मालाएँ और कुल जाप बने रहेंगे।'))return;count=0;dir=1;p=1;draw();save();kick()});
draw();
})();
