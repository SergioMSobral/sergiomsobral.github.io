(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));const Q=new URLSearchParams(location.search),MS=+Q.get('ms')||450;const TOP=parent===window,tag=Q.get('tag')||'',shot=n=>TOP?fetch('/shot?n='+tag+'-'+n).then(()=>0,()=>0):0;const st=document.createElement('style');st.textContent='.swap{animation:none!important}';document.head.append(st);
const errs=[];addEventListener('error',e=>errs.push(e.message));addEventListener('unhandledrejection',e=>errs.push('P '+e.reason));if(window.__early)errs.push(...window.__early);
for(let i=0;i<80&&!document.querySelector('.body');i++)await wait(100);
const cv=document.getElementById('c'),g=cv.getContext('2d');const out=[];let n=0;
do{await wait(MS);const de=document.documentElement,b=document.querySelector('.body'),bar=document.getElementById('bar').getBoundingClientRect(),t=document.getElementById('text'),p=[];
if(de.scrollHeight>innerHeight+1||de.scrollWidth>innerWidth+1)p.push('page scroll');
if(t.scrollHeight>t.clientHeight+1)p.push('text scrolls '+(t.scrollHeight-t.clientHeight));
if(t.scrollWidth>t.clientWidth+1)p.push('too wide '+(t.scrollWidth-t.clientWidth));
const fs=parseFloat(getComputedStyle(b.querySelector('p')).fontSize);if(fs<12.4)p.push('font '+fs);
const nx=document.getElementById('next').getBoundingClientRect();if(nx.right>innerWidth+1||nx.bottom>innerHeight+1||nx.width<60||nx.height<30)p.push('next button '+[nx.width,nx.height].map(Math.round));
const c0=cv.getBoundingClientRect(),kx=cv.width/c0.width;let ink=0;const bg=getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
if(getComputedStyle(cv).display!=='none')for(const e of [...t.querySelectorAll('span,p,a,h1,h2,button')].filter(x=>!x.children.length))for(const r of e.getClientRects()){const x=(r.left-c0.left)*kx,y=(r.top-c0.top)*kx,w=r.width*kx,h=r.height*kx;if(w<2||h<2||x<0||y<0||x+w>cv.width||y+h>cv.height)continue;const d=g.getImageData(x,y,w,h).data;for(let i=0;i<d.length;i+=16)if(d[i+3]>40&&Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>60)ink++}
if(ink>3)p.push('drawing behind text '+ink);
if(p.length)out.push(location.hash+' '+p.join(', '));
const ey=[document.querySelector('header b'),b.querySelector('p'),document.getElementById('all')].filter(x=>x&&x.getClientRects().length).map(x=>x.getClientRects()[0]);const cs=getComputedStyle(document.documentElement),sl=parseFloat(cs.getPropertyValue('--sl'))||0,sr=parseFloat(cs.getPropertyValue('--sr'))||0;
if(ey[0]&&ey[0].left<sl)p.push('name under the camera');if(bar.right<innerWidth-1||bar.left>1)p.push('bar not full width '+[bar.left,bar.right,innerWidth]);if(bar.bottom<innerHeight-1||bar.bottom>innerHeight+1)p.push('bar bottom '+[bar.bottom,innerHeight]);
if(TOP&&p.length&&!(out.length&&out[out.length-1].startsWith(location.hash+' ')))out.push(location.hash+' '+p.join(', '));
const nm=String(n).padStart(2,'0')+(location.hash||'#start').replace('#','_');await shot(nm);
const o=TOP&&document.querySelector('.mob button');if(o&&!Q.get('nobig')){o.click();await wait(1600);await shot(nm+'_open');const d=document.getElementById('big'),r=d.getBoundingClientRect(),k=d.querySelector('button').getBoundingClientRect();if(r.width<innerWidth-1||k.bottom>innerHeight+1||k.height<30)out.push(location.hash+' opened demo '+[r.width,r.height,k.bottom,innerHeight].map(Math.round));d.querySelector('button').click();await wait(250);if(d.open)out.push(location.hash+' demo does not close')}
n++;document.getElementById('next').click();await wait(40)}while(location.hash!=='#start'&&n<60);
const cs=getComputedStyle(document.documentElement),info={size:innerWidth+'x'+innerHeight,screens:n,errs,out};
if(TOP){info.safe=['--st','--sr','--sb','--sl'].map(x=>cs.getPropertyValue(x).trim()).join(' ');info.hover=matchMedia('(hover: hover)').matches;info.svh=cs.getPropertyValue('--v').trim();document.body.classList.add('list');await wait(300);await shot('99_list');document.body.classList.remove('list');
await fetch('/result',{method:'POST',body:JSON.stringify({test:tag,agent:navigator.userAgent,R:[info]})});document.title='FINISHED'}else parent.done(info)})();
