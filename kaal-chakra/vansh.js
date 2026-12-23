/* Kaal-Chakra vanshavali (23 Dec 2026): pita / santan links inside a card's sheet, and a family-tree panel.
   Data: vansh-data.js (made by tools/kc_vansh.py). Uses the wheel's own E, go(), openSheet(), closeSheet().
   The panel sits above the ad strip (bottom: var(--adh)), like the list and the sheet. */
(function(){
const EN=/^en/i.test(document.documentElement.lang||'');
const L=EN?{h:'🌳 Family tree',f:'Father / ancestor',c:'Children',r:'Related cards',all:'🌳 See the full family tree',gap:'several generations',x:'Close',tip:'Gold names open their card.',par:'Comes from'}
          :{h:'🌳 वंशावली',f:'पिता / पूर्वज',c:'संतान',r:'इसी से जुड़े कार्ड',all:'🌳 पूरी वंशावली देखें',gap:'बीच में कई पीढ़ियाँ',x:'बंद करें',tip:'सुनहरे नाम पर टैप करें, उसका कार्ड खुलेगा।',par:'यहाँ से आए'};
const css=`.vsb{margin:18px 0 6px;padding:12px;border:1px solid #f5c66b55;border-radius:14px;background:#ffffff08}
.vsb h3{margin:0 0 8px;font-size:1rem;color:#f5c66b}.vrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;font-size:.88rem}
.vrow>b{font-weight:400;opacity:.75;margin-right:2px}.vch{border:1px solid #f5c66b;background:#f5c66b1f;color:#ffe3a6;border-radius:999px;padding:5px 11px;font:inherit;font-size:.86rem;cursor:pointer}
.vnm{border:1px dashed #ffffff40;border-radius:999px;padding:5px 11px;opacity:.8}.vgap{opacity:.6;font-size:.8rem}
.vbtn{width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid #f5c66b;background:#f5c66b22;color:#ffe3a6;font:inherit;font-weight:700;cursor:pointer}
#vt{position:fixed;inset:0 0 var(--adh) 0;z-index:31;background:#0d0805f7;transform:translateX(100%);transition:transform .35s;display:flex;flex-direction:column}
#vt.on{transform:none}#vt .vth{display:flex;gap:8px;align-items:center;padding:12px 12px 6px}#vt .vth h2{flex:1;margin:0;font-size:1.25rem;color:var(--gold,#f5c66b)}
#vt .vx{border:1px solid #ffffff40;background:#ffffff10;color:#fff;border-radius:10px;padding:7px 12px;font:inherit;cursor:pointer}
#vtabs{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px}#vtabs button{flex:none;border:1px solid #ffffff30;background:#ffffff0a;color:#efe2cc;border-radius:999px;padding:6px 12px;font:inherit;font-size:.85rem;cursor:pointer}
#vtabs button.on{border-color:#f5c66b;color:#ffe3a6;background:#f5c66b22}#vtb{overflow-y:auto;padding:0 12px 40px;flex:1}
#vtb .vn{display:block;margin:3px 0;padding:6px 10px;border-left:2px solid #f5c66b55;border-radius:0 10px 10px 0;font-size:.95rem;color:#efe2cc;background:none;text-align:left;font-family:inherit;width:auto}
#vtb button.vn{color:#ffe3a6;background:#f5c66b14;cursor:pointer}#vtb .vn.me{background:#f5c66b44;outline:1px solid #f5c66b}
#vtb .vg{margin:2px 0;font-size:.78rem;opacity:.55}#vtb .vnote{font-size:.8rem;opacity:.7;margin:8px 0 12px;line-height:1.5}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const sl=e=>(e.r||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let IDX=null,BY=null,KIDS=null;
function prep(){if(IDX||!window.VANSH||typeof E==='undefined')return!!IDX;IDX={};E.forEach((e,i)=>{IDX[sl(e)]=i});BY={};KIDS={};
 for(const[k,v]of Object.entries(VANSH.n)){v[4].forEach(s=>{(BY[s]=BY[s]||[]).push(k)});if(v[3])(KIDS[v[3]]=KIDS[v[3]]||[]).push(k)}return true}
const nm=k=>VANSH.n[k][EN?2:1];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function chip(k,self,from){const v=VANSH.n[k],s=v[4].find(x=>x!==self&&IDX[x]!=null)||(v[4][0]!==self?v[4][0]:null),
 lb=esc(nm(k))+(from&&v[0]!==from?' · '+esc(VANSH.t[v[0]][EN?1:0]):'');
 return s!=null&&IDX[s]!=null?`<button class="vch" data-s="${s}">${lb}</button>`:`<span class="vnm">${lb}</span>`}
function cardTitle(s){const i=IDX[s];return i==null?s:E[i].t}
window.vanshSheet=function(e,i){if(!prep())return;const s=sl(e),ks=BY[s];if(!ks)return;const k=ks[0],v=VANSH.n[k],t=VANSH.t[v[0]];
 const par=v[3]?`<div class="vrow"><b>${L.f}:</b>${v[5]?`<span class="vgap">${L.gap} ⋮</span>`:''}${chip(v[3],s,v[0])}</div>`:'';
 const kids=(KIDS[k]||[]);const kd=kids.length?`<div class="vrow"><b>${L.c}:</b>${kids.map(c=>(VANSH.n[c][5]?`<span class="vgap">⋮</span>`:'')+chip(c,s,v[0])).join('')}</div>`:'';
 const rel=[...new Set(ks.flatMap(x=>VANSH.n[x][4]))].filter(x=>x!==s&&IDX[x]!=null);
 const rl=rel.length?`<div class="vrow"><b>${L.r}:</b>${rel.map(x=>`<button class="vch" data-s="${x}">${esc(cardTitle(x))}</button>`).join('')}</div>`:'';
 const box=document.createElement('div');box.className='vsb';
 box.innerHTML=`<h3>${L.h} · ${esc(t[EN?1:0])}</h3>${par}${kd}${rl}<button class="vbtn" data-k="${k}">${L.all}</button>`;
 const kt=document.getElementById('kt');if(kt)kt.after(box)};
function jump(s){const i=IDX[s];if(i==null)return;closeTree();openSheet(i);go(i,.2)}
function closeTree(){const p=document.getElementById('vt');if(p)p.classList.remove('on')}
function tree(t,me){const v=VANSH.t[t],out=[];const root=v[2],rp=VANSH.n[root][3];
 if(rp){const o=VANSH.n[rp][0];out.push(`<div class="vrow"><b>${L.par}:</b><button class="vch" data-t="${o}" data-m="${rp}">${esc(nm(rp))} · ${esc(VANSH.t[o][EN?1:0])}</button></div>`)}
 (function walk(k,d){const n=VANSH.n[k],pad=`style="margin-left:${Math.min(d,9)*14}px"`;
  if(n[5])out.push(`<div class="vg" ${pad}>⋮ ${L.gap}</div>`);
  const s=n[4].find(x=>IDX[x]!=null);
  out.push(s?`<button class="vn${k===me?' me':''}" ${pad} data-s="${s}" data-k="${k}">${esc(nm(k))}</button>`:`<span class="vn${k===me?' me':''}" ${pad} data-k="${k}">${esc(nm(k))}</span>`);
  (KIDS[k]||[]).filter(c=>VANSH.n[c][0]!==t).forEach(c=>{const o=VANSH.n[c][0];out.push(`<div style="margin:3px 0 3px ${Math.min(d+1,9)*14}px"><button class="vch" data-t="${o}" data-m="${c}">→ ${esc(nm(c))} · ${esc(VANSH.t[o][EN?1:0])}</button></div>`)});
  (KIDS[k]||[]).filter(c=>VANSH.n[c][0]===t).forEach(c=>walk(c,d+1));
 })(root,0);
 return `<p class="vnote">${esc(v[EN?4:3])} ${L.tip}</p>`+out.join('')}
function openTree(t,me){if(!prep())return;let p=document.getElementById('vt');
 if(!p){p=document.createElement('div');p.id='vt';p.innerHTML=`<div class="vth"><h2>${L.h}</h2><button class="vx">✕ ${L.x}</button></div><div id="vtabs"></div><div id="vtb"></div>`;document.body.appendChild(p);
  p.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.classList.contains('vx'))return closeTree();
   if(b.dataset.t)return openTree(b.dataset.t,b.dataset.m);if(b.dataset.s)return jump(b.dataset.s)})}
 p.querySelector('#vtabs').innerHTML=Object.keys(VANSH.t).map(x=>`<button class="${x===t?'on':''}" data-t="${x}">${esc(VANSH.t[x][EN?1:0])}</button>`).join('');
 const b=p.querySelector('#vtb');b.innerHTML=tree(t,me);p.classList.add('on');
 requestAnimationFrame(()=>{const m=b.querySelector('.me');b.scrollTop=m?Math.max(0,m.offsetTop-b.offsetTop-120):0})}
document.addEventListener('click',ev=>{const b=ev.target.closest('.vsb button');if(!b)return;ev.stopPropagation();
 if(b.dataset.k){const k=b.dataset.k;openTree(VANSH.n[k][0],k)}else if(b.dataset.s)jump(b.dataset.s)},true);
window.vanshTree=openTree;
})();
