(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),R={},errs=[];addEventListener('error',e=>errs.push(e.message));
const key=(t,k)=>t.dispatchEvent(new (t.ownerDocument||t.document).defaultView.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
for(let i=0;i<80&&!q('.body');i++)await wait(100);await wait(500);
const goto=async h=>{location.hash=h;await wait(500)};
await goto('#now');await goto('#how-4');
q('.mob button').click();await wait(1200);R.opened=q('#big').open;history.back();await wait(400);R.backCloses=!q('#big').open&&location.hash==='#how-4';
history.forward();await wait(700);R.forwardStays=!q('#big').open&&location.hash==='#how-4'&&!history.state;
if(q('#big').byHand){q('.mob button').click();await wait(700);key(document.body,'Escape');await wait(400);R.escByHand=!q('#big').open&&!history.state}
q('.mob button').click();await wait(900);q('#big button').click();await wait(400);R.buttonCloses=!q('#big').open&&location.hash==='#how-4'&&!history.state;
q('.mob button').click();await wait(900);key(q('#big iframe').contentDocument.querySelector('button'),'Escape');await wait(400);R.escInside=!q('#big').open&&location.hash==='#how-4';
R.focusBack=document.activeElement===q('.mob button');
history.back();await wait(400);R.backThenPage=location.hash;await goto('#how-4');
if(q('#all').offsetWidth){q('#all').click();await wait(300);R.listOpen=document.body.classList.contains('list')&&document.activeElement===q('.grp a.on');R.listFits=q('#bar').scrollHeight-q('#bar').clientHeight;history.back();await wait(400);R.listBack=!document.body.classList.contains('list')&&location.hash==='#how-4';
q('#all').click();await wait(200);q('#shut').click();await wait(400);R.listShut=!document.body.classList.contains('list')&&location.hash==='#how-4'&&!history.state;
q('#all').click();await wait(200);q('.grp a[data-i="7"]').click();await wait(500);R.listGoes=location.hash;history.back();await wait(500);R.listThenBack=location.hash}
if(q('#all').offsetWidth){await goto('#how-4');q('#all').click();await wait(300);key(document.body,'ArrowRight');await wait(500);R.listArrow=location.hash==='#how-5'&&!document.body.classList.contains('list');history.back();await wait(500);R.listArrowBack=location.hash}
await goto('#app-4');q('.mob button').click();const t0=performance.now();await wait(300);for(let i=0;i<120&&!(q('#big iframe').contentDocument&&q('#big iframe').contentDocument.readyState==='complete'&&q('#big iframe').contentDocument.body.innerText.length>300);i++)await wait(100);R.appReady=Math.round(performance.now()-t0);await wait(300);const w=q('#big iframe').contentWindow;key(w.document.body,'Escape');for(let i=0;i<20&&q('#big').open;i++)await wait(100);R.appEsc=!q('#big').open;
R.keptInert=(q('#phone iframe')||{contentDocument:document}).contentDocument.querySelectorAll('[inert]').length;
await goto('#addon-3');await wait(300);const c=q('#c');R.canvasButton=c.tabIndex+' '+c.getAttribute('role')+' '+(c.getAttribute('aria-label')||'').slice(0,40);const h0=q('#hint').textContent;key(c,'Enter');await wait(200);R.enterPresses=h0!==q('#hint').textContent;
q('.tabs [aria-selected=true]').focus();key(document.activeElement,'ArrowRight');await wait(500);R.focusFollows=document.activeElement===q('.tabs [aria-selected=true]')&&location.hash==='#addon-4';
const p=q('#phone iframe');if(p&&q('#phone').classList.contains('show')){await wait(800);key(p.contentDocument.body,'ArrowRight');await wait(500);R.arrowFromDemo=location.hash;await wait(1200);R.demoStopped=!q('#phone iframe')}
await goto('#contact');q('header a').click();await wait(400);R.nameHome=location.hash;
R.size=innerWidth+'x'+innerHeight;parent.done(R,errs)})();
