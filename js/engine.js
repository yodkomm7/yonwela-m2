(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* ---------- ที่เก็บผลการเรียน (อยู่ในเครื่องนี้เท่านั้น) ---------- */
const KEY='yonwela-m2',WHO=KEY+':who';let who=null,S;
const key=u=>u?KEY+':'+u:KEY,read=u=>{let x;try{x=JSON.parse(localStorage.getItem(key(u)))}catch(e){}x=x||{};x.l=x.l||{};return x};
const put=(u,x)=>{try{localStorage.setItem(key(u),JSON.stringify(x))}catch(e){}},save=()=>put(who,S);S=read(null);
const uid=()=>window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const CO=window.COACH;
const MB=window.MEMBER||{nav:()=>'',note:()=>'',dirty(){},boot:f=>f()};
/* สลับที่เก็บระหว่างผู้เยี่ยมชมกับสมาชิก */
function use(u){const old=S;who=u;S=read(u);for(const k of['mute','rate'])if(S[k]==null&&old[k]!=null)S[k]=old[k];try{u?localStorage.setItem(WHO,u):localStorage.removeItem(WHO)}catch(e){}}
/* เวลาเรียน: นับเฉพาะตอนกำลังดูหรือทำข้อสอบ */
let cur=null,act=Date.now();['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{act=Date.now()},true));
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
setInterval(()=>{if(!cur||document.hidden)return;if(!(pl?pl.s.on:Date.now()-act<120000))return;const r=rec(cur),d=today();r.sec=(r.sec||0)+5;S.days=S.days||{};S.days[d]=(S.days[d]||0)+5;
  if(who){const p=S.pend=S.pend||{sec:{},days:{}};p.sec[cur]=(p.sec[cur]||0)+5;p.days[d]=(p.days[d]||0)+5}save()},5000);
const rec=id=>S.l[id]||(S.l[id]={seen:[],tries:[],pos:0});
const complete=l=>l.scenes.every((_,i)=>rec(l.id).seen.includes(i));
/* ---------- ปี ---------- */
const yr=y=>typeof y==='string'?y:y<0?`ราว ${-y} ปีก่อน ค.ศ.`:`ค.ศ. ${y}`;
const YR=s=>(s.c?'ราว ':'')+yr(s.y),BE=s=>s.b?'พ.ศ. '+s.b:be(s.y);
const be=y=>typeof y==='string'?'':y<0?(y+544>0?`ราว พ.ศ. ${y+544}`:`ราว ${-y-543} ปีก่อนพุทธศักราช`):`พ.ศ. ${y+543}`;
/* ---------- เสียง ---------- */
const syn=window.speechSynthesis;let voices=[];
const loadV=()=>{voices=syn?syn.getVoices():[]};if(syn){loadV();syn.addEventListener&&syn.addEventListener('voiceschanged',loadV)}
const pick=lang=>{const v=voices.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(lang));
  const score=x=>(/natural|online|premium|enhanced/i.test(x.name)?4:0)+(/google/i.test(x.name)?2:0)+(x.lang.endsWith('US')?1:0);
  return v.sort((a,b)=>score(b)-score(a))[0]};
const vis=s=>s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g,'').length;
const txt=l=>typeof l==='string'?l:(l.t||'')+(l.en?' '+l.en:'');
const est=l=>Math.max(1.6,txt(l).length/12.5+.5);
const mins=l=>Math.round((l.scenes.reduce((a,s)=>a+2.2+s.say.reduce((b,x)=>b+est(x)+.35,0)+(s.check?20:0),0))/60);
let utt=null;const prime=()=>{if(syn&&!S.mute)try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn.speak(u)}catch(e){}};
function speakOne(text,lang,rate,cb){
  const v=pick(lang);let done=false,wd;const end=()=>{if(!done){done=true;clearTimeout(wd);cb()}};
  if(!syn||!v||S.mute){const t=setTimeout(end,est(text)*1000/rate);return()=>{done=true;clearTimeout(t)}}
  utt=new SpeechSynthesisUtterance(text);utt.voice=v;utt.lang=v.lang;utt.rate=rate*(lang==='en'?.88:.97);utt.onend=end;let started=false;utt.onstart=()=>{started=true};const st=setTimeout(()=>{if(!started&&!done){syn.cancel();clearTimeout(wd);wd=setTimeout(end,est(text)*1000/rate)}},4000);
  utt.onerror=()=>{if(!done){clearTimeout(wd);wd=setTimeout(end,est(text)*1000/rate)}};
  wd=setTimeout(end,est(text)*2600/rate+4000);syn.cancel();syn.speak(utt);
  return()=>{done=true;clearTimeout(wd);clearTimeout(st);syn.cancel()};
}
function speak(line,rate,cb){const parts=typeof line==='string'?[[line,'th']]:[...(line.en?[[line.ev||line.en,'en']]:[]),...(line.t?[[line.v||line.t,'th']]:[])];
  if(typeof line!=='string'&&line.thFirst)parts.reverse();
  let stop=()=>{},dead=false;const go=i=>{if(dead)return;if(i>=parts.length)return cb();stop=speakOne(parts[i][0],parts[i][1],rate,()=>go(i+1))};go(0);return()=>{dead=true;stop()}}
/* ---------- เสียงพากษ์ที่บันทึกไว้ (audio/manifest.json) ---------- */
let MAN=null;const au=new Audio();au.preload='auto';try{fetch('audio/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(m=>{MAN=m}).catch(()=>{})}catch(e){}
const hash=x=>{let h=5381;for(const c of JSON.stringify(x))h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const clip=(l,i)=>{const c=MAN&&MAN.scenes&&MAN.scenes[l.id+'-'+i];return c&&!c.bad&&c.h===hash(l.scenes[i].say)&&c.t.length===l.scenes[i].say.length?{...c,u:`audio/${l.id}-${i}.mp3?h=${c.k||c.h}`,ref:c}:null};
const same=u=>au.getAttribute('src')===u;
const primeAu=u=>{au.src=u;const p=au.play();if(p)p.then(()=>{if(!au._go)au.pause()}).catch(()=>{})};
function playClip(c,from,rate,onLine,onEnd,onFail){let live=true,iv,k=from;const off=()=>{live=false;au._go=false;clearInterval(iv);au.onended=au.onerror=null;au.pause()};
  const fail=()=>{if(!live)return;off();c.ref.bad=true;onFail()};if(!same(c.u))au.src=c.u;else if(au.error){setTimeout(fail);return off}au.onerror=fail;au.onended=()=>{if(live){off();onEnd()}};
  const go=()=>{if(!live)return;au.currentTime=from?c.t[from]:0;au.playbackRate=rate;au._go=true;const p=au.play();if(p)p.catch(e=>{if(e.name!=='AbortError')fail()})};
  au.readyState>=1?go():au.addEventListener('loadedmetadata',go,{once:true});
  const t0=Date.now();iv=setInterval(()=>{if(!au.currentTime&&Date.now()-t0>12000)return fail();while(au._go&&!au.seeking&&k+1<c.t.length&&au.currentTime>=c.t[k+1]-.04)onLine(++k)},60);return off}
/* ---------- วาดฉาก ---------- */
const svgOf=(sc,cls='')=>`<svg viewBox="0 0 1280 720" class="${cls}" role="img" aria-label="${esc(sc.alt||sc.place||'ภาพประกอบ')}">${sc.art()}</svg>`;
function tags(svg){$$('.tag',svg).forEach(g=>{const t=$('text',g);let b;try{b=t.getBBox()}catch(e){return}if(!b.width)return;g.dataset.ok=1;const p=+g.dataset.p;
  const old=$('rect',g),r=old||document.createElementNS('http://www.w3.org/2000/svg','rect');for(const[k,v]of Object.entries({x:b.x-p,y:b.y-p*.35,width:b.width+2*p,height:b.height+p*.7,rx:Math.min(14,p),fill:g.dataset.bg}))r.setAttribute(k,v);if(!old)g.insertBefore(r,t)})}
if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>$$('svg').forEach(tags));
const allTags=()=>{$$('svg').forEach(tags);return document.fonts.ready.then(()=>$$('svg').forEach(tags))};
const DIAL=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#FFC233"/><circle cx="20" cy="20" r="13" fill="#fff"/><path class="hand" d="M20 11V20L26 24" fill="none" stroke="#14284B" stroke-width="3.4" stroke-linecap="round"/></svg>`;
/* ---------- หน้าแรก ---------- */
const pos=y=>{const n=typeof y==='number'?y:2025;const p=[[-1850,0],[0,16],[1200,30],[1500,44],[1700,60],[1850,74],[1950,88],[2026,100]];for(let i=1;i<p.length;i++)if(n<=p[i][0])return p[i-1][1]+(n-p[i-1][0])/(p[i][0]-p[i-1][0])*(p[i][1]-p[i-1][1]);return 100};
function home(){
  stopAll();document.title='ย้อนเวลาเรียน ม.2';
  const nx=LESSONS.find(l=>!rec(l.id).tries.length)||LESSONS[0];
  app.innerHTML=`<div class="wrap"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a>${MB.nav()}</div>${MB.note()}
  <main class="hero"><div><h1>ทุกวิชามีเรื่องจริงซ่อนอยู่</h1><p>ดูแอนิเมชันจากเหตุการณ์ที่เกิดขึ้นจริงในประวัติศาสตร์ แล้วลองทำข้อสอบว่าจับประเด็นได้แค่ไหน เนื้อหาตามหลักสูตร ม.2 และแถมเรื่องของ ม.3 ให้รู้ก่อน</p><a class="btn" href="#/l/${nx.id}">${rec(nx.id).seen.length&&!complete(nx)?'ดูต่อ':'เริ่มดู'}: ${nx.title}</a></div>
  <a class="th static" href="#/l/${nx.id}" aria-label="${nx.title}">${svgOf(nx.scenes[nx.cover||0])}</a></main></div>
  ${CO.home()}<section class="list"><div class="wrap"><h2>${LESSONS.length===8?'8 วิชา 8 การเดินทาง':LESSONS.length+' การเดินทาง'}</h2><p>จุดบนเส้นเวลาคือปีที่แต่ละเรื่องพาไป</p>
  ${LESSONS.map(l=>{const r=rec(l.id),b=r.tries.length?Math.max(...r.tries.map(t=>t.s)):null,ys=l.scenes.map(s=>s.y).filter(y=>typeof y==='number');const a=Math.min(...ys),z=Math.max(...ys);
    return `<a class="row" href="#/l/${l.id}" style="--lc:${l.color}"><div class="th static">${svgOf(l.scenes[l.cover||0])}</div><div><div class="sj">${l.subject}</div><h3>${l.title}</h3><small>${l.sub} (ราว ${mins(l)} นาที)</small>
    <div class="yrs">${[...new Set(ys)].map(y=>`<i style="left:${pos(y)}%"></i>`).join('')}<em style="left:${pos(a)}%;${pos(a)>60?'transform:translateX(-100%)':''}">${yr(a)}</em>${pos(z)-pos(a)>34?`<em style="left:${pos(z)}%;transform:translateX(-${pos(z)>88?100:50}%)">${yr(z)}</em>`:''}</div></div>
    <div class="st">${b!=null?`<b>${b}/${l.quiz.length}</b>ทำข้อสอบแล้ว`:complete(l)?'ดูจบแล้ว<br>รอทำข้อสอบ':r.seen.length?`ดูแล้ว<br>${r.seen.length}/${l.scenes.length} ฉาก`:'ยังไม่ได้ดู'}</div></a>`}).join('')}</div></section>
  <footer><div class="wrap">${who?'ผลการเรียนบันทึกไว้ในบัญชีของคุณ':'ถ้าไม่เข้าสู่ระบบ ผลการเรียนจะอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น'} ภาพตัวละครเป็นภาพวาดประกอบ ไม่ใช่ภาพเหมือนบุคคลจริง</div></footer>`;allTags();scrollTo(0,0)}
/* ---------- เครื่องเล่น ---------- */
let pl=null;function stopAll(){cur=null;if(pl){pl.kill();pl=null}if(syn)syn.cancel()}
function play(l,start){
  stopAll();cur=l.id;document.title=l.title;const r=rec(l.id);let i=start!=null?start:(r.pos&&r.pos<l.scenes.length&&!complete(l)?r.pos:0),j=-1,on=false,stop=()=>{},tm=0,done=false;
  app.innerHTML=`<div class="play"><div class="bar"><a href="#/">กลับ</a><div class="tt">${l.subject}: ${l.title}</div><a href="#/i/${l.id}">แหล่งอ้างอิง</a></div><div class="nv"></div>
  <div class="stw"><div class="stage"></div><div class="cap" aria-live="off"></div></div>
  <div class="segs">${l.scenes.map((s,k)=>`<button data-k="${k}" aria-label="ไปฉากที่ ${k+1} ${esc(s.place||'')}" title="${esc(s.place||'')}"></button>`).join('')}</div>
  <div class="ctl"><button class="bk" aria-label="ย้อนหนึ่งประโยค">ย้อน</button><button class="pp">เล่น</button><button class="nx" aria-label="ข้ามหนึ่งประโยค">ถัดไป</button><button class="mu"></button>
  <select class="sp" aria-label="ความเร็ว">${[.8,1,1.2,1.4].map(x=>`<option value="${x}">เร็ว ${x}x</option>`).join('')}</select><button class="fs">เต็มจอ</button></div></div>`;
  const st=$('.stage'),cap=$('.cap'),pp=$('.pp'),mu=$('.mu'),sp=$('.sp');sp.value=S.rate||1;
  const muT=()=>mu.textContent=S.mute?'เปิดเสียง':'ปิดเสียง';muT();
  const voiceNote=()=>{$('.nv')&&($('.nv').innerHTML=(!pick('th')&&!S.mute&&!clip(l,i))?'<div class="note">เครื่องนี้ไม่มีเสียงอ่านภาษาไทย จะเล่นพร้อมคำบรรยายแทน ถ้าอยากได้เสียงให้เปิดด้วย Microsoft Edge</div>':'')};setTimeout(voiceNote,1500);
  const sc=()=>l.scenes[i];
  const show=()=>{$$('.a',st).forEach(g=>{const a=+g.dataset.at,o=g.dataset.out;g.classList.toggle('on',j>=a&&(o==null||j<+o))})};
  const capSet=()=>{const x=sc().say[j];cap.innerHTML=x==null?`<span style="opacity:.8">ฉากที่ ${i+1} จาก ${l.scenes.length}: ${esc(sc().place)}</span>`:typeof x==='string'?esc(x):(x.en?`<span class="en" lang="en">${esc(x.en)}</span>`:'')+(x.t?`<span>${esc(x.t)}</span>`:'')};
  const paint=()=>{const v=$('svg',st);st.classList.toggle('paused',!on);try{const s=$$('svg',st).find(x=>x.getAttribute('viewBox')==='0 0 1280 720');on?s.unpauseAnimations():s.pauseAnimations()}catch(e){}pp.textContent=on?'หยุดพัก':'เล่น'};
  const segs=()=>$$('.segs button').forEach((b,k)=>b.className=k===i?'cur':r.seen.includes(k)?'done':'');
  function load(travel){j=-1;const s=sc();r.pos=i;save();st.innerHTML=svgOf(s)+`<div class="dial">${DIAL}<span>${YR(s)}${BE(s)?` (${BE(s)})`:''}<small>${esc(s.place)}</small></span></div>`;tags($('svg',st));document.fonts.ready.then(()=>st.firstChild&&tags(st.firstChild));segs();capSet();paint();st.classList.toggle('travel',!!travel)}
  function clear(){stop();stop=()=>{};clearTimeout(tm)}
  function run(){clear();if(!on)return;if(j<0){st.classList.add('travel');tm=setTimeout(()=>{st.classList.remove('travel');j=0;run()},1700);return}
    st.classList.remove('travel');show();capSet();const c=!S.mute&&clip(l,i);if(c){stop=playClip(c,j,S.rate||1,k=>{j=k;show();capSet()},()=>{tm=setTimeout(endScene,350)},run);return}
    stop=speak(sc().say[j],S.rate||1,()=>{tm=setTimeout(next,320)})}
  function next(){if(j+1<sc().say.length){j++;run();if(!on){show();capSet()}}else endScene()}
  function endScene(){clear();if(!r.seen.includes(i)){r.seen.push(i);save();MB.dirty()}segs();const c=[sc().check,CO.check(l,i)].filter(Boolean);if(c.length&&!st.querySelector('.ov'))return ask(c);adv()}
  function adv(){if(i+1<l.scenes.length){i++;load(on);run()}else finish()}
  function ask([c,...more]){on=false;paint();const ord=shuf(c.o.map((_,k)=>k)),o=document.createElement('div');o.className='ov';o.innerHTML=`${c.coach?`<div class="ctag">ย้ำจุดที่เคยพลาด: ${CO.nm(c.sk)}</div>`:''}<h2>${esc(c.q)}</h2><div class="ops">${ord.map(k=>`<button data-k="${k}">${esc(c.o[k])}</button>`).join('')}</div><p class="wy" aria-live="polite">${c.coach?'ไม่นับคะแนน แต่ช่วยให้ระบบรู้ว่าเข้าใจแล้วหรือยัง':'ลองคิดก่อน ข้อนี้ไม่นับคะแนน'}</p>`;st.append(o);cap.textContent='';
    $$('.ops button',o).forEach(b=>b.onclick=()=>{$$('.ops button',o).forEach(x=>{x.disabled=true;if(+x.dataset.k===c.a)x.classList.add('ok')});if(+b.dataset.k!==c.a)b.classList.add('no');if(c.coach)CO.log([{key:c.key,ok:+b.dataset.k===c.a,ans:c.o[+b.dataset.k]}]);
      $('.wy',o).textContent=(+b.dataset.k===c.a?'ถูกต้อง ':'ยังไม่ใช่ ')+c.why;const n=document.createElement('button');n.className='big';n.textContent='ดูต่อ';n.onclick=()=>{o.remove();if(more.length)return ask(more);on=true;adv();paint()};o.append(n);n.focus()})}
  function finish(){on=false;paint();done=true;const ok=complete(l),o=document.createElement('div');o.className='ov';const miss=l.scenes.findIndex((_,k)=>!r.seen.includes(k));
    o.innerHTML=ok?`<h2>จบเรื่องแล้ว ถึงเวลาทดสอบ</h2><p>ข้อสอบ ${l.quiz.length} ข้อ รู้ผลและคำอธิบายหลังทำครบ</p><button class="big">ทำข้อสอบ</button>`:`<h2>ยังมีฉากที่ข้ามไป</h2><p>ดูให้ครบทุกฉากก่อน แล้วข้อสอบจะเปิด</p><button class="big">ไปฉากที่ยังไม่ได้ดู</button>`;
    st.append(o);cap.textContent='';$('.big',o).onclick=()=>ok?location.hash='#/q/'+l.id:(i=miss,on=true,load(true),run())}
  const toggle=()=>{if(st.querySelector('.ov'))return;on=!on;paint();on?run():clear()};
  pp.onclick=toggle;
  $('.nx').onclick=()=>{if(st.querySelector('.ov'))return;clear();st.classList.remove('travel');next()};
  $('.bk').onclick=()=>{const ov=st.querySelector('.ov');if(ov)ov.remove();clear();if(j>0)j--;else if(i>0&&!ov){i--;load();j=sc().say.length-1}show();capSet();if(on)run()};
  mu.onclick=()=>{S.mute=!S.mute;save();muT();voiceNote();if(on)run()};
  sp.onchange=()=>{S.rate=+sp.value;save();if(on)run()};
  $('.fs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():$('.play').requestFullscreen&&$('.play').requestFullscreen()};
  $$('.segs button').forEach(b=>b.onclick=()=>{clear();i=+b.dataset.k;load(on);run()});
  const key=e=>{if(/SELECT|BUTTON|A/.test(e.target.tagName)&&e.key===' ')return;if(e.key===' '){e.preventDefault();toggle()}if(e.key==='ArrowRight')$('.nx').click();if(e.key==='ArrowLeft')$('.bk').click()};
  const hid=()=>{if(document.hidden&&on)toggle()};
  document.addEventListener('keydown',key);document.addEventListener('visibilitychange',hid);
  pl={kill(){clear();on=false;document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hid)},
    _at(a,b){clear();i=a;load();j=b<0?sc().say.length-1:b;show();capSet();st.classList.remove('travel')},_end:endScene,_next:()=>next(),get s(){return{i,j,on}}};window.__pl=pl;
  load();
  const o=document.createElement('div');o.className='ov';const fo=CO.focus(l);o.innerHTML=`<h2>${l.title}</h2><p>${l.intro}</p>${fo.length?`<p class="fo"><b>รอบนี้ตั้งใจดูเป็นพิเศษ</b> ${fo.map(x=>`ฉากที่ ${x.i+1} ${CO.nm(x.k)}`).join(', ')}</p>`:''}<button class="big">${i?'ดูต่อจากฉากที่ '+(i+1):'เริ่มเดินทาง'}</button>`;st.append(o);cap.textContent='';
  $('.big',o).onclick=()=>{const c=!S.mute&&clip(l,i);c?primeAu(c.u):prime();o.remove();on=true;load(true);run()};
}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- ข้อสอบ ---------- */
function quiz(l){
  stopAll();document.title='ข้อสอบ '+l.title;scrollTo(0,0);
  if(!complete(l)){app.innerHTML=`<div class="quiz" style="--lc:${l.color}"><div class="in"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a></div><h2>ดูเรื่องให้จบก่อน แล้วข้อสอบจะเปิด</h2><a class="btn" href="#/l/${l.id}">ไปดูเรื่องนี้</a></div></div>`;return}
  cur=l.id;const qs=[...shuf(l.quiz),...CO.extra(l)].map(q=>({...q,ord:shuf(q.o.map((_,k)=>k)),sel:null}));let n=0;
  const draw=()=>{const q=qs[n];app.innerHTML=`<div class="quiz" style="--lc:${l.color}"><div class="in"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a><span>ข้อ ${n+1} จาก ${qs.length}</span></div><div class="pg"><i style="width:${(n+1)/qs.length*100}%"></i></div>
    <div class="lv">${q.x?'ทบทวนเรื่องเดิม ไม่นับในคะแนนบทนี้':q.lv==='ม.3'?'ความรู้ ม.3':'เนื้อหา ม.2'}</div><h2>${esc(q.q)}</h2><div class="qo" role="group">${q.ord.map(k=>`<button data-k="${k}" aria-pressed="${q.sel===k}" class="${q.sel===k?'sel':''}">${esc(q.o[k])}</button>`).join('')}</div>
    <div class="act">${n?'<button class="btn sec pv">ข้อก่อนหน้า</button>':''}<button class="btn go" ${q.sel==null?'disabled':''}>${n+1<qs.length?'ข้อต่อไป':'ส่งคำตอบ'}</button></div></div></div>`;
    $$('.qo button').forEach(b=>b.onclick=()=>{q.sel=+b.dataset.k;$$('.qo button').forEach(x=>{const s=x===b;x.classList.toggle('sel',s);x.setAttribute('aria-pressed',s)});$('.go').disabled=false});
    $('.go').onclick=()=>{if(n+1<qs.length){n++;draw()}else res()};if($('.pv'))$('.pv').onclick=()=>{n--;draw()}};
  const res=()=>{const ex=qs.filter(q=>q.x),mq=qs.filter(q=>!q.x),ok=mq.filter(q=>q.sel===q.a),s=ok.length,by=v=>{const a=mq.filter(q=>q.lv===v);return`${a.filter(q=>q.sel===q.a).length}/${a.length}`};
    cur=null;rec(l.id).tries.push({id:uid(),s,n:mq.length,d:new Date().toISOString(),w:mq.filter(q=>q.sel!==q.a).map(q=>q.q+'\t'+q.o[q.sel])});save();CO.log(ex.map(q=>({key:q.key,ok:q.sel===q.a,ans:q.o[q.sel]})));MB.dirty();scrollTo(0,0);const p=s/mq.length;
    app.innerHTML=`<div class="quiz" style="--lc:${l.color}"><div class="in"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a></div><h2>ผลข้อสอบ ${l.title}</h2><div class="score"><b>${s}/${mq.length}</b><span>เนื้อหา ม.2 ได้ ${by('ม.2')}<br>ความรู้ ม.3 ได้ ${by('ม.3')}</span></div>
    <p>${p===1?'ถูกครบทุกข้อ':p>=.75?'เข้าใจเรื่องนี้ดีแล้ว ลองอ่านคำอธิบายข้อที่พลาด':p>=.5?'ผ่านครึ่งแล้ว ย้อนดูฉากที่พลาด แล้วลองใหม่อีกรอบ':'ยังจับประเด็นหลักไม่ครบ แนะนำให้ดูฉากที่พลาดอีกครั้งก่อนทำใหม่'}</p>
    <div class="act"><button class="btn ag">ทำใหม่อีกครั้ง</button><a class="btn sec" href="#/">เลือกวิชาอื่น</a></div>
    ${CO.after([...mq.filter(q=>q.sel!==q.a).map(q=>CO.skill(l.id,l.quiz.findIndex(z=>z.q===q.q))),...ex.filter(q=>q.sel!==q.a).map(q=>q.sk)])}
    ${ex.length?`<p>ข้อทบทวนเรื่องเดิม ได้ ${ex.filter(q=>q.sel===q.a).length}/${ex.length} (ไม่นับในคะแนนบทนี้)</p>`:''}
    ${[...qs.filter(q=>q.sel!==q.a),...ok,...ex.filter(q=>q.sel===q.a)].map(q=>`<div class="rev"><h3>${esc(q.q)}</h3>${q.sel!==q.a?`<p class="b">ตอบว่า: ${esc(q.o[q.sel])}</p>`:''}<p class="g">คำตอบที่ถูก: ${esc(q.o[q.a])}</p><p>${esc(q.why)}</p>${q.sel!==q.a&&!q.x?`<button data-s="${q.s}">ดูฉากนี้อีกครั้ง</button>`:''}</div>`).join('')}</div></div>`;
    $('.ag').onclick=()=>quiz(l);$$('[data-s]').forEach(b=>b.onclick=()=>{location.hash=`#/l/${l.id}/${b.dataset.s}`})};
  draw()}
/* ---------- ผลการเรียน / อ้างอิง ---------- */
const dur=x=>{const m=Math.round((x||0)/60);return m<1?(x?'ไม่ถึง 1 นาที':'0 นาที'):m<60?m+' นาที':`${m/60|0} ชม. ${m%60} นาที`};
function reportBody(D,mine){const f=d=>new Date(d).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}),R=id=>({seen:[],tries:[],sec:0,...(D.l[id]||{})}),days=D.days||{};
  const wk=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return{n:d.toLocaleDateString('th-TH',{weekday:'short'}),v:days[k]||0}}),mx=Math.max(600,...wk.map(x=>x.v));
  const all=Object.values(days).reduce((a,b)=>a+b,0);
  return`<p>7 วันล่าสุดเรียน <b>${dur(wk.reduce((a,x)=>a+x.v,0))}</b> รวมทั้งหมด <b>${dur(all)}</b></p><div class="wk">${wk.map(x=>`<div><span>${x.v?Math.max(1,Math.round(x.v/60)):''}</span><i style="height:${x.v?Math.max(4,x.v/mx*84):2}px"></i>${x.n}</div>`).join('')}</div><p class="wl">นาทีที่เรียนในแต่ละวัน</p>${CO.report(D,mine)}<h3 class="sh">ผลรายวิชา</h3>
  <div class="tw"><table><thead><tr><th>วิชา</th><th>ดูแล้ว</th><th>เวลาเรียน</th><th>ครั้งแรก</th><th>ดีที่สุด</th><th>ทำล่าสุด</th></tr></thead><tbody>${LESSONS.map(l=>{const r=R(l.id),t=r.tries,x=t[t.length-1];return`<tr><td><b>${l.subject}</b><br>${l.title}${x&&x.w.length?`<details><summary>ข้อที่พลาดครั้งล่าสุด (${x.w.length})</summary>${x.w.map(w=>`<div>${esc(CO.ask(w))}</div>`).join('')}</details>`:''}${t.length>1?`<details><summary>คะแนนทุกครั้ง (${t.length})</summary>${t.map(z=>`<div>${f(z.d)} ได้ ${z.s}/${z.n}</div>`).join('')}</details>`:''}</td><td>${r.seen.length}/${l.scenes.length}</td><td>${dur(r.sec)}</td><td>${t[0]?t[0].s+'/'+t[0].n:'ยังไม่ทำ'}</td><td>${t.length?Math.max(...t.map(a=>a.s))+'/'+t[0].n:'ยังไม่ทำ'}</td><td>${x?f(x.d):'ยังไม่ทำ'}</td></tr>`}).join('')}</tbody></table></div>`}
function report(){stopAll();document.title='ผลการเรียน';
  app.innerHTML=`<div class="quiz"><div class="in" style="max-width:960px"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a>${MB.nav()}</div>${MB.note()}<h2>ผลการเรียน</h2><p>${who?'บันทึกไว้ในบัญชีของคุณ เปิดดูจากเครื่องไหนก็ได้':'ผลชุดนี้อยู่ในเครื่องนี้เท่านั้น เข้าสู่ระบบเพื่อเก็บไว้ถาวรและดูได้จากทุกเครื่อง'}</p>${reportBody(S,true)}<div class="act"><button class="btn" onclick="print()">พิมพ์</button></div></div></div>`}
function info(l){stopAll();document.title='แหล่งอ้างอิง';app.innerHTML=`<div class="quiz" style="--lc:${l.color}"><div class="in info"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a></div><h1 style="font-size:30px">${l.title}</h1><h2>ตรงกับเนื้อหา ม.2</h2><ul>${l.m2.map(x=>`<li>${x}</li>`).join('')}</ul><h2>ความรู้ ม.3 ที่แทรกไว้</h2><ul>${l.m3.map(x=>`<li>${x}</li>`).join('')}</ul>${l.care?`<h2>เรื่องที่นักประวัติศาสตร์ยังถกเถียง</h2><ul>${l.care.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<h2>แหล่งข้อมูลสำหรับอ่านต่อ</h2><ul>${l.src.map(x=>`<li><a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a></li>`).join('')}</ul><div class="act"><a class="btn" href="#/l/${l.id}">ไปดูเรื่องนี้</a></div></div></div>`;scrollTo(0,0)}
function route(){const[,a,id,k]=location.hash.split('/');const l=LESSONS.find(x=>x.id===id);if(a==='report')return report();if(a==='family'&&MB.family){stopAll();document.title='ครอบครัว';return MB.family(app)}if(a==='r'&&CO.has(id))return CO.page(id);if(!l)return home();a==='q'?quiz(l):a==='i'?info(l):play(l,k!=null&&l.scenes[+k]?+k:null)}
window.__app={shuf,svgOf,allTags,stopAll,setCur:x=>{cur=x;act=Date.now()},get S(){return S},rec,save,mins,complete,uid,use,route,reportBody,cached:u=>{try{return!!localStorage.getItem(key(u))}catch(e){return false}},remembered:()=>{try{return localStorage.getItem(WHO)}catch(e){return null}},
  guest:()=>read(null),putGuest:g=>put(null,g),drop:u=>{try{localStorage.removeItem(key(u))}catch(e){}}};
addEventListener('hashchange',route);MB.boot(route);
})();
