// Draws the share image on the phone itself, from the book's own text.
{
const W=1080,SZ={square:1080,post:1350,story:1920},REL={n:.76,t:.62,s:.52,m:1};
const star=(c,x,y,R)=>{const r=R*Math.cos(Math.PI/4)/Math.cos(Math.PI/8);c.beginPath();for(let i=0;i<16;i++){const q=i%2?r:R,a=i*Math.PI/8;c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));}c.closePath();};
function tile(s,bg,fill,line,w){
  const k=document.createElement('canvas');k.width=k.height=s;const c=k.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,s,s);c.lineWidth=w;c.strokeStyle=line;
  star(c,s/2,s/2,s/2);c.fillStyle=fill;c.fill();c.stroke();star(c,s/2,s/2,s*.21);c.fillStyle=bg;c.fill();c.stroke();return k;
}
const font=(c,px,bold,fam)=>{c.font=`${bold?700:400} ${px}px ${fam||'Amiri'},Amiri,serif`;};
// hide the vowel marks for display only; verses between braces keep theirs
function strip(L){let v=0;return L.map(([t,k])=>{let o='';for(const c of t){if(c==='{')v=1;if(c==='}')v=0;if(v||!/[\u064B-\u0652\u0670]/.test(c))o+=c;}return[o,k];});}

// ---- backgrounds ----
const pat=(a,b,l,w=2.5)=>(c,W,H)=>{c.fillStyle=c.createPattern(tile(150,a,b,l,w),'repeat');c.fillRect(0,0,W,H);};
const flat=a=>(c,W,H)=>{c.fillStyle=a;c.fillRect(0,0,W,H);};
const sky=(c,W,H,s)=>{const g=c.createLinearGradient(0,0,0,H);s.forEach(([p,k])=>g.addColorStop(p,k));c.fillStyle=g;c.fillRect(0,0,W,H);};
const rnd=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296);
function ridge(c,W,H,y,amp,f,seed,col,rough=0){
  const r=rnd(seed),p=[r()*6,r()*6,r()*6],n=Array.from({length:60},()=>r()-.5);c.beginPath();c.moveTo(0,H);
  for(let x=0;x<=W;x+=6){const u=x/W,i=u*58,j=i|0,q=n[j]+(n[j+1]-n[j])*(i-j);c.lineTo(x,H*y-H*amp*(Math.sin(u*f+p[0])*.6+Math.sin(u*f*2.3+p[1])*.28+Math.sin(u*f*4.1+p[2])*.12*(rough?1.6:.4)+q*rough));}
  c.lineTo(W,H);c.closePath();c.fillStyle=col;c.fill();
}
const BG=[
 {id:'paper',n:'ورقي',c:'سادة',d:flat('#FFF9E6')},
 {id:'white',n:'أبيض',c:'سادة',d:flat('#FFFFFF')},
 {id:'fgreen',n:'أخضر',c:'سادة',k:1,d:flat('#0E4B43')},
 {id:'coal',n:'فحمي',c:'سادة',k:1,d:flat('#1C2120')},
 {id:'green',n:'أخضر',c:'زخارف',k:1,d:pat('#0E4B43','#0E4B43','#1F6A5E')},
 {id:'navy',n:'كحلي',c:'زخارف',k:1,d:pat('#14274A','#14274A','#2B4478')},
 {id:'wine',n:'عنابي',c:'زخارف',k:1,d:pat('#5A1720','#5A1720','#7E2C37')},
 {id:'bronze',n:'برونزي',c:'زخارف',k:1,d:pat('#4F3608','#4F3608','#785718')},
 {id:'ivory',n:'عاجي',c:'زخارف',d:pat('#FDF5DF','#FDF5DF','#E8D5A2')},
 {id:'mint',n:'فاتح',c:'زخارف',d:pat('#F6FAF8','#F6FAF8','#D5E6E0')},
 {id:'night',n:'ليل',c:'مشاهد',k:1,s:1,d(c,W,H){sky(c,W,H,[[0,'#07101F'],[.55,'#182C50'],[1,'#3C527A']]);const r=rnd(77);for(let i=0;i<190;i++){c.globalAlpha=.25+r()*.75;c.fillStyle='#FFF6DD';c.beginPath();c.arc(r()*W,r()*H*.72,.8+r()*r()*3.2,0,7);c.fill();}c.globalAlpha=1;ridge(c,W,H,.8,.045,4,3,'#13213C');ridge(c,W,H,.87,.05,3,9,'#0D172B');ridge(c,W,H,.94,.04,5,5,'#080E1B');}},
 {id:'dunes',n:'صحراء',c:'مشاهد',k:1,s:1,d(c,W,H){sky(c,W,H,[[0,'#40233F'],[.4,'#8E4140'],[.72,'#D98B52']]);const g=c.createRadialGradient(W*.72,H*.66,10,W*.72,H*.66,W*.55);g.addColorStop(0,'rgba(255,226,160,.85)');g.addColorStop(.12,'rgba(255,205,130,.45)');g.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=g;c.fillRect(0,0,W,H);ridge(c,W,H,.74,.04,3.4,21,'#A4573B');ridge(c,W,H,.81,.05,2.6,8,'#7A3A2B');ridge(c,W,H,.9,.05,3.2,14,'#4A2019');}},
 {id:'peaks',n:'جبال',c:'مشاهد',k:1,s:1,d(c,W,H){sky(c,W,H,[[0,'#2F5560'],[.6,'#7FA0A6'],[1,'#B9CBCB']]);[['#6F949B',.56,.09],['#527A83',.65,.09],['#365E68',.74,.085],['#1F444E',.83,.07],['#0F2A32',.92,.05]].forEach(([k,y,a],i)=>ridge(c,W,H,y,a,5+i,31+i*7,k,.5));}},
 {id:'sea',n:'بحر',c:'مشاهد',k:1,s:1,d(c,W,H){const h=H*.66;sky(c,W,H,[[0,'#133247'],[.45,'#3F7488'],[.66,'#A9C4BE'],[.661,'#2C6172'],[1,'#0A2431']]);const r=rnd(12);for(let i=0;i<260;i++){const u=r(),y=h+(H-h)*u*u,l=(20+r()*150)*(.25+u*1.2);c.globalAlpha=.05+r()*.16;c.fillStyle='#E6F2EC';c.fillRect(r()*W-l/2,y,l,1+u*4);}c.globalAlpha=1;}},
 {id:'photo',n:'صورة من جهازك',c:'صورتي',k:1,s:1,d(c,W,H,p){if(!p)return flat('#33403C')(c,W,H);const k=Math.max(W/p.width,H/p.height),w=p.width*k,h=p.height*k;c.drawImage(p,(W-w)/2,(H-h)/2,w,h);}}
];
const byId=i=>BG.find(b=>b.id===i)||BG[0];
// hadith -> groups (start on a new line) of words, each word a list of [text,class]
function words(r){
  const out=[];
  r.forEach((L,li)=>{
    let runs=L.filter(x=>x[1]!=='g').map(x=>[...x]);
    if(!li){let cut=runs.map(x=>x[0]).join('').match(/^[٠-٩]{4}\s?-\s*/);cut=cut?cut[0].length:0;
      while(cut>0){const n=Math.min(cut,runs[0][0].length);runs[0][0]=runs[0][0].slice(n);cut-=n;if(!runs[0][0])runs.shift();}}
    const M=runs.map(x=>x[1][0]==='m'),a=M.indexOf(true),b=M.lastIndexOf(true);
    let g=[],w=[];const endW=()=>{if(w.length)g.push(w);w=[];},endG=()=>{endW();if(g.length)out.push(g);g=[];};
    runs.forEach(([t,c],i)=>{
      if(i===a&&i)endG();
      t.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p))return endW();if(!w.length&&g.length&&/^[\])»}]+[.،:]*$/.test(p))w=g.pop(),p='\u00a0'+p;w.push([p,c]);});
      if(i===b)endG();
    });
    endG();
  });
  // the prayer upon the Prophet stays whole on one line
  const bare=w=>w.map(x=>x[0]).join('').replace(/[\u064B-\u065F\u0670]/g,''),S=['صلى','الله','عليه','وسلم'];
  for(const g of out)for(let i=0;i+3<g.length;i++)if(S.every((s,j)=>bare(g[i+j]).replace(/^-/,'').replace(/-?:?$/,'')===s)){
    let a=i,b=i+4;if(a&&bare(g[a-1])==='-')a--;if(g[b]&&/^-:?$/.test(bare(g[b])))b++;
    const w=[];g.slice(a,b).forEach((p,j)=>{if(j)w.push(['\u00a0',p[0][1]]);w.push(...p);});g.splice(a,b-a,w);i=a;}
  return out;
}
function layout(c,gs,F,width,fam){
  const lines=[];
  for(const g of gs){
    const ws=g.map(w=>{let ww=0,m=0;const ps=w.map(([t,k])=>{const px=F*REL[k[0]];font(c,px,k.includes('b'),fam);const n=c.measureText(t).width;ww+=n;m=Math.max(m,px);return[t,k,px,n];});return{ps,ww,m};});
    const fit=lim=>{const o=[];let cur=[],cw=0,mx=0;const push=()=>{if(cur.length)o.push({w:cur,W:cw,h:mx*1.95});cur=[];cw=0;mx=0;};
      for(const w of ws){const sp=cur.length?w.m*.27:0;if(cur.length&&cw+sp+w.ww>lim)push();const s=cur.length?sp:0;cur.push({ps:w.ps,ww:w.ww,sp:s});cw+=w.ww+s;mx=Math.max(mx,w.m);}
      push();return o;};
    let best=fit(width);
    if(best.length>1){let lo=width/2,hi=width;for(let i=0;i<9;i++){const mid=(lo+hi)/2,t=fit(mid);if(t.length===best.length&&t.every(l=>l.W<=width)){hi=mid;}else lo=mid;}best=fit(hi);}
    lines.push(...best);
  }
  return lines;
}
function wrap(c,t,width){const o=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(l&&c.measureText(n).width>width){o.push(l);l=w;}else l=n;}o.push(l);return o;}

async function draw(o){
  const fam=o.font||'Amiri',b=byId(o.bg),dark=!!b.k,orn=o.frame==='ornate';
  await Promise.all([fam,'Amiri'].flatMap(f=>['400','700'].map(w=>document.fonts.load(`${w} 40px ${f}`,'كتاب «(1)'))));
  const T=dark?{ink:'#F3E9CF',mat:'#FFFDF4',red:'#F6BBAA',head:'#EBCB80',gold:'#D3A94B'}:{ink:'#1A1206',mat:'#0E4B43',red:'#8C1C13',head:'#8C1C13',gold:'#C79A3B'};
  if(o.color)T.mat=o.color;
  const H=SZ[o.size],pad=orn?118:o.frame==='none'?84:104,width=W-pad*2,gs=words(o.tash===false?o.r.map(strip):o.r);
  const mc=document.createElement('canvas').getContext('2d');mc.direction='rtl';
  const ttl=o.tash===false?strip([[o.title,'n']])[0][0]:o.title;
  font(mc,44,true,fam);const tl=o.head===false?[]:wrap(mc,ttl,width-(orn?120:20)),headH=tl.length?tl.length*70+(orn?44:10):0;
  const top=orn?100:o.frame==='none'?70:92,y0=top+headH+(headH?34:0),y1=H-(orn?176:168),room=y1-y0;
  const tall=L=>L.reduce((a,l)=>a+l.h,0),z=1+.14*(o.scale||0),min=Math.round(46*Math.min(1,z)*(z>1?1+(z-1)*.7:1));
  let F=(o.size==='story'?82:76)*z,L;
  for(;;F-=2){L=layout(mc,gs,F,width,fam);if((tall(L)<=room||F<=min)&&L.every(l=>l.W<=width)||F<=28)break;}
  const pages=[];
  if(tall(L)<=room)pages.push(L);
  else{const k=Math.ceil(tall(L)/(room*.97));let goal=tall(L)/k,cur=[],h=0;
    for(const l of L){if(cur.length&&(h+l.h>room||(h+l.h/2>goal&&pages.length<k-1))){pages.push(cur);cur=[];h=0;}cur.push(l);h+=l.h;}
    pages.push(cur);}
  return pages.map((pg,pi)=>{
    const k=document.createElement('canvas');k.width=W;k.height=H;const c=k.getContext('2d');c.direction='rtl';c.textBaseline='alphabetic';
    b.d(c,W,H,o.photo);
    if(b.s){c.fillStyle=b.id==='photo'?'rgba(6,12,10,.5)':'rgba(6,12,16,.26)';c.fillRect(0,0,W,H);}
    if(orn){
      const band=c.createPattern(dark&&b.id!=='green'&&b.id!=='fgreen'?tile(60,'#1B1A15','#262318','#C79A3B',2):tile(60,'#0E4B43','#12594F','#C79A3B',2),'repeat');
      c.fillStyle=band;c.beginPath();c.rect(0,0,W,H);c.rect(48,48,W-96,H-96);c.fill('evenodd');
      c.strokeStyle=T.gold;c.lineWidth=6;c.strokeRect(48,48,W-96,H-96);c.lineWidth=2;c.strokeStyle=dark?T.gold:'#0E4B43';c.strokeRect(62,62,W-124,H-124);
      if(headH){
        const x=pad-26,w=W-2*x,y=top;c.fillStyle=band;c.fillRect(x,y,w,headH);c.strokeStyle=T.gold;c.lineWidth=5;c.strokeRect(x,y,w,headH);
        const a=x+30,e=x+w-30,t=y+13,d=y+headH-13,m=(t+d)/2;
        c.beginPath();c.moveTo(a+34,t);c.lineTo(e-34,t);c.bezierCurveTo(e-30,t+(m-t)*.5,e-18,t+(m-t)*.68,e,m);c.bezierCurveTo(e-18,d-(d-m)*.68,e-30,d-(d-m)*.5,e-34,d);
        c.lineTo(a+34,d);c.bezierCurveTo(a+30,d-(d-m)*.5,a+18,d-(d-m)*.68,a,m);c.bezierCurveTo(a+18,t+(m-t)*.68,a+30,t+(m-t)*.5,a+34,t);c.fillStyle=dark?'#1B1A15':'#FFF9E6';c.fill();
      }
    }else if(o.frame==='line'){c.strokeStyle=T.gold;c.lineWidth=3;c.strokeRect(36,36,W-72,H-72);c.lineWidth=6;c.strokeRect(50,50,W-100,H-100);}
    else if(o.frame==='corners'){
      c.strokeStyle=T.gold;c.lineWidth=4;const q=52,R=34;
      c.beginPath();c.moveTo(q+R,q);c.lineTo(W-q-R,q);c.moveTo(q+R,H-q);c.lineTo(W-q-R,H-q);c.moveTo(q,q+R);c.lineTo(q,H-q-R);c.moveTo(W-q,q+R);c.lineTo(W-q,H-q-R);c.stroke();
      for(const[x,y]of[[q,q],[W-q,q],[q,H-q],[W-q,H-q]]){star(c,x,y,R);c.stroke();star(c,x,y,R*.45);c.fillStyle=T.gold;c.fill();}
    }
    if(b.s){c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16;}
    c.textAlign='center';c.fillStyle=T.head;font(c,44,true,fam);
    tl.forEach((t,i)=>c.fillText(t,W/2,top+(orn?22:5)+i*70+48));
    let y=y0+Math.max(0,(room-tall(pg))/2);c.textAlign='right';
    for(const l of pg){
      let x=W/2+l.W/2;const bl=y+l.h*.62;
      for(const w of l.w){x-=w.sp;for(const[t,q,px,n]of w.ps){font(c,px,q.includes('b'),fam);c.fillStyle=q.includes('r')?T.red:q[0]==='m'?T.mat:T.ink;c.fillText(t,x,bl);x-=n;}}
      y+=l.h;
    }
    const f=H-132;c.strokeStyle=T.gold;c.lineWidth=2;c.beginPath();c.moveTo(pad,f);c.lineTo(W-pad,f);c.stroke();
    c.fillStyle=T.head;font(c,34,false);const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    c.fillText(`كتاب الصيام، حديث ${ar(o.n)}`,W-pad,f+50);c.textAlign='left';c.fillText('سهيل أحمد رمضان الكحلوت',pad,f+50);
    if(pages.length>1){c.textAlign='center';font(c,28,false);c.fillText(`${ar(pi+1)} من ${ar(pages.length)}`,W/2,f+48);}
    return k;
  });
}
function thumb(cv,id,photo){cv.width=160;cv.height=200;const c=cv.getContext('2d');c.scale(160/540,160/540);byId(id).d(c,540,675,photo);}
window.Card={draw,thumb,strip,BG};
}
