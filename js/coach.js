/* โค้ช: วิเคราะห์ว่าถนัดหรือไม่ถนัดเรื่องไหนจากผลสอบ ทำบทเสริม และย้ำเรื่องเดิมในบทถัดไป
   ผลการทบทวนเก็บเป็นการสอบของบท 'review' โดย w เก็บทุกข้อที่ตอบ: '+รหัสข้อ' คือถูก '-รหัสข้อ\tคำตอบที่เลือก' คือผิด
   รหัสข้อ: b:ทักษะ:ลำดับ = ข้อฝึก, q:บท:ลำดับ = ข้อสอบท้ายบท */
window.COACH=(()=>{'use strict';
const A=()=>window.__app,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const les=id=>LESSONS.find(l=>l.id===id),nm=k=>SKILLS[k][0],lid=k=>SKILLS[k][1];
const ask=s=>String(s).split('\t')[0],ans=s=>String(s).split('\t')[1]||'';
/* ข้อสอบจากรหัส */
function item(key){const[t,a,b]=key.split(':');if(t==='b'){const k=SKILLS[a],x=k&&k[4][+b];return x?{q:x[0],o:x[1],a:0,why:x[2],sk:a,s:k[2],key}:null}
  const l=les(a),x=l&&l.quiz[+b];return x?{q:x.q,o:x.o,a:x.a,why:x.why,sk:(QSKILL[a]||[])[+b],s:x.s,key}:null}
/* รวมหลักฐานรายทักษะ ครั้งใหม่มีน้ำหนักมากกว่าครั้งเก่า ข้อที่เคยเห็นแล้วมีน้ำหนักครึ่งเดียว */
function stats(D){const ev=[];
  for(const[id,r]of Object.entries((D&&D.l)||{}))for(const t of r.tries||[]){const w=t.w||[];
    if(id==='review'){for(const e of w){const it=item(ask(e).slice(1));if(it&&SKILLS[it.sk])ev.push({d:t.d,k:it.sk,key:it.key,ok:e[0]==='+',q:it.q,a:ans(e)})}continue}
    const l=les(id),m=QSKILL[id];if(!l||!m)continue;const miss=new Map(w.map(x=>[ask(x),ans(x)]));
    l.quiz.forEach((q,i)=>{if(SKILLS[m[i]])ev.push({d:t.d,k:m[i],key:`q:${id}:${i}`,ok:!miss.has(q.q),q:q.q,a:miss.get(q.q)||''})})}
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);const seen=new Set(),by={};
  for(const e of ev){e.u=seen.has(e.key)?.5:1;seen.add(e.key);(by[e.k]=by[e.k]||[]).push(e)}
  return Object.entries(by).map(([k,v])=>{const ds=[...new Set(v.map(e=>e.d))].reverse();let a=0,b=0;for(const e of v){const x=e.u*Math.pow(.5,ds.indexOf(e.d));b+=x;if(e.ok)a+=x}
    const last=new Map();for(const e of v)last.set(e.key,e);const miss=[...last.values()].filter(e=>!e.ok),p=a/b,n=v.length;
    return{k,p,n,right:v.filter(e=>e.ok).length,miss,keys:new Set(last.keys()),d:ds[0],lv:p<.5?'weak':p<.8?'mid':n<2?'few':'good'}})}
const weak=D=>stats(D).filter(x=>x.lv==='weak'||x.lv==='mid').sort((a,b)=>a.p-b.p||b.n-a.n);
const LV={weak:'ยังไม่ถนัด',mid:'ใกล้เข้าใจแล้ว',good:'ถนัด',few:'ตอบถูก แต่ข้อมูลยังน้อย'};
const shuf=a=>A().shuf(a);
/* เลือกข้อฝึก: ข้อที่ยังไม่เคยเห็นก่อน แล้วจึงข้อที่เคยพลาด */
function pool(k,st){const s=st||stats(A().S).find(x=>x.k===k),seen=s?s.keys:new Set(),miss=new Set(s?s.miss.map(m=>m.key):[]),b=SKILLS[k][4].map((_,i)=>`b:${k}:${i}`);
  return[...shuf(b.filter(x=>!seen.has(x))),...shuf(b.filter(x=>miss.has(x))),...shuf([...miss].filter(x=>x[0]==='q')),...shuf(b.filter(x=>seen.has(x)&&!miss.has(x)))]}
function log(list){if(!list.length)return;const r=A().rec('review');r.tries.push({id:A().uid(),s:list.filter(x=>x.ok).length,n:list.length,d:new Date().toISOString(),w:list.map(x=>(x.ok?'+':'-')+x.key+(x.ok?'':'\t'+x.ans))});A().save();MEMBER_dirty()}
const MEMBER_dirty=()=>window.MEMBER&&MEMBER.dirty();
/* ข้อทบทวนจากบทอื่นที่แทรกท้ายข้อสอบ */
const extra=l=>weak(A().S).filter(x=>lid(x.k)!==l.id).sort((a,b)=>(les(lid(b.k)).subject===l.subject)-(les(lid(a.k)).subject===l.subject)||a.p-b.p).slice(0,2).map(x=>({...item(pool(x.k,x)[0]),x:1}));
/* ฉากที่ตรงกับเรื่องที่ยังไม่ถนัด: บทใหม่ระบุ sk ในฉากได้ บทเดิมใช้ฉากจากแผนที่ทักษะ */
const inScene=(l,i)=>{const s=l.scenes[i],own=s.sk?[].concat(s.sk):Object.keys(SKILLS).filter(k=>lid(k)===l.id&&SKILLS[k][2]===i);return weak(A().S).filter(x=>own.includes(x.k))};
const focus=l=>l.scenes.flatMap((_,i)=>inScene(l,i).map(x=>({i,k:x.k})));
const check=(l,i)=>{const x=inScene(l,i)[0];return x?{...item(pool(x.k,x)[0]),coach:1}:null};
const link=(k,t,c='btn')=>`<a class="${c}" href="#/r/${k}">${t}</a>`;
const bar=x=>`<span class="sb" role="img" aria-label="${Math.round(x.p*100)} เปอร์เซ็นต์"><i style="width:${Math.max(4,Math.round(x.p*100))}%"></i></span>`;
function home(){const w=weak(A().S).slice(0,3);return w.length?`<section class="cx"><div class="wrap"><h2>เสริมจุดที่ยังไม่แม่น</h2><p>เรื่องละราว 3 นาที สรุปสั้น แล้วลองข้อใหม่ที่ไม่ซ้ำข้อสอบเดิม</p><div class="cl">${w.map(x=>`<a href="#/r/${x.k}" style="--lc:${les(lid(x.k)).color}"><small>${les(lid(x.k)).subject}</small><b>${nm(x.k)}</b><span>${LV[x.lv]}</span></a>`).join('')}</div></div></section>`:''}
/* ส่วนในหน้าผลการเรียนและหน้าครอบครัว */
function report(D,mine){const st=stats(D);if(!st.length)return`<h3 class="sh">ถนัดและไม่ถนัดเรื่องไหน</h3><p>ทำข้อสอบท้ายบทอย่างน้อยหนึ่งวิชา แล้วระบบจะเริ่มวิเคราะห์ให้</p>`;
  const row=x=>`<li style="--lc:${les(lid(x.k)).color}"><div><b>${nm(x.k)}</b><small>${les(lid(x.k)).subject} ตอบถูก ${x.right} จาก ${x.n} ข้อ</small>${x.miss.length&&x.lv!=='good'?`<details><summary>ข้อที่ยังพลาด (${x.miss.length})</summary>${x.miss.map(m=>`<div>${esc(m.q)}${m.a?`<br><small>ตอบว่า: ${esc(m.a)}</small>`:''}</div>`).join('')}</details>`:''}</div>${bar(x)}${mine&&x.lv!=='good'&&x.lv!=='few'?link(x.k,'ทบทวน','lk'):''}</li>`;
  const g=(t,l,open,note)=>l.length?`<details class="sg"${open?' open':''}><summary>${t} (${l.length})</summary>${note?`<p>${note}</p>`:''}<ul class="sl">${l.map(row).join('')}</ul></details>`:'';
  const f=v=>st.filter(x=>x.lv===v);
  return`<h3 class="sh">ถนัดและไม่ถนัดเรื่องไหน</h3><p>วิเคราะห์จากข้อสอบท้ายบทและการทบทวน ผลครั้งล่าสุดมีน้ำหนักมากที่สุด</p>${g('ยังไม่ถนัด',f('weak').sort((a,b)=>a.p-b.p),1)}${g('ใกล้เข้าใจแล้ว',f('mid').sort((a,b)=>a.p-b.p),1)}${g('ถนัด',f('good').sort((a,b)=>b.n-a.n),0)}${g('ตอบถูก แต่ข้อมูลยังน้อย',f('few'),0,'ตอบถูกเพียงข้อเดียว ยังสรุปไม่ได้ว่าถนัด')}`}
/* สรุปให้ Claude ใช้เขียนบทเรียนใหม่ ไม่มีชื่อหรืออีเมล */
function brief(D){const st=stats(D),L=v=>st.filter(x=>x.lv===v),one=x=>`- ${nm(x.k)} [${x.k}] (${les(lid(x.k)).subject}) ถูก ${x.right}/${x.n}`;
  const rows=[...L('weak'),...L('mid')].sort((a,b)=>a.p-b.p);
  return['สรุปผลการเรียนจากเว็บย้อนเวลาเรียน ม.2 สำหรับออกแบบบทเรียนถัดไป','วันที่ '+new Date().toLocaleDateString('th-TH',{dateStyle:'long'}),'',
   'บทที่ทำข้อสอบแล้ว: '+(LESSONS.filter(l=>D.l[l.id]&&(D.l[l.id].tries||[]).length).map(l=>{const t=D.l[l.id].tries,x=t[t.length-1];return`${l.subject} ${x.s}/${x.n}`}).join(', ')||'ยังไม่มี'),'',
   'เรื่องที่ยังไม่ถนัด เรียงจากอ่อนที่สุด:',...(rows.length?rows.flatMap(x=>[one(x),...x.miss.map(m=>`    พลาด: ${m.q}${m.a?` (ตอบว่า ${m.a})`:''}`)]):['- ไม่มี']),'',
   'เรื่องที่ถนัด:',...(L('good').length?L('good').map(one):['- ยังไม่มี']),'',
   'ช่วยทำบทเรียนถัดไปให้เสริมเรื่องที่ไม่ถนัดข้างต้น อธิบายด้วยมุมใหม่ และใช้เรื่องที่ถนัดเป็นตัวช่วยเชื่อม'].join('\n')}
/* หน้าทบทวนรายทักษะ */
function page(k){const ap=A(),l=les(lid(k)),S=SKILLS[k],root=document.getElementById('app');ap.stopAll();document.title='ทบทวน '+S[0];scrollTo(0,0);
  const top=`<div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a><a class="r" href="#/report">ผลการเรียน</a></div>`,wrap=h=>{root.innerHTML=`<div class="quiz" style="--lc:${l.color}"><div class="in">${top}${h}</div></div>`;scrollTo(0,0)};
  ap.setCur(l.id);let qs,n,done;
  const intro=()=>{wrap(`<div class="lv">ทบทวน ${l.subject}</div><h2>${S[0]}</h2><div class="th static rv">${ap.svgOf(l.scenes[S[2]])}</div><ol class="tip">${S[3].map(t=>`<li>${t}</li>`).join('')}</ol><div class="act"><button class="btn go">ลองทำข้อใหม่</button><a class="btn sec" href="#/l/${l.id}/${S[2]}">ดูฉากนี้อีกครั้ง</a></div>`);ap.allTags();root.querySelector('.go').onclick=()=>{qs=[...new Set(pool(k))].slice(0,4).map(item).map(q=>({...q,ord:shuf(q.o.map((_,i)=>i))}));n=0;done=[];draw()}};
  const draw=()=>{const q=qs[n];wrap(`<div class="lv">ทบทวน ${S[0]} ข้อ ${n+1} จาก ${qs.length}</div><h2>${esc(q.q)}</h2><div class="qo" role="group">${q.ord.map(i=>`<button data-i="${i}">${esc(q.o[i])}</button>`).join('')}</div><p class="fb" aria-live="polite"></p><div class="act"></div>`);
    const B=[...root.querySelectorAll('.qo button')];B.forEach(b=>b.onclick=()=>{const i=+b.dataset.i,ok=i===q.a;B.forEach(x=>{x.disabled=true;if(+x.dataset.i===q.a)x.classList.add('ok')});if(!ok)b.classList.add('no');done.push({key:q.key,ok,ans:q.o[i]});
      root.querySelector('.fb').innerHTML=`<b>${ok?'ถูกต้อง':'ยังไม่ใช่'}</b> ${esc(q.why)}`;const a=document.createElement('button');a.className='btn';a.textContent=n+1<qs.length?'ข้อต่อไป':'ดูผล';a.onclick=()=>{if(++n<qs.length)draw();else end()};root.querySelector('.act').append(a);a.focus()})};
  const end=()=>{log(done);const s=done.filter(x=>x.ok).length,x=stats(ap.S).find(z=>z.k===k),nx=weak(ap.S).find(z=>z.k!==k);ap.setCur(null);
    wrap(`<h2>${S[0]}</h2><div class="score"><b>${s}/${done.length}</b><span>${LV[x.lv]}</span></div><p>${x.lv==='good'?'เข้าใจเรื่องนี้แล้ว ระบบย้ายไปอยู่กลุ่มที่ถนัด':s===done.length?'ตอบถูกทุกข้อ กลับมาทบทวนอีกครั้งวันหลัง จะได้แน่ใจว่าจำได้จริง':'ยังมีจุดที่สับสน ลองดูฉากนั้นอีกครั้ง แล้วค่อยกลับมาทำใหม่'}</p><div class="act">${nx?link(nx.k,'ทบทวนต่อ: '+nm(nx.k)):''}<a class="btn sec" href="#/l/${l.id}/${S[2]}">ดูฉากนี้</a><button class="btn sec ag">ทำอีกครั้ง</button><a class="btn sec" href="#/">หน้าแรก</a></div>`);root.querySelector('.ag').onclick=()=>{ap.setCur(l.id);intro()}};
  intro()}
/* ลิงก์ทบทวนใต้ผลสอบ */
const after=ks=>{const u=[...new Set(ks)].filter(k=>SKILLS[k]);return u.length?`<div class="cx in2"><h3>เรื่องที่ควรทบทวน</h3><div class="cl">${u.slice(0,4).map(k=>`<a href="#/r/${k}" style="--lc:${les(lid(k)).color}"><small>ราว 3 นาที</small><b>${nm(k)}</b></a>`).join('')}</div></div>`:''};
return{stats,weak,extra,check,focus,home,report,brief,page,after,log,nm,ask,has:k=>!!SKILLS[k],skill:(l,i)=>(QSKILL[l]||[])[i]}})();
