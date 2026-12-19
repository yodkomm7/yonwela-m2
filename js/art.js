/* คลังภาพ: ทุกฟังก์ชันคืนค่า SVG string บนเวที 1280x720 */
const INK='#14284B';
const A=(at,anim,svg,out)=>`<g class="a ${anim}" data-at="${at}"${out!=null?` data-out="${out}"`:''}>${svg}</g>`;
const G=(x,y,svg,s=1,r=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})">${svg}</g>`;
const L=(k,svg,d,dl)=>`<g class="l-${k}" style="${d?`animation-duration:${d}s;`:''}${dl?`animation-delay:${dl}s`:''}">${svg}</g>`;
const MV=(dx,dy,d,svg)=>`<g class="mv" style="--dx:${dx}px;--dy:${dy}px;--d:${d}s">${svg}</g>`;
const R=(x,y,w,h,f,rx=0,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const C=(x,y,r,f,ex='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex}/>`;
const E=(x,y,a,b,f,ex='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${ex}/>`;
const P=(d,f='none',st='none',w=0,ex='')=>`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const D=(d,st,w=5,ex='')=>`<path class="draw" pathLength="1" d="${d}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const T=(x,y,t,o={})=>{const s=o.s||30,ls=String(t).split('\n');
  const tx=`<text x="${x}" y="${y}" font-size="${s}" fill="${o.c||(o.bg?'#fff':INK)}" font-weight="${o.w||600}" text-anchor="${o.a||'middle'}" class="${o.f==='b'?'fb':'fd'}">${ls.map((l,i)=>`<tspan x="${x}" dy="${i?s*1.45:0}">${l}</tspan>`).join('')}</text>`;
  return o.bg?`<g class="tag" data-bg="${o.bg}" data-p="${o.p||Math.round(s*.45)}">${tx}</g>`:tx;};
const AR=(x1,y1,x2,y2,c,w=6)=>{const a=Math.atan2(y2-y1,x2-x1),h=w*3;const p=(k)=>`${(x2-h*Math.cos(a+k)).toFixed(1)} ${(y2-h*Math.sin(a+k)).toFixed(1)}`;
  return D(`M${x1} ${y1}L${x2} ${y2}`,c,w)+P(`M${p(.5)}L${x2} ${y2}L${p(-.5)}`,'none',c,w);};
/* จุดวิ่งตามเส้น เช่น เลือด เรือ สินค้า */
const FLOW=(d,c,n=6,dur=5,r=7)=>Array.from({length:n},(_,i)=>`<circle r="${r}" fill="${c}"><animateMotion dur="${dur}s" begin="${(-dur*i/n).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('');
const RIDE=(d,svg,dur,rep='indefinite')=>`<g>${svg}<animateMotion dur="${dur}s" repeatCount="${rep}" path="${d}"/></g>`;

/* ---------- คน ---------- จุดอ้างอิง = เท้า, สูงราว 250 */
const HAND=(s)=>C(0,66,10,s);
function person(x,y,o={}){
  const s=o.s||1,sk=o.skin||'#E9B48A',h=o.hair||'#3A2A22',t=o.top||'#0B8A8F',b=o.bot||'#33415C',sl=o.sleeve||t;
  const arm=(side,ang,hold)=>`<g transform="translate(${side*31} -150) rotate(${-side*ang})"><g class="${o.act===(side>0?'r':'l')||o.act==='both'?'l-arm':''}">${P('M0 0V56','none',sl,20)}${HAND(sk)}${hold?`<g transform="translate(0 68) rotate(${side*ang})">${hold}</g>`:''}</g></g>`;
  const legs=o.robe?P('M-34 -162Q-40 -60 -48 -4H48Q40 -60 34 -162Z',t)+E(-20,-2,16,7,o.shoe||'#3A2A22')+E(20,-2,16,7,o.shoe||'#3A2A22')
    :`<g class="${o.walk?'l-leg1':''}">${P('M-14 -80V-8','none',b,24)}${E(-12,-3,18,8,o.shoe||'#222')}</g><g class="${o.walk?'l-leg2':''}">${P('M14 -80V-8','none',b,24)}${E(18,-3,18,8,o.shoe||'#222')}</g>`;
  const body=o.robe?'':P('M-34 -160Q-38 -110 -30 -74H30Q38 -110 34 -160Q0 -176 -34 -160Z',t);
  const hairS={short:P('M-38 -212Q-42 -256 0 -258Q42 -256 38 -212Q30 -236 0 -236Q-30 -236 -38 -212Z',h),
    long:P('M-42 -165Q-50 -258 0 -260Q50 -258 42 -165Q34 -180 34 -214Q20 -238 0 -236Q-20 -238 -34 -214Q-34 -180 -42 -165Z',h),
    bald:P('M-38 -206Q-46 -222 -36 -230ZM38 -206Q46 -222 36 -230Z',h,h,6),
    bun:C(0,-262,15,h)+P('M-38 -212Q-42 -256 0 -258Q42 -256 38 -212Q28 -238 0 -238Q-28 -238 -38 -212Z',h),
    wig:P('M-50 -168Q-58 -262 0 -264Q58 -262 50 -168Q38 -164 34 -214Q18 -240 0 -226Q-18 -240 -34 -214Q-38 -164 -50 -168Z',h),none:''}[o.hs||'short'];
  const hat={turban:P('M-44 -226Q-40 -274 0 -274Q40 -274 44 -226Q0 -246 -44 -226Z',o.hatc||'#F4F1E6')+P('M-42 -232Q0 -262 40 -240M-34 -250Q4 -266 36 -252','none','#C9C2AC',3),
    tall:R(-30,-312,60,66,'#222',4)+R(-46,-250,92,9,'#222',4)+R(-30,-262,60,9,o.hatc||'#8C2F39'),
    lomphok:P('M-34 -240Q-22 -262 -8 -330Q0 -352 8 -330Q22 -262 34 -240Z',o.hatc||'#F7F3E3')+P('M-36 -240Q0 -252 36 -240','none','#D9A21B',8)+P('M-18 -272H18M-11 -300H11','none','#D9A21B',5),
    beret:E(2,-246,48,17,o.hatc||'#8C2F39')+C(0,-258,10,o.hatc||'#8C2F39'),
    wide:E(0,-240,66,12,o.hatc||'#5B3A29')+P('M-32 -242Q-30 -276 0 -276Q30 -276 32 -242Z',o.hatc||'#5B3A29'),
    nurse:P('M-30 -240L-24 -266H24L30 -240Z','#fff')+P('M0 -262V-246M-8 -254H8','none','#D7263D',5),
    cap:P('M-38 -232Q-36 -268 0 -268Q36 -268 38 -232Z',o.hatc||'#D7263D')+R(0,-238,58,9,o.hatc||'#D7263D',4),
    headcloth:P('M-42 -180Q-52 -262 0 -264Q52 -262 42 -180L34 -214Q20 -240 0 -240Q-20 -240 -34 -214Z',o.hatc||'#F4F1E6')}[o.hat]||'';
  const beard=o.beard?P('M-34 -208Q-34 -156 0 -'+(o.bl?140:152)+'Q34 -156 34 -208Q22 -190 0 -190Q-22 -190 -34 -208Z',o.beard):'';
  const mouth=o.mood==='sad'?P('M-10 -184Q0 -193 10 -184','none',INK,3.5):o.mood==='wow'?E(0,-184,6,8,INK):P('M-10 -190Q0 -180 10 -190','none',o.beard?'#8a3b34':INK,3.5);
  return `<g transform="translate(${x} ${y}) scale(${(o.f?-s:s)} ${s})">${E(0,2,50,8,'rgba(20,40,75,.16)')}<g class="${o.still?'':'l-breath'}">${o.back||''}${arm(-1,o.la==null?12:o.la,o.lhold)}${legs}${body}${o.deco||''}${R(-9,-176,18,18,sk)}${C(0,-210,38,sk)}${C(-38,-208,7,sk)}${C(38,-208,7,sk)}${beard}${hairS}${hat}<g class="l-blink">${C(-13,-210,4.5,INK)}${C(13,-210,4.5,INK)}</g>${o.glass?`<g fill="none" stroke="${INK}" stroke-width="3">${C(-14,-210,11,'none')}${C(14,-210,11,'none')}<path d="M-3 -210H3"/></g>`:''}${mouth}${arm(1,o.ra==null?12:o.ra,o.hold)}</g></g>`;
}
/* ---------- ฉากหลัง ---------- */
let _g=0;
const SKY=(a,b,y=720)=>{const i='sk'+(++_g);return `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1280" height="${y}" fill="url(#${i})"/>`;};
const SUN=(x,y,r=50,c='#FFD45C')=>L('pulse',C(x,y,r*1.5,c,'opacity=".25"'))+C(x,y,r,c);
const CLOUD=(x,y,s=1,c='#fff',d=40)=>G(x,y,L('drift',E(0,0,70,24,c)+C(-24,-16,26,c)+C(16,-24,34,c),d),s);
const GROUND=(y,c,c2)=>R(0,y,1280,720-y,c)+(c2?P(`M0 ${y+40}Q320 ${y+10} 640 ${y+44}T1280 ${y+34}V720H0Z`,c2):'');
const HILLS=(y,c)=>P(`M0 ${y}Q160 ${y-120} 340 ${y-30}T700 ${y-60}T1040 ${y-70}T1280 ${y-30}V720H0Z`,c);
const SEA=(y,c,c2)=>R(0,y,1280,720-y,c)+[0,1,2].map(i=>L('wave',P(`M-80 ${y+24+i*56}`+'q20 -16 40 0t40 0'.repeat(19),'none',c2,5,'opacity=".7"'),4+i*1.3)).join('');
const STARS=(n=60,h=720)=>Array.from({length:n},(_,i)=>{const x=(i*197.3)%1280,y=(i*i*31.7+i*57)%h;return `<circle class="l-tw" style="animation-delay:${(i%9)*.35}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${1.2+(i%4)*.7}" fill="#fff"/>`;}).join('');
const ROOM=(w,f,o={})=>R(0,0,1280,560,w)+R(0,540,1280,180,f)+R(0,532,1280,12,o.trim||'rgba(20,40,75,.25)')+(o.win?G(o.win,90,R(0,0,190,230,o.frame||'#7A5C3E',8)+R(14,14,162,202,o.sky||'#BFE3F2')+R(90,14,10,202,o.frame||'#7A5C3E')+R(14,108,162,10,o.frame||'#7A5C3E')):'');
const PAPER=(c='#EAF2F7',g='#D3E2EC')=>R(0,0,1280,720,c)+Array.from({length:31},(_,i)=>R(i*42+10,0,1.5,720,g)).join('')+Array.from({length:17},(_,i)=>R(0,i*42+10,1280,1.5,g)).join('');
const TOWN=(y,cs=['#C98F6B','#B9785A','#D9AE83'],roof='#7B3B32')=>Array.from({length:11},(_,i)=>{const x=i*120-20,h=130+((i*67)%90);return R(x,y-h,112,h,cs[i%cs.length])+P(`M${x-8} ${y-h}L${x+56} ${y-h-52}L${x+120} ${y-h}Z`,roof)+[0,1].map(k=>R(x+18+k*46,y-h+28,28,38,(i+k)%3?'#F8E7B0':'#41506B',3)+R(x+18+k*46,y-h+86,28,34,'#41506B',3)).join('');}).join('');
const CHEDI=(x,y,s=1,c='#E9E2CF')=>G(x,y,R(-90,-26,180,26,c)+R(-72,-48,144,24,c)+P('M-60 -46Q-60 -130 -16 -150H16Q60 -130 60 -46Z',c)+R(-18,-168,36,20,c)+P('M-13 -168L0 -290L13 -168Z',c)+P('M-60 -60H60M-8 -200H8M-5 -228H5','none','rgba(20,40,75,.2)',4),s);
const WAT=(x,y,s=1)=>G(x,y,R(-140,-90,280,90,'#F3EAD3')+[-110,-60,-10,40,90].map(a=>R(a,-84,20,84,'#D8C79C')).join('')+P('M-180 -88L0 -220L180 -88Z','#B5472F')+P('M-130 -118L0 -252L130 -118Z','#CF5F3B')+P('M-180 -88Q-196 -96 -200 -116M180 -88Q196 -96 200 -116M0 -252Q-4 -276 10 -292','none','#E0A92E',8)+P('M-180 -88L0 -220L180 -88','none','#E0A92E',7),s);
const PYR=(x,y,w,h,c='#D9A95B',c2='#B98537')=>P(`M${x} ${y}L${x+w/2} ${y-h}L${x+w} ${y}Z`,c)+P(`M${x+w/2} ${y-h}L${x+w} ${y}L${x+w*.62} ${y}Z`,c2);
const PALM=(x,y,s=1)=>G(x,y,P('M0 0Q14 -80 4 -160','none','#8A6239',14)+L('sway',[-150,-110,-70,-30,10,190].map(a=>G(4,-160,P('M0 0Q40 -30 84 6Q40 -8 0 0Z','#3E8E57'),1,a)).join(''),5),s);
const TREE=(x,y,s=1,c='#3E8E57')=>G(x,y,R(-8,-70,16,70,'#7A5638')+L('sway',C(0,-110,48,c)+C(-34,-84,34,c)+C(34,-84,34,c),6),s);
/* ---------- สิ่งของ ---------- */
const SHIP=(x,y,s=1,o={})=>G(x,y,L('rock',P('M-120 -40H120Q104 24 70 30H-76Q-112 20 -120 -40Z',o.hull||'#7B4A2D')+P('M-118 -24H116','none',o.trim||'#E0A92E',6)+(o.junk?[-60,20,80].map((m,i)=>R(m-3,-190+i*10,7,150,'#5B3A29')+P(`M${m-44} ${-60}Q${m-30} ${-130} ${m-34} ${-184+i*10}L${m+30} ${-170+i*10}Q${m+44} -110 ${m+34} -56Z`,o.sail||'#C8553D')+P(`M${m-40} -90H${m+36}M${m-36} -124H${m+38}M${m-34} -156H${m+34}`,'none','rgba(20,40,75,.35)',4)).join('')+C(96,-16,7,'#fff')+C(97,-16,3,INK):
  [-62,8,76].map((m,i)=>R(m-3,-210+Math.abs(i-1)*24,7,170,'#5B3A29')+P(`M${m-36} ${-196+Math.abs(i-1)*24}H${m+36}Q${m+54} -150 ${m+38} -116H${m-34}Q${m-22} -150 ${m-36} ${-196+Math.abs(i-1)*24}Z`,o.sail||'#F6F1E2')+P(`M${m-30} -106H${m+38}Q${m+54} -78 ${m+40} -54H${m-30}Q${m-18} -80 ${m-30} -106Z`,o.sail||'#F6F1E2')).join('')+P('M8 -210L50 -224L8 -236Z',o.flag||'#D7263D')),4),s);
const BOOK=(x,y,s=1,c='#8C2F39',t='')=>G(x,y,R(-52,-70,104,140,c,5)+R(-44,-70,6,140,'rgba(0,0,0,.2)')+R(-28,-48,68,40,'#F6EBCB',3)+(t?T(6,-22,t,{s:17}):''),s);
const OPENBOOK=(x,y,s=1,l='',r='')=>G(x,y,P('M0 -70Q-70 -96 -150 -76V74Q-70 54 0 78Q70 54 150 74V-76Q70 -96 0 -70Z','#FBF6E6',INK,5)+P('M0 -70V78','none',INK,4)+l+r,s);
const TABLE=(x,y,w,c='#8A6239')=>R(x,y,w,16,c,4)+R(x+20,y+16,14,720-y-60,c)+R(x+w-34,y+16,14,720-y-60,c);
const FLAME=(x,y,s=1)=>G(x,y,L('flick',P('M0 0Q-24 -20 -8 -50Q-4 -34 4 -60Q28 -26 0 0Z','#F28C28')+P('M0 -2Q-12 -14 -2 -32Q12 -14 0 -2Z','#FFE08A'),.7),s);
const CARD=(x,y,w,h,f='#fff',st=INK)=>R(x,y,w,h,f,10,`stroke="${st}" stroke-width="4"`);
const CROSS=(x,y,s=1)=>G(x,y,P('M-22 -22L22 22M22 -22L-22 22','none','#D7263D',12),s);
const TICK=(x,y,s=1)=>G(x,y,P('M-24 0L-6 20L26 -20','none','#1F9D55',12),s);
const HEART=(x,y,s=1)=>G(x,y,L('beat',P('M0 70C-120 -10 -70 -90 0 -40C70 -90 120 -10 0 70Z','#D7263D')+P('M-48 -32Q-56 -14 -44 6','none','#fff',8,'opacity=".6"'),.85),s);
const RB=(x,y,w,h,t,c,s=26)=>R(x,y,w,h,c,10)+T(x+w/2,y+h/2+s*.35-(String(t).split('\n').length-1)*s*.72,t,{s,c:'#fff'});
const MOON=(x,y,r)=>C(x,y,r,'#E8E6DA')+C(x-r*.35,y-r*.2,r*.2,'#CFCBBB')+C(x+r*.3,y+r*.3,r*.26,'#CFCBBB')+C(x+r*.2,y-r*.45,r*.13,'#CFCBBB')+C(x-r*.3,y+r*.5,r*.12,'#CFCBBB');
const EARTH=(x,y,r)=>C(x,y,r,'#2E86C1')+P(`M${x-r*.7} ${y-r*.4}Q${x-r*.2} ${y-r*.9} ${x} ${y-r*.4}Q${x-r*.1} ${y} ${x-r*.5} ${y}ZM${x+r*.1} ${y+r*.1}Q${x+r*.7} ${y-r*.2} ${x+r*.7} ${y+r*.3}Q${x+r*.3} ${y+r*.8} ${x+r*.1} ${y+r*.1}Z`,'#4FAE6A')+P(`M${x-r*.8} ${y+r*.3}Q${x-r*.2} ${y+r*.1} ${x+r*.2} ${y+r*.5}`,'none','#fff',r*.1,'opacity=".8"');
const ELE=(x,y,s=1,f=1,c='#7C8797')=>G(x,y,`<g transform="scale(${f} 1)">`+E(0,2,150,10,'rgba(20,40,75,.16)')+R(-96,-90,42,90,c,10)+R(-44,-84,38,84,'#6B7686',10)+R(30,-84,38,84,'#6B7686',10)+R(72,-90,42,90,c,10)+E(8,-140,132,78,c)+C(146,-186,60,c)+P('M186 -170Q226 -110 196 -44Q190 -26 206 -24','none',c,30)+P('M170 -146Q206 -128 232 -146','none','#F7F3E3',12)+L('sway',P('M122 -216Q70 -206 88 -136Q130 -130 138 -170Z','#6B7686'),3)+C(166,-198,5,INK)+P('M-122 -150Q-150 -120 -140 -90','none',c,8)+'</g>',s);
const STELE=(x,y,s=1,g='')=>G(x,y,P('M-60 0V-230Q-60 -262 -36 -274L0 -290L36 -274Q60 -262 60 -230V0Z','#8C8F86','#62655D',5)+P('M60 0V-230Q60 -262 36 -274L52 -268Q84 -256 84 -226V-12Z','#6E716A')+Array.from({length:9},(_,i)=>P(`M-44 ${-226+i*20}h14m6 0h20m6 0h12m6 0h18`,'none','#4C4F48',4)).join('')+g,s);
const SCOPE=(x,y,s=1)=>G(x,y,P('M-40 0H60L50 -14H-30Z','#7A5638')+R(8,-120,14,110,'#B88A3A')+G(0,-70,R(-16,-70,32,100,'#E0A92E',8)+R(-10,-90,20,24,'#7A5638',4)+R(-8,30,16,14,'#7A5638'),1,14)+R(-34,-30,60,8,'#7A5638'),s);
const LUNG=(x,y,s=1)=>G(x,y,L('pulse',P('M-12 -50Q-70 -80 -86 10Q-92 60 -60 62Q-20 56 -12 20Z','#F29CA3')+P('M12 -50Q70 -80 86 10Q92 60 60 62Q20 56 12 20Z','#F29CA3')+P('M0 -90V-40L-24 -14M0 -40L24 -14','none','#B35C66',9),3),s);
/* หัวใจ 4 ห้อง: ซ้ายของภาพ = ซีกขวาของหัวใจ */
const HRT4=(x,y,s=1,lab=1)=>G(x,y,P('M0 -90Q-40 -130 -90 -100Q-140 -60 -104 20Q-80 90 0 140Q80 90 104 20Q140 -60 90 -100Q40 -130 0 -90Z','#8C2F39')+P('M-8 -78Q-40 -108 -80 -86Q-112 -60 -100 -16H-8Z','#3A78B5')+P('M8 -78Q40 -108 80 -86Q112 -60 100 -16H8Z','#E4572E')+P('M-8 0H-94Q-80 66 -8 112Z','#2E86C1')+P('M14 0H90Q76 60 14 100Z','#D7263D')+P('M-70 -10L-50 10L-32 -10M30 -10L50 10L70 -10','none','#fff',6)
 +(lab?T(-52,-44,'บนขวา',{c:'#fff',s:20})+T(50,-44,'บนซ้าย',{c:'#fff',s:20})+T(-46,44,'ล่างขวา',{c:'#fff',s:20})+T(48,44,'ล่างซ้าย',{c:'#fff',s:20}):''),s);
