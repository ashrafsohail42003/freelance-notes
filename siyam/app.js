{
const B=window.BOOK,S=B.s,$=i=>document.getElementById(i),page=$('page');
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const store={get(k,d){try{const v=localStorage.getItem('siyam.'+k);return v===null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem('siyam.'+k,JSON.stringify(v));}catch{}}};
const plain=L=>L.filter(x=>x[1]!=='g').map(x=>x[0]).join('');
const H=new Map();S.forEach((s,k)=>s.b.forEach((b,j)=>{if(b.k==='d')H.set(b.n,{k,j,b});}));
let saved=store.get('saved',[]),notes=store.get('notes',{}),at=null;

// ---- text ----
const nb=t=>esc(t).replace(/ (?=[\])»}])/g,'\u00a0');
const run=([t,c])=>c==='n'?nb(t):`<span class="${c==='g'?'g':[...c].join(' ')}">${nb(t)}</span>`;
const cap=f=>`<svg viewBox="0 0 16 60" preserveAspectRatio="none" aria-hidden="true"${f?' style="transform:scaleX(-1)"':''}><path d="M0 0C2 14 7 20 16 30C7 40 2 46 0 60Z"/></svg>`;
const head=t=>`<div class="hd">${cap(0)}<h1>${esc(t)}</h1>${cap(1)}</div>`;
function block(b,k,j){
  const id=`x${k}-${j}`;
  if(b.k==='d'){
    const L=b.r.map(l=>l.map(x=>[...x])),n=ar(b.n);L[0][0][0]=L[0][0][0].slice(4);
    return `<div class="h" id="h${b.n}" data-n="${b.n}"><div><span class="no" role="button" tabindex="0" aria-expanded="false" aria-label="خيارات الحديث ${n}">${n}</span>${L[0].map(run).join('')}</div>${L.slice(1).map(l=>`<div>${l.map(run).join('')}</div>`).join('')}</div>${note(b.n)}`;
  }
  if(b.k==='f')return`<h2 class="f" id="${id}" style="margin:0">${b.r.map(([t,c])=>c==='g'?run([t,c]):esc(t)).join('')}</h2>`;
  if(b.k==='h')return`<h2 class="k" id="${id}">${b.r.map(run).join('')}</h2>`;
  return`<p class="p" id="${id}">${b.r.map(run).join('')}</p>`;
}
const note=n=>notes[n]?`<div class="my" data-my="${n}"><b>ملاحظتي: </b>${esc(notes[n])}</div>`:'';
const frame=h=>`<div class="fr"><div class="in">${h}</div></div>`;

// ---- pages ----
function chapter(k,target){
  const s=S[k],p=S[k-1],q=S[k+1];
  page.innerHTML=frame(
    s.p.map(([t,v])=>t==='h'?`<p class="gr">${esc(v)}</p>`:`<p class="p">${v.map(run).join('')}</p>`).join('')+head(s.t)+
    (store.get('used',0)||!s.b.some(b=>b.k==='d')?'':'<p class="hint">اضغط على أي حديث لمشاركته كصورة أو نسخه أو حفظه.</p>')+
    s.b.map((b,j)=>block(b,k,j)).join('')+
    `<nav class="nav" aria-label="التنقل بين الأبواب">${p?`<a href="#b${k-1}"><b>السابق</b><span>${esc(p.l)}</span></a>`:'<a href="#fihris"><b>الفهرس</b></a>'}${q?`<a href="#b${k+1}"><b>التالي</b><span>${esc(q.l)}</span></a>`:'<a href="#fihris"><b>الفهرس</b></a>'}</nav>`);
  at=k;const e=target&&$(target);
  if(e){e.scrollIntoView({block:'start'});e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),2600);}else scrollTo(0,0);
  remember();
}
function fihris(){
  const last=store.get('last',null);let h='';
  h+=`<div class="cv"><div><h1>${esc(B.cover[0])}</h1><p>${esc(B.cover[1])}</p></div></div>`;
  if(last&&S[last.k])h+=`<a class="btn go big" href="#b${last.k}${last.id?'~'+last.id:''}">أكمل القراءة: ${esc(S[last.k].l)}</a>`;
  h+='<div id="inst"></div><ul class="ls">';
  S.forEach((s,k)=>{
    s.p.forEach(([t,v])=>{if(t==='h')h+=`<li class="gr">${esc(v)}</li>`;});
    const d=s.b.filter(b=>b.k==='d');
    h+=`<li><a href="#b${k}"><span>${esc(s.l)}</span>${d.length?`<small>${d.length>1?ar(d[0].n)+' إلى '+ar(d[d.length-1].n):ar(d[0].n)}</small>`:''}</a></li>`;
  });
  page.innerHTML=frame(h+'</ul>');scrollTo(0,store.get('idx',0));install();
}
const DEL=/[\u064B-\u065F\u0670\u0640\u200D]/;
const fold=c=>DEL.test(c)?'':/[أإآٱ]/.test(c)?'ا':c==='ى'?'ي':c==='ة'?'ه':c==='ؤ'?'و':c==='ئ'?'ي':/[٠-٩]/.test(c)?String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)):/\s/.test(c)?' ':c;
const foldAll=t=>[...t].map(fold).join('').replace(/ +/g,' ').trim();
let index=null;
function build(){
  index=[];const add=(t,href,k,n)=>{let f='';const m=[];for(let i=0;i<t.length;i++){const c=fold(t[i]);if(c&&!(c===' '&&f.endsWith(' '))){f+=c;m.push(i);}}index.push({t,f,m,href,k,n});};
  S.forEach((s,k)=>{add(s.t,'b'+k,k);s.p.forEach(([t,v])=>t==='p'&&add(plain(v),'b'+k,k));s.b.forEach((b,j)=>{if(b.k==='d')add(b.r.map(plain).join(' '),'h'+b.n,k,b.n);else if(b.k!=='f')add(plain(b.r),`b${k}~x${k}-${j}`,k);});});
}
function find(){
  const q=foldAll($('q').value),o=$('rs');store.set('q',$('q').value);
  if(q.length<2){o.innerHTML='';$('rc').textContent='';return;}
  if(!index)build();
  const num=/^\d{4}$/.test(q)&&H.has(+q),R=[];
  for(const e of index){const i=e.f.indexOf(q);if(num&&e.n===+q)R.unshift([e,-1]);else if(i>=0)R.push([e,i]);}
  $('rc').textContent=R.length?`عدد النتائج: ${ar(R.length)}`:'لا توجد نتائج. جرّب كلمة أقصر، أو اكتب رقم الحديث.';
  o.innerHTML=R.slice(0,80).map(([e,i])=>{
    let x;if(i<0)x=esc(e.t.slice(0,160));else{
      let a=e.m[Math.max(0,i-40)],s=e.m[i],z=i+q.length<e.m.length?e.m[i+q.length]:e.t.length,b=i+q.length+60<e.m.length?e.m[i+q.length+60]:e.t.length;
      const sp=e.t.lastIndexOf(' ',a);if(sp>0&&a>0)a=sp+1;const nx=e.t.indexOf(' ',b);if(nx>0)b=nx;
      x=esc(e.t.slice(a,s))+'<mark>'+esc(e.t.slice(s,z))+'</mark>'+esc(e.t.slice(z,b));}
    return`<a href="#${e.href}"><b>${esc(S[e.k].l)}</b>${x}</a>`;}).join('');
}
function bahth(){
  page.innerHTML=frame('<label for="q" class="k" style="display:block;text-align:right">ابحث بكلمة أو برقم الحديث</label><input class="q" id="q" type="search" enterkeyhint="search" autocomplete="off"><p id="rc" aria-live="polite"></p><div class="rs" id="rs"></div>');
  const q=$('q');q.value=store.get('q','');q.addEventListener('input',find);find();scrollTo(0,0);if(!q.value)q.focus();
}
function mahfuz(){
  const all=[...new Set([...saved,...Object.keys(notes).map(Number)])].filter(n=>H.has(n)).sort((a,b)=>a-b);
  page.innerHTML=frame('<h1 class="gr">المحفوظات</h1>'+(all.length?'<div class="rs">'+all.map(n=>{const{k,b}=H.get(n);return`<a href="#h${n}"><b>${esc(S[k].l)}</b>${esc(plain(b.r[0]).slice(0,170))}</a>${note(n)}`;}).join('')+'</div>':'<p class="k" style="font-weight:400">لا توجد أحاديث محفوظة. اضغط على أي حديث ثم «حفظ».</p>'));
  scrollTo(0,0);
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));let m,name='fihris';at=null;
  if((m=h.match(/^h(\d{4})$/))&&H.has(+m[1])){name='';chapter(H.get(+m[1]).k,'h'+m[1]);}
  else if((m=h.match(/^b(\d+)(?:~([\w-]+))?$/))&&S[+m[1]]){name='';chapter(+m[1],m[2]);}
  else if(h==='bahth'){name=h;bahth();}else if(h==='mahfuz'){name=h;mahfuz();}else fihris();
  document.title=at===null?'كتاب الصيام':S[at].l+' | كتاب الصيام';
  document.querySelectorAll('#bar a').forEach(a=>{const on=a.hash==='#'+name;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
}
addEventListener('hashchange',route);

// ---- where the reader stopped ----
let tick=0;
function remember(){
  if(at===null){if(!location.hash||location.hash==='#fihris')store.set('idx',scrollY);return;}
  let id='';for(const e of page.querySelectorAll('.h,.p[id],.f,.k')){if(e.getBoundingClientRect().bottom>90){id=e.id;break;}}
  store.set('last',{k:at,id:scrollY>120?id:''});
}
addEventListener('scroll',()=>{clearTimeout(tick);tick=setTimeout(remember,250);},{passive:true});

// ---- tools under a hadith ----
const say=t=>{const m=$('msg');m.innerHTML=`<span>${esc(t)}</span>`;clearTimeout(say.t);say.t=setTimeout(()=>m.textContent='',2600);};
function shut(){document.querySelectorAll('.tl,.nt').forEach(e=>e.remove());document.querySelectorAll('.h.on').forEach(e=>{e.classList.remove('on');e.querySelector('.no').setAttribute('aria-expanded','false');});}
function open(h){
  const was=h.classList.contains('on');shut();if(was)return;
  const n=+h.dataset.n;h.classList.add('on');h.querySelector('.no').setAttribute('aria-expanded','true');
  h.insertAdjacentHTML('afterend',`<div class="tl"><button type="button" data-a="img">مشاركة كصورة</button><button type="button" data-a="copy">نسخ</button><button type="button" data-a="save">${saved.includes(n)?'إلغاء الحفظ':'حفظ'}</button><button type="button" data-a="note">ملاحظة</button></div>`);
  store.set('used',1);
}
async function copy(n){
  const t=H.get(n).b.r.map(plain).join('\n')+'\n\nكتاب الصيام، سهيل أحمد رمضان الكحلوت';
  try{await navigator.clipboard.writeText(t);}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();}
  say('نُسخ الحديث');
}
page.addEventListener('click',e=>{
  const b=e.target.closest('.tl button,.nt button'),h=e.target.closest('.h');
  if(b){
    const box=b.closest('.tl,.nt'),hd=document.querySelector('.h.on'),n=+hd.dataset.n,a=b.dataset.a;
    if(a==='img')share(n,b);
    if(a==='copy')copy(n);
    if(a==='save'){saved=saved.includes(n)?saved.filter(x=>x!==n):[...saved,n];store.set('saved',saved);b.textContent=saved.includes(n)?'إلغاء الحفظ':'حفظ';say(saved.includes(n)?'حُفظ في المحفوظات':'أُلغي الحفظ');}
    if(a==='note'){const o=document.querySelector('.nt');if(o)return o.remove();box.insertAdjacentHTML('afterend',`<div class="nt"><label for="nx">ملاحظتي على الحديث ${ar(n)}</label><textarea id="nx"></textarea><div class="row"><button type="button" class="go" data-a="nsave">حفظ الملاحظة</button></div></div>`);$('nx').value=notes[n]||'';$('nx').focus();}
    if(a==='nsave'){const v=$('nx').value.trim();v?notes[n]=v:delete notes[n];store.set('notes',notes);const o=page.querySelector(`[data-my="${n}"]`);if(o)o.remove();shut();hd.insertAdjacentHTML('afterend',note(n));say(v?'حُفظت الملاحظة':'حُذفت الملاحظة');}
    return;
  }
  if(h&&!String(getSelection()))open(h);
});
page.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('no')){e.preventDefault();open(e.target.closest('.h'));}});

// ---- share image ----
let cur=null,files=[],from=null,job=0;const pref=store.get('card',{s:'paper',z:'post'});
async function draw(){
  const me=++job,{k,b}=H.get(cur);$('cnt').textContent='جارٍ رسم الصورة';files=[];
  document.querySelectorAll('#oS button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===pref.s));
  document.querySelectorAll('#oZ button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.z===pref.z));
  const cs=await hadithCard(b.r,cur,S[k].t,pref.s,pref.z);
  const bl=await Promise.all(cs.map(c=>new Promise(r=>c.toBlob(r,'image/png'))));if(me!==job)return;
  files=bl.map((x,i)=>new File([x],`hadith-${cur}${bl.length>1?'-'+(i+1):''}.png`,{type:'image/png'}));
  $('prev').querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src));
  $('prev').innerHTML=files.map((f,i)=>`<img src="${URL.createObjectURL(f)}" alt="صورة الحديث ${ar(cur)}${files.length>1?`، ${ar(i+1)} من ${ar(files.length)}`:''}">`).join('');
  $('cnt').textContent=files.length>1?`الحديث طويل، فقُسم على ${ar(files.length)} صور. اسحب لرؤيتها.`:'';
}
function share(n,b){cur=n;from=b;$('share').hidden=false;document.body.style.overflow='hidden';history.pushState({share:1},'');draw();$('send').focus();}
function hide(){if($('share').hidden)return;$('share').hidden=true;document.body.style.overflow='';job++;from&&from.isConnected&&from.focus();}
addEventListener('popstate',hide);
const close=()=>{if(!$('share').hidden)history.back();};
$('cls').onclick=close;$('share').onclick=e=>{if(e.target===$('share'))close();};
addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'&&!$('share').hidden){const f=[...$('share').querySelectorAll('button')],i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}});
$('oS').onclick=e=>{const v=e.target.dataset.s;if(v){pref.s=v;store.set('card',pref);draw();}};
$('oZ').onclick=e=>{const v=e.target.dataset.z;if(v){pref.z=v;store.set('card',pref);draw();}};
function save(){files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();},i*400));say('نُزّلت الصورة على جهازك');}
$('down').onclick=()=>files.length&&save();
$('send').onclick=async()=>{
  if(!files.length)return;
  if(navigator.canShare&&navigator.canShare({files}))try{await navigator.share({files});}catch(e){if(e.name!=='AbortError')save();}
  else save();
};

// ---- text size and paper ----
const sizes=[17,19,21,24,27,31,36];let z=store.get('size',2);
function look(){document.documentElement.style.setProperty('--fz',sizes[z]+'px');$('fs').textContent=`الحجم ${ar(z+1)} من ${ar(sizes.length)}`;
  const n=store.get('night',0);document.documentElement.classList.toggle('night',!!n);$('night').setAttribute('aria-pressed',!!n);$('day').setAttribute('aria-pressed',!n);document.querySelector('meta[name=theme-color]').content=n?'#17211E':'#0E4B43';}
$('fontBtn').onclick=()=>{const d=$('disp');d.hidden=!d.hidden;$('fontBtn').setAttribute('aria-expanded',!d.hidden);$('fontBtn').classList.toggle('on',!d.hidden);};
$('fp').onclick=()=>{z=Math.min(z+1,sizes.length-1);store.set('size',z);look();};
$('fm').onclick=()=>{z=Math.max(z-1,0);store.set('size',z);look();};
$('day').onclick=()=>{store.set('night',0);look();};$('night').onclick=()=>{store.set('night',1);look();};

// ---- swipe between chapters, the way an Arabic book turns ----
let sx=0,sy=0;
page.addEventListener('touchstart',e=>{sx=e.touches.length===1?e.touches[0].clientX:NaN;sy=e.touches[0].clientY;},{passive:true});
page.addEventListener('touchend',e=>{if(at===null||String(getSelection()))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*2.5){const k=at+(dx>0?1:-1);if(S[k])location.hash='b'+k;}},{passive:true});

// ---- install ----
let ask=null;const alone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function install(){
  const o=$('inst');if(!o)return;const ua=navigator.userAgent;let t='';
  if(!alone()){
    if(ask)t='<button type="button" class="btn" id="add">ثبّت التطبيق على جوالك</button>';
    else if(/FBAN|FBAV|Instagram/.test(ua))t='لتثبيت التطبيق: افتح هذا الرابط في متصفح Chrome، أو Safari على الآيفون.';
    else if(/iPhone|iPad/.test(ua))t='لتثبيت التطبيق: افتح الرابط في Safari، ثم اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».';
    else if(/Android/.test(ua))t='لتثبيت التطبيق: افتح قائمة المتصفح، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
  }
  o.innerHTML=t?`<div class="hint">${t}</div>`:'';
  if($('add'))$('add').onclick=async()=>{const a=ask;ask=null;a.prompt();await a.userChoice;install();};
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;install();});
addEventListener('appinstalled',()=>{ask=null;install();say('ثُبّت التطبيق');});

look();route();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
