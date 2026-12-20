/* Google ไม่ให้เข้าสู่ระบบในเบราว์เซอร์ที่ฝังในแอป เช่น LINE จึงกั้นหน้าไว้แล้วพาไป Chrome หรือเบราว์เซอร์ของเครื่อง */
(()=>{'use strict';
const ua=navigator.userAgent,line=/\bLine\//i.test(ua);
if(!line&&!/FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly|BytedanceWebview|MicroMessenger|Twitter|; wv\)/i.test(ua))return;
const android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
const site=location.origin+location.pathname,bare=location.host+location.pathname,was=new URLSearchParams(location.search).get('openExternalBrowser')==='1';
const ext=site+'?openExternalBrowser=1';
const chrome=android?`intent://${bare}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(ext)};end`:ios?`googlechromes://${bare}`:'';
/* LINE รู้จักพารามิเตอร์นี้และเปิดเบราว์เซอร์ของเครื่องให้เอง */
const other=line?`${ext}&t=${Date.now()}`:ios?`x-safari-https://${bare}`:android?`intent://${bare}#Intent;scheme=https;action=android.intent.action.VIEW;end`:'';
const btn=(h,t,c)=>h?`<a class="btn ${c}" href="${h.replace(/&/g,'&amp;')}">${t}</a>`:'';
const d=document.createElement('div');d.className='gate';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','gate-h');
d.innerHTML=`<div><b class="logo">ย้อนเวลาเรียน ม.2</b><h1 id="gate-h">เปิดใน Chrome ก่อนเริ่มเรียน</h1>
<p>ตอนนี้เว็บเปิดอยู่ใน${line?' LINE':'แอปอื่น'} ซึ่งเข้าสู่ระบบด้วย Google ไม่ได้ ผลการเรียนจะไม่ถูกบันทึก</p>
${btn(chrome,'เปิดใน Chrome','')}${btn(other,ios?'ไม่มี Chrome เปิดใน Safari':'เปิดในเบราว์เซอร์อื่น','alt')}
<h2>กดแล้วไม่เปิด</h2><p>${line?'กดเมนูมุมจอของ LINE แล้วเลือก เปิดในเบราว์เซอร์อื่น หรือ':''}กดคัดลอก แล้วนำไปวางในช่องที่อยู่ของ Chrome</p>
<div class="cp"><input readonly value="${site}" aria-label="ลิงก์ของเว็บ"><button type="button">คัดลอก</button></div></div>`;
document.body.append(d);document.body.style.overflow='hidden';document.getElementById('app').inert=true;
const i=d.querySelector('input'),b=d.querySelector('button');i.onfocus=()=>i.select();
b.onclick=async()=>{try{await navigator.clipboard.writeText(site)}catch(e){i.focus();i.setSelectionRange(0,999);try{document.execCommand('copy')}catch(x){}}b.textContent='คัดลอกแล้ว'};
if(line&&!was)location.replace(ext);
})();
