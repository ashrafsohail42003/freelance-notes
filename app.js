(()=>{
'use strict';
const D=window.FN,NB=window.Native,$=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const page=$('#page'),bar=$('#bar'),ft=$('#ft'),dlg=$('#dlg'),root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ICON_SIZES=[14,16,20,24,32,48],iconSize=w=>ICON_SIZES.find(s=>s>=w)||48;
const ic=(n,w=20)=>{w=iconSize(w);return`<svg class="i i-${w}" aria-hidden="true" width="${w}" height="${w}"><use href="#i-${n}"/></svg>`;};
const MS=`<span class="mm s" data-mk="s" role="button" tabindex="0" aria-label="من المصدر">${ic('book-open-check',13)}</span>`;
const MT=n=>`<span class="mm t" data-mk="t" data-tn="${n}" role="button" tabindex="0" aria-label="من كلام المدرّبة">${ic('mic',13)}</span>`;
const ux=s=>s.replace(/([^\s<>{}]+)((?:\{\{(?:S|T[^}]+)\}\})+)/g,'<span class="nw">$1$2</span>').replace(/\{\{([\w-]+) (\d+) ([\d.]+)\}\}/g,(m,n,w)=>ic(n,+w)).replace(/\{\{S\}\}/g,MS).replace(/\{\{T([^}]+)\}\}/g,(m,n)=>MT(n));
const plain=s=>{const t=document.createElement('template');t.innerHTML=s.replace(/\{\{[^}]*\}\}/g,'');return t.content.textContent.replace(/\s+/g,' ').trim();};

/* ---------- what the learner keeps (same key as before, so nobody loses progress) */
const KEY='fn3';let st;
const load=()=>{try{return JSON.parse((NB?NB.get(KEY):localStorage.getItem(KEY))||'null')}catch(e){return null}};
const shape=()=>{if(!st||typeof st!=='object'||Array.isArray(st))st={};for(const k of['done','quiz','wiz','af','saved','fav','notes','days','srs','cfg'])if(!st[k]||typeof st[k]!=='object'||Array.isArray(st[k]))st[k]={};if(!Array.isArray(st.pick))st.pick=[];st.pick=st.pick.filter(c=>D.C[c]);};
const save=()=>{try{const v=JSON.stringify(st);NB?NB.set(KEY,v):localStorage.setItem(KEY,v)}catch(e){}};
st=load();shape();
const day=(o=0)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const log=k=>{const t=st.days[day()]=st.days[day()]||{};t[k]=(t[k]||0)+1;};
const goal=()=>st.cfg.goal||1;

/* ---------- numbers and names */
const num=(n,a,b,c,d)=>n===1?a:n===2?b:n>=3&&n<=10?`${n} ${c}`:`${n} ${d}`;
const nL=n=>num(n,'درس واحد','درسان','دروس','درسًا'),nQ=n=>num(n,'سؤال واحد','سؤالان','أسئلة','سؤالًا'),nM=n=>num(n,'دقيقة','دقيقتان','دقائق','دقيقة');
const rdy=n=>num(n,'سؤال واحد جاهز','سؤالان جاهزان','أسئلة جاهزة','سؤالًا جاهزًا');
const dur=m=>m<60?nM(m):(h=>`${num(h,'ساعة','ساعتان','ساعات','ساعة')}${m%60?` و${nM(m%60)}`:''}`)(Math.floor(m/60));
const dk=l=>`L:${D.L[l].c}/${l.slice(3+D.L[l].c.length)}`;            // l-mostaql-signup -> L:mostaql/signup
const CL={},MOD={};for(const c in D.C){CL[c]=[];D.C[c].m.forEach(m=>m.i.forEach(i=>{MOD[i]=m;if(i[0]==='l')CL[c].push(i);}));}
const ALL=Object.keys(CL).flatMap(c=>CL[c]);
const isD=l=>!!st.done[dk(l)],dn=c=>CL[c].filter(isD).length,mins=l=>l.reduce((a,x)=>a+D.L[x].min,0);
const started=()=>Object.keys(D.C).filter(c=>dn(c)||(st.last&&D.L[st.last]&&D.L[st.last].c===c));
const mine=()=>[...new Set([...st.pick,...started()])];
const nextIn=c=>CL[c].find(l=>!isD(l));
const cont=()=>{const l=st.last&&D.L[st.last]?st.last:'';if(l&&!isD(l))return l;if(l&&nextIn(D.L[l].c))return nextIn(D.L[l].c);for(const c of mine())if(nextIn(c))return nextIn(c);return'';};
const badge=(c,x='')=>{const o=D.C[c];return`<span class="bd ${x}" style="background:${o.col}" aria-hidden="true">${o.l||ic(o.ic,x?30:22)}</span>`;};
const ring=(n,t,txt)=>{const p=t?n/t:0,r=18;return`<span class="rg${p===1?' f':''}"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="${r}"/>${n?`<circle class="v" cx="21" cy="21" r="${r}" stroke-dasharray="${p*113.1} 113.1"/>`:''}</svg>${txt!==undefined?txt:p===1?ic('check',18):Math.round(p*100)+'%'}</span>`;};
const pg=(n,t,g='')=>`<div class="pg ${n===t?'g':g}"><i style="width:${t?100*n/t:0}%"></i></div>`;

/* ---------- moving around */
let idx=0,Y={},cur='',lock=0;
try{history.scrollRestoration='manual';}catch(e){}
const put=(h,rep)=>{try{history[rep?'replaceState':'pushState']({i:idx},'','#'+h);}catch(e){}};
const old=h=>/^m-/.test(h)?'p-'+h.split('-')[1]+'.m.'+h.split('-').slice(2).join('-'):/^c-/.test(h)?'courses.'+h.slice(2):h; // links from the previous version
function go(h,rep){h=old(h);if(!rep){Y[idx]=scrollY;idx++;}if(dlg.open){dlg.close();rep=1;}put(h,rep);draw(h);if(!/\.m\.|~/.test(h))scrollTo(0,0);}
addEventListener('popstate',e=>{
  if(lock){lock=0;return;}if(dlg.open){dlg.close();return;}
  Y[idx]=scrollY;idx=(e.state&&e.state.i)||0;draw(location.hash.slice(1));scrollTo(0,Y[idx]||0);});
const up=()=>{if(idx>0)return history.back();const h=cur;go(/^[lq]-/.test(h)?'p-'+(D.L[h]||D.Q[h]).c:/^r-/.test(h)?'p-'+D.R[h].c+'.rules':/^w-/.test(h)?'p-'+h.slice(2):/^a-/.test(h)?'tools':/^p-/.test(h)?'courses':/^(saved|set)$/.test(h)?'me':/^(calc|gloss|rules)$/.test(h)?'tools':/^(cards|rev)$/.test(h)?'train':'home',1);};
const TAB={home:'home',courses:'courses',train:'train',tools:'tools',me:'me',saved:'me',set:'me',calc:'tools',gloss:'tools',rules:'tools',cards:'train',rev:'train',find:''};
function draw(h){
  h=old(decodeURIComponent(h||'home'));let[k,...r]=h.split(/[.~]/);const at=h.includes('~')?+h.split('~')[1]:-1;
  if(!(V[k]||D.L[k]||D.Q[k]||D.R[k]||(/^p-/.test(k)&&D.C[k.slice(2)])||(/^w-/.test(k)&&D.W[k.slice(2)])||(/^a-/.test(k)&&D.A[k.slice(2)])))k='home',r=[];
  cur=k;ft.hidden=true;ft.innerHTML='';bar.hidden=false;document.body.classList.remove('full');
  if(V[k])V[k](...r);else if(D.L[k])lesson(k,at);else if(D.Q[k])quiz(k);else if(D.R[k])rule(k,at);else if(k[0]==='p')course(k.slice(2),r);else if(k[0]==='w')wizard(k.slice(2));else helper(k.slice(2));
  const tab=k in TAB?TAB[k]:k[0]==='a'?'tools':'courses';
  $$('#nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=(k==='home'?'':((D.L[k]||D.R[k]||{}).t||($('h1',bar)?$('h1',bar).firstChild.textContent:'')||'بحث')+' | ')+'ملخص لقاءات مرحلة العمل الحر';look();
}
const top=(t,sub='',act='',back=1)=>{bar.innerHTML=`<div>${back?`<button class="ib" data-up aria-label="رجوع">${ic('arrow-right',24)}</button>`:'<span style="width:10px"></span>'}<h1>${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</h1>${act}</div>`;};
const find=`<a class="ib" href="#find" aria-label="بحث">${ic('search',23)}</a>`;
const full=()=>document.body.classList.add('full');
const set=h=>{page.innerHTML=`<div class="w">${h}</div>`;};
const row=(href,lead,t,s,end='')=>`<a class="r" href="#${href}">${lead}<div><b>${t}</b>${s?`<small>${s}</small>`:''}</div>${end||ic('chevron-left',20)}</a>`;
const sq=n=>`<span class="sq">${ic(n)}</span>`;
const cRow=c=>{const n=dn(c),t=CL[c].length;return row('p-'+c,badge(c),`<bdi>${D.C[c].n}</bdi>`,n?`خلصت ${n} من ${t}`:`${nL(t)}، ${dur(mins(CL[c]))}`,ring(n,t));};

/* ---------- views */
const LEG=()=>`<div class="leg"><span>${MS}من المصدر الرسمي للمنصة، أو مصدر موثوق</span><span>${MT('د. إسراء سهمود')}من كلام المدرّبة باللقاءات · برمجة وتطوير: أشرف سهيل الكحلوت</span></div><p class="nl">النقاط بدون إشارة: شرح أو مثال للتوضيح.</p>`;
function week(){
  const n=new Date(),sat=-((n.getDay()+1)%7),names=['س','ح','ن','ث','ر','خ','ج'],full=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  return`<div class="wk">${names.map((x,i)=>{const o=sat+i,d=st.days[day(o)]||{},l=d.l||0,on=l>=goal();return`<div class="${on?'on':l||d.q?'hf':''}${o===0?' td':''}" aria-label="${full[i]}: ${l?nL(l):'بدون دروس'}"><i>${on?ic('check',17):l||''}</i>${x}</div>`;}).join('')}</div>`;
}
const V={
  home(){
    bar.hidden=true;const l=cont(),m=mine(),any=m.length,t=(st.days[day()]||{}).l||0,q=due(),fresh=!Object.keys(st.srs).length;
    let h='';
    if(!any)h=`<div class="nx1"><strong>على أي منصة بدّك تشتغل؟</strong><small>اختار منصة أو أكثر، وبنجهّزلك دروسك.</small><div class="cs wr">${PLAT.map(c=>`<button class="cp1" data-pick="${c}" aria-pressed="${st.pick.includes(c)}"><bdi>${D.C[c].n}</bdi></button>`).join('')}</div><button class="bt" data-start disabled>ابدأ</button></div>`;
    else if(l){const L=D.L[l],c=L.c,n=dn(c),t=CL[c].length;h=`<div class="nx1"><div class="k">${badge(c)}<div><small>${st.last===l?'كمّل من حيث وقفت':n?'الدرس التالي':'ابدأ من هون'} · <bdi>${D.C[c].n}</bdi></small><strong>${L.t}</strong></div></div>${n?pg(n,t):''}<a class="bt" href="#${l}">${ic('play',19)}${st.last===l?'كمّل الدرس':'افتح الدرس'} · ${L.tm}</a></div>`;}
    else h=`<div class="nx1"><strong>خلصت كل دروس دوراتك</strong><small>راجع اللي تعلمته، أو ضيف دورة جديدة.</small><a class="bt" href="#courses">شوف الدورات</a></div>`;
    page.innerHTML=`<div class="hd"><div class="w"><div><h1>ملخص لقاءات مرحلة العمل الحر</h1><p>المدرّبة: د. إسراء سهمود</p><p>جمع الملخص: آلاء سعد</p><p>برمجة وتطوير: أشرف سهيل الكحلوت</p></div>${find}</div></div><div class="w">${h}
    ${any?`<h2 class="t">هالأسبوع<small>${t>=goal()?'خلصت هدف اليوم':`هدف اليوم: ${nL(goal())}${t?`، خلصت ${t}`:''}`}</small></h2>${week()}
    <h2 class="t">مراجعة اليوم</h2><div class="ls">${row('rev',sq('repeat'),q.length&&!fresh?rdy(q.length)+' للمراجعة':'خمس أسئلة سريعة',fresh?'من الدروس اللي بدأت فيها، وبترجعلك الأسئلة على فترات عشان تثبت':'اختيار من متعدد، والتوضيح بيطلع فورًا')}</div>
    <h2 class="t">دوراتي<a href="#courses">كل الدورات</a></h2><div class="ls">${m.map(cRow).join('')}</div>`
    :`<h2 class="t">الدورات<a href="#courses">الكل</a></h2><div class="ls">${D.cats.map(k=>row('courses.'+k.id,`<span class="sq" style="color:${k.col};background:${k.col}1f">${ic(k.ic)}</span>`,k.n,k.c.map(c=>`<bdi>${D.C[c].n}</bdi>`).join('، '))).join('')}</div>`}
    <h2 class="t">كيف تقرأ الدروس</h2><p>كل معلومة بآخرها إشارة صغيرة، اضغط عليها لتعرف مصدرها:</p>${LEG()}
    <p class="nl">17 دورة · 109 درسًا · 57 قاعدة · 31 مساعدًا</p></div>`;
  },
  courses(f=''){
    top('الدورات','',find,0);if(!D.cats.some(k=>k.id===f))f='';
    set(`<div class="cs" role="group" aria-label="التصنيف"><button class="cp1" data-cat="" aria-pressed="${!f}">الكل</button>${D.cats.map(k=>`<button class="cp1" data-cat="${k.id}" aria-pressed="${f===k.id}">${k.n}</button>`).join('')}</div>
    ${D.cats.filter(k=>!f||k.id===f).map(k=>`<h2 class="t">${k.n}</h2>${k.note?`<p class="nl" style="margin-top:0">${k.note}</p>`:''}<div class="ls">${k.c.map(cRow).join('')}</div>`).join('')}`);
    const on=$('.cs [aria-pressed=true]');if(on&&f)on.scrollIntoView({inline:'center',block:'nearest'});
  },
  train(){
    top('المراجعة','',find,0);const q=due(),g=dueG(),done=Object.keys(D.Q).filter(k=>st.quiz[D.Q[k].k]).length;
    set(`<div class="du"><strong>${q.length?rdy(q.length)+' لليوم':'خلصت مراجعة اليوم'}</strong><p>${q.length?'السؤال اللي بتعرفه بيرجعلك بعد أيام، واللي بتغلط فيه بيرجعلك بكرا.':'ارجع بكرا، أو اعمل اختبار من تحت.'}</p>${q.length?`<a class="bt" href="#rev">${ic('play',19)}ابدأ المراجعة</a>`:''}</div>
    <h2 class="t">بطاقات</h2><div class="ls">${row('cards',sq('layers'),'المصطلحات',g.length?`${num(g.length,'بطاقة واحدة','بطاقتان','بطاقات','بطاقة')} لليوم من ${Object.keys(D.G).length}`:`خلصت بطاقات اليوم`)}${row('saved',sq('bookmark'),'محفوظاتي',svN())}</div>
    <h2 class="t">الاختبارات<small>${done} من ${Object.keys(D.Q).length}</small></h2>${[...mine(),...Object.keys(D.C).filter(c=>!mine().includes(c))].map(c=>{const l=Object.keys(D.Q).filter(k=>D.Q[k].c===c);return l.length?`<p class="nl" style="margin:16px 0 6px"><bdi>${D.C[c].n}</bdi></p><div class="ls">${l.map(qRow).join('')}</div>`:'';}).join('')}`);
  },
  tools(f=''){
    top('الأدوات','',find,0);const G=Object.keys(D.C).filter(c=>D.C[c].as.length);if(!G.includes(f))f='';
    set(`<h2 class="t">أدوات سريعة</h2><div class="ls">${row('calc',sq('percent'),'حاسبة العمولة','كم بيوصلك، وكم لازم تطلب')}${row('rules',sq('shield-alert'),'قواعد المنصات',`${Object.keys(D.R).length} قاعدة: شو الممنوع وشو عقوبته`)}${row('gloss',sq('book-open'),'المصطلحات',`${Object.keys(D.G).length} مصطلحًا بشرح قصير`)}</div>
    <h2 class="t">المساعد الذكي (ChatGPT)<small>${Object.keys(D.A).length} مساعدًا</small></h2><p class="nl" style="margin:0">بتعبّي خاناتك، والتطبيق بيجهّزلك النص اللي بتلصقه في ChatGPT.</p>
    <div class="cs" role="group" aria-label="المنصة"><button class="cp1" data-as="" aria-pressed="${!f}">الكل</button>${G.map(c=>`<button class="cp1" data-as="${c}" aria-pressed="${f===c}"><bdi>${D.C[c].n}</bdi></button>`).join('')}</div>
    ${G.filter(c=>!f||c===f).map(c=>`${f?'':`<p class="nl" style="margin:14px 0 6px"><bdi>${D.C[c].n}</bdi></p>`}<div class="ls">${D.C[c].as.map(aRow).join('')}</div>`).join('')}`);
  },
  me(){
    top('ملفي','',`<a class="ib" href="#set" aria-label="الإعدادات">${ic('settings',23)}</a>`,0);const d=ALL.filter(isD),q=Object.keys(st.quiz).length,W=mine();
    set(`<div class="nb"><div><b>${d.length}</b>من ${ALL.length} درسًا</div><div><b>${mins(d)}</b>دقيقة تعلّم</div><div><b>${q}</b>من ${Object.keys(D.Q).length} اختبارًا</div></div>
    <h2 class="t">هالأسبوع<small>الهدف: ${nL(goal())} باليوم</small></h2>${week()}
    <div class="ls" style="margin-top:24px">${row('saved',sq('bookmark'),'محفوظاتي',svN())}${row('set',sq('settings'),'الإعدادات','المظهر، حجم الخط، الهدف اليومي، النسخة الاحتياطية')}</div>
    <h2 class="t">دوراتي<button data-mypick>${W.length?'عدّل منصاتي':'اختار منصاتي'}</button></h2>${W.length?`<div class="ls">${W.map(cRow).join('')}</div>`:'<p class="nl">لسا ما اخترت منصة.</p>'}`);
  },
  set(){
    top('الإعدادات');const c=st.cfg,z=c.fs||17;const seg=(k,v,o)=>`<div class="sg1" role="group">${o.map(([a,b])=>`<button data-cfg="${k}" data-v="${a}" aria-pressed="${String(v)===String(a)}">${b}</button>`).join('')}</div>`;
    set(`<h2 class="t">القراءة</h2><div class="sb"><b>المظهر</b>${seg('m',c.m||'day',[['day','نهاري'],['night','ليلي'],['auto','حسب الجهاز']])}</div>
    <div class="sb"><b>حجم خط الدروس</b><div class="sp"><button data-fs="1" aria-label="تكبير">${ic('plus')}</button><span>${z}</span><button data-fs="-1" aria-label="تصغير">${ic('minus')}</button></div><p style="font-size:${z}px;line-height:1.9;margin-top:10px">كل معلومة بآخرها إشارة صغيرة، اضغط عليها لتعرف مصدرها.</p></div>
    <h2 class="t">التعلّم</h2><div class="sb"><b>هدف اليوم</b>${seg('goal',goal(),[[1,'درس'],[2,'درسان'],[3,'3 دروس'],[5,'5 دروس']])}</div>
    <div class="ls" style="border-top:0"><button class="r" data-mypick>${sq('list-checks')}<div><b>منصاتي</b><small>${st.pick.length?st.pick.map(x=>`<bdi>${D.C[x].n}</bdi>`).join('، '):'لسا ما اخترت'}</small></div>${ic('chevron-left',20)}</button></div>
    <h2 class="t">بياناتي</h2><div class="ls"><button class="r" data-exp>${sq('download')}<div><b>نسخة احتياطية</b><small>ملف فيه تقدّمك ومحفوظاتك وملاحظاتك</small></div></button><button class="r" data-imp>${sq('upload')}<div><b>استرجاع نسخة</b><small>من ملف حفظته قبل</small></div></button><button class="r" data-reset>${sq('rotate-ccw')}<div><b>ابدأ من جديد</b><small>بيمسح تقدّمك ومحفوظاتك من هالجهاز</small></div></button></div><input type="file" id="imp" accept="application/json,.json" hidden>
    <h2 class="t">التطبيق</h2><div class="ls">${inst()}<button class="r" data-app>${sq('share-2')}<div><b>شارك التطبيق</b></div></button><a class="r" href="privacy.html">${sq('shield-check')}<div><b>سياسة الخصوصية</b><small>التطبيق ما بيجمع أي بيانات عنك</small></div></a></div>
    <p class="nl">المدرّبة: د. إسراء سهمود. جمع الملخص: آلاء سعد. برمجة وتطوير: أشرف سهيل الكحلوت.<br>آخر تحقق من المصادر: 21/12/2026. التطبيق لا يتبع لأي منصة من المنصات المذكورة فيه.<br>الإصدار 4.0</p>`);
  },
  calc(){
    top('حاسبة العمولة');
    set(`<div class="cs wr" style="margin-top:8px" role="group" aria-label="المنصة">${FEE.map((f,i)=>`<button class="cp1" data-fee="${i}" aria-pressed="${i===fee}">${f[0]}</button>`).join('')}</div>
    <div class="f1"><label for="c1">قيمة الطلب أو العرض بالدولار</label><input class="in" id="c1" type="number" inputmode="decimal" min="0" dir="ltr" value="100"></div><div class="nb"><div><b id="o1"></b>بيوصلك</div><div><b id="o2"></b>العمولة</div><div><b>${FEE[fee][1]}%</b>النسبة</div></div>
    <h2 class="t">كم لازم تطلب؟</h2><div class="f1" style="margin-top:0"><label for="c2">المبلغ اللي بدّك يوصلك بالدولار</label><input class="in" id="c2" type="number" inputmode="decimal" min="0" dir="ltr" value="100"></div><div class="nb" style="grid-template-columns:1fr"><div><b id="o3"></b>اطلب هالمبلغ</div></div>
    <p class="nl">حساب تقريبي للصافي بعد العمولة. رسوم السحب والتحويل مش محسوبة. ${`<a class="lk" href="#${FEE[fee][2]}">تفاصيل العمولة بالدرس</a>`}</p>`);sums();
  },
  gloss(){top('المصطلحات');set(`<input class="in" data-gf type="search" placeholder="دوّر على مصطلح" aria-label="دوّر على مصطلح" style="margin-top:16px" autocomplete="off"><div id="gl"></div>`);gloss('');},
  rules(){top('قواعد المنصات');const by=Object.keys(D.C).map(c=>[c,Object.keys(D.R).filter(r=>D.R[r].c===c)]).filter(x=>x[1].length);set(by.map(([c,l])=>`<h2 class="t"><span><bdi>${D.C[c].n}</bdi></span><small>${num(l.length,'قاعدة','قاعدتان','قواعد','قاعدة')}</small></h2><div class="ls">${l.map(rRow).join('')}</div>`).join(''));},
  saved(k='pt'){
    top('محفوظاتي');const P=Object.keys(st.saved),F=Object.keys(st.fav).filter(l=>D.L[l]),N=Object.keys(st.notes).filter(l=>D.L[l]);
    const B={pt:P.map(i=>{const s=st.saved[i],l=i.split('~')[0];return`<div class="r"><div><a href="#${i}"><b style="font-weight:400;line-height:1.8">${esc(s.t)}</b><small>${D.L[l]?`<bdi>${D.C[D.L[l].c].n}</bdi> · ${D.L[l].t}`:D.R[l]?D.R[l].t:''}</small></a></div><button class="ib" data-uns="${i}" aria-label="احذف من المحفوظات">${ic('trash-2',20)}</button></div>`;}),ls:F.map(l=>row(l,badge(D.L[l].c),D.L[l].t,`<bdi>${D.C[D.L[l].c].n}</bdi> · ${D.L[l].tm}`)),nt:N.map(l=>`<a class="r" href="#${l}"><div><small><bdi>${D.C[D.L[l].c].n}</bdi> · ${D.L[l].t}</small><b style="font-weight:400;white-space:pre-line;line-height:1.8">${esc(st.notes[l])}</b></div></a>`)};
    const E={pt:'اضغط على أي نقطة جوّا الدرس، واختار «احفظ النقطة».',ls:'افتح أي درس واضغط على إشارة الحفظ فوق.',nt:'بآخر كل درس في مكان تكتب فيه ملاحظتك.'};
    set(`<div class="cs wr" role="group"><button class="cp1" data-sv="pt" aria-pressed="${k==='pt'}">نقاط ${P.length||''}</button><button class="cp1" data-sv="ls" aria-pressed="${k==='ls'}">دروس ${F.length||''}</button><button class="cp1" data-sv="nt" aria-pressed="${k==='nt'}">ملاحظات ${N.length||''}</button></div>${B[k].length?`<div class="ls" style="margin-top:12px">${B[k].join('')}</div>`:`<div class="em">${ic(k==='nt'?'pen-line':'bookmark',44)}<p>${E[k]}</p></div>`}`);
  },
  rev(){const q=due();if(!q.length)return V.train();run({k:'rev',t:'مراجعة اليوم',l:q.slice()});},
  cards(){const g=dueG();if(!g.length){top('المصطلحات');full();return set(`<div class="em">${ic('circle-check-big',48)}<p>خلصت بطاقات اليوم.</p></div><a class="bt s" href="#gloss">شوف كل المصطلحات</a>`);}run({k:'cards',t:'بطاقات المصطلحات',l:g});},
  find(){
    bar.innerHTML=`<div><button class="ib" data-up aria-label="رجوع">${ic('arrow-right',24)}</button><input class="q" id="q" type="search" placeholder="اكتب كلمة، مثل: الهوية" aria-label="بحث" autocomplete="off" spellcheck="false" value="${esc(sq0)}"></div>`;full();
    set(`<div class="cs" role="group" aria-label="نوع النتيجة">${FT.map(([a,b])=>`<button class="cp1" data-ft="${a}" aria-pressed="${ff===a}">${b}</button>`).join('')}</div><div id="res"></div>`);results();if(!sq0)$('#q').focus();
  }
};
const PLAT=Object.keys(D.C).filter(c=>D.C[c].cat!=='topics');
const FEE=[['مستقل، الخطة الأساسية',20,'l-mostaql-pricing'],['مستقل، الخطط المدفوعة',15,'l-mostaql-pricing'],['خمسات',20,'l-khamsat-withdraw'],['نفّذلي',15,'l-nafezly-about']];let fee=0;
const usd=x=>{x=Math.round(x*100)/100;return`<bdi dir="ltr">${x%1?x.toFixed(2):x}$</bdi>`;};
function sums(){const p=FEE[fee][1]/100,a=parseFloat($('#c1').value),b=parseFloat($('#c2').value),ok=v=>isFinite(v)&&v>0;$('#o1').innerHTML=ok(a)?usd(a*(1-p)):'–';$('#o2').innerHTML=ok(a)?usd(a*p):'–';$('#o3').innerHTML=ok(b)?usd(Math.ceil(b/(1-p)*100-1e-9)/100):'–';}
const svN=()=>{const n=Object.keys(st.saved).length+Object.keys(st.fav).length+Object.keys(st.notes).length;return n?num(n,'عنصر واحد','عنصران','عناصر','عنصرًا'):'نقاط ودروس وملاحظات بتحفظها إنت';};
const qRow=k=>{const q=D.Q[k],b=st.quiz[q.k];return`<a class="r${b&&b[0]===b[1]?' dn1':''}" href="#${k}"><span class="st1 q">${b&&b[0]===b[1]?ic('check',17):ic('list-checks',17)}</span><div><b>${q.t}</b><small>${nQ(q.q.length)}</small></div>${b?`<span class="tg">${b[0]} من ${b[1]}</span>`:ic('chevron-left',20)}</a>`;};
const aRow=a=>{const o=D.A[a];return row('a-'+a,`<span class="sq">${ic('bot')}</span>`,o.t,o.d);};
const rRow=r=>{const o=D.R[r];return`<a class="r" href="#${r}"><span class="sq" style="${o.k==='no'?'background:var(--nob);color:var(--no)':''}">${ic(o.ki||'info')}</span><div><b>${o.t}</b><small>${o.kt}</small></div>${ic('chevron-left',20)}</a>`;};
function gloss(q){const f=fold(q).t,by={};for(const k in D.G){const g=D.G[k];if(f&&!fold(g.t+' '+g.d).t.includes(f))continue;const c=k.split(':')[0];(by[c]=by[c]||[]).push(g);}
  $('#gl').innerHTML=Object.keys(by).map(c=>`<h2 class="t"><bdi>${D.C[c]?D.C[c].n:''}</bdi></h2><div class="ls">${by[c].map(g=>`<div class="r"><div><b dir="auto" style="text-align:right">${g.t}</b><small style="font-size:15px;line-height:1.8">${g.d}</small></div></div>`).join('')}</div>`).join('')||'<p class="em">ما لقيت نتائج. جرّب كلمة أقصر.</p>';}

/* ---------- course */
function course(c,r){
  const o=D.C[c],R=Object.keys(D.R).filter(x=>D.R[x].c===c),n=dn(c),t=CL[c].length,nq=o.m.reduce((a,m)=>a+m.i.filter(i=>i[0]==='q').length,0),nx=st.last&&D.L[st.last]&&D.L[st.last].c===c&&!isD(st.last)?st.last:nextIn(c);
  const tabs=[['','الدروس']];if(o.facts||o.gl.length||o.lk.length)tabs.push(['info','معلومات']);if(R.length)tabs.push(['rules','القواعد']);if(o.as.length)tabs.push(['ai','المساعد']);
  const tab=tabs.some(x=>x[0]===r[0])?r[0]:'',w=D.W[c],wd=w?w.s.filter((x,i)=>st.wiz[c]&&st.wiz[c][i]).length:0,cat=D.cats.find(k=>k.id===o.cat);
  top(cat.n,'',find);
  let h='';
  if(tab==='info')h=`${o.facts?`<h2 class="t">بسرعة</h2><div class="fc">${o.facts.map(f=>`<div><small>${ic(f[0],17)}${f[1]}</small><b>${ux(f[2])}</b></div>`).join('')}</div><p class="nl">${o.chk}</p>`:''}${o.gl.length?`<h2 class="t">مصطلحات بتلزمك</h2><div class="ls">${o.gl.map(k=>`<div class="r"><div><b dir="auto" style="text-align:right">${D.G[k].t}</b><small style="font-size:15px;line-height:1.8">${D.G[k].d}</small></div></div>`).join('')}</div>`:''}${o.lk.length?`<h2 class="t">روابط رسمية</h2><div class="ls">${o.lk.map(l=>`<a class="r" href="${l[0]}" target="_blank" rel="noopener"><div>${ux(l[1])}</div>${ic('external-link',19)}</a>`).join('')}</div>`:''}`;
  else if(tab==='rules')h=`<div class="ls" style="margin-top:18px">${R.map(rRow).join('')}</div>`;
  else if(tab==='ai')h=`<div class="ls" style="margin-top:18px">${o.as.map(aRow).join('')}</div>`;
  else h=o.m.map(m=>{const l=m.i.filter(i=>i[0]==='l'),d=l.filter(isD).length;let k=0;return`<h2 class="t" id="m-${m.id}"><span>${m.n}</span><small>${d?`${d} من ${l.length}`:m.s||nL(l.length)}</small></h2>${o.feat&&o.feat[0]===m.id?`<p class="nl" style="margin:0 0 10px"><b style="color:var(--ink)">${o.feat[1]}</b><br>${o.feat[2]}</p>`:''}<div class="ls">${m.i.map(i=>i[0]==='q'?qRow(i):(k++,`<a class="r${isD(i)?' dn1':i===nx?' now':''}" href="#${i}"><span class="st1">${isD(i)?ic('check',17):k}</span><div><b>${D.L[i].t}</b><small>${D.L[i].tm}</small></div>${st.fav[i]?ic('bookmark',18):''}${ic('chevron-left',20)}</a>`)).join('')}</div>`;}).join('')+LEG();
  page.innerHTML=`<div class="ch1"><div class="w"><div class="k">${badge(c,'x')}<div><h2><bdi>${o.n}</bdi></h2><p>${ux(o.d)}</p></div></div><div class="mt1"><span>${ic('book-open',18)}${nL(t)}</span><span>${ic('clock',18)}${dur(mins(CL[c]))}</span>${nq?`<span>${ic('list-checks',18)}${num(nq,'اختبار واحد','اختباران','اختبارات','اختبارًا')}</span>`:''}</div>${pg(n,t)}<div class="pp1"><span>خلصت ${n} من ${nL(t).replace(/^درس واحد$/,'درس')}</span></div><div class="bs"><a class="bt" href="#${nx||CL[c][0]}">${ic(n===t?'rotate-ccw':'play',19)}${!n?'ابدأ الدروس':n===t?'راجع الدروس':'كمّل الدروس'}</a>${w?`<a class="bt s" href="#w-${c}">${ic('list-checks',20)}خطوات البداية${wd?` · ${wd} من ${w.s.length}`:''}</a>`:''}</div></div></div>
  ${tabs.length>1?`<div class="tb"><div class="w" role="tablist">${tabs.map(x=>`<button role="tab" data-tab="p-${c}${x[0]?'.'+x[0]:''}" aria-selected="${x[0]===tab}">${x[1]}</button>`).join('')}</div></div>`:''}<div class="w">${h}</div>`;
  if(r[0]==='m'&&$('#m-'+r[1]))scrollTo(0,$('#m-'+r[1]).getBoundingClientRect().top+scrollY-120);
}

/* ---------- lesson */
const SEL='.pp,ol.steps>li,.pt,.ex>span,td,.flw li,.pal span';
const PT='ol.steps>li,.pt';
function lesson(k,at){
  const L=D.L[k],c=L.c,m=MOD[k],ls=m.i.filter(i=>i[0]==='l'),all=D.C[c].m.flatMap(x=>x.i),p=all.indexOf(k),prev=all[p-1],next=all[p+1];
  st.last=k;save();full();
  top(D.C[c].n,m.id==='all'?'':m.n,`<button class="ib" data-fav="${k}" aria-pressed="${!!st.fav[k]}" aria-label="احفظ الدرس">${ic('bookmark',22)}</button><button class="ib" data-aa aria-label="حجم الخط والمظهر">${ic('a-large-small',24)}</button>`);
  bar.insertAdjacentHTML('beforeend','<div class="pr" style="display:block;min-height:0;padding:0;max-width:none"><i></i></div>');
  page.innerHTML=`<article class="w"><div class="lh"><div class="m1"><span>درس ${ls.indexOf(k)+1} من ${ls.length}</span><span>${ic('clock',16)}${L.tm}</span></div><h2>${L.t}</h2><p><span>${ux(L.g)}</span></p></div>
  ${st.cfg.tip?'':`<div class="ht1"><span>اضغط على أي نقطة عشان تحفظها أو تنسخها.</span><button class="ib" data-tip aria-label="إخفاء">${ic('x',18)}</button></div>`}<div class="bd1">${ux(L.h)}</div>
  ${L.src?`<details class="sr1"><summary>${ic('book-open-check',20)}المصادر${ic('chevron-down',20)}</summary>${ux(L.src)}</details>`:''}
  <label class="lb" for="nt">${ic('pen-line',19)}ملاحظتي</label><textarea class="no1" id="nt" data-note="${k}" placeholder="اكتب اللي بدّك تتذكره من هالدرس">${esc(st.notes[k]||'')}</textarea></article>`;
  fix(page);marks(k);
  ft.hidden=false;ft.innerHTML=`<div class="w">${prev?`<a class="bt s sm" href="#${prev}" aria-label="السابق">${ic('arrow-right',22)}</a>`:''}${isD(k)?`<button class="bt s sm" data-undo="${k}" aria-label="ألغِ علامة خلصت">${ic('check',22)}</button>`:''}<button class="bt" data-next="${k}" data-to="${next||''}">${isD(k)?'':ic('check',20)}${isD(k)?(next?(next[0]==='q'?'الاختبار':'الدرس التالي'):'رجوع للدورة'):next?(next[0]==='q'?'خلصت، على الاختبار':'خلصت، الدرس التالي'):'خلصت الدورة'}</button></div>`;
  if(at>=0)flash(at);prog();
}
function fix(r){ // links inside lesson text use the old attributes
  $$('a[data-go]',r).forEach(a=>{a.href='#'+old(a.dataset.go);});
}
function marks(k){$$(SEL,$('.bd1')).forEach((e,i)=>{e.dataset.n=i;e.classList.toggle('sv1',!!st.saved[k+'~'+i]);if(e.matches(PT)){e.tabIndex=0;}});}
function flash(i){const n=$(`[data-n="${i}"]`);if(!n)return;scrollTo(0,Math.max(0,n.getBoundingClientRect().top+scrollY-90));n.classList.remove('fl');void n.offsetWidth;n.classList.add('fl');}
function prog(){const b=$('.pr i',bar);if(b){const h=root.scrollHeight-innerHeight;b.style.width=(h>0?Math.min(100,100*scrollY/h):100)+'%';}}
addEventListener('scroll',prog,{passive:true});
function finish(k,to){
  const c=D.L[k].c;if(!isD(k)){st.done[dk(k)]=1;log('l');save();if(NB)try{NB.tick()}catch(e){}
    if(dn(c)===CL[c].length&&!(to&&to[0]==='q')){go(to||'p-'+c);return sheet(`خلصت دورة <bdi>${D.C[c].n}</bdi>`,`<p>${nL(CL[c].length)}، و${dur(mins(CL[c]))} من التعلّم.</p><div class="gp">${D.W[c]?`<a class="bt" href="#w-${c}">طبّق خطوات البداية</a>`:''}<a class="bt s" href="#train">راجع الأسئلة</a></div>`);}
    if((st.days[day()]||{}).l===goal())toast('خلصت هدف اليوم');}
  go(to||'p-'+c);
}
function rule(k,at){const R=D.R[k];top('قواعد '+D.C[R.c].n);full();page.innerHTML=`<article class="w"><div class="lh"><h2>${R.t}</h2></div><div class="bd1"><div class="rkb ${R.k}">${ic(R.ki,20)}${R.kt}</div>${ux(R.h)}</div>${R.src?`<details class="sr1" open><summary>${ic('book-open-check',20)}المصادر${ic('chevron-down',20)}</summary>${ux(R.src)}</details>`:''}<a class="bt s" style="margin-top:18px" href="#p-${R.c}.rules">كل القواعد</a></article>`;fix(page);marks(k);if(at>=0)flash(at);}
function wizard(c){
  const w=D.W[c],s=st.wiz[c]||{},n=w.s.filter((x,i)=>s[i]).length;top(D.C[c].n,'خطوات البداية');full();
  set(`<div class="lh"><h2>بدّي أبدأ على <bdi>${D.C[c].n}</bdi></h2></div><p>${w.p}</p><div style="margin:16px 0 6px">${pg(n,w.s.length)}</div><p class="nl" style="margin-top:0">${n} من ${w.s.length} خطوات</p><div class="ls">${w.s.map((x,i)=>`<div class="z1${s[i]?' on':''}"><button data-wz="${c}:${i}" aria-pressed="${!!s[i]}" aria-label="علّم الخطوة"><i>${ic('check',18)}</i></button><div><p>${ux(x[0])}</p>${ux(x[1])}</div></div>`).join('')}</div>`);fix(page);
}

/* ---------- questions: review comes back after 1, 3, 7, 16, 35 days */
const GAP=[1,3,7,16,35];
const QA=Object.keys(D.Q).flatMap(k=>D.Q[k].q.map((x,i)=>k+':'+i));
const ready=(l,cOf,near)=>{const t=day(),m=mine(),act=m.length?m:Object.keys(D.C),d=l.filter(r=>st.srs[r]&&st.srs[r][1]<=t),seen=l.filter(r=>st.srs[r]&&st.srs[r][2]===t).length;
  let f=l.filter(r=>!st.srs[r]&&act.includes(cOf(r)));f=[...f.filter(near),...f.filter(r=>!near(r))];return[...d,...f.slice(0,Math.max(0,5-Math.max(d.length,seen)))].slice(0,12);};
const qk=r=>r.split(':')[0];
const due=()=>ready(QA,r=>D.Q[qk(r)].c,r=>MOD[qk(r)].i.some(i=>i[0]==='l'&&isD(i)));
const dueG=()=>ready(Object.keys(D.G),r=>r.split(':')[0],()=>true);
const grade=(r,ok)=>{const o=st.srs[r],b=ok?Math.min(GAP.length-1,(o?o[0]:-1)+1):0;st.srs[r]=[b,day(ok?GAP[b]:1),day()];};
let S=null;
function quiz(k){const q=D.Q[k];run({k:'quiz',t:q.t,sub:D.C[q.c].n,l:q.q.map((x,i)=>k+':'+i),q:k});}
function run(s){S=Object.assign(s,{i:0,ok:0,bad:[],n:s.l.length,key:cur});ask();}
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function ask(){
  full();top(S.t,S.sub||'');bar.insertAdjacentHTML('beforeend',`<div class="pr" style="display:block;min-height:0;padding:0;max-width:none"><i style="width:${100*S.i/S.n}%"></i></div>`);ft.hidden=true;scrollTo(0,0);
  const r=S.l[S.i];
  if(S.k==='cards'){const g=D.G[r];set(`<div class="qs"><p class="c1">بطاقة ${S.i+1} من ${S.n} · <bdi>${D.C[r.split(':')[0]].n}</bdi></p><button class="fc1" data-flip><span><b dir="auto">${g.t}</b><small>بتعرف شو يعني؟ اضغط لتشوف الشرح</small></span></button></div>`);return;}
  const[k,i]=r.split(':'),q=D.Q[k].q[i];
  set(`<div class="qs"><p class="c1">سؤال ${S.i+1} من ${S.n}${S.k==='rev'?` · <bdi>${D.C[D.Q[k].c].n}</bdi>`:''}</p><p class="q1">${ux(q[0])}</p>${mix(q[1].length).map(j=>`<button class="op" data-o="${j}"><i>${ic('check',16)}</i><span>${ux(q[1][j])}</span></button>`).join('')}<div id="wy" aria-live="polite"></div></div>`);
}
const nextBtn=t=>{ft.hidden=false;ft.innerHTML=`<div class="w"><button class="bt" data-nq>${t}</button></div>`;};
function pick(b){
  const r=S.l[S.i],[k,i]=r.split(':'),q=D.Q[k].q[i],ok=b.dataset.o==='0';if(b.disabled)return;
  $$('.op').forEach(o=>{o.disabled=true;if(o.dataset.o==='0')o.classList.add('y');else if(o===b){o.classList.add('n');$('i',o).innerHTML=ic('x',16);}else o.classList.add('z');});
  if(ok)S.ok++;else S.bad.push(r);grade(r,ok);log('q');save();
  $('#wy').innerHTML=`<div class="wy ${ok?'y':'n'}"><b>${ok?'صح.':'الجواب الصح محدد بالأخضر.'}</b>${ux(q[2])}</div>`;nextBtn(S.i+1<S.n?'التالي':'شوف النتيجة');$('#wy').scrollIntoView({block:'nearest'});
}
function flip(){const g=D.G[S.l[S.i]];$('.fc1').outerHTML=`<div class="fc1"><span><b dir="auto">${g.t}</b><p>${g.d}</p></span></div>`;ft.hidden=false;ft.innerHTML='<div class="w"><button class="bt s" data-kn="0">لسا</button><button class="bt" data-kn="1">بعرفها</button></div>';}
function result(){
  ft.hidden=true;const s=S,n=s.n;top(s.t,s.sub||'');
  if(s.k==='quiz'){const q=D.Q[s.q],b=st.quiz[q.k];if(!b||s.ok>b[0])st.quiz[q.k]=[s.ok,n];save();}
  const all=s.q?D.C[D.Q[s.q].c].m.flatMap(x=>x.i):[],nx=s.q?all[all.indexOf(s.q)+1]:'';
  set(`<div class="rs1">${ring(s.ok,n,`${s.ok}/${n}`)}<h2>${s.k==='cards'?`بتعرف ${s.ok} من ${n}`:`جاوبت صح على ${s.ok} من ${n}${s.ok===n?'. ممتاز!':'.'}`}</h2><p>${s.bad.length?(s.k==='cards'?'الباقي بيرجعلك بكرا.':'اللي غلطت فيه بيرجعلك بمراجعة بكرا.'):'بترجعلك بعد أيام عشان تثبت.'}</p></div>
  <div class="gp">${s.k==='quiz'?`<a class="bt" href="#${nx||'p-'+D.Q[s.q].c}">${nx?`التالي: ${(D.L[nx]||D.Q[nx]).t}`:'رجوع للدورة'}</a><button class="bt s" data-again>${ic('rotate-ccw',19)}أعد الاختبار</button>`:`<a class="bt" href="#home">خلصت</a>`}</div>
  ${s.bad.length?`<h2 class="t">للمراجعة</h2><div class="ls">${s.bad.map(r=>{if(s.k==='cards')return`<div class="r"><div><b dir="auto" style="text-align:right">${D.G[r].t}</b><small>${D.G[r].d}</small></div></div>`;const[k,i]=r.split(':'),q=D.Q[k].q[i];return`<div class="r"><div><b>${ux(q[0])}</b><small style="color:var(--ok);font-weight:600">${ux(q[1][0])}</small><small>${ux(q[2])}</small></div></div>`;}).join('')}</div>`:''}`);scrollTo(0,0);
}

/* ---------- ChatGPT helper */
function helper(a){
  const o=D.A[a],s=st.af[a]||{};top('المساعد الذكي',o.c.replace(/^مساعد · /,'')+' · ChatGPT');full();
  set(`<div class="lh"><h2>${o.t}</h2></div><p>${o.d}</p><ol class="hw">${o.how.map(x=>`<li>${ux(x)}</li>`).join('')}</ol><form data-a="${a}" autocomplete="off">${o.f.map(f=>`<div class="f1"><label for="f-${f[0]}">${esc(f[1])}${f[2]?'<i> *</i>':''}</label>${f[3]==='input'?`<input id="f-${f[0]}" data-f="${f[0]}" type="text" placeholder="${esc(f[4])}" value="${esc(s[f[0]]||'')}">`:`<textarea id="f-${f[0]}" data-f="${f[0]}" rows="3" placeholder="${esc(f[4])}">${esc(s[f[0]]||'')}</textarea>`}</div>`).join('')}</form><div class="bd1" style="font-size:16px">${ux(o.w)}</div><p class="er1" role="alert" hidden></p>
  <div class="gp"><button class="bt" data-run="1">${ic('copy',19)}انسخ وافتح ChatGPT</button><button class="bt o" data-run="">انسخ النص بس</button><a class="bt o" id="og" href="https://chatgpt.com/" target="_blank" rel="noopener" hidden>${ic('external-link',19)}افتح ChatGPT</a></div>
  <details class="pv"><summary>${ic('eye',19)}شوف النص اللي رح تنسخه</summary><pre dir="rtl"></pre></details>${ux(o.x)}${o.l?`<h2 class="t">الدرس</h2><div class="ls">${row(o.l,sq('book-open'),(D.L[o.l]||D.Q[o.l]).t,'')}</div>`:''}`);fix(page);$('.pv pre').textContent=prompt(a);
}
const vals=()=>{const v={};$$('[data-f]').forEach(e=>v[e.dataset.f]=e.value.trim());return v;};
function prompt(a){
  const A=D.AS[a],GG=D.GG,v=vals(),L=[A.t];if(A.k.length)L.push(A.k.join('\n'));if(A.lang)L.push(A.lang);L.push('','معلوماتي:');
  A.f.forEach(f=>{const x=v[f.id];if(!x)return;if(x.includes('\n'))L.push('- '+f.pl+':','"""',x,'"""');else L.push('- '+f.pl+': '+x);});
  L.push('','اكتب حسب هذه القواعد:');A.r.forEach((r,i)=>L.push((i+1)+'. '+r));L.push('','قواعد عامة:');GG.g.forEach(r=>L.push('- '+r));
  L.push('','تجنّب هذه العلامات التي تكشف الكتابة الآلية:');GG.ai.forEach(r=>L.push('- '+r));L.push('',GG.end,'','شكل الرد: '+A.o);return L.join('\n');
}
function runA(open){
  const a=$('form[data-a]').dataset.a,A=D.AS[a],v=vals(),er=$('.er1');let miss=0;$$('.f1 .er').forEach(e=>e.classList.remove('er'));
  A.f.forEach(x=>{if(!x.opt&&!v[x.id]){miss++;$(`[data-f="${x.id}"]`).classList.add('er');}});
  if(miss){er.textContent='في خانات ضرورية فاضية، علّمتها بالأحمر.';er.hidden=false;$('.f1 .er').focus();return;}
  er.hidden=true;copy(prompt(a),ok=>{if(ok){toast(open?'انتسخ النص. الصقه في ChatGPT وابعته.':'انتسخ النص.');$('#og').hidden=false;if(open)try{NB&&NB.open?NB.open('https://chatgpt.com/'):window.open('https://chatgpt.com/','_blank');}catch(e){}}else{er.textContent='ما زبط النسخ التلقائي. افتح «شوف النص» تحت، وانسخه بإيدك.';er.hidden=false;$('.pv').open=true;}});
}
function copy(t,cb){
  if(NB&&NB.copy)try{NB.copy(t);return cb(true);}catch(e){}
  let ok=false;try{const x=document.createElement('textarea');x.value=t;x.readOnly=true;x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.focus();x.select();x.setSelectionRange(0,t.length);ok=document.execCommand('copy');x.remove();}catch(e){}
  if(ok)return cb(true);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>cb(true),()=>cb(false));else cb(false);
}

/* ---------- sheet and toast */
let foc=null;
function sheet(t,h){foc=document.activeElement;dlg.innerHTML=`<button class="ib cl" data-x aria-label="إغلاق">${ic('x',22)}</button><h2>${t}</h2>${h}`;if(!dlg.open){dlg.showModal();try{history.pushState({i:idx,s:1},'',location.href);}catch(e){}}dlg.scrollTop=0;}
function shut(){if(!dlg.open)return;dlg.close();lock=1;history.back();}
dlg.addEventListener('cancel',e=>{e.preventDefault();shut();});dlg.addEventListener('close',()=>{if(foc&&foc.isConnected)foc.focus({preventScroll:true});});
let tt;function toast(m,b,f){const t=$('#ts');t.textContent=m;if(b){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{t.classList.remove('on');f();};t.append(x);}t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),b?6000:2800);}
function mark(b){
  if(b.dataset.mk==='t')return sheet('من كلام المدرّبة',`<p>هاي المعلومة من كلام المدرّبة ${esc(b.dataset.tn)} بلقاءات التدريب، مش من صفحة المنصة.</p><p class="nl">برمجة وتطوير التطبيق: أشرف سهيل الكحلوت.</p>`);
  const s=(D.L[cur]||D.R[cur]||{}).src;sheet('من المصدر',s?`<p>هاي المعلومة من المصادر الرسمية أو الموثوقة لهالصفحة:</p><div class="sr1" style="margin:0">${ux(s)}</div>`:'<p>هاي المعلومة من الصفحات الرسمية للمنصة، وروابطها جوّا الدروس.</p>');
}
const text=e=>{const c=e.cloneNode(true);$$('.mm',c).forEach(x=>x.remove());return(c.matches('.pt')?$(':scope>span',c):c).textContent.replace(/\s+/g,' ').trim();};
function point(e){
  const id=cur+'~'+e.dataset.n,t=text(e),on=!!st.saved[id];if(!st.cfg.tip){st.cfg.tip=1;save();const h=$('.ht1');if(h)h.remove();}
  sheet('النقطة',`<p>${esc(t)}</p><button class="r" data-svp="${id}">${ic('bookmark')}<div><b>${on?'شيلها من المحفوظات':'احفظ النقطة'}</b></div></button><button class="r" data-cpp>${ic('copy')}<div><b>انسخ</b></div></button>${navigator.share?`<button class="r" data-shp>${ic('share-2')}<div><b>شارك</b></div></button>`:''}`);dlg.dataset.t=t;
}
function aa(){const z=st.cfg.fs||17,m=st.cfg.m||'day';sheet('القراءة',`<div style="margin:14px 0 18px"><div class="sp"><button data-fs="1" aria-label="تكبير الخط">${ic('plus')}</button><span>حجم الخط ${z}</span><button data-fs="-1" aria-label="تصغير الخط">${ic('minus')}</button></div></div><div class="sg1">${[['day','نهاري'],['night','ليلي'],['auto','حسب الجهاز']].map(([a,b])=>`<button data-cfg="m" data-v="${a}" aria-pressed="${m===a}">${b}</button>`).join('')}</div>`);}
function myPick(){sheet('منصاتي',`<p>اختار المنصات اللي بدّك تشتغل عليها.</p><div class="cs wr" style="padding-top:0">${PLAT.map(c=>`<button class="cp1" data-pick="${c}" aria-pressed="${st.pick.includes(c)}"><bdi>${D.C[c].n}</bdi></button>`).join('')}</div><button class="bt" data-x2 style="margin-top:18px">تم</button>`);}

/* ---------- search */
function fold(s){let o='';const m=[];for(let i=0;i<s.length;i++){let c=s[i];if(/[\u064B-\u065F\u0670\u0640]/.test(c))continue;if('أإآٱ'.includes(c))c='ا';else if(c==='ى'||c==='ئ')c='ي';else if(c==='ة')c='ه';else if(c==='ؤ')c='و';o+=c.toLowerCase();m.push(i);}return{t:o,m};}
const FT=[['','الكل'],['l','الدروس'],['r','القواعد'],['a','المساعد'],['g','المصطلحات']];let IDX=null,sq0='',ff='';
function build(){IDX=[];const add=(k,h,w,t,top)=>IDX.push({k,h,w,t,f:fold(t),top}),tp=document.createElement('template');
  for(const c in D.C)add('p','p-'+c,'دورة',D.C[c].n,2);
  for(const[k,O]of[['l',D.L],['r',D.R]])for(const i in O){const o=O[i],w=(k==='r'?'قاعدة · ':'')+D.C[o.c].n;add(k,i,w,o.t,1);tp.innerHTML=o.h.replace(/\{\{[^}]*\}\}/g,'');$$(SEL,tp.content).forEach((e,n)=>{const x=e.textContent.replace(/\s+/g,' ').trim();if(x.length>1)add(k,i+'~'+n,w+' · '+o.t,x);});}
  for(const a in D.A)add('a','a-'+a,'مساعد · '+D.C[D.A[a].p].n,D.A[a].t+': '+D.A[a].d,1);
  for(const g in D.G)add('g','gloss','مصطلح · '+D.C[g.split(':')[0]].n,D.G[g].t+': '+D.G[g].d,1);}
function results(){
  if(!IDX)build();const q=fold(sq0.trim()).t,R=$('#res');if(q.length<2){R.innerHTML=`<div class="em">${ic('search',44)}<p>ابحث بالدروس والقواعد والمصطلحات.</p></div>`;return;}
  const hit=IDX.filter(r=>(!ff||r.k===ff)&&r.f.t.includes(q)).sort((a,b)=>(b.top||0)-(a.top||0));
  R.innerHTML=hit.length?`<p class="nl">${num(hit.length,'نتيجة واحدة','نتيجتان','نتائج','نتيجة')}</p><div class="ls">${hit.slice(0,80).map(r=>{let i=r.f.t.indexOf(q),h='',l=0;while(i>=0){const a=r.f.m[i],e=i+q.length,b=e<r.f.m.length?r.f.m[e]:r.t.length;h+=esc(r.t.slice(l,a))+'<mark>'+esc(r.t.slice(a,b))+'</mark>';l=b;i=r.f.t.indexOf(q,e);}h+=esc(r.t.slice(l));return`<a class="r" href="#${r.h}"><div><small>${esc(r.w)}</small><b dir="auto" style="text-align:right;${r.top?'':'font-weight:400;'}line-height:1.7">${h}</b></div></a>`;}).join('')}</div>`:'<p class="em">ما لقيت نتائج. جرّب كلمة أقصر.</p>';
}

/* ---------- look, install, backup */
const dark=matchMedia('(prefers-color-scheme:dark)');
function look(){const m=st.cfg.m||'day',n=m==='night'||m==='auto'&&dark.matches;root.dataset.m=n?'night':'day';root.style.setProperty('--fs',(st.cfg.fs||17)+'px');const c=getComputedStyle(root).getPropertyValue(cur==='home'?'--head':'--sf').trim();$('meta[name=theme-color]').content=c;}
dark.addEventListener&&dark.addEventListener('change',look);
let ins=null;const alone=()=>NB||matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function inst(){if(alone())return'';const u=navigator.userAgent;if(ins)return`<button class="r" data-inst>${sq('smartphone')}<div><b>ثبّت التطبيق</b><small>بيفتح من الشاشة الرئيسية، وبيشتغل بدون إنترنت</small></div></button>`;
  const t=/iPhone|iPad/.test(u)?'من Safari: زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».':/Android/.test(u)?'من قائمة Chrome: «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».':'';return t?`<div class="r">${sq('smartphone')}<div><b>ثبّت التطبيق</b><small>${t}</small></div></div>`:'';}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ins=e;if(cur==='set')V.set();});addEventListener('appinstalled',()=>{ins=null;toast('انثبّت التطبيق');});
function share(d,t){if(navigator.share)navigator.share(d).catch(()=>{});else copy(d.url||d.text,ok=>toast(ok?t:'ما زبط النسخ.'));}
function exp(){const b=new Blob([JSON.stringify({app:'freelance-notes',v:4,d:st})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`freelance-notes-${day()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('نزل ملف النسخة الاحتياطية');}
document.addEventListener('change',e=>{if(e.target.id!=='imp'||!e.target.files[0])return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(j.app!=='freelance-notes'||!j.d||typeof j.d!=='object')throw 0;st=j.d;shape();save();draw('me');put('me',1);toast('رجعت بياناتك');}catch(x){toast('هالملف مش نسخة احتياطية من التطبيق');}};r.readAsText(e.target.files[0]);e.target.value='';});

/* ---------- one listener for taps */
const again=h=>{const y=scrollY;draw(h||location.hash.slice(1));scrollTo(0,y);};
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;let b;const q=s=>b=t.closest(s);
  if(t===dlg||q('[data-x],[data-x2]')){const p=q('[data-x2]');shut();if(p)setTimeout(again,30);return;}
  if(q('[data-mk]')){e.preventDefault();return mark(b);}
  if(q('[data-gl]')){e.preventDefault();const g=D.G[b.dataset.gl];return sheet(g.t,`<p>${g.d}</p>`);}
  if(q('a[href^="#"]')){e.preventDefault();return go(b.getAttribute('href').slice(1));}
  if(q('[data-go]')){e.preventDefault();return go(b.dataset.go);}
  if(t.closest('a'))return;
  if(q('[data-up]'))return up();
  if(q('[data-tab]')){put(b.dataset.tab,1);const y=Math.min(scrollY,$('.tb').offsetTop-58);draw(b.dataset.tab);return scrollTo(0,y);}
  if(q('[data-cat]')){put(b.dataset.cat?'courses.'+b.dataset.cat:'courses',1);draw(location.hash.slice(1));return scrollTo(0,0);}
  if(q('[data-as]')){put(b.dataset.as?'tools.'+b.dataset.as:'tools',1);return again();}
  if(q('[data-sv]')){put('saved.'+b.dataset.sv,1);return again();}
  if(q('[data-pick]')){const c=b.dataset.pick,on=!st.pick.includes(c);st.pick=on?[...st.pick,c]:st.pick.filter(x=>x!==c);b.setAttribute('aria-pressed',on);const s=$('[data-start]');if(s)s.disabled=!st.pick.length;save();return;}
  if(q('[data-start]')){go('home',1);return;}
  if(q('[data-mypick]'))return myPick();
  if(q('[data-next]'))return finish(b.dataset.next,b.dataset.to);
  if(q('[data-undo]')){delete st.done[dk(b.dataset.undo)];const d=st.days[day()];if(d&&d.l)d.l--;save();again();return toast('انشالت علامة «خلصت»');}
  if(q('[data-fav]')){const k=b.dataset.fav;if(st.fav[k])delete st.fav[k];else st.fav[k]=1;save();b.setAttribute('aria-pressed',!!st.fav[k]);return toast(st.fav[k]?'انحفظ الدرس':'انشال من المحفوظات');}
  if(q('[data-aa]'))return aa();
  if(q('[data-tip]')){st.cfg.tip=1;save();return b.parentNode.remove();}
  if(q('[data-cfg]')){const v=b.dataset.v;st.cfg[b.dataset.cfg]=/^\d+$/.test(v)?+v:v;save();look();if(dlg.open)$$('.sg1 button',dlg).forEach(x=>x.setAttribute('aria-pressed',x===b));else again();return;}
  if(q('[data-fs]')){st.cfg.fs=Math.min(24,Math.max(15,(st.cfg.fs||17)+ +b.dataset.fs));save();look();if(dlg.open)$('.sp span',dlg).textContent='حجم الخط '+st.cfg.fs;else again();return;}
  if(q('[data-wz]')){const[c,i]=b.dataset.wz.split(':');st.wiz[c]=st.wiz[c]||{};if(st.wiz[c][i])delete st.wiz[c][i];else st.wiz[c][i]=1;save();if(NB)try{NB.tick()}catch(x){}return again();}
  if(q('.op'))return pick(b);
  if(q('[data-nq]')){S.i++;return S.i<S.n?ask():result();}
  if(q('[data-flip]'))return flip();
  if(q('[data-kn]')){const ok=b.dataset.kn==='1',r=S.l[S.i];if(ok)S.ok++;else S.bad.push(r);grade(r,ok);save();S.i++;return S.i<S.n?ask():result();}
  if(q('[data-again]'))return quiz(S.q);
  if(q('[data-run]'))return runA(!!b.dataset.run);
  if(q('[data-copy]')){const x=$$('span',b.parentNode).filter(s=>s.parentNode===b.parentNode).map(s=>s.textContent).join('\n');return copy(x,ok=>toast(ok?'انتسخ الترتيب.':'ما زبط النسخ.'));}
  if(q('[data-fee]')){fee=+b.dataset.fee;const a=$('#c1').value,c=$('#c2').value;V.calc();$('#c1').value=a;$('#c2').value=c;return sums();}
  if(q('[data-ft]')){ff=b.dataset.ft;$$('[data-ft]').forEach(x=>x.setAttribute('aria-pressed',x===b));return results();}
  if(q('[data-svp]')){const i=b.dataset.svp,on=!st.saved[i];if(on)st.saved[i]={t:dlg.dataset.t,d:day()};else delete st.saved[i];save();shut();const n=$(`[data-n="${i.split('~')[1]}"]`);if(n)n.classList.toggle('sv1',on);return toast(on?'انحفظت النقطة':'انشالت من المحفوظات');}
  if(q('[data-cpp]')){const x=dlg.dataset.t;shut();return copy(x,ok=>toast(ok?'انتسخت النقطة':'ما زبط النسخ.'));}
  if(q('[data-shp]')){const o=D.L[cur]||D.R[cur];return share({text:`${dlg.dataset.t}\n\n${D.C[o.c].n}، ${o.t}`,url:location.href.split('~')[0]},'انتسخت النقطة');}
  if(q('[data-uns]')){const i=b.dataset.uns,o=st.saved[i];delete st.saved[i];save();again();return toast('انشالت النقطة','تراجع',()=>{st.saved[i]=o;save();again();});}
  if(q('[data-exp]'))return exp();if(q('[data-imp]'))return $('#imp').click();
  if(q('[data-reset]'))return sheet('ابدأ من جديد؟','<p>بينمسح تقدّمك ومحفوظاتك وملاحظاتك وخانات المساعد من هالجهاز. ما بتقدر ترجعها إلا إذا عندك نسخة احتياطية.</p><div class="gp"><button class="bt r" data-wipe>امسح كل شي</button><button class="bt s" data-x>إلغاء</button></div>');
  if(q('[data-wipe]')){st={cfg:{m:st.cfg.m,fs:st.cfg.fs}};shape();save();shut();setTimeout(()=>go('home'),60);return toast('انمسحت البيانات');}
  if(q('[data-app]'))return share({title:'ملخص لقاءات مرحلة العمل الحر',text:'دورات العمل الحر لكل منصة',url:new URL('./',location.href).href},'انتسخ رابط التطبيق');
  if(q('[data-inst]')){const p=ins;ins=null;return p.prompt();}
  if((b=t.closest('.bd1 .pt,.bd1 ol.steps>li'))&&(D.L[cur]||D.R[cur])&&!t.closest('button,input,summary')&&!String(getSelection()))return point(b);
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target;if(t.matches&&t.matches('.mm')){e.preventDefault();mark(t);}else if(t.matches&&t.matches('.bd1 .pt,.bd1 ol.steps>li')){e.preventDefault();point(t);}});
let sv=0;const flush=()=>{if(sv){clearTimeout(sv);sv=0;save();}},later=()=>{clearTimeout(sv);sv=setTimeout(flush,400);};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',flush);
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='q'){sq0=t.value;return results();}
  if(t.id==='c1'||t.id==='c2')return sums();
  if(t.dataset.gf!==undefined)return gloss(t.value);
  if(t.dataset.note){const v=t.value;if(v.trim())st.notes[t.dataset.note]=v;else delete st.notes[t.dataset.note];return later();}
  if(t.dataset.f){const a=t.closest('form').dataset.a;(st.af[a]=st.af[a]||{})[t.dataset.f]=t.value;t.classList.remove('er');$('.pv pre').textContent=prompt(a);return later();}
  if(t.dataset.calc!==undefined){const v=parseFloat(t.value);$$('[data-net]',t.closest('.calc')).forEach(b=>b.innerHTML=isFinite(v)&&v>0?usd(v*(1-b.dataset.net/100)):'–');}
});
document.addEventListener('submit',e=>e.preventDefault());
window.onBack=()=>{if(dlg.open){shut();return true;}if(idx>0){history.back();return true;}if(cur!=='home'){go('home',1);return true;}return false;};window.stackLen=()=>idx;

/* ---------- start */
const h0=location.hash.slice(1)||'home';put(old(h0),1);draw(h0);
if('serviceWorker'in navigator&&!NB){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});let one=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!one){one=1;toast('نزلت نسخة أحدث','حدّث',()=>location.reload());}});}
})();
