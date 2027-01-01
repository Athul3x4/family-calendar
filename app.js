import { firebaseConfig } from './config.js';
import { cloudStore } from './store.js';
import { createShop } from './shop.js';
import { createFood } from './food.js';

// The names in the family's "members" list that may open the app (firestore.rules enforces it).
const FAMILY=['Acha','Amma','Ardra','Milan'];
const $=i=>document.getElementById(i);
const CATS={personal:'Personal',family:'Family',doctor:'Doctor',kids:'Kids',other:'Other'};
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const SHORT=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>iso(new Date());
const nice=s=>{const d=parse(s);return DAY[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const cat=c=>Object.hasOwn(CATS,c)?c:'other';

let undoing=null,shop=null,food=null,events=[],store=null,me=null,stop=null,ready=false,editing=null,removed=null,toastTimer;
let view={y:new Date().getFullYear(),m:new Date().getMonth(),sel:today(),off:[]};

const shown=()=>events.filter(e=>!view.off.includes(e.cat));

function row(e,withDate){
  const b=el('button','ev '+e.cat);b.type='button';
  const s=el('span');s.append(el('strong','',e.title));
  const when=[withDate&&(e.date===today()?'Today':nice(e.date)),e.time].filter(Boolean).join(' · ');
  if(when)s.append(el('span','',when));
  const who=e.by;
  s.append(el('span','',CATS[e.cat]+(who?' · '+who:'')));
  if(e.memo)s.append(el('span','',e.memo));
  b.append(el('i'),s);b.onclick=()=>open(e);return b;
}
function fill(box,list,withDate,empty){
  box.replaceChildren(...(list.length?list.map(e=>row(e,withDate)):ready?[el('p','none',empty)]:[]));
}
function draw(){
  const t=today(),list=shown(),by={};
  for(const e of list)(by[e.date]??=[]).push(e);
  $('month').textContent=MON[view.m]+' '+view.y;
  const lead=(new Date(view.y,view.m,1).getDay()+6)%7,days=new Date(view.y,view.m+1,0).getDate();
  const focus=document.activeElement?.dataset?.date,cells=[];
  for(let i=0;i<Math.ceil((lead+days)/7)*7;i++){
    const d=new Date(view.y,view.m,1-lead+i),k=iso(d),evs=by[k]||[];
    const b=el('button','day'+(d.getMonth()!==view.m?' out':'')+(k===t?' today':'')+(k===view.sel?' sel':''));
    b.type='button';b.dataset.date=k;b.setAttribute('aria-pressed',k===view.sel);
    b.setAttribute('aria-label',nice(k)+(evs.length?': '+evs.map(e=>e.title).join(', '):''));
    b.append(el('b','',d.getDate()));
    const m=el('span','marks');
    evs.slice(0,3).forEach(e=>m.append(el('span','mark '+e.cat,e.title)));
    if(evs.length>3)m.append(el('span','more','+'+(evs.length-3)));
    b.append(m);b.onclick=()=>pick(k);cells.push(b);
  }
  $('grid').replaceChildren(...cells);
  if(focus)$('grid').querySelector('[data-date="'+focus+'"]')?.focus({preventScroll:true});
  $('dayname').textContent=(view.sel===t?'Today · ':'')+nice(view.sel);
  fill($('daylist'),by[view.sel]||[],false,'Nothing on this day.');
  fill($('soon'),list.filter(e=>e.date>=t&&e.date!==view.sel).slice(0,8),true,'Nothing else coming up.');
  for(const b of $('filters').children)b.setAttribute('aria-pressed',!view.off.includes(b.dataset.c));
}
function pick(k){const d=parse(k);view.sel=k;view.y=d.getFullYear();view.m=d.getMonth();draw()}
function move(n){const d=new Date(view.y,view.m+n,1);view.y=d.getFullYear();view.m=d.getMonth();
  const n0=new Date();view.sel=d.getMonth()===n0.getMonth()&&d.getFullYear()===n0.getFullYear()?today():iso(d);draw()}

const values=()=>({title:$('title').value,date:$('date').value,time:$('time').value,memo:$('memo').value,cat:document.querySelector('[name=cat]:checked')?.value||'family'});
function open(e,draft){
  if(!me)return;
  editing=e?.id?e:null;const v=draft||e||{date:view.sel,cat:'family'};
  $('dtitle').textContent=editing?'Edit event':'New event';
  $('title').value=v.title||'';$('date').value=v.date||'';$('time').value=v.time||'';$('memo').value=v.memo||'';
  $('cat-'+cat(v.cat)).checked=true;
  $('del').hidden=$('share').hidden=!editing;$('err').hidden=true;$('save').disabled=false;
  if(!$('dlg').open)$('dlg').showModal();
  if(!editing)$('title').focus();
}
const fail=t=>{$('err').textContent=t;$('err').hidden=false;$('save').disabled=false};
function toast(text,undo){
  undoing=undo;$('toast').firstElementChild.textContent=text;$('undo').hidden=!undo;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true},8000);
}
// Changes show at once and sync when online, so they are never waited for.
const run=p=>p.catch(()=>toast('That change was not saved. Please try again.'));

$('form').onsubmit=ev=>{
  ev.preventDefault();if($('save').disabled)return;
  const v=values();v.title=v.title.trim();v.memo=v.memo.trim();
  if(!v.title){fail('Write what it is.');$('title').focus();return}
  if(!/^\d{4}-\d\d-\d\d$/.test(v.date)){fail('Choose a date.');$('date').focus();return}
  run(store.put({...v,id:editing?editing.id:store.newId(),by:editing?editing.by:me.name}));
  $('dlg').close();pick(v.date);
};
$('del').onclick=()=>{removed=editing;run(store.remove(removed.id));$('dlg').close();const gone=removed;toast('Event deleted',()=>run(store.put(gone)))};
// The link is made at the moment of tapping, from what the form shows. You choose the chat in WhatsApp.
$('share').onclick=()=>{const v=values();
  $('share').href='https://wa.me/?text='+encodeURIComponent([v.title.trim(),(v.date?nice(v.date):'')+(v.time?', '+v.time:''),v.memo.trim()].filter(Boolean).join('\n'))};
$('undo').onclick=()=>{$('toast').hidden=true;undoing?.()};
$('cancel').onclick=()=>$('dlg').close();
$('dlg').onclose=()=>{editing=null};
$('add').onclick=()=>open();
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('now').onclick=()=>pick(today());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw();food?.draw()}});

SHORT.forEach(s=>$('week').append(el('span','',s)));
for(const c in CATS){
  const b=el('button',c);b.type='button';b.dataset.c=c;b.append(el('i'),CATS[c]);
  b.onclick=()=>{view.off=view.off.includes(c)?view.off.filter(x=>x!==c):[...view.off,c];draw()};
  $('filters').append(b);
  const l=el('label','pick '+c),i=el('input');i.type='radio';i.name='cat';i.value=c;i.id='cat-'+c;
  l.append(i,el('span','',CATS[c]));$('cats').append(l);
}

function showTab(t){
  for(const b of document.querySelectorAll('[data-tab]')){const on=b.dataset.tab===t;b.toggleAttribute('data-on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');$('tab-'+b.dataset.tab).hidden=!on}
  if(t==='food')food?.draw();
  $('add').hidden=t!=='cal';scrollTo(0,0);
  try{localStorage.setItem('familycal-tab',t)}catch{}
}
document.querySelectorAll('[data-tab]').forEach(b=>{b.onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname);showTab(b.dataset.tab)}});
let firstTab='cal';try{const t=localStorage.getItem('familycal-tab');if(['shop','food'].includes(t))firstTab=t}catch{}
const onRecipe=()=>location.hash.startsWith('#recipe-');
if(onRecipe())firstTab='food';
showTab(firstTab);
addEventListener('hashchange',()=>{if(onRecipe()&&$('tab-food').hidden)showTab('food');food?.moved()});

function gate(text,actions=[]){
  $('app').hidden=true;$('gate').hidden=false;$('gate-text').textContent=text;
  $('gate-actions').replaceChildren(...actions.map(([label,fn,plain])=>{const b=el('button',plain?'plain':'',label);b.type='button';b.onclick=fn;return b}));
}
async function signIn(){
  try{await store.signIn()}
  catch(e){
    if(['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code))return;
    gate(e.code==='auth/popup-blocked'?'Your browser blocked the Google window. Allow pop-ups and try again.'
      :e.code==='auth/network-request-failed'?'No internet connection. Try again when you are online.'
      :e.code==='auth/unauthorized-domain'?'This web address is not yet allowed in Firebase (see README).'
      :'Google sign-in did not work. Please try again.',[['Sign in with Google',signIn]]);
  }
}
function onUser(u){
  stop?.();stop=null;shop?.stop();food?.stop();me=null;events=[];ready=false;
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const other=[['Use another account',()=>store.signOut()]],again=[['Try again',()=>location.reload()],['Sign out',()=>store.signOut(),true]];
  if(u.state==='out')return gate('Sign in with your Gmail account.',[['Sign in with Google',signIn]]);
  if(u.state==='offline')return gate('You need the internet the first time you sign in.',again);
  if(u.state==='denied'||!FAMILY.includes(u.name))return gate(u.email+' cannot open this calendar. Sign in with the Gmail address that was added for you.',other);
  me=u;$('gate').hidden=true;$('app').hidden=false;$('me').textContent='Hello, '+u.name;
  stop=store.watch(list=>{
    events=list.map(x=>({id:x.id,title:String(x.title||''),date:String(x.date||''),time:String(x.time||''),memo:String(x.memo||''),cat:cat(x.cat),by:String(x.by||'')}))
      .filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.date)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
    ready=true;draw();
  },()=>{stop=null;gate('The calendar could not be opened. Check that the Firebase rules are updated (see README).',again)});
  shop??=createShop({$,el,run,toast,store,who:()=>me?.name});shop.start();
  food??=createFood({$,el,today,nice,run,store,who:()=>me?.name,addToShopping:x=>shop.add(x)});food.start();
  draw();refreshDevice().catch(()=>{});
}
$('me').onclick=()=>{$('acc-title').textContent=me.name;$('acc-text').textContent='Signed in as '+me.email;$('account').showModal();showBell()};
$('acc-close').onclick=()=>$('account').close();
$('signout').onclick=async()=>{
  $('account').close();
  await Promise.race([bellOff().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]); // this phone stops getting reminders
  store.signOut();
};

// Notifications: this phone's push address is saved for the evening job in .github/workflows/reminders.yml.
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let pushKey=null;
const subscription=async()=>canPush?(await navigator.serviceWorker.ready).pushManager.getSubscription():null;
async function device(sub){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sub.endpoint)),{endpoint,keys}=sub.toJSON();
  return{id:[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,40),name:me.name,endpoint,p256dh:keys.p256dh,auth:keys.auth};
}
async function showBell(message){
  const b=$('bell');b.hidden=true;
  if(!canPush){$('bell-text').textContent='To get notifications on an iPhone, first add this app to the Home Screen and open it from there.';return}
  const on=Notification.permission==='granted'&&!!await subscription();
  if(!on){try{pushKey=await store.pushKey()}catch{pushKey=null}}
  b.hidden=!on&&!pushKey;b.disabled=false;b.dataset.on=on;b.textContent=on?'Turn off notifications':'Turn on notifications';
  $('bell-text').textContent=message||(on?'Notifications are on. Around 6 pm you get a reminder of the next day\'s events.'
    :pushKey?'Get a reminder around 6 pm for the next day\'s events.':'Notifications are not set up yet, or you are offline.');
}
async function bellOn(){
  if(await Notification.requestPermission()!=='granted')return 'Notifications are blocked. Allow them for this app in your phone settings.';
  const reg=await navigator.serviceWorker.ready;
  await (await reg.pushManager.getSubscription())?.unsubscribe();
  const raw=atob(pushKey.replace(/-/g,'+').replace(/_/g,'/')),key=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
  try{await store.saveDevice(await device(sub))}catch(e){await sub.unsubscribe();throw e}
}
async function bellOff(){
  const sub=await subscription();if(!sub)return;
  const {id}=await device(sub);await sub.unsubscribe();await store.removeDevice(id);
}
$('bell').onclick=async()=>{
  const b=$('bell');b.disabled=true;let message;
  try{message=await (b.dataset.on==='true'?bellOff():bellOn())}catch{message='That did not work. Check your internet and try again.'}
  showBell(message);
};
// Keeps the saved address current each time the app opens.
async function refreshDevice(){const sub=await subscription();if(sub&&me)await store.saveDevice(await device(sub))}


if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
try{store=await cloudStore(firebaseConfig);store.start(onUser)}
catch{gate('The app could not start. Check your connection and try again.',[['Try again',()=>location.reload()]])}
