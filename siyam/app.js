{
const B=window.BOOK,S=B.s,root=document.documentElement,$=i=>document.getElementById(i),page=$('page'),bar=$('bar');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const ic=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const store={get(k,d){try{const v=localStorage.getItem('siyam.'+k);return v===null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem('siyam.'+k,JSON.stringify(v));}catch{}}};
const plain=L=>L.filter(x=>x[1]!=='g').map(x=>x[0]).join('');
const count=(n,one,two,few,many)=>n===1?one:n===2?two:n>=3&&n<=10?`${ar(n)} ${few}`:`${ar(n)} ${many}`;
const nH=n=>count(n,'حديث واحد','حديثان','أحاديث','حديثًا');

// ---- the book ----
const H=new Map(),TOTAL=158;
S.forEach((s,k)=>{let q=0;s.b.forEach((b,j)=>{if(b.k==='d')H.set(b.n,{k,j,b});if(b.k==='f')q=1;else if(q&&b.k==='p'&&plain(b.r).startsWith('تم -'))q=0;b.q=q;});s.d=s.b.filter(b=>b.k==='d').map(b=>b.n);});
S[0].l='مقدمة الكتاب';
const G=[];S.forEach((s,k)=>{const h=s.p.find(p=>p[0]==='h');if(k===0||k===37)G.push({one:k});else{if(h||k===35)G.push({t:h?h[1]:s.t,s:[]});G.at(-1).s.push(k);}});

// ---- what the reader keeps ----
const DEF={mode:'day',bg:'white',size:22,font:'Amiri',lh:'mid',matn:'',rawi:'',fiqh:'',tash:true,showFiqh:true,cnt:true,auto:true,awake:false,roll:false,speed:2};
let set={...DEF,...store.get('set',{})},saved=store.get('saved',[]),notes=store.get('notes',{}),read=new Set(store.get('read',[])),days=store.get('days',{}),goal=store.get('goal',5),kh=store.get('kh',0),at=null;
const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const dark=matchMedia('(prefers-color-scheme:dark)');
function look(){
  const n=set.mode==='night'||set.mode==='auto'&&dark.matches;root.dataset.mode=n?'night':'day';root.dataset.bg=set.bg;
  const st=root.style;st.setProperty('--fz',set.size+'px');st.setProperty('--lh',{tight:1.8,mid:2.05,wide:2.4}[set.lh]);st.setProperty('--rf',set.font);
  for(const k of['matn','rawi','fiqh'])set[k]?st.setProperty('--c-'+k,`var(--k-${set[k]})`):st.removeProperty('--c-'+k);
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue(location.hash===''||location.hash==='#fihris'?'--head':'--bg').trim();
}
const put=(k,v)=>{set[k]=v;store.set('set',set);look();};
dark.addEventListener('change',look);

// ---- text ----
const nb=t=>esc(t).replace(/ (?=[\])»}])/g,'\u00a0');
const cls=c=>[...c].map(x=>x==='t'?'t2':x).join(' ');
const run=([t,c])=>c==='n'?nb(t):`<span class="${c==='g'?'g':cls(c)}">${nb(t)}</span>`;
const vow=L=>set.tash?L:Card.strip(L),vt=t=>set.tash?t:Card.strip([[t,'n']])[0][0];
function hadith(b,live=1){
  const L=b.r.map(l=>vow(l).map(x=>[...x])),n=ar(b.n);L[0][0][0]=L[0][0][0].slice(4);
  const ok=`<svg class="ok" viewBox="0 0 256 256" fill="currentColor" role="img" aria-label="مقروء"><use href="#i-check-f"/></svg>`;
  return`<div class="h${read.has(b.n)&&live?' done':''}"${live?` id="h${b.n}" data-n="${b.n}"`:''}><div><span class="no"${live?` role="button" tabindex="0" aria-haspopup="dialog" aria-label="خيارات الحديث ${n}"`:''}>${n}</span>${L[0].map(run).join('')}${L.length<2&&live?ok:''}</div>${L.slice(1).map((l,i)=>`<div>${l.map(run).join('')}${i===L.length-2&&live?ok:''}</div>`).join('')}</div>${live?note(b.n):''}`;
}
function block(b,k,j){
  const id=`x${k}-${j}`,q=b.q?' fq':'';
  if(b.k==='d')return hadith(b);
  if(b.k==='f')return`<h2 class="f" id="${id}">${b.r.map(([t,c])=>c==='g'?run([t,c]):esc(t)).join('')}</h2>`;
  if(b.k==='h')return`<h2 class="k" id="${id}">${vow(b.r).map(run).join('')}</h2>`;
  return`<p class="p${q}" id="${id}">${vow(b.r).map(run).join('')}</p>`;
}
const note=n=>notes[n]?`<div class="my" data-my="${n}">${esc(notes[n])}</div>`:'';

// ---- bars ----
function top(h,c=''){bar.className=c;bar.innerHTML=`<div>${h}</div>`;}
const ib=(n,l,a)=>`<button type="button" class="ib" data-do="${a}" aria-label="${l}">${ic(n)}</button>`;

// ---- index ----
const done=k=>S[k].d.filter(n=>read.has(n)).length;
const star=(n,d)=>`<span class="st${d?' d':''}"><span>${d?ic('check'):n}</span></span>`;
const range=d=>d.length?d.length>1?`${ar(d[0])} إلى ${ar(d.at(-1))}`:ar(d[0]):'';
function index(open){
  let i=0;
  return`<div class="ix">${G.map(g=>{
    if('one'in g){const s=S[g.one];return`<a class="one" href="#b${g.one}"${at===g.one?' aria-current="page"':''}><span class="st"><span>${ic(g.one?'text':'info')}</span></span><div><b class="bk">${esc(vt(g.one?s.t:s.l))}</b>${g.one?`<small>${esc(s.l.replace(/^[^:]*: /,''))}</small>`:''}</div></a>`;}
    const all=g.s.flatMap(k=>S[k].d),r=all.filter(n=>read.has(n)).length;i++;
    return`<details${g.s.includes(open)?' open':''}><summary>${star(ar(i),r===all.length)}<div><b class="bk">${esc(vt(g.t))}</b><small>${count(g.s.length,'باب واحد','بابان','أبواب','بابًا')}، ${nH(all.length)}${r?`، قرأت ${ar(r)}`:''}</small></div>${ic('down')}</summary>${g.s.map(k=>{const s=S[k],m=done(k);return`<a href="#b${k}"${at===k?' aria-current="page"':''}><div><span class="t bk">${esc(vt(s.t))}</span><small>الأحاديث ${range(s.d)}</small></div><span class="pc">${m===s.d.length?ic('check-f'):m?`${ar(m)} من ${ar(s.d.length)}`:''}</span></a>`;}).join('')}</details>`;}).join('')}</div>`;
}
function fihris(){
  const l=store.get('last',null),r=read.size,ok=l&&S[l.k];
  top(`<h1 style="visibility:hidden">كتاب الصيام</h1>${ib('search','بحث','find')}`,'hero');
  page.innerHTML=`<div class="top"><h2>${esc(B.cover[0])}</h2><p>${esc(B.cover[1])}</p></div>
  <section class="go">${ok?`<small>آخر قراءة${l.n?`، الحديث ${ar(l.n)}`:''}</small><b class="bk">${esc(vt(S[l.k].l))}</b>`:`<b class="bk">ابدأ قراءة الكتاب</b>`}
  <div class="bar"><i style="width:${r/TOTAL*100}%"></i></div><div class="pn"><span>قرأت ${ar(r)} من ${ar(TOTAL)} حديثًا</span><span>${ar(Math.round(r/TOTAL*100))}٪</span></div>
  <a class="bt a" href="#b${ok?l.k+(l.id?'~'+l.id:''):0}">${ic('book')}${ok?'متابعة القراءة':'ابدأ من المقدمة'}</a></section><div id="inst"></div>${index(ok?l.k:1)}`;
  install();
}

// ---- reader ----
function chapter(k,target){
  const s=S[k],p=S[k-1],q=S[k+1],fq=s.b.some(b=>b.k==='f');at=k;
  top(`${ib('back','رجوع','back')}<h1 class="bk">${esc(vt(s.l))}</h1>${ib('search','بحث','find')}${ib('menu','فهرس الكتاب','drawer')}`);
  const hide=!set.showFiqh&&fq&&!(target&&s.b[+target.split('-')[1]]?.q);
  page.innerHTML=`<article class="rd bk">${s.p.map(([t,v])=>t==='h'?`<p class="gr">${esc(vt(v))}</p>`:'').join('')}<h1 class="ti">${esc(vt(s.t))}</h1>${s.p.map(([t,v])=>t==='p'?`<p class="p">${vow(v).map(run).join('')}</p>`:'').join('')}
  ${!store.get('used',0)&&s.d.length?`<p class="tip" style="margin:0 0 10px;font:400 15px/1.6 Plex,sans-serif">${ic('info')}<span>اضغط على أي حديث لمشاركته أو حفظه أو كتابة ملاحظة عليه.</span></p>`:''}
  ${s.b.map((b,j)=>hide&&(b.q)?'':block(b,k,j)).join('')}${hide?'<button type="button" class="bt hid" data-do="fiqh">عرض «من فقه الباب»</button>':''}</article>
  <nav class="nav" aria-label="التنقل بين الأبواب">${p?`<a href="#b${k-1}"><small>${ic('prev')}السابق</small><span class="bk">${esc(vt(p.l))}</span></a>`:''}${q?`<a href="#b${k+1}"><small>التالي${ic('next')}</small><span class="bk">${esc(vt(q.l))}</span></a>`:'<a href="#injaz"><small>الإنجاز'+ic('next')+'</small><span class="bk">نهاية الكتاب</span></a>'}</nav>`;
  const e=target&&$(target);
  if(e){e.scrollIntoView({block:'start'});if(e.classList.contains('h')||target[0]==='x'){e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),2400);}}else scrollTo(0,0);
  remember();
}

// ---- counting what was read ----
function counter(up){
  const c=$('cnt'),on=at!==null&&set.cnt;c.hidden=!on;document.body.classList.toggle('cn',on);if(!on)return;
  const r=read.size;c.setAttribute('aria-label',`قرأت ${ar(r)} من ${ar(TOTAL)} حديثًا، عرض الإنجاز`);
  c.innerHTML=`<b>${ar(r)}</b><i style="--v:${r/TOTAL*100}%"></i>${ar(TOTAL)}<em>+١</em>`;
  c.classList.remove('up');if(up){void c.offsetWidth;c.classList.add('up');}
}
function mark(n,v){
  if(read.has(n)===v)return;v?read.add(n):read.delete(n);store.set('read',[...read]);
  const d=today();days[d]=Math.max(0,(days[d]||0)+(v?1:-1));store.set('days',days);
  const e=$('h'+n);if(e)e.classList.toggle('done',v);counter(v);
  if(v&&days[d]===goal)say('أتممت ورد اليوم');
  if(v&&read.size===TOTAL)say('أتممت أحاديث الكتاب كلها، تقبّل الله منك');
}
const seen=new Map();
setInterval(()=>{
  if(at===null||!set.auto||cur||document.hidden)return;
  for(const e of page.querySelectorAll('.h:not(.done)')){
    const r=e.getBoundingClientRect();if(r.bottom<70)continue;if(r.top>innerHeight*.72)break;
    const n=+e.dataset.n,q=seen.get(n)||{t:0,end:0};q.t+=.5;if(r.bottom<innerHeight-10)q.end=1;seen.set(n,q);
    if(q.end&&q.t>=Math.min(14,Math.max(3,e.textContent.split(' ').length/7)))mark(n,true);
    break; // one hadith at a time, in order
  }
},500);

// ---- search ----
const DEL=/[\u064B-\u065F\u0670\u0640\u200D\u200F]/;
const fold=c=>DEL.test(c)?'':/[أإآٱ]/.test(c)?'ا':c==='ى'?'ي':c==='ة'?'ه':c==='ؤ'?'و':c==='ئ'?'ي':/[٠-٩]/.test(c)?String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)):/\s/.test(c)?' ':c;
const foldAll=t=>[...t].map(fold).join('').replace(/ +/g,' ').trim();
let list=null,scope='all';
function build(){
  list=[];const add=(t,href,k,g,n)=>{let f='';const m=[];for(let i=0;i<t.length;i++){const c=fold(t[i]);if(c&&!(c===' '&&f.endsWith(' '))){f+=c;m.push(i);}}list.push({t,f,m,href,k,g,n});};
  S.forEach((s,k)=>{add(s.t,'b'+k,k,'t');s.p.forEach(([t,v])=>t==='p'&&add(plain(v),'b'+k,k,'x'));s.b.forEach((b,j)=>{if(b.k==='d')add(b.r.map(plain).join(' '),'h'+b.n,k,'d',b.n);else if(b.k!=='f')add(plain(b.r),`b${k}~x${k}-${j}`,k,b.q?'f':'x');});});
}
function find(){
  const v=$('q').value,q=foldAll(v),o=$('rs'),c=$('rc');store.set('q',v);$('qx').hidden=!v;
  if(q.length<2){o.innerHTML='';c.textContent='ابحث بكلمة من الحديث أو برقمه، بدون الحاجة إلى التشكيل.';return;}
  if(!list)build();
  const num=/^\d{4}$/.test(q)&&H.has(+q),R=[];
  for(const e of list){if(scope!=='all'&&e.g!==scope)continue;const i=e.f.indexOf(q);if(num&&e.n===+q)R.unshift([e,-1]);else if(i>=0)R.push([e,i]);}
  c.textContent=R.length?`عدد النتائج: ${ar(R.length)}`:'لا توجد نتائج. جرّب كلمة أقصر، أو اختر «الكل».';
  o.innerHTML=R.slice(0,100).map(([e,i])=>{
    let x;if(i<0)x=esc(e.t.slice(0,160));else{
      let a=e.m[Math.max(0,i-40)],s=e.m[i],z=i+q.length<e.m.length?e.m[i+q.length]:e.t.length,b=i+q.length+60<e.m.length?e.m[i+q.length+60]:e.t.length;
      const sp=e.t.lastIndexOf(' ',a);if(sp>0&&a>0)a=sp+1;const nx=e.t.indexOf(' ',b);if(nx>0)b=nx;
      x=esc(e.t.slice(a,s))+'<mark>'+esc(e.t.slice(s,z))+'</mark>'+esc(e.t.slice(z,b));}
    return`<a class="x" href="#${e.href}"><b>${esc(S[e.k].l)}</b><p class="bk">${x}</p></a>`;}).join('');
}
function bahth(){
  top(`${ib('back','رجوع','back')}<input class="fnd" id="q" type="search" aria-label="ابحث في الكتاب" placeholder="ابحث في الكتاب" enterkeyhint="search" autocomplete="off"><button type="button" class="ib" id="qx" aria-label="مسح البحث" hidden>${ic('x')}</button>`);
  page.innerHTML=`<div class="chs" id="sc">${[['all','الكل'],['d','الأحاديث'],['f','فقه الباب'],['t','عناوين الأبواب']].map(([v,t])=>`<button type="button" class="ch" data-v="${v}" aria-pressed="${scope===v}">${t}</button>`).join('')}</div><p class="nt" id="rc" aria-live="polite"></p><div class="rs" id="rs"></div>`;
  const q=$('q');q.value=store.get('q','');q.oninput=find;q.onkeydown=e=>e.key==='Enter'&&q.blur();$('qx').onclick=()=>{q.value='';find();q.focus();};
  $('sc').onclick=e=>{const v=e.target.dataset.v;if(v){scope=v;$('sc').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));find();}};
  find();scrollTo(0,0);if(!q.value)q.focus();
}

// ---- saved and notes ----
let tab='saved';
function mahfuz(){
  const A=(tab==='saved'?saved:Object.keys(notes).map(Number)).filter(n=>H.has(n)).sort((a,b)=>a-b);
  top(`<h1>المحفوظات</h1>${ib('search','بحث','find')}`);
  page.innerHTML=`<div class="sec"><div class="seg" id="mt"><button type="button" data-v="saved" aria-pressed="${tab==='saved'}">${ic('mark')}الأحاديث المحفوظة</button><button type="button" data-v="notes" aria-pressed="${tab==='notes'}">${ic('note')}ملاحظاتي</button></div></div>`+
  (A.length?`<div class="rs">${A.map(n=>{const{k,b}=H.get(n),t=plain(b.r[0]);return`<div class="w"><div style="flex:1"><a class="x" href="#h${n}"><b>${esc(S[k].l)}</b><p class="bk">${esc(vt(t.length>170?t.slice(0,t.indexOf(' ',165))+'…':t))}</p></a>${tab==='notes'?note(n):''}</div><button type="button" class="ib" data-rm="${n}" aria-label="${tab==='saved'?'إزالة من المحفوظات':'حذف الملاحظة'}">${ic('trash')}</button></div>`;}).join('')}</div>`:
  `<div class="emp">${ic(tab==='saved'?'mark':'note')}<b>${tab==='saved'?'لا توجد أحاديث محفوظة':'لا توجد ملاحظات'}</b>اضغط على أي حديث أثناء القراءة، ثم اختر «${tab==='saved'?'حفظ':'ملاحظة'}».</div>`);
  $('mt').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.v;mahfuz();}};
}

// ---- progress ----
function injaz(){
  const r=read.size,t=days[today()]||0,R=2*Math.PI*54,W=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return[days[today(6-i)]||0,d.toLocaleDateString('ar',{weekday:'short'}).replace(/^ال/,'')];}),mx=Math.max(goal,...W.map(w=>w[0])),left=Math.ceil((TOTAL-r)/goal);
  top('<h1>الإنجاز</h1>');
  page.innerHTML=`<div class="ring"><svg viewBox="0 0 128 128" role="img" aria-label="قرأت ${ar(Math.round(r/TOTAL*100))} بالمئة"><circle cx="64" cy="64" r="54"/><circle cx="64" cy="64" r="54" stroke-dasharray="${R}" stroke-dashoffset="${R*(1-r/TOTAL)}"${r?'':' style="opacity:0"'}/><text x="64" y="70">${ar(r)}</text><text x="64" y="88">من ${ar(TOTAL)}</text></svg><div><b>${r===TOTAL?'أتممت الكتاب':r?`بقي ${nH(TOTAL-r)}`:'لم تبدأ بعد'}</b><p style="color:var(--dim)">${r===TOTAL?'ابدأ ختمة جديدة متى شئت.':`بمعدل ${nH(goal)} في اليوم تنهي الكتاب خلال ${count(left,'يوم واحد','يومين','أيام','يومًا')}.`}${kh?` عدد الختمات: ${ar(kh)}.`:''}</p></div></div>
  <section class="sec"><h2>الورد اليومي</h2><div class="row"><div>أحاديث كل يوم</div><div class="st2" style="flex:none"><button type="button" class="ib" data-g="-1" aria-label="أقل">${ic('minus')}</button><b aria-live="polite">${ar(goal)}</b><button type="button" class="ib" data-g="1" aria-label="أكثر">${ic('plus')}</button></div></div>
  <div class="bar" style="margin-top:14px"><i style="width:${Math.min(100,t/goal*100)}%"></i></div><div class="pn"><span>قرأت اليوم ${ar(t)} من ${ar(goal)}</span><span>${t>=goal?'اكتمل ورد اليوم':''}</span></div></section>
  <section class="sec"><h2>آخر سبعة أيام</h2><div class="wk">${W.map(([n,d])=>`<div><span>${n?ar(n):''}</span><i style="height:${n/mx*72}%"></i>${d}</div>`).join('')}</div></section>
  <section class="sec"><h2>أقسام الكتاب</h2>${G.filter(g=>g.s).map(g=>{const a=g.s.flatMap(k=>S[k].d),m=a.filter(n=>read.has(n)).length;return`<div class="gp"><span class="bk">${esc(vt(g.t))}</span><div class="bar"><i style="width:${m/a.length*100}%"></i></div><div class="pn"><span>${ar(m)} من ${ar(a.length)}</span></div></div>`;}).join('')}</section>
  <section class="sec"><button type="button" class="bt" data-do="khatma">${ic('flag')}ابدأ ختمة جديدة</button></section>`;
}

// ---- settings ----
const seg=(k,o)=>`<div class="seg" data-k="${k}">${o.map(([v,t,i])=>`<button type="button" data-v="${v}" aria-pressed="${set[k]===v}">${i?ic(i):''}${t}</button>`).join('')}</div>`;
const sw=(k,t,d,inv)=>`<button type="button" class="row" role="switch" data-sw="${k}" aria-checked="${inv?!set[k]:set[k]}"><div>${t}${d?`<small>${d}</small>`:''}</div><span class="sw"></span></button>`;
const act=(a,i,t,d)=>`<button type="button" class="row" data-do="${a}">${ic(i)}<div>${t}${d?`<small>${d}</small>`:''}</div></button>`;
const COL=[['','لون الخلفية'],['black','أسود أو أبيض'],['green','أخضر'],['blue','أزرق'],['maroon','عنابي'],['brown','بني'],['purple','بنفسجي'],['gray','رمادي']];
const colr=(k,t)=>`<div class="cl"><span>${t}</span><div class="sws" data-k="${k}" role="group" aria-label="${t}">${COL.map(([v,n])=>`<button type="button" class="${v?'':'au'}" data-v="${v}" aria-pressed="${set[k]===v}" aria-label="${v?n:'تلقائي'}"><i${v?` style="background:var(--k-${v})"`:''}>${v?'':ic('auto')}</i></button>`).join('')}</div></div>`;
const samp=()=>{const s=S[8],f=s.b.find(b=>b.q&&b.k==='p');return hadith(H.get(1675).b,0)+(set.showFiqh?`<h2 class="f" style="padding-top:4px">من فقه الباب</h2><p class="p fq">${vow([f.r[0]]).map(run).join('')}</p>`:'');};
const BGS=[['white','أبيض','#FFFFFF','#0E5A4F'],['gold','ذهبي','#FCF3DC','#7A5208'],['paper','ورقي','#F7F1E3','#7A2E20']];
function dabt(keep){
  const y=scrollY;top('<h1>الإعدادات</h1>');
  page.innerHTML=`<div class="pv bk" id="pv" aria-label="معاينة">${samp()}</div>
  <section class="sec"><h2>المظهر</h2>${seg('mode',[['day','نهاري','sun'],['night','ليلي','moon'],['auto','تلقائي','auto']])}
  <div class="bgs" data-k="bg">${BGS.map(([v,t,b,c])=>`<button type="button" data-v="${v}" aria-pressed="${set.bg===v}"><i style="background:${b};color:${c}">الصيام</i>${t}</button>`).join('')}</div></section>
  <section class="sec"><h2>ألوان النص</h2>${colr('matn','نص الحديث')}${colr('rawi','الراوي والتخريج')}${colr('fiqh','فقه الباب')}</section>
  <section class="sec"><h2>الخط</h2><div class="sl">${ic('size')}<input type="range" id="sz" min="16" max="40" step="1" value="${set.size}" aria-label="حجم الخط"><output id="szo">${ar(set.size)}</output></div>
  ${seg('font',[['Amiri','<span style="font:20px Amiri">أميري</span>'],['Shahrazad','<span style="font:22px Shahrazad">شهرزاد</span>'],['Naskh','<span style="font:18px Naskh">نسخ</span>']])}
  <div style="margin-top:10px">تباعد الأسطر</div>${seg('lh',[['tight','متقارب'],['mid','متوسط'],['wide','متباعد']])}</section>
  <section class="sec"><h2>عرض النص</h2>${sw('tash','إخفاء التشكيل','تبقى الآيات القرآنية مشكولة',1)}${sw('showFiqh','إخفاء «من فقه الباب»','تظهر الأحاديث فقط',1)}</section>
  <section class="sec"><h2>القراءة</h2>${sw('cnt','عدّاد القراءة','يظهر على جانب الصفحة')}${sw('auto','العدّ التلقائي','يُحسب الحديث مقروءًا بعد وقت كافٍ لقراءته')}${sw('awake','إبقاء الشاشة مضاءة','أثناء القراءة فقط')}${sw('roll','التمرير التلقائي','يظهر زر التشغيل في صفحة القراءة')}
  ${set.roll?`<div class="sl"><span>السرعة</span><input type="range" id="sp" min="1" max="6" value="${set.speed}" aria-label="سرعة التمرير"><output id="spo">${ar(set.speed)}</output></div>`:''}</section>
  <section class="sec"><h2>بياناتك</h2>${act('backup','save','حفظ نسخة احتياطية','المحفوظات والملاحظات وسجل القراءة')}${act('restore','upload','استعادة نسخة احتياطية')}${act('reset','reset','إعادة ضبط الإعدادات','لا تُحذف المحفوظات ولا الملاحظات')}</section>
  <section class="sec"><h2>التطبيق</h2><div id="inst2"></div>${act('app','share','مشاركة التطبيق')}<a class="row" href="#b0">${ic('info')}<div>عن الكتاب<small>كتاب الصيام، سهيل أحمد رمضان الكحلوت</small></div></a></section><input type="file" id="imp" accept="application/json,.json" hidden>`;
  $('sz').oninput=e=>{put('size',+e.target.value);$('szo').textContent=ar(e.target.value);};
  if($('sp'))$('sp').oninput=e=>{put('speed',+e.target.value);$('spo').textContent=ar(e.target.value);};
  $('imp').onchange=restore;if(ask&&!alone())$('inst2').innerHTML=act('add','phone','تثبيت التطبيق على جوالك');
  if(keep)scrollTo(0,y);
}
function backup(){
  const d={app:'siyam',date:today(),set,saved,notes,read:[...read],days,goal,kh},f=new File([JSON.stringify(d)],`siyam-${today()}.json`,{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();say('حُفظت النسخة على جهازك');
}
async function restore(e){
  try{
    const d=JSON.parse(await e.target.files[0].text());if(d.app!=='siyam')throw 0;
    const num=a=>[...new Set((Array.isArray(a)?a:[]).map(Number).filter(n=>H.has(n)))];
    saved=num(d.saved);read=new Set(num(d.read));notes={};for(const[k,v]of Object.entries(d.notes||{}))if(H.has(+k)&&typeof v==='string')notes[k]=v;
    days={};for(const[k,v]of Object.entries(d.days||{}))if(/^\d{4}-\d\d-\d\d$/.test(k)&&v>0)days[k]=+v;
    goal=Math.min(50,Math.max(1,parseInt(d.goal)||5));kh=Math.max(0,parseInt(d.kh)||0);set={...DEF};
    for(const k in DEF)if(d.set&&typeof d.set[k]===typeof DEF[k]&&(typeof DEF[k]!=='string'||/^\w{0,12}$/.test(d.set[k])))set[k]=d.set[k];
    for(const[k,v]of Object.entries({set,saved,notes,read:[...read],days,goal,kh}))store.set(k,v);look();dabt(1);say('استُعيدت بياناتك');
  }catch{say('هذا الملف ليس نسخة احتياطية من التطبيق');}
}

// ---- dialogs; the phone's Back button closes them ----
let cur=null;
const say=t=>{const m=$('msg');(cur||document.body).append(m);m.innerHTML=`<span>${esc(t)}</span>`;clearTimeout(say.t);say.t=setTimeout(()=>{m.textContent='';document.body.append(m);},2800);};
function show(d){if(cur===d&&d.open)return;if(cur){const o=cur;cur=null;o.close();}else history.pushState({d:1},'');cur=d;d.showModal();}
function shut(){if(cur){const d=cur;cur=null;d.close();document.body.append($('msg'));}}
const dismiss=()=>cur&&history.back();
addEventListener('popstate',shut);
for(const d of[$('drawer'),$('sheet'),$('studio')]){d.addEventListener('cancel',e=>{e.preventDefault();dismiss();});d.addEventListener('click',e=>{if(e.target===d)dismiss();const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();if(a.hash===location.hash)dismiss();else location.replace(a.href);}});}
const confirm=(t,p,b,f)=>{$('sheet').innerHTML=`<div class="bx"><h2>${t}</h2><p>${p}</p><div class="two"><button type="button" class="bt r" id="yes">${b}</button><button type="button" class="bt" data-do="close">إلغاء</button></div></div>`;show($('sheet'));$('yes').onclick=()=>{f();dismiss();};};
function drawer(){$('drawer').innerHTML=`<div class="dh">${ib('x','إغلاق','close')}<h2>فهرس الكتاب</h2></div>${index(at)}<div class="ix"><a class="one" href="#fihris"><span class="st"><span>${ic('book')}</span></span><div>الصفحة الرئيسية</div></a><a class="one" href="#dabt"><span class="st"><span>${ic('gear')}</span></span><div>الإعدادات</div></a></div>`;show($('drawer'));const c=$('drawer').querySelector('[aria-current]');if(c)c.scrollIntoView({block:'center'});}

// ---- hadith menu ----
let now=0;
const link=n=>location.href.split('#')[0]+'#h'+n;
const textOf=n=>H.get(n).b.r.map(plain).join('\n')+'\n\nكتاب الصيام، سهيل أحمد رمضان الكحلوت';
async function clip(t,m){try{await navigator.clipboard.writeText(t);}catch{const a=document.createElement('textarea');a.value=t;(cur||document.body).append(a);a.select();document.execCommand('copy');a.remove();}say(m);}
async function send(d,m){if(navigator.share)try{await navigator.share(d);return;}catch(e){if(e.name==='AbortError')return;}clip(d.text||d.url,m);}
function menu(n){
  now=n;store.set('used',1);const b=H.get(n).b,e=$('h'+n);document.querySelectorAll('.h.on').forEach(x=>x.classList.remove('on'));if(e)e.classList.add('on');
  const it=(a,i,t)=>`<button type="button" data-do="${a}">${ic(i)}${t}</button>`;
  $('sheet').innerHTML=`<p class="hd2 bk">${esc(plain(b.r[0]))}</p><div class="ac">${it('img','image','مشاركة صورة')}${it('txt','text','مشاركة نص')}${it('url','link','مشاركة رابط')}${it('copy','copy','نسخ')}${it('save',saved.includes(n)?'mark-f':'mark',saved.includes(n)?'إلغاء الحفظ':'حفظ')}${it('note','note',notes[n]?'تعديل الملاحظة':'ملاحظة')}${it('done',read.has(n)?'check-f':'check',read.has(n)?'إلغاء المقروء':'تعليم كمقروء')}</div>`;show($('sheet'));
}
$('sheet').addEventListener('close',()=>document.querySelectorAll('.h.on').forEach(x=>x.classList.remove('on')));
function noteBox(n){
  $('sheet').innerHTML=`<div class="bx"><h2><label for="nx">ملاحظتي على الحديث ${ar(n)}</label></h2><textarea id="nx"></textarea><div class="two"><button type="button" class="bt a" id="ns">حفظ الملاحظة</button><button type="button" class="bt" data-do="close">إلغاء</button></div></div>`;
  $('nx').value=notes[n]||'';$('nx').focus();
  $('ns').onclick=()=>{const v=$('nx').value.trim();v?notes[n]=v:delete notes[n];store.set('notes',notes);const o=page.querySelector(`[data-my="${n}"]`),h=$('h'+n);if(o)o.remove();if(h)h.insertAdjacentHTML('afterend',note(n));dismiss();say(v?'حُفظت الملاحظة':'حُذفت الملاحظة');};
}

// ---- image studio ----
const SD={bg:'paper',size:'post',frame:'ornate',color:'',scale:0,tash:true,head:true};
let st={...SD,...store.get('st',{})},part='bg',photo=null,files=null,job=0;
const TX=[['','تلقائي'],['#FFFFFF','أبيض'],['#111111','أسود'],['#EBCB80','ذهبي'],['#0E4B43','أخضر'],['#8C1C13','عنابي'],['#1D4E89','أزرق']];
const chips=(k,o)=>`<div class="chs" data-s="${k}">${o.map(([v,t,i])=>`<button type="button" class="ch" data-v="${v}" aria-pressed="${String(st[k])===String(v)}">${i?ic(i):''}${t}</button>`).join('')}</div>`;
function parts(){
  $('stb').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===part));const o=$('sto');
  if(part==='text')o.innerHTML=`<h3>لون نص الحديث</h3><div class="sws" data-s="color">${TX.map(([v,n])=>`<button type="button" class="${v?'':'au'}" data-v="${v}" aria-pressed="${st.color===v}" aria-label="${n}"><i${v?` style="background:${v}"`:''}>${v?'':ic('auto')}</i></button>`).join('')}</div><h3>حجم النص</h3><div class="sl"><input type="range" id="sts" min="-2" max="3" value="${st.scale}" aria-label="حجم النص"></div>
    <button type="button" class="row" role="switch" data-t="tash" aria-checked="${st.tash}"><div>التشكيل</div><span class="sw"></span></button><button type="button" class="row" role="switch" data-t="head" aria-checked="${st.head}"><div>عنوان الباب</div><span class="sw"></span></button><p class="nt" style="padding:10px 0">درجة الحديث تظهر دائمًا كما كتبها المؤلف.</p>`;
  if(part==='bg'){
    o.innerHTML=['زخارف','مشاهد','سادة'].map(c=>`<h3>${c}</h3><div class="bgz" data-s="bg">${Card.BG.filter(b=>b.c===c).map(b=>`<button type="button" data-v="${b.id}" aria-pressed="${st.bg===b.id}"><canvas data-c="${b.id}"></canvas>${b.n}</button>`).join('')}</div>`).join('')+`<h3>صورتي</h3><div class="bgz"><button type="button" id="own" aria-pressed="${st.bg==='photo'}">${photo?'<canvas data-c="photo"></canvas>':`<span class="ph">${ic('photo')}</span>`}اختر صورة</button></div><input type="file" id="pic" accept="image/*" hidden>`;
    o.querySelectorAll('canvas').forEach(c=>Card.thumb(c,c.dataset.c,photo));
    $('own').onclick=()=>$('pic').click();$('pic').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await createImageBitmap(f);st.bg='photo';if(st.frame==='ornate')st.frame='line';parts();paint();}catch{say('تعذّر فتح هذه الصورة، جرّب صورة أخرى');}};
  }
  if(part==='plan')o.innerHTML=`<h3>المقاس</h3>${chips('size',[['post','منشور'],['story','حالة'],['square','مربع']])}<h3>الإطار</h3>${chips('frame',[['ornate','مزخرف'],['line','خطّان'],['corners','زوايا'],['none','بدون']])}`;
  if($('sts'))$('sts').oninput=e=>{st.scale=+e.target.value;paint();};
}
async function paint(){
  const me=++job,{k,b}=H.get(now);files=null;store.set('st',{...st,bg:st.bg==='photo'?'paper':st.bg});
  const cs=await Card.draw({...st,r:b.r,n:now,title:S[k].t,font:set.font,photo});if(me!==job)return;
  const p=$('prev');p.replaceChildren(...cs);cs.forEach((c,i)=>{c.setAttribute('role','img');c.setAttribute('aria-label',`معاينة صورة الحديث ${ar(now)}${cs.length>1?`، ${ar(i+1)} من ${ar(cs.length)}`:''}`);});
  $('pages').textContent=cs.length>1?`الحديث طويل، فقُسم على ${count(cs.length,'','صورتين','صور','صورة')}. اسحب لرؤيتها.`:'';
  files=Promise.all(cs.map((c,i)=>new Promise(r=>c.toBlob(x=>r(new File([x],`hadith-${now}${cs.length>1?'-'+(i+1):''}.png`,{type:'image/png'})),'image/png'))));
}
function studio(){
  if(st.bg==='photo'&&!photo)st.bg='paper';
  $('studio').innerHTML=`<div class="dh">${ib('x','إغلاق','close')}<h2 id="stT">مشاركة صورة الحديث</h2>${ib('reset','إعادة التصميم الأصلي','stReset')}</div><div id="prev"></div><p class="nt" id="pages" aria-live="polite" style="padding:0 16px;text-align:center;background:var(--surf)"></p>
  <div class="tb" id="stb" role="tablist">${[['text','المحتوى','size'],['bg','الخلفية','image'],['plan','التخطيط','frame']].map(([p,t,i])=>`<button type="button" role="tab" data-p="${p}">${ic(i)}${t}</button>`).join('')}</div><div class="op" id="sto"></div>
  <div class="ft"><button type="button" class="bt a" data-do="send">${ic('share')}مشاركة</button>${ib('save','تنزيل الصورة','down')}</div>`;
  $('stb').onclick=e=>{const b=e.target.closest('button');if(b){part=b.dataset.p;parts();}};
  $('sto').onclick=e=>{const b=e.target.closest('button'),g=b&&b.closest('[data-s]');if(!b)return;
    if(b.dataset.t){st[b.dataset.t]=!st[b.dataset.t];b.setAttribute('aria-checked',st[b.dataset.t]);return paint();}
    if(g&&'v'in b.dataset){st[g.dataset.s]=b.dataset.v;$('sto').querySelectorAll(`[data-s="${g.dataset.s}"] button,#own`).forEach(x=>x.id==='own'?g.dataset.s==='bg'&&x.setAttribute('aria-pressed',false):x.setAttribute('aria-pressed',x===b));paint();}};
  show($('studio'));parts();paint();
}
function down(F){F.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();},i*400));say('نُزّلت الصورة على جهازك');}

// ---- every button ----
const DO={
  back(){history.length>1&&nav>1?history.back():location.hash='fihris';},find(){location.hash='bahth';},drawer,close:dismiss,
  fiqh(){const y=scrollY;put('showFiqh',true);chapter(at);scrollTo(0,y);say('أصبح «من فقه الباب» ظاهرًا، ويمكن إخفاؤه من الإعدادات');},
  img:studio,txt(){send({text:textOf(now)},'نُسخ الحديث');},url(){send({title:`كتاب الصيام، حديث ${ar(now)}`,url:link(now)},'نُسخ الرابط');},copy(){clip(textOf(now),'نُسخ الحديث');dismiss();},
  save(){const h=saved.includes(now);saved=h?saved.filter(x=>x!==now):[...saved,now];store.set('saved',saved);dismiss();say(h?'أُلغي الحفظ':'حُفظ في المحفوظات');},note(){noteBox(now);},done(){mark(now,!read.has(now));dismiss();},
  async send(){if(!files)return;const F=await files;if(navigator.canShare&&navigator.canShare({files:F}))try{return await navigator.share({files:F});}catch(e){if(e.name==='AbortError')return;}down(F);},async down(){if(files)down(await files);},stReset(){st={...SD};parts();paint();},
  khatma(){confirm('بدء ختمة جديدة','يعود العدّاد إلى الصفر، وتبقى المحفوظات والملاحظات كما هي.','ابدأ من جديد',()=>{if(read.size===TOTAL)store.set('kh',++kh);read.clear();seen.clear();store.set('read',[]);store.set('last',null);injaz();});},
  reset(){confirm('إعادة ضبط الإعدادات','تعود الخلفية والألوان والخط وخيارات العرض إلى أصلها. لن تُحذف المحفوظات ولا الملاحظات ولا سجل القراءة.','إعادة الضبط',()=>{set={...DEF};store.set('set',set);st={...SD};store.set('st',st);look();dabt();scrollTo(0,0);say('عادت الإعدادات إلى أصلها');});},
  backup,restore(){$('imp').click();},app(){send({title:'كتاب الصيام',text:'تطبيق كتاب الصيام، سهيل أحمد رمضان الكحلوت',url:location.href.split('#')[0]},'نُسخ رابط التطبيق');},
  async add(){const a=ask;ask=null;if(!a)return;a.prompt();await a.userChoice;route();},hideTip(){store.set('noinst',1);install();}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b){
    if(b.dataset.do)return DO[b.dataset.do]();
    if(b.dataset.sw){const k=b.dataset.sw;put(k,!set[k]);return dabt(1);}
    if(b.dataset.g){goal=Math.min(50,Math.max(1,goal+ +b.dataset.g));store.set('goal',goal);const y=scrollY;injaz();return scrollTo(0,y);}
    if(b.dataset.rm){const n=+b.dataset.rm;if(tab==='saved'){saved=saved.filter(x=>x!==n);store.set('saved',saved);}else return confirm('حذف الملاحظة','لا يمكن استعادة الملاحظة بعد حذفها.','حذف',()=>{delete notes[n];store.set('notes',notes);mahfuz();});return mahfuz();}
    const g=b.closest('#page [data-k]');if(g){put(g.dataset.k,b.dataset.v);return dabt(1);}
    return;
  }
  const h=e.target.closest('.h[data-n]');if(h&&!String(getSelection()))menu(+h.dataset.n);
});
page.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('no')){e.preventDefault();menu(+e.target.closest('.h').dataset.n);}});

// ---- moving around ----
let nav=0,tick=0,wl=null,rolling=0;
function route(){
  const h=decodeURIComponent(location.hash.slice(1));let m,name='fihris';nav++;at=null;stop();
  if((m=h.match(/^h(\d{4})$/))&&H.has(+m[1])){name='';chapter(H.get(+m[1]).k,'h'+m[1]);}
  else if((m=h.match(/^b(\d+)(?:~([\w-]+))?$/))&&S[+m[1]]){name='';chapter(+m[1],m[2]);}
  else{const P={bahth,mahfuz,injaz,dabt};if(P[h]){name=h;scrollTo(0,0);P[h]();}else{fihris();scrollTo(0,store.get('idx',0));}}
  document.body.classList.toggle('read',at!==null||name==='bahth');counter();look();awake();
  $('roll').hidden=!(at!==null&&set.roll);
  document.title=at===null?'كتاب الصيام':S[at].l+' | كتاب الصيام';
  document.querySelectorAll('#tabs a').forEach(a=>a.hash==='#'+name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
addEventListener('hashchange',route);
function remember(){
  if(at===null){if(!location.hash||location.hash==='#fihris')store.set('idx',scrollY);return;}
  let id='',n=0;for(const e of page.querySelectorAll('.h,.p[id],.f,.k'))if(e.getBoundingClientRect().bottom>90){id=e.id;n=+e.dataset.n||0;break;}
  store.set('last',{k:at,id:scrollY>120?id:'',n});
}
addEventListener('scroll',()=>{clearTimeout(tick);tick=setTimeout(remember,250);},{passive:true});
async function awake(){const on=at!==null&&set.awake&&!document.hidden;try{if(on&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null);}else if(!on&&wl){await wl.release();}}catch{}}
addEventListener('visibilitychange',awake);
const face=()=>{$('roll').innerHTML=ic(rolling?'pause':'play');$('roll').setAttribute('aria-label',rolling?'إيقاف التمرير':'تشغيل التمرير التلقائي');};
function stop(){cancelAnimationFrame(rolling);rolling=0;face();}
$('roll').onclick=()=>{if(rolling)return stop();let y=scrollY,t=performance.now();const f=x=>{y+=(x-t)/1000*(8+set.speed*9);t=x;scrollTo(0,y);if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)return stop();rolling=requestAnimationFrame(f);};rolling=requestAnimationFrame(f);face();};
addEventListener('wheel',()=>rolling&&stop(),{passive:true});
let sx=0,sy=0;
page.addEventListener('touchstart',e=>{if(rolling)stop();sx=e.touches.length===1?e.touches[0].clientX:NaN;sy=e.touches[0].clientY;},{passive:true});
page.addEventListener('touchend',e=>{if(at===null||String(getSelection()))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*2.5){const k=at+(dx>0?1:-1);if(S[k])location.hash='b'+k;}},{passive:true});
const wide=matchMedia('(min-width:900px)'),fit=()=>document.body.classList.toggle('wide',wide.matches);wide.addEventListener('change',fit);fit();

// ---- install ----
let ask=null;const alone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function install(){
  const o=$('inst');if(!o)return;const ua=navigator.userAgent;let t='';
  if(!alone()&&!store.get('noinst',0)){
    if(ask)t=`<span style="flex:1">ثبّت التطبيق على جوالك</span><button type="button" class="bt a" data-do="add">تثبيت</button>`;
    else if(/FBAN|FBAV|Instagram/.test(ua))t='<span style="flex:1">لتثبيت التطبيق افتح هذا الرابط في متصفح Chrome، أو Safari على الآيفون.</span>';
    else if(/iPhone|iPad/.test(ua))t='<span style="flex:1">لتثبيت التطبيق اضغط زر المشاركة في Safari، ثم «إضافة إلى الشاشة الرئيسية».</span>';
    else if(/Android/.test(ua))t='<span style="flex:1">لتثبيت التطبيق افتح قائمة المتصفح، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span>';
  }
  o.innerHTML=t?`<div class="tip">${ic('phone')}${t}${ib('x','إخفاء','hideTip')}</div>`:'';
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;install();});
addEventListener('appinstalled',()=>{ask=null;install();say('ثُبّت التطبيق');});

look();route();
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!cur)location.reload();});}
}
