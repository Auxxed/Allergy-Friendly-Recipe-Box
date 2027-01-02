/* Local storage for favorites, shopping list, week plan, notes, ratings, photos, and personal preferences */
const STORE="recipebox.v1", RSTORE="recipebox.ratings", PSTORE="recipebox.photos", MSTORE="recipebox.me", HOUR=3600e3;
let fav=[], plan=[], got={}, cookAt=0, notes={}, made={}, ratings={}, have=new Set(), haveInit=false, haveAt={}, customFresh=[], week={}, brands=[], hidden=[], sortBy="", photos={}, lastPick=null, extras=[], servs={}, panPick={};
let badgeT=null;

const okId=id=>!!recipeById(id);
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));

// how it went after cooking: recipe id -> one of these
const RATES=[["no","Not again"],["good","Good"],["love","Loved it ♥"]], okRate=v=>RATES.some(x=>x[0]===v);
const rateTxt=id=>(RATES.find(x=>x[0]===ratings[id])||[,""])[1];
const loved=r=>ratings[r.id]==="love"?`<span class="loved"><span aria-hidden="true">♥</span> Loved it</span>`:"";
const lovedTag=r=>ratings[r.id]==="love"?`<span class="lovedtag"><span aria-hidden="true">♥</span> Loved</span> · `:"";

// ingredient keys an older copy saved under a different name (pantry items and shopping-list ticks)
const MOVED={
  "bone-in":"bone-in chicken thighs","bone-in|ct":"bone-in chicken thighs|wt",
  "parsley leaves":"parsley","yellow onions":"onion","mild curry powder":"curry powder",
  "red or white onion":"onion","sirloin or ribeye steak":"ribeye steak","ribeye or sirloin steak":"ribeye steak","beef chuck roast or flank steak":"beef chuck"
};

function applySaved(s){
  const ok=okId;
  notes={}; made={}; ratings={}; week={};
  extras=Array.isArray(s.extras)?s.extras.filter(x=>x&&typeof x.id==="string"&&/^[a-z0-9]{1,24}$/.test(x.id)&&typeof x.txt==="string"):[];
  if(Array.isArray(s.fav)) fav=s.fav.filter(ok);
  if(Array.isArray(s.plan)) plan=s.plan.filter(p=>p&&ok(p.id)&&p.serv>=1).map(p=>({...p,serv:Math.min(p.serv,planMax(recipeById(p.id)))}));
  if(s.got&&typeof s.got==="object") got=Object.fromEntries(Object.entries(s.got).map(([k,v])=>[MOVED[k]||k,v]));
  if(s.notes&&typeof s.notes==="object") for(const k in s.notes) if(ok(k)&&typeof s.notes[k]==="string") notes[k]=s.notes[k];
  if(s.made&&typeof s.made==="object") for(const k in s.made) if(ok(k)&&Array.isArray(s.made[k])) made[k]=s.made[k].filter(n=>typeof n==="number").slice(-20);
  if(isObj(s.ratings)) for(const k in s.ratings) if(ok(k)&&okRate(s.ratings[k])) ratings[k]=s.ratings[k];
  if(Array.isArray(s.have)) have=new Set(s.have.filter(x=>typeof x==="string").map(x=>MOVED[x]||x).map(itemOf));
  haveInit=!!s.haveInit;
  haveAt={};
  if(isObj(s.haveAt)) for(const rawK in s.haveAt){
    const k=itemOf(MOVED[rawK]||rawK), v=s.haveAt[rawK];
    if(!have.has(k)||!isObj(v)||typeof v.t!=="number") continue;
    const rec={t:v.t};
    if(typeof v.d==="number"&&v.d>=1&&v.d<=60) rec.d=Math.round(v.d);
    if(v.f) rec.f=1;
    haveAt[k]=rec;
  }
  if(typeof SHELF!=="undefined"){ const now=Date.now(); for(const k of have) if(SHELF[k]&&!haveAt[k]) haveAt[k]={t:now}; }
  customFresh=Array.isArray(s.customFresh)?s.customFresh.filter(x=>x&&typeof x.id==="string"&&/^[a-z0-9]{1,24}$/.test(x.id)&&typeof x.name==="string"&&x.name.trim()&&typeof x.t==="number").slice(0,30).map(x=>({id:x.id,name:x.name.trim().slice(0,40),t:x.t,d:Math.max(1,Math.min(60,Math.round(+x.d)||3)),...(x.f?{f:1}:{})})):[];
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
      if(isObj(s.panPick)) for(const k in s.panPick) if(ok(k)&&typeof s.panPick[k]==="string") panPick[k]=s.panPick[k];
      const st=s.timers&&typeof s.timers==="object"?s.timers:{};
      for(const k in st){
        const T=st[k];
        if(!T||(!T.custom&&!ok(T.rid))||typeof T.total!=="number") continue;
        if((T.running||T.ringing)&&T.end&&Date.now()-T.end>30*60e3) continue;
        timers[k]=T;
      }
    }
  }catch(e){}
}

// a photo is only ever a base64 image made by this page, so nothing else can reach the markup
const okPhoto=v=>typeof v==="string"&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(v);
function loadPhotos(){
  try{ const p=JSON.parse(localStorage.getItem(PSTORE)||"{}"); for(const k in p) if(recipeById(k)&&okPhoto(p[k])) photos[k]=p[k]; }catch(e){}
}
function savePhotos(){ try{ localStorage.setItem(PSTORE,JSON.stringify(photos)); return true; }catch(e){ return false; } }
const photoURLs={}; // id -> {d: data URL, u: blob URL}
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
  keepOn(()=>{
    localStorage.setItem(STORE,JSON.stringify({fav,plan,got,cookAt,checked,timers:tm,notes,made,have:[...have],haveInit,haveAt,customFresh,week,brands,hidden,extras,servs,panPick}));
    localStorage.setItem(RSTORE,JSON.stringify(ratings));
  });
}
// when this device won't keep a change (its storage is full), say so once, after the change's own message has had its time
let saveStuck=false;
function keepOn(write){
  try{ write(); saveStuck=false; }
  catch(e){ if(!saveStuck){ saveStuck=true; setTimeout(()=>toast("This device isn't keeping your latest changes. Its storage may be full: removing a few photos makes room.","OK",()=>{}),5200); } }
}
/* open in two tabs: take in what the other one saved, so the next save here doesn't put the old lists, notes and allergies back */
const otherSaved=new Set(); let otherT=0;
addEventListener("storage",e=>{ if(![STORE,RSTORE,PSTORE,MSTORE,"recipebox.custom","recipebox.hp","recipebox.opts","recipebox.tools"].includes(e.key)) return;
  otherSaved.add(e.key); clearTimeout(otherT); otherT=setTimeout(takeOther,60); });
function takeOther(){
  const ks=new Set(otherSaved); otherSaved.clear();
  try{
    if(ks.has("recipebox.custom")){ // before the lists, which can name these recipes
      loadCustomRecipes();
      for(const r of RECIPES.filter(r=>r.custom&&!customRecipes.some(c=>c.id===r.id))){ RECIPES.splice(RECIPES.indexOf(r),1); delete NEEDS[r.id]; delete ALL_KEYS[r.id]; }
      rebuildRecipeIndex();
      if(cur&&cur.custom){ cur=recipeById(cur.id); if(!cur&&(view==="detail"||view==="cook")) show("recipes"); }
    }
    if(ks.has(STORE)||ks.has(RSTORE)){
      const s=JSON.parse(localStorage.getItem(STORE)||"{}");
      applySaved({...s,ratings:JSON.parse(localStorage.getItem(RSTORE)||"{}")});
      servs={}; panPick={};
      if(s.cookAt&&Date.now()-s.cookAt<12*HOUR){
        if(isObj(s.servs)) for(const k in s.servs) if(okId(k)&&s.servs[k]>=1) servs[k]=Math.round(s.servs[k]);
        if(isObj(s.panPick)) for(const k in s.panPick) if(okId(k)&&typeof s.panPick[k]==="string") panPick[k]=s.panPick[k];
      }
      if(cur) serv=servs[cur.id]?Math.min(maxServ(cur),servs[cur.id]):cur.base;
    }
    if(ks.has(MSTORE)) loadMe();
    if(ks.has(PSTORE)){ photos={}; loadPhotos(); }
    if(ks.has("recipebox.hp")) hpLoad();
    if(ks.has("recipebox.opts")&&typeof loadOpts==="function") loadOpts();
    if(ks.has("recipebox.tools")&&typeof loadTools==="function") loadTools();
  }catch(e){ return; }
  redraw(); badge();
}
// draw the open page again where it is, unless someone is typing or choosing on it (the next visit draws it fresh)
function redraw(){
  const a=document.activeElement, s=[...document.querySelectorAll(".sheet")].some(x=>!x.hidden);
  if(s||goalEdit||view==="cook"||(a&&a.matches&&a.matches("input:not([type=checkbox]),textarea,select"))) return false;
  const draw={recipes:renderList,list:renderShop,pantry:renderPantry,plan:renderWeek,holiday:renderHP,detail:renderDetail,checklist:renderChecklist,guide:renderGuide,staples:renderStaples,tools:renderTools}[view];
  if(draw&&(view!=="detail"||cur)) keepPlace(draw);
  return true;
}
function save(){
  saveLocal();
  clearTimeout(badgeT); badgeT=setTimeout(badge,80);
}

/* seed/backup document shape helpers (used by standalone.js to import data/seed.js) */
const ENC=s=>encodeURIComponent(s).replace(/[.!~*'()]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%/g,"~");
const DEC=s=>{ try{ return decodeURIComponent(s.replace(/~/g,"%")); }catch(e){ return s; } };
const V2F=["favs","removed","pantry","ticked","list","days","brandMap","items","ratings"];
const live=o=>isObj(o)?Object.keys(o).filter(k=>o[k]!==null&&o[k]!==undefined&&o[k]!==false):[];
function docOf(s){
  const m={v:2,favs:{},removed:{},pantry:{},haveInit:!!s.haveInit,ticked:{},list:{},days:{},notes:{},made:{},ratings:{},brandMap:{},items:{}};
  const list=a=>Array.isArray(a)?a:[], map=o=>isObj(o)?o:{};
  for(const id of list(s.fav)) if(typeof id==="string") m.favs[id]=true;
  for(const id of list(s.hidden)) if(typeof id==="string") m.removed[id]=true;
  for(const k of list(s.have)) if(typeof k==="string") m.pantry[ENC(k)]=true;
  for(const k in map(s.got)) if(s.got[k]) m.ticked[ENC(k)]=typeof s.got[k]==="number"?s.got[k]:true;
  list(s.plan).forEach((p,i)=>{ if(p&&typeof p.id==="string") m.list[p.id]={serv:+p.serv||1,at:+p.at||i+1}; });
  for(const k in map(s.week)){ const ids=list(s.week[k]).filter(x=>typeof x==="string"); if(ids.length) m.days[k]=Object.fromEntries(ids.map((id,i)=>[id,i+1])); }
  for(const k in map(s.notes)) if(typeof s.notes[k]==="string"&&s.notes[k]) m.notes[k]=s.notes[k];
  for(const k in map(s.made)){ const ts=list(s.made[k]).filter(n=>typeof n==="number"); if(ts.length) m.made[k]=ts; }
  for(const k in map(s.ratings)) if(okRate(s.ratings[k])) m.ratings[k]=s.ratings[k];
  for(const b of list(s.brands)) if(b&&typeof b.i==="string"&&typeof b.b==="string") m.brandMap[ENC((b.i+"|"+b.b).toLowerCase())]={i:b.i,b:b.b,t:+b.t||0};
  for(const x of list(s.extras)) if(x&&typeof x.id==="string"&&typeof x.txt==="string") m.items[ENC(x.id)]={txt:x.txt};
  return m;
}
function stateOf(m){
  const day=v=>isObj(v)?live(v).sort((a,b)=>v[a]-v[b]||a.localeCompare(b)):Array.isArray(v)?v:[];
  return {
    fav:live(m.favs), hidden:live(m.removed), have:live(m.pantry).map(DEC), haveInit:!!m.haveInit,
    got:Object.fromEntries(live(m.ticked).map(k=>[DEC(k),typeof m.ticked[k]==="number"?m.ticked[k]:true])),
    plan:live(m.list).filter(id=>isObj(m.list[id])).map(id=>({id,serv:Math.round(+m.list[id].serv)||1,at:+m.list[id].at||0})).sort((a,b)=>a.at-b.at),
    week:Object.fromEntries(live(m.days).map(k=>[k,day(m.days[k])]).filter(([,ids])=>ids.length)),
    notes:Object.fromEntries(live(m.notes).filter(k=>typeof m.notes[k]==="string").map(k=>[k,m.notes[k]])),
    made:Object.fromEntries(live(m.made).filter(k=>Array.isArray(m.made[k])).map(k=>[k,m.made[k]])),
    ratings:Object.fromEntries(live(m.ratings).filter(k=>okRate(m.ratings[k])).map(k=>[k,m.ratings[k]])),
    brands:live(m.brandMap).filter(k=>isObj(m.brandMap[k])).map(k=>({...m.brandMap[k]})),
    extras:live(m.items).sort().filter(k=>isObj(m.items[k])).map(k=>({id:DEC(k),txt:String(m.items[k].txt||"")}))
  };
}
function patched(d,p){ const o=clone(d)||{}; (function ap(t,q){ for(const k in q){ if(q[k]===null) delete t[k]; else if(isObj(q[k])&&isObj(t[k])) ap(t[k],q[k]); else t[k]=clone(q[k]); } })(o,p); return o; }
const normDoc=d=>{
  if(!d) return docOf({});
  if(d.v===2) return docOf(stateOf(d));
  const v2=Object.fromEntries(Object.entries(d).filter(([k])=>V2F.includes(k)&&isObj(d[k])));
  return docOf(stateOf(patched(docOf(d),v2)));
};

/* personal preferences: calorie/protein goal, display theme (auto/light/dark), look, per-recipe portion, and custom allergy profile */
const VALID_ALLERGY_IDS=new Set(ALLERGEN_CATALOG.map(a=>a.id));
const defaultAllergy=()=>({on:[...DEFAULT_ALLERGY_IDS],custom:[],hide:true});
let me={goal:0,pgoal:0,show:true,look:"editorial",theme:"auto",unit:"us",por:{},allergy:defaultAllergy()}, goalEdit=false, goalMsg="";
let _allergyCache=new Map(), _ingHitsCache=new Map(), _actAllergensCache=null, _allergySig="", _allergyVer=0;
function allergySig(){ const a=me.allergy||defaultAllergy(); return a.on.join(",")+"|"+a.custom.join(",")+"|"+(a.hide?1:0); }
function syncAllergyCaches(){
  const sig=allergySig();
  if(sig!==_allergySig){ _allergyCache.clear(); _ingHitsCache.clear(); _actAllergensCache=null; _allergySig=sig; _allergyVer++; }
}
function clearAllergenCache(){ _allergyCache.clear(); _ingHitsCache.clear(); _actAllergensCache=null; _allergySig=""; _allergyVer++; }
// typed under "Add your own", these mean a whole built-in allergen: no recipe line says "dairy", it says butter or cheese
const WHOLE_ALLERGEN={lactose:["dairy"],"tree nut":["treenuts"],"tree nuts":["treenuts"],berries:["berries"],nightshades:["nightshade"],...Object.fromEntries(
  "egg eggs dairy milk gluten wheat peanut peanuts nut nuts soy fish shellfish sesame pea peas coconut sunflower berry mustard corn nightshade citrus pork beef cilantro".split(" ").map(w=>[w,FREE_CLEARS[w]]))};
function normAllergy(raw){
  if(!isObj(raw)) return defaultAllergy();
  const on=new Set(Array.isArray(raw.on)?raw.on.filter(id=>typeof id==="string"&&VALID_ALLERGY_IDS.has(id)):DEFAULT_ALLERGY_IDS), custom=new Set();
  // "tomatoes, onions" typed in one go is two things to avoid
  for(const x of Array.isArray(raw.custom)?raw.custom:[]) for(const w of /^half.and.half$/i.test(x)?[x]:String(x||"").split(/[,;\n]+|\s+(?:and|or|&)\s+/i)){
    const t=w.trim().slice(0,40); if(!t) continue;
    const whole=WHOLE_ALLERGEN[plain(t)]; if(whole) whole.forEach(id=>on.add(id)); else custom.add(t);
  }
  return {on:[...on],custom:[...custom].slice(0,200),hide:raw.hide!==false}; // the cap only stops a damaged save: a dropped word would be a food nobody warns about
}
function activeAllergens(){
  syncAllergyCaches();
  if(!_actAllergensCache){
    const on=new Set((me.allergy&&me.allergy.on)||[]);
    _actAllergensCache=ALLERGEN_CATALOG.filter(a=>on.has(a.id));
  }
  return _actAllergensCache;
}
function customAllergens(){ return (me.allergy&&me.allergy.custom)||[]; }
function isDefaultAllergyProfile(){
  const a=me.allergy||defaultAllergy();
  return !a.custom.length&&a.on.length===DEFAULT_ALLERGY_IDS.length&&DEFAULT_ALLERGY_IDS.every(id=>a.on.includes(id));
}
function escapeRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
const _PLAIN_NON_ASCII=/[^\x00-\x7f]/, _PLAIN_FREE_RE=/\b[a-z]+(?:-[a-z]+)?-free\b/gi;
const plain=s=>{ const t=String(s==null?"":s); return (_PLAIN_NON_ASCII.test(t)?t.normalize("NFD").replace(/[\u0300-\u036f]/g,""):t).toLowerCase().replace(/[\s-]+/g," ").trim(); };
// a food someone avoids, as a test for ingredient names already run through plain(). Accents, hyphens and one or many
// don't matter: "jalapeno" finds jalapeño, "tomatoes" finds tomato paste, "cherry" finds cherries
const AVOID_RE=new Map();
function avoidRe(term){
  if(!AVOID_RE.has(term)){
    const t=plain(term), forms=[t];
    if(/..ies$/.test(t)) for(const end of ["y","ie","i"]) forms.push(t.slice(0,-3)+end);
    else if(/[^aeiou]y$/.test(t)) forms.push(t.slice(0,-1)+"ies");
    else if(/..[^su]s$/.test(t)&&!/is$/.test(t)){ forms.push(t.slice(0,-1)); if(/(o|ch|sh|x|z|s)es$/.test(t)) forms.push(t.slice(0,-2)); }
    AVOID_RE.set(term,new RegExp("(?:^|[^a-z0-9])(?:"+forms.map(escapeRe).join("|")+")(?:s|es)?(?![a-z0-9])"));
  }
  return AVOID_RE.get(term);
}
const _EMPTY_HITS=[];
// seen: homemade parts already being looked through, so two that use each other can't loop
function allergenHitsInIngs(ings,seen=[]){
  const act=activeAllergens(), cust=customAllergens();
  if(!act.length&&!cust.length) return [];
  const hasPartFn=typeof partIdsOf==="function", hasScanFn=typeof ingredientAllergenHits==="function";
  let hits=null;
  for(let i=0,len=(ings||[]).length;i<len;i++){
    const name=String(ings[i][3]||"");
    const pids=hasPartFn?partIdsOf(name):_EMPTY_HITS;
    if(!pids.length){
      let ih=_ingHitsCache.get(name);
      if(ih===undefined){
        ih=hasScanFn?ingredientAllergenHits(name,act):[];
        if(cust.length){
          const bare=plain(name.replace(_PLAIN_FREE_RE," "));
          for(let c=0;c<cust.length;c++){
            const term=cust[c];
            if(avoidRe(term).test(bare)) ih.push({id:"custom:"+term.toLowerCase(),name:term,ing:name,reason:term});
          }
        }
        _ingHitsCache.set(name,ih.length?ih:_EMPTY_HITS);
      }
      if(ih.length){ if(!hits) hits=[]; for(let j=0;j<ih.length;j++) hits.push(ih[j]); }
      continue;
    }
    if(!hits) hits=[];
    // One scanner for the catalog (data/safety.js). A "-free" word must not hide a second allergen.
    if(hasScanFn) for(const h of ingredientAllergenHits(name,act)) hits.push(h);
    // Custom avoids: drop only the "___-free" token, never the food written after it.
    if(cust.length){
      const bare=plain(name.replace(_PLAIN_FREE_RE," "));
      for(const term of cust) if(avoidRe(term).test(bare)) hits.push({id:"custom:"+term.toLowerCase(),name:term,ing:name,reason:term});
    }
    // One of our homemade parts brings its own ingredients along: our egg-free mayo is made with milk, and its name doesn't say so.
    // "dairy-free egg-free mayo" does say which food was left out, so that one is believed.
    for(const pid of pids){
      const p=!seen.includes(pid)&&recipeById(pid); if(!p) continue;
      const without=[...name.matchAll(/\b([a-z]+(?:-[a-z]+)?)-free\b/gi)].flatMap(m=>[...(FREE_CLEARS[m[1].toLowerCase()]||[]),"custom:"+m[1].toLowerCase()]);
      for(const h of allergenHitsInIngs(p.ings,[...seen,pid])) if(!without.includes(h.id)&&!hits.some(x=>x.id===h.id&&x.ing===name)) hits.push({...h,ing:name,reason:h.name+" in our "+p.title});
    }
  }
  return hits||[];
}
function allergenHits(r){
  if(!r) return [];
  syncAllergyCaches();
  let hits=_allergyCache.get(r.id);
  if(hits!==undefined) return hits;
  hits=allergenHitsInIngs(r.ings,[r.id]);
  _allergyCache.set(r.id,hits);
  return hits;
}
function smartSwapFor(ingName,aid){
  const on=new Set((me.allergy&&me.allergy.on)||[]);
  const rules=typeof ALLERGY_SWAPS!=="undefined"?ALLERGY_SWAPS:[];
  for(const rule of rules){
    if(rule.aid!==aid||!rule.re.test(ingName)) continue;
    for(const [txt,bad] of rule.options){
      if(!bad.some(b=>on.has(b))) return txt;
    }
  }
  const cat=ALLERGEN_CATALOG.find(a=>a.id===aid);
  if(cat&&cat.s) return cat.s.split(".")[0];
  return "omit or tap “Adapt & save my safe version” for a tailored swap";
}
function ingAllergenHits(ingName){
  const hits=allergenHitsInIngs([["0000",1,"",ingName]]);
  if(!hits.length) return [];
  const seen=new Set(), out=[];
  for(const h of hits){
    if(seen.has(h.id)) continue;
    seen.add(h.id);
    out.push({...h,swap:smartSwapFor(ingName,h.id)});
  }
  return out;
}
const shown=r=>(!hidden.length||!hidden.includes(r.id))&&(!me.allergy||!me.allergy.hide||!allergenHits(r).length);
function setAllergyProfile(patch){
  me={...me,allergy:normAllergy({...(me.allergy||defaultAllergy()),...patch})};
  clearAllergenCache();
  saveMe();
  if(typeof dismissWelcome==="function") dismissWelcome();
  if(typeof updateHomeEyebrow==="function") updateHomeEyebrow();
}
function setMe(d){
  d=isObj(d)?d:{}; const por={};
  if(isObj(d.por)) for(const k in d.por){ const v=Math.round(+d.por[k]*2)/2; if(v>=.5&&v<=4&&v!==1) por[k]=v; }
  const theme=d.theme==="light"||d.theme==="dark"?d.theme:"auto";
  const unit=d.unit==="metric"?"metric":"us";
  me={goal:Math.round(+d.goal)||0,pgoal:Math.round(+d.pgoal)||0,show:d.show!==false,look:LOOKS.some(l=>l.id===d.look)?d.look:"editorial",theme,unit,por,allergy:normAllergy(d.allergy)};
  clearAllergenCache();
  applyLook();
}
const por=id=>me.por&&me.por[id]||1;
const porTxt=x=>fmt(x)+(x===1?" serving":" servings");
function loadMe(){ try{ setMe(JSON.parse(localStorage.getItem(MSTORE)||"{}")); }catch(e){} }
function saveMe(){ keepOn(()=>localStorage.setItem(MSTORE,JSON.stringify(me))); }
