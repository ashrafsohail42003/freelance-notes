// Draws the share image on the phone itself, from the book's own text.
{
const W=1080,SZ={post:1350,story:1920};
const REL={n:.76,t:.62,s:.52,m:1};
const TH={
  paper:{ink:'#1A1206',mat:'#0E4B43',red:'#8C1C13',head:'#8C1C13',foot:'#8C1C13',gold:'#C79A3B'},
  green:{ink:'#F3E9CF',mat:'#FFFDF4',red:'#F6BBAA',head:'#EBCB80',foot:'#EBCB80',gold:'#C79A3B'}
};
const star=(c,x,y,R)=>{const r=R*Math.cos(Math.PI/4)/Math.cos(Math.PI/8);c.beginPath();for(let i=0;i<16;i++){const q=i%2?r:R,a=i*Math.PI/8;c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));}c.closePath();};
function tile(s,bg,fill,line,w){
  const k=document.createElement('canvas');k.width=k.height=s;const c=k.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,s,s);c.lineWidth=w;c.strokeStyle=line;
  star(c,s/2,s/2,s/2);c.fillStyle=fill;c.fill();c.stroke();star(c,s/2,s/2,s*.21);c.fillStyle=bg;c.fill();c.stroke();return k;
}
const font=(c,px,bold)=>{c.font=`${bold?700:400} ${px}px Amiri,serif`;};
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
function layout(c,gs,F,width){
  const lines=[];
  for(const g of gs){
    const ws=g.map(w=>{let ww=0,m=0;const ps=w.map(([t,k])=>{const px=F*REL[k[0]];font(c,px,k.includes('b'));const n=c.measureText(t).width;ww+=n;m=Math.max(m,px);return[t,k,px,n];});return{ps,ww,m};});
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
async function card(r,n,title,style,size){
  await Promise.all(['400','700'].map(w=>document.fonts.load(w+' 40px Amiri','كتاب «(1)')));
  const T=TH[style],H=SZ[size],pad=style==='paper'?118:104,width=W-pad*2,gs=words(r);
  const mc=document.createElement('canvas').getContext('2d');mc.direction='rtl';
  font(mc,44,true);const tl=wrap(mc,title,width-(style==='paper'?120:20)),headH=tl.length*70+(style==='paper'?44:10);
  const top=style==='paper'?100:92,y0=top+headH+34,y1=H-(style==='paper'?176:168),room=y1-y0;
  const tall=L=>L.reduce((a,b)=>a+b.h,0);
  let F=size==='story'?82:76,L;
  for(;;F-=2){L=layout(mc,gs,F,width);if(tall(L)<=room||F<=46)break;}
  const pages=[];
  if(tall(L)<=room)pages.push(L);
  else{const k=Math.ceil(tall(L)/(room*.97));let goal=tall(L)/k,cur=[],h=0;
    for(const l of L){if(cur.length&&(h+l.h>room||(h+l.h/2>goal&&pages.length<k-1))){pages.push(cur);cur=[];h=0;}cur.push(l);h+=l.h;}
    pages.push(cur);}
  return pages.map((pg,pi)=>{
    const k=document.createElement('canvas');k.width=W;k.height=H;const c=k.getContext('2d');c.direction='rtl';c.textBaseline='alphabetic';
    if(style==='paper'){
      c.fillStyle=c.createPattern(tile(60,'#0E4B43','#12594F','#C79A3B',2),'repeat');c.fillRect(0,0,W,H);
      c.fillStyle='#FFF9E6';c.fillRect(48,48,W-96,H-96);c.strokeStyle=T.gold;c.lineWidth=6;c.strokeRect(48,48,W-96,H-96);
      c.lineWidth=2;c.strokeStyle='#0E4B43';c.strokeRect(62,62,W-124,H-124);
      const x=pad-26,w=W-2*x,y=top;
      c.fillStyle=c.createPattern(tile(60,'#0E4B43','#12594F','#C79A3B',2),'repeat');c.fillRect(x,y,w,headH);
      c.strokeStyle=T.gold;c.lineWidth=5;c.strokeRect(x,y,w,headH);
      const a=x+30,b=x+w-30,t=y+13,d=y+headH-13,m=(t+d)/2;
      c.beginPath();c.moveTo(a+34,t);c.lineTo(b-34,t);c.bezierCurveTo(b-30,t+(m-t)*.5,b-18,t+(m-t)*.68,b,m);c.bezierCurveTo(b-18,d-(d-m)*.68,b-30,d-(d-m)*.5,b-34,d);
      c.lineTo(a+34,d);c.bezierCurveTo(a+30,d-(d-m)*.5,a+18,d-(d-m)*.68,a,m);c.bezierCurveTo(a+18,t+(m-t)*.68,a+30,t+(m-t)*.5,a+34,t);c.fillStyle='#FFF9E6';c.fill();
    }else{
      c.fillStyle=c.createPattern(tile(150,'#0E4B43','#0E4B43','#1C6257',2.5),'repeat');c.fillRect(0,0,W,H);
      c.strokeStyle=T.gold;c.lineWidth=3;c.strokeRect(36,36,W-72,H-72);c.lineWidth=6;c.strokeRect(50,50,W-100,H-100);
    }
    c.textAlign='center';c.fillStyle=T.head;font(c,44,true);
    tl.forEach((t,i)=>c.fillText(t,W/2,top+(style==='paper'?22:5)+i*70+48));
    let y=y0+Math.max(0,(room-tall(pg))/2);
    c.textAlign='right';
    for(const l of pg){
      let x=W/2+l.W/2;const b=y+l.h*.62;
      for(const w of l.w){x-=w.sp;for(const[t,q,px,n]of w.ps){font(c,px,q.includes('b'));c.fillStyle=q.includes('r')?T.red:q[0]==='m'?T.mat:T.ink;c.fillText(t,x,b);x-=n;}}
      y+=l.h;
    }
    const f=H-132;c.strokeStyle=T.gold;c.lineWidth=2;c.beginPath();c.moveTo(pad,f);c.lineTo(W-pad,f);c.stroke();
    c.fillStyle=T.foot;font(c,34,false);const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    c.fillText(`كتاب الصيام، حديث ${ar(n)}`,W-pad,f+50);c.textAlign='left';c.fillText('سهيل أحمد رمضان الكحلوت',pad,f+50);
    if(pages.length>1){c.textAlign='center';font(c,28,false);c.fillText(`${ar(pi+1)} من ${ar(pages.length)}`,W/2,f+48);}
    return k;
  });
}
window.hadithCard=card;
}
