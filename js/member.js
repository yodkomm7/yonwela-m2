/* สมาชิก: เข้าสู่ระบบ ซิงก์ความคืบหน้า และหน้าครอบครัว ใช้ window.BACKEND (ดู js/cloud.js) */
window.MEMBER=(()=>{'use strict';
const A=()=>window.__app,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const M={user:null,role:null,msg:'',state:'',ready:false};let busy=false,again=false,timer=0;
const has=S=>Object.values(S.l||{}).some(r=>(r.seen&&r.seen.length)||(r.tries&&r.tries.length));
const base=S=>{S.l=S.l||{};S.days=S.days||{};S.pend=S.pend||{sec:{},days:{}};return S};
const uni=(a,b)=>[...new Set([...(a||[]),...(b||[])])].sort((x,y)=>x-y);
/* รวมข้อมูลจากระบบเข้ากับที่ค้างในเครื่อง */
function merge(S,c){base(S);const d=c.doc||{},L=d.lessons||{};
  for(const id of new Set([...Object.keys(L),...Object.keys(S.l)])){const x=L[id]||{},r=A().rec(id);r.seen=uni(r.seen,x.seen);r.sec=(x.sec||0)+(S.pend.sec[id]||0);if(!r.pos&&x.pos)r.pos=x.pos}
  S.days={...(d.days||{})};for(const[k,v]of Object.entries(S.pend.days))S.days[k]=(S.days[k]||0)+v;
  for(const t of c.tries){const r=A().rec(t.lesson),o=r.tries.find(z=>z.id===t.id);if(o)o.up=1;else r.tries.push({id:t.id,s:t.s,n:t.n,d:t.d,w:t.w||[],up:1})}
  for(const r of Object.values(S.l))r.tries.sort((a,b)=>a.d<b.d?-1:1)}
async function sync(){
  if(!M.user||!M.role)return;if(busy){again=true;return}busy=true;clearTimeout(timer);const S=A().S,u=M.user;
  try{const p=base(S).pend,snap=JSON.parse(JSON.stringify(p)),lessons={};
    for(const[id,r]of Object.entries(S.l))if(r.seen.length||snap.sec[id]||r.pos)lessons[id]={seen:r.seen.slice(),pos:r.pos||0,sec:snap.sec[id]||0};
    await BACKEND.push(u,{lessons,days:snap.days});
    for(const k of['sec','days'])for(const[id,v]of Object.entries(snap[k])){p[k][id]-=v;if(p[k][id]<=0)delete p[k][id]}A().save();
    for(const[id,r]of Object.entries(S.l))for(const t of r.tries)if(!t.up){if(!t.id)t.id=A().uid();await BACKEND.addTry(u.uid,{...t,lesson:id});t.up=1;A().save()}
    M.state='ok'}
  catch(e){console.warn('sync',e&&e.code||e);M.state='wait';timer=setTimeout(sync,30000)}
  busy=false;badge();if(again){again=false;sync()}}
const badge=()=>$$('.sync').forEach(b=>b.textContent=M.state==='wait'?'ยังส่งขึ้นระบบไม่ได้ จะลองใหม่เอง':'');
const dirty=()=>{if(M.role){clearTimeout(timer);timer=setTimeout(sync,1500)}};
async function enter(u){
  M.msg='';
  try{let a=await BACKEND.access(u.email);
    if(!a)try{await BACKEND.setFamily(u.email,{name:u.name.slice(0,60),role:'parent'});a=await BACKEND.access(u.email)}catch(e){if(e.code!=='permission-denied')throw e}
    if(!a){M.msg=`${u.email} ยังไม่มีสิทธิ์เข้าใช้ ให้ผู้ปกครองเพิ่มอีเมลนี้ในหน้าครอบครัวก่อน`;await BACKEND.logout();return}
    M.user={...u,name:a.name||u.name};M.role=a.role;A().use(u.uid);base(A().S);merge(A().S,await BACKEND.load(u.uid));A().save();sync();
  }catch(e){console.warn('enter',e&&e.code||e);
    if(A().cached(u.uid)){M.user=u;M.role=M.role||'student';A().use(u.uid);base(A().S);M.state='wait';timer=setTimeout(()=>enter(u),30000)}
    else M.msg='เชื่อมต่อระบบสมาชิกไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'}}
/* Google ไม่ให้เข้าสู่ระบบในเบราว์เซอร์ที่ฝังอยู่ในแอป เช่น LINE จึงต้องพาออกไป Safari หรือ Chrome ก่อน */
const inApp=()=>{const u=navigator.userAgent;return/\bLine\//i.test(u)?'line':/FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly|BytedanceWebview|MicroMessenger|Twitter|; wv\)/i.test(u)?'app':''};
async function login(){M.msg='';M.copy=0;const w=inApp();
  if(w==='line'){const u=new URL(location.href);if(u.searchParams.get('openExternalBrowser')!=='1'){u.searchParams.set('openExternalBrowser','1');location.href=u.href;return}}
  if(w){M.msg='เข้าสู่ระบบในหน้านี้ไม่ได้ เพราะเปิดเว็บอยู่ในแอปอื่น ให้คัดลอกลิงก์ไปเปิดใน Safari หรือ Chrome';M.copy=1;A().route();scrollTo(0,0);return}
  try{await BACKEND.login()}catch(e){const c=(e&&e.code||'').replace('auth/','');
    M.msg=/cancelled/.test(c)?'':/popup-closed/.test(c)?'ยังไม่ได้เข้าสู่ระบบ เพราะหน้าต่างของ Google ปิดไปก่อน กดปุ่มแล้วเลือกบัญชีให้เสร็จอีกครั้ง'
      :/popup-blocked/.test(c)?'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ ให้อนุญาตป๊อปอัปของเว็บนี้แล้วลองใหม่'
      :/network/.test(c)?'ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง':`เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง (${c||'ไม่ทราบสาเหตุ'})`;
    console.warn('login',c);A().route();if(M.msg)scrollTo(0,0)}}
async function copy(b){const u=location.origin+location.pathname;try{await navigator.clipboard.writeText(u);b.textContent='คัดลอกแล้ว'}catch(e){b.outerHTML=`<input readonly value="${esc(u)}" aria-label="ลิงก์ของเว็บ" onfocus="this.select()" style="width:100%;font:inherit">`}}
async function logout(){await sync();const S=A().S,left=Object.values(S.l).some(r=>r.tries.some(t=>!t.up))||Object.keys(base(S).pend.sec).length;const id=M.user.uid;await BACKEND.logout();if(!left)A().drop(id)}
const first=n=>String(n).split(' ')[0];
const nav=()=>!window.BACKEND?`<nav><a class="r" href="#/report">ผลการเรียน</a></nav>`:M.user?`<nav><span>${esc(first(M.user.name))}</span><a class="r" href="#/report">ผลการเรียน</a>${M.role==='parent'?'<a class="r" href="#/family">ครอบครัว</a>':''}<button data-m="out">ออกจากระบบ</button></nav>`
  :`<nav><a class="r" href="#/report">ผลการเรียน</a><button class="btn" data-m="in">เข้าสู่ระบบด้วย Google</button></nav>`;
const note=()=>{const g=M.user&&A().guest();return(M.msg?`<div class="msg" role="alert">${esc(M.msg)}${M.copy?' <button data-m="copy">คัดลอกลิงก์</button>':''}</div>`:'')
  +(M.user&&g&&has(g)&&!g.skip?`<div class="msg">เครื่องนี้มีผลการเรียนที่ทำไว้ก่อนเข้าสู่ระบบ เป็นของ ${esc(first(M.user.name))} ใช่ไหม <button data-m="imp">ใช่ นำเข้าบัญชีนี้</button><button data-m="skip">ไม่ใช่</button></div>`:'')+(M.user?`<div class="sync" role="status">${M.state==='wait'?'ยังส่งขึ้นระบบไม่ได้ จะลองใหม่เอง':''}</div>`:'')};
function imp(){const g=A().guest(),S=base(A().S);for(const[id,r]of Object.entries(g.l)){const o=A().rec(id);o.seen=uni(o.seen,r.seen);o.pos=o.pos||r.pos;if(r.sec){o.sec=(o.sec||0)+r.sec;S.pend.sec[id]=(S.pend.sec[id]||0)+r.sec}
    for(const t of r.tries||[])if(!o.tries.some(z=>z.id&&z.id===t.id))o.tries.push({...t,id:t.id||A().uid(),up:0})}
  for(const[d,v]of Object.entries(g.days||{})){S.days[d]=(S.days[d]||0)+v;S.pend.days[d]=(S.pend.days[d]||0)+v}A().save();A().drop(null);sync();A().route()}
/* หน้าครอบครัว */
async function family(app){
  const head=`<div class="quiz"><div class="in" style="max-width:960px"><div class="top"><a class="logo" href="#/">ย้อนเวลาเรียน ม.2</a>${nav()}</div><h2>ครอบครัว</h2>`;
  if(M.role!=='parent'){app.innerHTML=head+'<p>หน้านี้สำหรับผู้ปกครอง ให้เข้าสู่ระบบด้วยบัญชีผู้ปกครองก่อน</p></div></div>';return}
  app.innerHTML=head+'<p>กำลังโหลดผลการเรียน</p></div></div>';let d;
  try{d=await BACKEND.family()}catch(e){console.warn(e);app.innerHTML=head+'<p>โหลดข้อมูลไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่</p></div></div>';return}
  if(!location.hash.startsWith('#/family'))return;
  const by=e=>d.members.find(m=>m.email===e);
  const sorted=d.family.sort((a,b)=>(a.role==='student'?0:1)-(b.role==='student'?0:1)||a.name.localeCompare(b.name,'th'));
  app.innerHTML=head+sorted.filter(f=>f.role==='student'||(by(f.id)&&has(asData(by(f.id))))).map(f=>{const m=by(f.id);return`<section class="kid"><h3>${esc(f.name)}</h3>${m?A().reportBody(asData(m)):'<p>ยังไม่เคยเข้าสู่ระบบ</p>'}</section>`}).join('')
  +`<section class="kid"><h3>คนที่เข้าใช้ได้</h3><div class="tw"><table><thead><tr><th>ชื่อ</th><th>อีเมล Google</th><th>สิทธิ์</th><th></th></tr></thead><tbody>${sorted.map(f=>`<tr><td>${esc(f.name)}</td><td>${esc(f.id)}</td><td>${f.role==='parent'?'ผู้ปกครอง':'นักเรียน'}</td><td>${f.id===M.user.email?'':`<button class="lk" data-del="${esc(f.id)}">เอาออก</button>`}</td></tr>`).join('')}</tbody></table></div>
  <form class="add"><label>ชื่อ<input name="name" required maxlength="60" autocomplete="off"></label><label>อีเมล Google<input name="mail" type="email" required autocomplete="off"></label><label>สิทธิ์<select name="role"><option value="student">นักเรียน</option><option value="parent">ผู้ปกครอง</option></select></label><button class="btn">เพิ่มสมาชิก</button></form><p class="fe" role="alert"></p>
  <p>ผู้ปกครองเห็นผลของทุกคนและเพิ่มหรือเอาสมาชิกออกได้ นักเรียนเห็นเฉพาะของตัวเอง การเอาออกทำให้เข้าใช้ไม่ได้ แต่ผลการเรียนเดิมยังอยู่</p></section></div></div>`;
  const err=t=>$('.fe').textContent=t;
  $('.add').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),b=$('.add .btn');b.disabled=true;try{await BACKEND.setFamily(f.get('mail').trim().toLowerCase(),{name:f.get('name').trim(),role:f.get('role')});family(app)}catch(x){b.disabled=false;err('เพิ่มไม่สำเร็จ ลองใหม่อีกครั้ง')}};
  $$('[data-del]').forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='กดอีกครั้งเพื่อยืนยัน';return}b.disabled=true;try{await BACKEND.delFamily(b.dataset.del);family(app)}catch(x){b.disabled=false;err('เอาออกไม่สำเร็จ ลองใหม่อีกครั้ง')}})}
const asData=m=>{const l={};for(const[id,x]of Object.entries(m.lessons||{}))l[id]={seen:x.seen||[],sec:x.sec||0,tries:[]};for(const t of m.tries||[])(l[t.lesson]=l[t.lesson]||{seen:[],sec:0,tries:[]}).tries.push(t);for(const r of Object.values(l))r.tries.sort((a,b)=>a.d<b.d?-1:1);return{l,days:m.days||{}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;if(k==='in')login();if(k==='copy')copy(b);if(k==='out'){b.disabled=true;logout()}if(k==='imp')imp();if(k==='skip'){const g=A().guest();g.skip=1;A().putGuest(g);A().route()}});
addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});
/* รอสถานะเข้าสู่ระบบก่อนแสดงหน้าแรก ไม่เกิน 4 วินาที */
function boot(route){if(!window.BACKEND){route();return}let shown=false;const show=()=>{if(!shown){shown=true;M.ready=true;route()}};
  if(!A().remembered())show();else setTimeout(show,4000);
  BACKEND.on(async u=>{if(u){if(M.user&&M.user.uid===u.uid)return;await enter(u)}else if(M.user){M.user=M.role=null;M.state='';A().use(null)}if(shown)route();else show()})}
return{M,nav,note,family,dirty,boot,sync};
})();
