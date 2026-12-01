/* kept in this browser: favorites, shopping list, and cooking progress */
const STORE="recipebox.v1", HOUR=3600e3;
let fav=[], plan=[], got={}, cookAt=0, notes={}, made={}, ratings={}, have=new Set(), haveInit=false, week={}, brands=[], hidden=[], sortBy="", photos={}, lastPick=null, extras=[], servs={};
const okId=id=>RECIPES.some(r=>r.id===id);
// how it went after cooking: recipe id → one of these
const RATES=[["no","Not again"],["good","Good"],["love","Loved it ♥"]], okRate=v=>RATES.some(x=>x[0]===v);
const rateTxt=id=>(RATES.find(x=>x[0]===ratings[id])||[,""])[1];
const loved=r=>ratings[r.id]==="love"?`<span class="loved"><span aria-hidden="true">♥</span> Loved it</span>`:""; // a quiet line on recipe rows
const lovedTag=r=>ratings[r.id]==="love"?`<span class="lovedtag"><span aria-hidden="true">♥</span> Loved</span> · `:""; // the same, sharing the row's one line of details
// ratings keep their own key here too: an older copy of the page rewrites recipebox.v1 without them
const RSTORE="recipebox.ratings";
// ingredient keys an older copy saved under a different name (pantry items and shopping-list ticks), so nothing ticked disappears
const MOVED={"bone-in":"bone-in chicken thighs","bone-in|ct":"bone-in chicken thighs|wt"};
// the saved things that follow the person between devices
function applySaved(s){
  const ok=okId;
  notes={}; made={}; ratings={}; week={};
  extras=Array.isArray(s.extras)?s.extras.filter(x=>x&&typeof x.id==="string"&&/^[a-z0-9]{1,24}$/.test(x.id)&&typeof x.txt==="string"):[];
  if(Array.isArray(s.fav)) fav=s.fav.filter(ok);
    if(Array.isArray(s.plan)) plan=s.plan.filter(p=>p&&ok(p.id)&&p.serv>=1).map(p=>({...p,serv:Math.min(p.serv,planMax(RECIPES.find(r=>r.id===p.id)))}));
    if(s.got&&typeof s.got==="object") got=Object.fromEntries(Object.entries(s.got).map(([k,v])=>[MOVED[k]||k,v]));
    if(s.notes&&typeof s.notes==="object") for(const k in s.notes) if(ok(k)&&typeof s.notes[k]==="string") notes[k]=s.notes[k];
    if(s.made&&typeof s.made==="object") for(const k in s.made) if(ok(k)&&Array.isArray(s.made[k])) made[k]=s.made[k].filter(n=>typeof n==="number").slice(-20);
    if(isObj(s.ratings)) for(const k in s.ratings) if(ok(k)&&okRate(s.ratings[k])) ratings[k]=s.ratings[k];
    // pantry items saved under an older name ("kosher salt", "8-inch flour tortillas") come back as the one item they are now
    if(Array.isArray(s.have)) have=new Set(s.have.filter(x=>typeof x==="string").map(x=>MOVED[x]||x).map(itemOf));
    haveInit=!!s.haveInit;
    if(Array.isArray(s.hidden)) hidden=s.hidden.filter(ok);
    if(Array.isArray(s.brands)) brands=s.brands.filter(x=>x&&typeof x.i==="string"&&typeof x.b==="string"&&typeof x.t==="number");
    if(s.week&&typeof s.week==="object"){
      const today=dkey(new Date());
      for(const k in s.week) if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&k>=today&&Array.isArray(s.week[k])){ const ids=s.week[k].filter(ok); if(ids.length) week[k]=ids; }
    }
}
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(STORE)||"{}"), ok=okId;
    let rt={}; try{ rt=JSON.parse(localStorage.getItem(RSTORE)||"{}"); }catch(e){}
    applySaved({...s,ratings:rt});
    if(s.cookAt&&Date.now()-s.cookAt<12*HOUR){
      cookAt=s.cookAt;
      if(s.checked&&typeof s.checked==="object") Object.assign(checked,s.checked);
      if(isObj(s.servs)) for(const k in s.servs) if(ok(k)&&s.servs[k]>=1) servs[k]=Math.round(s.servs[k]);
      const st=s.timers&&typeof s.timers==="object"?s.timers:{};
      for(const k in st){
        const T=st[k];
        if(!T||!ok(T.rid)||typeof T.total!=="number") continue;
        if((T.running||T.ringing)&&T.end&&Date.now()-T.end>30*60e3) continue; // finished long ago
        timers[k]=T;
      }
    }
  }catch(e){}
}
const PSTORE="recipebox.photos", PUNSENT="recipebox.photos.unsent";
let photoDirty={}; // photos added, swapped or removed here that the account doesn't have yet
// a photo is only ever a base64 image made by this page, so nothing else can reach the markup
const okPhoto=v=>typeof v==="string"&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(v);
function loadPhotos(){
  try{ const p=JSON.parse(localStorage.getItem(PSTORE)||"{}"); for(const k in p) if(RECIPES.some(r=>r.id===k)&&okPhoto(p[k])) photos[k]=p[k]; }catch(e){}
  try{ const d=JSON.parse(localStorage.getItem(PUNSENT)||"{}"); for(const k in d) if(okId(k)) photoDirty[k]=1; }catch(e){}
}
function markPhoto(id,on){ if(on) photoDirty[id]=1; else delete photoDirty[id]; try{ localStorage.setItem(PUNSENT,JSON.stringify(photoDirty)); }catch(e){} }
function savePhotos(){ try{ localStorage.setItem(PSTORE,JSON.stringify(photos)); return true; }catch(e){ return false; } }
const photoURLs={}; // id -> {d: the data URL it was made from, u: a blob URL}
function photoURL(id){
  const d=photos[id]; if(!d) return "";
  const c=photoURLs[id]; if(c&&c.d===d) return c.u;
  try{ const [h,b]=d.split(","), bin=atob(b), a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i);
    const u=URL.createObjectURL(new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||"image/jpeg"}));
    if(c) try{ URL.revokeObjectURL(c.u); }catch(e){}
    photoURLs[id]={d,u}; return u; }catch(e){ return d; }
}
function badgeHTML(r){ return `<span class="badge ${r.kind}" aria-hidden="true">${photos[r.id]?`<img src="${photoURL(r.id)}" alt="" loading="lazy" decoding="async">`:(ICONS[r.id]||"🍽️")}</span>`; }
function saveLocal(){
  const tm={};
  for(const k in timers){ const T=timers[k]; if(T.running||T.ringing||T.left<T.total) tm[k]=T; }
  const write=()=>{
    localStorage.setItem(STORE,JSON.stringify({fav,plan,got,cookAt,checked,timers:tm,notes,made,have:[...have],haveInit,week,brands,hidden,extras,servs}));
    localStorage.setItem(RSTORE,JSON.stringify(ratings));
  };
  // photos can fill this browser's storage. Once the account holds them they're only a copy here, so the lists come first
  try{ write(); }catch(e){ if(cloud&&!Object.keys(photoDirty).length) try{ localStorage.removeItem(PSTORE); write(); }catch(e2){} }
}
// favorites, list items, notes and planned days for recipes a newer copy of the page added: this copy can't show
// them, but it must not erase them from the account or the shared kitchen either
function keepUnknown(cur,b){
  if(!b) return cur;
  for(const f of ["favs","removed","list","notes","made","ratings"]) for(const k in b[f]||{}) if(!okId(k)&&!(k in cur[f])) cur[f][k]=clone(b[f][k]);
  const today=dkey(new Date());
  for(const d in b.days||{}) if(d>=today) for(const id in b.days[d]) if(!okId(id)) (cur.days[d]=cur.days[d]||{})[id]=b.days[d][id];
  return cur;
}
// changes the account hasn't confirmed yet stay in this browser too, so closing the page or losing signal doesn't lose them
const USTORE="recipebox.unsent";
function saveUnsent(){
  try{ const u=merge(clone(inflight)||{},outbox); if(Object.keys(u).length) localStorage.setItem(USTORE,JSON.stringify(u)); else localStorage.removeItem(USTORE); }catch(e){}
}
function loadUnsent(){ try{ const u=JSON.parse(localStorage.getItem(USTORE)||"null"); if(isObj(u)) outbox=u; }catch(e){} }
// emptying a day clears each meal on its own, so a meal the other phone just planned for that day survives
function perMeal(p,b){
  const today=dkey(new Date());
  for(const d in p.days||{}) if(p.days[d]===null&&d>=today&&isObj(b.days&&b.days[d])) p.days[d]=Object.fromEntries(Object.keys(b.days[d]).map(id=>[id,null]));
  return p;
}
function save(){
  if(base){
    const cur=keepUnknown(docOf(savedState()),base), p=diff(base,cur);
    if(p){ merge(outbox,perMeal(p,base)); base=cur; saveUnsent(); scheduleFlush(); }
  }
  saveLocal();
  clearTimeout(badgeT); badgeT=setTimeout(badge,80); // every saved change can move the count on the Shopping tab
}

/* account saving: favorites, notes, lists and photos live in the viewer's Claude account,
   or in a shared kitchen everyone invited to edit the recipe box uses together.
   Each change goes out as a small merge holding only what changed, so two phones editing at
   the same time never erase each other's changes. This browser's storage stays as the fallback. */
let cloud=null, docOff=null, cloudDb=null, cloudUid=null, ownerView=false, armedK=false, photoChain=Promise.resolve();
let base=null, rawDoc=null, outbox={}, inflight=null, sending=false, flushT=null, firstPending=0, docV=0, fails=0, pendingRefresh=false;
let cloudStop=false, starting=false, needRetry=false, retryT=null, retryN=0, badgeT=null;
// errors that won't fix themselves by trying again while this page is open
const GONE=["invalid_argument","revoked","not_granted","capability_disabled","capability_removed","transform_error"];
const RETRY_MSG="Couldn't reach your account just now. Your changes are safe on this device and will save when the connection is back.",
  VIEW_ONLY="You can see the shared kitchen, but your changes only stay on this device. Ask the owner to invite you as an Editor from the Share menu.";
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
// a copy saved on an earlier visit, or a gap in the connection: it can't prove something isn't there
const unconfirmed=s=>!!(s&&s.metadata&&s.metadata.fromCache);
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
// field names keep to plain characters, so keys like "olive or canola oil" or "x:abc" are stored safely
const ENC=s=>encodeURIComponent(s).replace(/[.!~*'()]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%/g,"~");
const DEC=s=>{ try{ return decodeURIComponent(s.replace(/~/g,"%")); }catch(e){ return s; } };
const savedState=()=>({fav,plan,got,notes,made,ratings,have:[...have],haveInit,week,brands,hidden,extras});
// the saved document keeps every list as a map, so each favorite, list item, note or planned meal is its own field.
// The maps use new field names, so an older copy of the page that still saves whole lists can't collide with them.
const V1F=["fav","hidden","have","got","plan","week","brands","extras","at"], V2F=["favs","removed","pantry","ticked","list","days","brandMap","items","ratings"];
function docOf(s){
  const m={v:2,favs:{},removed:{},pantry:{},haveInit:!!s.haveInit,ticked:{},list:{},days:{},notes:{},made:{},ratings:{},brandMap:{},items:{}};
  const list=a=>Array.isArray(a)?a:[], map=o=>isObj(o)?o:{};
  for(const id of list(s.fav)) if(typeof id==="string") m.favs[id]=true;
  for(const id of list(s.hidden)) if(typeof id==="string") m.removed[id]=true;
  for(const k of list(s.have)) if(typeof k==="string") m.pantry[ENC(k)]=true;
  for(const k in map(s.got)) if(s.got[k]) m.ticked[ENC(k)]=typeof s.got[k]==="number"?s.got[k]:true; // a number is the amount the list showed when ticked
  list(s.plan).forEach((p,i)=>{ if(p&&typeof p.id==="string") m.list[p.id]={serv:+p.serv||1,at:+p.at||i+1}; });
  for(const k in map(s.week)){ const ids=list(s.week[k]).filter(x=>typeof x==="string"); if(ids.length) m.days[k]=Object.fromEntries(ids.map((id,i)=>[id,i+1])); }
  for(const k in map(s.notes)) if(typeof s.notes[k]==="string"&&s.notes[k]) m.notes[k]=s.notes[k];
  for(const k in map(s.made)){ const ts=list(s.made[k]).filter(n=>typeof n==="number"); if(ts.length) m.made[k]=ts; }
  for(const k in map(s.ratings)) if(okRate(s.ratings[k])) m.ratings[k]=s.ratings[k];
  for(const b of list(s.brands)) if(b&&typeof b.i==="string"&&typeof b.b==="string") m.brandMap[ENC((b.i+"|"+b.b).toLowerCase())]={i:b.i,b:b.b,t:+b.t||0};
  for(const x of list(s.extras)) if(x&&typeof x.id==="string"&&typeof x.txt==="string") m.items[ENC(x.id)]={txt:x.txt};
  return m;
}
const live=o=>isObj(o)?Object.keys(o).filter(k=>o[k]!==null&&o[k]!==undefined&&o[k]!==false):[];
function stateOf(m){ // a saved document in map shape → the lists the app works with
  const day=v=>isObj(v)?live(v).sort((a,b)=>v[a]-v[b]||a.localeCompare(b)):Array.isArray(v)?v:[];
  return {
    fav:live(m.favs), hidden:live(m.removed), have:live(m.pantry).map(DEC), haveInit:!!m.haveInit,
    got:Object.fromEntries(live(m.ticked).map(k=>[DEC(k),typeof m.ticked[k]==="number"?m.ticked[k]:true])),
    plan:live(m.list).filter(id=>isObj(m.list[id])).map(id=>({id,serv:Math.round(+m.list[id].serv)||1,at:+m.list[id].at||0})).sort((a,b)=>a.at-b.at),
    week:Object.fromEntries(live(m.days).map(k=>[k,day(m.days[k])]).filter(([,ids])=>ids.length)),
    notes:Object.fromEntries(live(m.notes).filter(k=>typeof m.notes[k]==="string").map(k=>[k,m.notes[k]])),
    made:Object.fromEntries(live(m.made).filter(k=>Array.isArray(m.made[k])).map(k=>[k,m.made[k]])),
    ratings:Object.fromEntries(live(m.ratings).filter(k=>okRate(m.ratings[k])).map(k=>[k,m.ratings[k]])),
    brands:live(m.brandMap).filter(k=>isObj(m.brandMap[k])).map(k=>({...m.brandMap[k]})), // copies, so "Rechecked" shows up as a change
    extras:live(m.items).sort().filter(k=>isObj(m.items[k])).map(k=>({id:DEC(k),txt:String(m.items[k].txt||"")}))
  };
}
// older versions saved whole lists: read either shape, drop cleared entries, and keep any new-style
// changes that landed on top of an old-style save
const normDoc=d=>{
  if(!d) return docOf({});
  if(d.v===2) return docOf(stateOf(d));
  const v2=Object.fromEntries(Object.entries(d).filter(([k])=>V2F.includes(k)&&isObj(d[k])));
  return docOf(stateOf(patched(docOf(d),v2)));
};
function diff(a,b){ // the smallest merge that turns a into b; null clears a field
  const p={}; let n=0;
  for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){
    const x=a?a[k]:undefined, y=b?b[k]:undefined;
    if(isObj(x)&&isObj(y)){ const s=diff(x,y); if(s){ p[k]=s; n++; } }
    else if(JSON.stringify(x)!==JSON.stringify(y)){ p[k]=y===undefined?null:clone(y); n++; }
  }
  return n?p:null;
}
function merge(t,p){ for(const k in p){ if(isObj(p[k])&&isObj(t[k])) merge(t[k],p[k]); else t[k]=clone(p[k]); } return t; }
function patched(d,p){ const o=clone(d)||{}; (function ap(t,q){ for(const k in q){ if(q[k]===null) delete t[k]; else if(isObj(q[k])&&isObj(t[k])) ap(t[k],q[k]); else t[k]=clone(q[k]); } })(o,p); return o; }
// stops talking to the account. What it hasn't confirmed stays queued, so it goes out the next time there is one
function dropCloud(){ cloud=null; rawDoc=null; if(docOff){ docOff(); docOff=null; } if(inflight) outbox=merge(inflight,outbox); inflight=null; sending=false; clearTimeout(flushT); flushT=null; firstPending=0; fails=0; saveUnsent(); }
function scheduleFlush(){
  if(!cloud||cloud.gone) return;
  const now=Date.now(); if(!firstPending) firstPending=now;
  clearTimeout(flushT); flushT=setTimeout(flush,Math.max(0,Math.min(600,firstPending+2500-now)));
}
// one write at a time: changes made while a write is out wait in the outbox and go together next
function flush(){
  flushT=null;
  const c=cloud; if(!c||c.gone||sending) return;
  // patch: the normal small merge. create: the first save to an account. migrate: the first save over an
  // older whole-list document, written as one merge so two phones migrating at once still keep each other's changes
  const mode=docV===2?"patch":docV===1?"migrate":"create", full=mode!=="patch";
  if(!full&&!Object.keys(outbox).length){ firstPending=0; return; }
  const patch=outbox; outbox={}; firstPending=0; sending=true; inflight=patch;
  let body=patch;
  if(mode==="create") body=clone(base);
  if(mode==="migrate"){ body=merge(clone(base),patch); for(const f of V1F) body[f]=null; for(const f of ["notes","made"]) for(const k of live(rawDoc&&rawDoc[f])) if(!(k in body[f])) body[f][k]=null; }
  (mode==="create"?c.ref.set(body):c.ref.update(body)).then(()=>{
    if(cloud!==c) return;
    if(full) docV=2;
    if(fails){ fails=0; setSync(true); }
  },async e=>{
    if(cloud!==c) return;
    const code=e&&e.code;
    if(code==="invalid_argument"&&!full){
      const s=await c.ref.get().catch(()=>null);
      if(cloud!==c) return;
      if(s&&!s.exists){ // the document is gone: a shared kitchen that was just turned off, or a fresh account
        outbox=merge(patch,outbox);
        if(c.shared) c.gone=true; else docV=0;
        return;
      }
    }
    if(GONE.includes(code)){
      const shared=c.shared; dropCloud(); cloudStop=true;
      setSync(false,shared?VIEW_ONLY:"");
      return;
    }
    outbox=merge(patch,outbox); // keep the change: the older part first, newer changes on top
    if(code==="quota_exceeded"){ setSync(true,"The storage for this recipe box is full. Remove a few photos to free space."); flushT=setTimeout(flush,60000); return; }
    fails++;
    if(fails>=3) setSync(true,"Couldn't reach your account just now. Your changes are safe on this device and will save when the connection is back.");
    flushT=setTimeout(flush,Math.min(30000,1500*2**Math.min(fails,4))+Math.random()*1000);
  }).finally(()=>{
    if(cloud!==c) return;
    sending=false; inflight=null; saveUnsent();
    if(!flushT&&Object.keys(outbox).length) scheduleFlush();
  });
}
function applyRemote(d){ // d: the stored document, or null when there isn't one yet
  docV=d&&d.v===2?2:d?1:0; rawDoc=d||null;
  let m=normDoc(d);
  if(inflight) m=patched(m,inflight);
  if(Object.keys(outbox).length){ m=patched(m,outbox); if(!flushT&&!sending) scheduleFlush(); }
  m=normDoc(m);
  const before=JSON.stringify(docOf(savedState()));
  base=m; applySaved(stateOf(m)); saveLocal();
  return JSON.stringify(docOf(savedState()))!==before;
}
function setSync(on,msg){
  const el=document.getElementById("sync-status"); if(!el) return;
  el.textContent=msg||(!on?"Saved on this phone. Use Back up below to keep a copy or move your saves to another phone."
    :cloud&&cloud.shared?"✓ Saving to the shared kitchen. Everyone you've invited to edit sees the same list, plan, favorites and notes."
    :"✓ Saving to your Claude account. Favorites, notes, lists, photos and safe brands follow you to any device where you're signed in.");
}
const typing=()=>{ const a=document.activeElement; return !!a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=="checkbox"; };
function refreshView(){ document.getElementById("d-mynote").dataset.rid=""; if(view==="cook") return; keepPlace(()=>show(view,true)); }
// someone else's change arrived: redraw now, or once the person finishes typing so nothing they type is lost
const later=()=>{ if(typing()) pendingRefresh=true; else refreshView(); };
document.addEventListener("focusout",()=>setTimeout(()=>{ if(pendingRefresh&&!typing()){ pendingRefresh=false; refreshView(); } },0));
function watchDoc(ref,shared){
  if(docOff) docOff();
  docOff=ref.onSnapshot(s=>{
    if(!cloud||cloud.ref!==ref) return;
    if(!s.exists){
      if(shared&&!unconfirmed(s)){ if(docOff){ docOff(); docOff=null; } goPrivate().then(()=>{ setSync(true); renderHousehold(); refreshView(); }).catch(cloudLost); }
      return;
    }
    if(applyRemote(s.data())) later();
  },e=>{ const code=e&&e.code; if(GONE.includes(code)) return; setTimeout(()=>{ if(cloud&&cloud.ref===ref) watchDoc(ref,shared); },code==="resource_exhausted"?30000:3000); });
}
async function readPhotos(col){
  const ph={}, snap=await col.get();
  for(const d of snap.docs){ const v=d.data()||{}; if(d.id.startsWith("photo-")&&okPhoto(v.src)) ph[d.id.slice(6)]=v.src; }
  return ph;
}
function usePhotos(ph,col,sure=true){ // sure: this list came from the server, so anything missing from it really is missing
  const SK="recipebox.photos@"+(cloud&&cloud.shared?"kitchen":"mine:"+cloudUid); let was=[]; try{ was=JSON.parse(localStorage.getItem(SK)||"[]"); }catch(e){}
  if(sure){ // a photo this phone saw in this account last time and that is gone now was removed on another phone: don't upload it again
    for(const k of was) if(!ph[k]&&!photoDirty[k]) delete photos[k];
    try{ localStorage.setItem(SK,JSON.stringify(Object.keys(ph))); }catch(e){}
  }
  for(const k in ph) if(okId(k)&&!photoDirty[k]) photos[k]=ph[k];
  savePhotos();
  for(const k in photoDirty) pushPhoto(k); // added, swapped or removed here while the account couldn't be reached
  if(sure) for(const k in photos) if(!ph[k]&&!photoDirty[k]){ const src=photos[k]; photoChain=photoChain.then(()=>col.doc("photo-"+k).set({src})).catch(()=>{}); }
}
function pushPhoto(id){
  markPhoto(id,true);
  if(!cloud) return;
  const p=cloud.photos.doc("photo-"+id), src=photos[id];
  photoChain=photoChain.then(()=>src?p.set({src}):p.delete()).then(()=>{ if(photos[id]===src) markPhoto(id,false); }).catch(e=>{ if(e&&e.code==="quota_exceeded") setSync(true,"The storage for this recipe box is full. Remove a few photos to free space."); });
}
async function goPrivate(){
  const col=cloudDb.collection("data/users/"+cloudUid), snap=await col.get();
  let st=null; const ph={};
  for(const d of snap.docs){ const v=d.data()||{}; if(d.id==="state") st=v; else if(d.id.startsWith("photo-")&&okPhoto(v.src)) ph[d.id.slice(6)]=v.src; }
  // "nothing saved yet" has to come from the server: the first save writes the whole document
  if(!st&&unconfirmed(snap)) throw new Error("account not confirmed");
  const ref=col.doc("state");
  dropCloud(); cloud={ref,photos:col,shared:false};
  if(st) applyRemote(st); else { docV=0; base=docOf({}); }
  usePhotos(ph,col,!unconfirmed(snap)); save();
  watchDoc(ref,false);
}
async function goShared(snap){
  const ref=cloudDb.doc("kitchen/main"), col=cloudDb.collection("kitchen/main/photos");
  dropCloud(); cloud={ref,photos:col,shared:true};
  applyRemote(snap.data()||null);
  usePhotos(await readPhotos(col),col);
  watchDoc(ref,true);
}
async function startKitchen(){            // owner turns sharing on: the kitchen starts as a copy of their own saved things
  const ref=cloudDb.doc("kitchen/main"), col=cloudDb.collection("kitchen/main/photos");
  const was=await ref.get();              // one already there (turned on from another phone) gets joined, never written over
  if(was.exists) return goShared(was);
  if(unconfirmed(was)) throw new Error("kitchen not confirmed");
  const s0=keepUnknown(docOf(savedState()),base);
  await ref.set(s0);
  for(const k in photos) await col.doc("photo-"+k).set({src:photos[k]});
  const snap=await ref.get();
  outbox=diff(s0,keepUnknown(docOf(savedState()),base))||{}; // anything changed while the copy was going up
  await goShared(snap);
}
async function stopKitchen(){             // owner turns sharing off: keep everything in their own account
  const priv=cloudDb.collection("data/users/"+cloudUid), kcol=cloudDb.collection("kitchen/main/photos"), ref=priv.doc("state");
  const b0=base; dropCloud();
  const s0=keepUnknown(docOf(savedState()),b0);
  await ref.set(s0);
  outbox={}; saveUnsent();                // that write held everything
  for(const k in photos) await priv.doc("photo-"+k).set({src:photos[k]});
  for(const d of (await kcol.get()).docs) await kcol.doc(d.id).delete();
  await cloudDb.doc("kitchen/main").delete();
  cloud={ref,photos:priv,shared:false}; docV=2; base=s0;
  save(); watchDoc(ref,false);
}
function renderHousehold(){
  const el=document.getElementById("household"); if(!el) return;
  const shared=cloud&&cloud.shared;
  el.hidden=!(shared||(cloud&&ownerView));
  if(el.hidden) return;
  el.innerHTML=shared
    ?`<h3>🏠 Shared kitchen is on</h3><p class="footnote">Your shopping list, week plan, favorites, notes, photos, safe brands and pantry are shared with everyone invited to edit this recipe box, and changes show up on each other's phones.</p>`+
      (ownerView?`<button class="act" id="k-stop">${armedK?"Tap again to stop sharing":"Stop sharing"}</button>`:"")
    :`<h3>🏠 Share with her</h3><p class="footnote">Turn on a shared kitchen so you both see and edit the same shopping list, week plan, favorites and notes from your own phones. After turning it on, invite her from the Share menu as an Editor.</p><button class="act primary" id="k-start">Turn on shared kitchen</button>`;
}
// this browser's saved things belong to whoever last signed in here. Older copies never recorded that, so an unmarked browser stays with whoever opens it next
function claimLocal(uid){
  let was=null; try{ was=localStorage.getItem(OSTORE); }catch(e){}
  if(was&&was!==uid) forgetLocal();
  try{ localStorage.setItem(OSTORE,uid); }catch(e){}
}
// someone else signed in on this browser: their account starts from what it holds, not from the last person's lists and photos
function forgetLocal(){
  fav=[]; plan=[]; got={}; notes={}; made={}; ratings={}; have=new Set(); haveInit=false; week={}; brands=[]; hidden=[]; extras=[]; photos={}; photoDirty={};
  setMe({}); base=docOf(savedState()); outbox={}; saveUnsent(); saveLocal(); savePhotos();
  try{ localStorage.removeItem(PUNSENT); localStorage.removeItem(MSTORE); }catch(e){}
  refreshView();
}
function cloudLost(e){
  dropCloud();
  if(GONE.includes(e&&e.code)){ cloudStop=true; setSync(false); }
  else { setSync(false,RETRY_MSG); needRetry=true; retryCloud(); }
  renderHousehold();
}
function retryCloud(){
  if(retryT||!needRetry) return;
  retryT=setTimeout(()=>{ retryT=null; startCloud(); },Math.min(60000,3000*2**Math.min(retryN++,5))+Math.random()*1000);
}
async function startCloudInner(){
  try{
    if(!window.claude||!window.claude.use) return;
    window.claude.use("sample").then(s=>{ if(s){ sampler=s; const a=document.getElementById("d-ask"); if(a) a.hidden=false; const at=document.getElementById("d-asktool"); if(at) at.hidden=false; if(view==="detail") renderNutri(); if(view==="swaps") renderSwaps(); } }).catch(()=>{});
    const [db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);
    if(!db||!user) return;
    const uid=await user.id(); if(!uid) return;
    cloudDb=db; cloudUid=uid; ownerView=await user.isOwner().catch(()=>false);
    claimLocal(uid);
    loadMeCloud();
    // "no shared kitchen" has to come from the server. A failed or unconfirmed read says nothing, and treating it as
    // none would split the household onto private lists, or let the owner start a new kitchen over the real one
    const k=await db.doc("kitchen/main").get();
    if(k.exists){
      await goShared(k);
      if(await user.can("data.write")===false){ dropCloud(); cloudStop=true; setSync(false,VIEW_ONLY); renderHousehold(); refreshView(); return; }
    } else if(unconfirmed(k)) throw new Error("kitchen not confirmed");
    else await goPrivate();
    if(!cloud) return;
    setSync(true); renderHousehold(); refreshView();
  }catch(e){ cloudLost(e); }
}

async function startCloud(){
  if(starting||cloud||cloudStop) return;
  starting=true; needRetry=false; clearTimeout(retryT); retryT=null;
  const slow=setTimeout(()=>{ if(!cloud) setSync(false,RETRY_MSG); },10000); // a network that holds requests may never answer at all
  try{ await startCloudInner(); }finally{ clearTimeout(slow); starting=false; }
  if(cloud) retryN=0;
  if(!document.getElementById("sync-status").textContent) setSync(!!cloud);
}
// signal back or the page in front again: send what's waiting, or try the account again if it never answered
function sendNow(){ if(!cloud||cloud.gone||sending||!Object.keys(outbox).length) return; clearTimeout(flushT); flush(); }
function wakeCloud(){
  if(cloud){ sendNow(); return; }
  if(needRetry&&!starting){ clearTimeout(retryT); retryT=null; startCloud(); }
}
window.addEventListener("online",wakeCloud);
window.addEventListener("pagehide",sendNow);
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") wakeCloud(); else sendNow(); });

/* the calorie goal is personal: it lives in each person's own account (or this browser), never in the shared kitchen */
const MSTORE="recipebox.me", OSTORE="recipebox.owner";
let me={goal:0,pgoal:0,show:true,look:"classic",por:{}}, meRef=null, goalEdit=false, goalMsg="";
function setMe(d){ d=isObj(d)?d:{}; const por={}; if(isObj(d.por)) for(const k in d.por){ const v=Math.round(+d.por[k]*2)/2; if(v>=.5&&v<=4&&v!==1) por[k]=v; }
  me={goal:Math.round(+d.goal)||0,pgoal:Math.round(+d.pgoal)||0,show:d.show!==false,look:LOOKS.some(l=>l.id===d.look)?d.look:"classic",por}; applyLook(); }
// how many servings she usually eats of a recipe (personal, like the goal); 1 unless changed on the recipe page
const por=id=>me.por&&me.por[id]||1;
const porTxt=x=>fmt(x)+(x===1?" serving":" servings");
function loadMe(){ try{ setMe(JSON.parse(localStorage.getItem(MSTORE)||"{}")); }catch(e){} }
function saveMe(){
  try{ localStorage.setItem(MSTORE,JSON.stringify(me)); }catch(e){}
  const r=meRef; if(!r) return;
  // if this account can read its own space but not write to it, keep the goal on this device and say so
  r.set({goal:me.goal,pgoal:me.pgoal,show:me.show,look:me.look,por:me.por||{}}).catch(e=>{ const code=e&&e.code;
    if(meRef===r&&GONE.includes(code)){ meRef=null; if(view==="plan"&&!goalEdit) renderGoal(); } });
}
async function loadMeCloud(){
  const ref=cloudDb.collection("data/users/"+cloudUid).doc("me"), s=await ref.get().catch(()=>null);
  if(!s) return;
  meRef=ref;
  if(s.exists){
    // an account saved before looks existed keeps the look picked on this phone
    const d={...(s.data()||{})}, keep=d.look===undefined&&me.look!=="classic"; if(keep) d.look=me.look;
    setMe(d); try{ localStorage.setItem(MSTORE,JSON.stringify(me)); }catch(e){}
    if(keep) saveMe();
  }
  else if(me.goal||!me.show||me.look!=="classic") saveMe();
  later();
}

