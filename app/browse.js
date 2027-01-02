/* crisp inline SVG icons for detail toolbar; recipe list rows use zero-SVG CSS mask icons (styles.css) */
const SVG_CART=`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/><path d="M6 6 5 3H2"/></svg>`;
const SVG_STAR_OFF=`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 15.1 8.8 22 9.8 17 14.7 18.2 21.5 12 18.2 5.8 21.5 7 14.7 2 9.8 8.9 8.8 12 2.5"/></svg>`;
const SVG_STAR_ON=`<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 15.1 8.8 22 9.8 17 14.7 18.2 21.5 12 18.2 5.8 21.5 7 14.7 2 9.8 8.9 8.8 12 2.5"/></svg>`;
const ROW_CART_ICO=`<i class="ic ic-cart" aria-hidden="true"></i>`;

function cooked(){ cookAt=Date.now(); save(); }
const inPlan=id=>plan.some(p=>p.id===id);
function toggleFav(id){ fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id]; save(); }
function toggleCart(id,sv){
  if(inPlan(id)) plan=plan.filter(p=>p.id!==id);
  else plan.push({id,serv:sv||recipeById(id).base,at:Date.now()});
  save();
}
// the number on the Shopping tab: what's still to buy, so it counts down in the store and clears when you put things away
function leftToBuy(){ let n=extras.filter(x=>!got["x:"+x.id]).length; if(plan.length) for(const [,ls] of shopGroups()) for(const l of ls) if(!l.home&&(!got[l.id]||moreNeeded(l))) n++; return n; }
function badge(){
  const el=document.getElementById("list-count"), n=leftToBuy(); el.hidden=!n; el.textContent=n>99?"99+":n;
  const pel=document.getElementById("pantry-count");
  if(pel){ const u=typeof urgentPerishables==="function"?urgentPerishables().length:0; pel.hidden=!u; pel.textContent=u>99?"99+":u; }
}
// the shopping button on a recipe row: one tap puts the recipe on the shopping list, another takes it off
const cartLabel=(id,on,title)=>{ const t=title!==undefined?title:titleOf(id); return (on?"Take "+t+" off the shopping list":"Add "+t+" to the shopping list"); };
const cartBtn=(r,planSet,escTitle)=>{ const c=planSet?planSet.has(r.id):inPlan(r.id), et=escTitle!==undefined?escTitle:esc(r.title); return `<button class="mini cart${c?" on":""}" data-cart="${r.id}" aria-pressed="${c}" aria-label="${c?"Take "+et+" off the shopping list":"Add "+et+" to the shopping list"}">${ROW_CART_ICO}</button>`; };
// after the list changes, every cart button on screen catches up without redrawing the page (so nothing jumps)
function syncCarts(){
  if(view==="list") renderShop(); else if(view==="detail"&&cur) renderDetail(); else if(view==="staples") renderStaples();
  document.querySelectorAll(".mini.cart[data-cart]").forEach(x=>{ const on=inPlan(x.dataset.cart); x.classList.toggle("on",on); x.setAttribute("aria-pressed",String(on)); x.setAttribute("aria-label",cartLabel(x.dataset.cart,on)); });
  badge();
}

const _MIN_CACHE=new Map();
function minutes(r){
  const raw=(r&&r.time)||"";
  let v=_MIN_CACHE.get(raw);
  if(v!==undefined) return v;
  const t=String(raw).replace(/½/g,".5").replace(/¼/g,".25").replace(/¾/g,".75");
  let m=0;
  for(const x of t.matchAll(/(?:\d+(?:\.\d+)?\s*[–-]\s*)?(\d+(?:\.\d+)?)\s*days?/gi)) m+=1440*+x[1];
  if(/overnight/i.test(t)) m+=480;
  for(const x of t.matchAll(/(?:\d+(?:\.\d+)?\s*[–-]\s*)?(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)/gi)) m+=60*+x[1];
  for(const x of t.matchAll(/(?:\d+(?:\.\d+)?\s*[–-]\s*)?(\d+(?:\.\d+)?)\s*mins?/gi)) m+=+x[1];
  v=Math.round(m)||999;
  _MIN_CACHE.set(raw,v);
  return v;
}
const DATEF=[new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric"}),new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",year:"numeric"})];
function shortDate(ts){ const d=new Date(ts); return DATEF[d.getFullYear()===new Date().getFullYear()?0:1].format(d); }
// search matches titles, cuisines, sections and ingredients, ignores accents (jalapeno finds jalapeño),
// and lets a plural find the singular (potatoes finds potato)
const _NON_ASCII=/[^\x00-\x7f]/;
const fold=s=>{ const t=String(s==null?"":s); return _NON_ASCII.test(t)?t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase():t.toLowerCase(); };
// "air fryer" finds the recipes that say how to use one, in an option or a note
const cookers=r=>{ const t=[...r.steps.map(s=>s[1]),...(r.notes||[]),...(r.opts||[]).map(o=>o.n),...(r.optGroups||[]).flatMap(g=>g.opts.map(o=>o.n))].join(" ").toLowerCase(); return ["air fryer","slow cooker","pressure cooker","instant pot"].filter(w=>t.includes(w)); };
const HAY=Object.create(null), TITLE_FOLD=Object.create(null);
const titleFold=r=>TITLE_FOLD[r.id]||(TITLE_FOLD[r.id]=fold(r.title));
const hay=r=>HAY[r.id]||(HAY[r.id]=fold([r.title,r.cuisine||"",MEAL_LABEL[r.kind]||"",...(r.also||[]).map(a=>MEAL_LABEL[a]||""),...MEALS.filter(([k])=>inSec(r,k)).map(m=>m[1]),SUB[r.id]||"",r.lite||isLight(r)?"lighter healthy":"",isMeatless(r)?"meatless vegetarian":"",...cookers(r),...r.ings.map(i=>i[3])].join(" ")));
// Zero-allocation ASCII word-boundary helpers for search (avoids RegExp compile & string replace inside 384-recipe loops)
const _isAlnum=c=>(c>=97&&c<=122)||(c>=48&&c<=57);
const _isWordCh=c=>(c>=97&&c<=122)||(c>=48&&c<=57)||c===95;
function _hasWordPrefix(h,w){
  let pos=h.indexOf(w);
  while(pos!==-1){
    if(pos===0||!_isAlnum(h.charCodeAt(pos-1))) return true;
    pos=h.indexOf(w,pos+1);
  }
  return false;
}
function _hasWholeWord(h,w){
  const wl=w.length, hl=h.length;
  let pos=h.indexOf(w);
  while(pos!==-1){
    if((pos===0||!_isWordCh(h.charCodeAt(pos-1)))&&(pos+wl===hl||!_isWordCh(h.charCodeAt(pos+wl)))) return true;
    pos=h.indexOf(w,pos+1);
  }
  return false;
}
// "curries" finds curry, but "fries" must not find every fried thing
function hit(h,w){
  if(h.includes(w)) return true;
  const wl=w.length;
  if(wl>4&&w.endsWith("ies")) return (wl>5&&h.includes(w.slice(0,-3)+"y"))||_hasWholeWord(h,w.slice(0,-1));
  if(wl>4&&w.endsWith("es")&&h.includes(w.slice(0,-2))) return true;
  if(wl>3&&w.endsWith("s")&&h.includes(w.slice(0,-1))) return true;
  return false;
}
/* search: a word counts if it's in the name, the ingredients and sections, or what the description and our notes say.
   Filler words are dropped, and a word nothing contains is read as the closest word in the box, so "parmesean" finds parmesan */
const NOISE=new Set("a an and the of with for that this thing things recipe recipes some my our".split(" "));
const DESC=Object.create(null), more=r=>(DESC[r.id]||(DESC[r.id]=fold(r.desc||"")))+(notes[r.id]?" "+fold(notes[r.id]):"");
let VOCAB=null, VOCAB_BY_FIRST=null;
function _wordMask(w){ let m=0; for(let i=0;i<w.length;i++){ const c=w.charCodeAt(i)-97; if(c>=0&&c<26) m|=1<<c; } return m; }
function _pop32(x){ x=x-((x>>>1)&0x55555555); x=(x&0x33333333)+((x>>>2)&0x33333333); return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24; }
function _scanWords(s,map){
  const n=s.length; let start=-1;
  for(let i=0;i<=n;i++){
    const c=i<n?s.charCodeAt(i):0;
    if(c>=97&&c<=122){ if(start<0) start=i; }
    else if(start>=0){
      if(i-start>3){ const w=s.slice(start,i); map.set(w,(map.get(w)||0)+1); }
      start=-1;
    }
  }
}
function vocab(){
  if(!VOCAB){
    VOCAB=new Map(); VOCAB_BY_FIRST=Object.create(null);
    for(let i=0;i<RECIPES.length;i++){
      const r=RECIPES[i];
      _scanWords(hay(r),VOCAB);
      _scanWords(DESC[r.id]||(DESC[r.id]=fold(r.desc||"")),VOCAB);
    }
    for(const [v,n] of VOCAB){
      const c=v[0];
      (VOCAB_BY_FIRST[c]||(VOCAB_BY_FIRST[c]=[])).push([v,n,v.length,_wordMask(v)]);
    }
  }
  return VOCAB;
}
// Reusable flat row buffers for Damerau-Levenshtein (zero per-row allocations)
let _edP2=new Int32Array(64), _edP=new Int32Array(64), _edC=new Int32Array(64);
// how many edits apart two words are (swapping two letters counts as one), or 9 when it's more than max
function edits(a,b,max){
  const la=a.length, lb=b.length;
  if(Math.abs(la-lb)>max) return 9;
  if(lb+1>_edP.length){ const sz=lb+16; _edP2=new Int32Array(sz); _edP=new Int32Array(sz); _edC=new Int32Array(sz); }
  let p2=_edP2, p=_edP, c=_edC;
  for(let j=0;j<=lb;j++) p[j]=j;
  let hasP2=false;
  for(let i=1;i<=la;i++){
    c[0]=i; let low=i;
    const ai=a.charCodeAt(i-1), ai2=i>1?a.charCodeAt(i-2):0;
    for(let j=1;j<=lb;j++){
      const bj=b.charCodeAt(j-1);
      let v=p[j]+1;
      const ins=c[j-1]+1; if(ins<v) v=ins;
      const sub=p[j-1]+(ai===bj?0:1); if(sub<v) v=sub;
      if(hasP2&&j>1&&ai===b.charCodeAt(j-2)&&ai2===bj){ const tr=p2[j-2]+1; if(tr<v) v=tr; }
      c[j]=v; if(v<low) low=v;
    }
    if(low>max) return 9;
    const tmp=p2; p2=p; p=c; c=tmp; hasP2=true;
  }
  return p[lb];
}
function closest(w){
  if(!w) return null;
  vocab();
  const bucket=VOCAB_BY_FIRST[w[0]];
  if(!bucket) return null;
  const la=w.length, ma=_wordMask(w), max=la>7?2:1;
  let limit=max, best=null, bd=max+1, bn=0;
  // a typo keeps its first letter: without that "dairy" turns into "airy" and "wheat" into "heat"
  for(let i=0;i<bucket.length;i++){
    const entry=bucket[i], lb=entry[2];
    if(lb-la>limit||la-lb>limit) continue;
    const mb=entry[3], onlyA=ma&~mb, onlyB=mb&~ma;
    // Exact character-set lower bound: each letter present only in a (or only in b) costs >= 1 edit
    if(limit===1){ if((onlyA&(onlyA-1))||(onlyB&(onlyB-1))) continue; }
    else { if(_pop32(onlyA)>limit||_pop32(onlyB)>limit) continue; }
    const v=entry[0], n=entry[1];
    const d=edits(w,v,limit);
    if(d>limit) continue;
    if(d<bd||(d===bd&&n>bn)){ best=v; bd=d; bn=n; if(d<limit) limit=d; }
  }
  return best;
}
/* other names people type for things in the box, swapped in before typo-fixing */
const Q_ALIAS=[[/\bgriyo\b/g,"griot"],[/\bmac[\s-]*(?:n|and|'n'?|n')?[\s-]*cheese\b/g,"mac cheese"],[/\bpumpkin soup\b/g,"joumou"],[/\bpatty\b/g,"patties"],
  [/\begg ?nog\b/g,"nog"],[/\b(?:appetizers?|starters?|finger foods?|apps|super ?bowl|superbowl)\b/g,"game day"],[/\bhealthy\b|\blow[- ]?cal(?:orie)?s?\b/g,"lighter"],
  [/\b(?:4th of july|fourth of july|july 4(?:th)?|independence day|memorial day|labor day)\b/g,"cookout"],[/\bhot cocoa\b/g,"cocoa"],[/\btostones\b/g,"plantains"],[/\bfried plantains?\b/g,"plantains"],[/\b(?:no[- ]?meat|meat[- ]?free|no[- ]?thaw|vegetarian)\b/g,"meatless"],
  [/\b(?:master\s*chef|gourmet|fine\s*dining|fancy|michelin|restaurant[- ]style)\b/g,"master chef"],[/\b(?:express|super\s*fast|weeknight\s*fast|easy\s*quick)\b/g,"simple"],
  [/\bstir\s?fry\b/g,"stir-fry"],[/\bhotdogs?\b/g,"hot dog"]];
// "egg-free pancakes" just means pancakes when the whole list is already egg-free
const dropFree=s=>{ const t=s.replace(/\b([a-z]+)[- ]free\b/g,(m,w)=>{ const x=ALLERGY_Q.find(([re])=>re.test(w)); return x&&me.allergy&&me.allergy.hide&&me.allergy.on.includes(x[2])?" ":m; }); return /[a-z0-9]/.test(t)?t:s; };
const aliased=s=>Q_ALIAS.reduce((t,[re,to])=>t.replace(re,to),fold(s));
function searchWords(s){
  if(!s) return {words:[],changed:false};
  const raw=dropFree(aliased(s)).split(/[\s&+\/,]+/).map(w=>w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,"")).filter(Boolean), kept=raw.filter(w=>!NOISE.has(w)), asked=kept.length?kept:raw;
  if(!asked.length) return {words:[],changed:false};
  const inAny=w=>{
    for(let i=0;i<RECIPES.length;i++) if(hit(hay(RECIPES[i]),w)||hit(more(RECIPES[i]),w)) return true;
    return false;
  };
  const words=asked.map(w=>w.length<4||inAny(w)?w:(closest(w)||w));
  return {words,changed:words.some((w,i)=>w!==asked[i])};
}
// when a typed word was swapped for the closest one, say so
const fixedNote=(S,typed)=>S.changed?`<p class="footnote">No exact match for “${esc(typed)}”, so this shows “${esc(S.words.join(" "))}”.</p>`:"";
// a short word only counts at the start of a word, so "ham" finds ham but not graham crackers
const found=(h,w)=>w.length>3?hit(h,w):_hasWordPrefix(h,w);
// 0: in the name, 1: in the ingredients or sections, 2: only the description or our notes, -1: no match
const wordTier=(r,w)=>found(titleFold(r),w)?0:found(hay(r),w)?1:found(more(r),w)?2:-1;
function matchTier(r,words){ let t=0; for(let i=0;i<words.length;i++){ const v=wordTier(r,words[i]); if(v<0) return -1; if(v>t) t=v; } return t; }
function narrowPool(preWords){
  const words=preWords!==undefined?preWords:searchWords(q).words;
  const favSet=favOnly?new Set(fav):null;
  const out=[];
  for(let i=0;i<RECIPES.length;i++){
    const r=RECIPES[i];
    if(!shown(r)) continue;
    if(favSet&&!favSet.has(r.id)) continue;
    if(quick&&minutes(r)>30) continue;
    if(prepOnly&&!(PREP[r.id]&&PREP[r.id][0])) continue;
    if(lite&&!isLight(r)) continue;
    if(meatlessOnly&&!isMeatless(r)) continue;
    if(words.length&&matchTier(r,words)<0) continue;
    out.push(r);
  }
  return out;
}
function surprise(){
  const msg=document.getElementById("surprise-msg");
  let pool=narrowPool();
  const col=colOf(activeCol);
  pool=col?pool.filter(col.fn):filter==="all"?pool.filter(r=>["dinner","world","takeout","lunch"].includes(r.kind)):pool.filter(r=>inSec(r,filter));
  if(pool.length>1) pool=pool.filter(r=>r.id!==lastPick);
  if(!pool.length){ msg.hidden=false; msg.textContent="Nothing matches these filters, so there's nothing to pick from."; return; }
  msg.hidden=true;
  const r=pool[Math.floor(Math.random()*pool.length)]; lastPick=r.id; open(r.id);
}
/* curated editorial collections (9 = clean 3×3 desktop grid, zero orphans) */
const DATE_NIGHT_SET=new Set(["chef-braised-short-ribs","chef-filet-au-poivre","chef-mushroom-risotto","chef-herb-rack-of-lamb","chef-duck-citrus-gastrique","chef-vanilla-panna-cotta","lomo-saltado","pollo-a-la-brasa","moroccan-lemon-chicken","chicken-katsu-curry","weeknight-beef-pho","penne-alla-vodka","cacio-e-pepe","lemon-garlic-chicken","alton-rib-eye","birria-tacos","tikka-masala","bananas-foster","lemon-cheesecake-cups","key-lime-bars","mug-lava-cake"]);
const EASY_LUNCH_SET=new Set(["lemongrass-chicken-bowls","beef-kefta-bowls","beef-bulgogi-bowls","korean-beef-bowls","burrito-bowls","pizza-pockets"]);
const COLLECTIONS=[
  {id:"express-15",ico:"⚡",tone:"amber",name:"15-Min Express",sub:"Real skillets, crispy gnocchi, ramen & melts on the table in 20 min or less",fn:r=>minutes(r)<=20&&["dinner","lunch","takeout","world","breakfast"].includes(r.kind)&&COURSE_ID[r.id]!=="side"},
  {id:"master-chef",ico:"👨‍🍳",tone:"wine",name:"Master Chef Table",sub:"Braised short ribs, Steak au Poivre, risotto, rack of lamb & restaurant sauces",fn:r=>(r.also||[]).includes("chef")},
  {id:"meatless-dinners",ico:"🌱",tone:"sage",name:"Meatless Dinners",sub:"Pasta nights, cheesy skillets & pantry dinners with zero thawing",fn:r=>isMeatless(r)&&["dinner","lunch","world","takeout"].includes(r.kind)&&COURSE_ID[r.id]!=="side"},
  {id:"takeout-safe",ico:"🥢",tone:"spice",name:"Takeout Made Safe",sub:"Thai, Japanese, Korean & Chinese favorites with zero peanuts, sesame or egg",fn:r=>r.kind==="takeout"||(r.also||[]).includes("takeout")||/Thai|Japanese|Korean|Chinese/i.test(r.cuisine||"")},
  {id:"global-standouts",ico:"🌍",tone:"teal",name:"Global Standouts",sub:"West African, Peruvian, Moroccan, Vietnamese, Haitian & Caribbean dishes",fn:r=>r.kind==="world"||(r.also||[]).includes("world")},
  {id:"high-pro-fast",ico:"💪",tone:"forest",name:"30-Min High-Protein",sub:"Weeknight mains with 25g+ protein in 30 minutes or less",fn:r=>{ const n=nut(r); return !!n&&n[1]>=25&&minutes(r)<=30&&["dinner","lunch","world","takeout"].includes(r.kind); }},
  {id:"haitian",ico:"🇭🇹",tone:"coral",name:"Haitian Heritage",sub:"Griot, Soup Joumou, Diri ak Pwa, Pikliz, Marinad & more",fn:r=>r.cuisine==="Haitian"},
  {id:"date-night",ico:"🕯️",tone:"plum",name:"Date Night In",sub:"Restaurant-worthy mains and cozy desserts to cook together",fn:r=>DATE_NIGHT_SET.has(r.id)},
  {id:"easy-lunches",ico:"🥪",tone:"gold",name:"Easy Lunches & Bowls",sub:"Quick subs, smash burger tacos, wraps, flatbreads & bowls",fn:r=>r.kind==="lunch"||EASY_LUNCH_SET.has(r.id)}
];
const SPOTLIGHT_IDS=["chef-braised-short-ribs","honey-butter-chicken-bites","chef-filet-au-poivre","crispy-gnocchi-skillet","chef-mushroom-risotto","lomo-saltado","pad-see-ew","pollo-a-la-brasa","jollof-rice","chicken-katsu-curry","weeknight-beef-pho","moroccan-lemon-chicken","beef-bulgogi-bowls","chicken-yassa","suya-beef-skewers","lemongrass-chicken-bowls","arepas-carne-mechada","chicken-andouille-jambalaya","smash-burger-tacos","italian-grinder-sub","birria-tacos","griot","tikka-masala","lemon-garlic-chicken","pork-carnitas","cajun-chicken-penne"];
let activeCol="", spotOff=0;
const colOf=id=>COLLECTIONS.find(c=>c.id===id)||null;

function renderSpotlight(){
  const el=document.getElementById("spotlight"); if(!el) return;
  if(!plainHome()){ el.hidden=true; return; }
  const picks=[];
  for(let i=0;i<SPOTLIGHT_IDS.length;i++){ const r=recipeById(SPOTLIGHT_IDS[i]); if(r&&shown(r)) picks.push(r); }
  if(!picks.length){ el.hidden=true; return; }
  const day=dkey(new Date());
  let seed=0; for(const ch of day) seed=(seed*31+ch.charCodeAt(0))>>>0;
  const r=picks[(seed+spotOff)%picks.length], n=nut(r);
  const isChef=(r.also||[]).includes("chef"), isFast=!isChef&&minutes(r)<=20;
  const tag=isChef?"👨‍🍳 Master Chef":isFast?"⚡ 15-Min Express":(r.cuisine||MEAL_LABEL[r.kind]||"Featured");
  const media=photos[r.id]?`<img src="${photoURL(r.id)}" alt="">`:`<span>${ICONS[r.id]||"🍽️"}</span>`;
  el.hidden=false;
  el.classList.toggle("sp-chef",isChef);
  el.innerHTML=`<div class="sp-body">`+
    `<p class="sp-kicker">Tonight's spotlight · ${esc(tag)}</p>`+
    `<h2 class="sp-title">${esc(r.title)}</h2>`+
    `<p class="sp-desc">${esc(r.desc)}</p>`+
    `<p class="sp-meta">⏱ ${esc(r.time)}${me.show&&n?` · ${kcal(n[0])} cal · ${n[1]}g protein`:""}</p>`+
    `<div class="sp-acts"><button class="act primary" data-recent="${r.id}">Cook this →</button><button class="act" id="sp-shuffle" type="button">↻ Another</button></div>`+
    `</div><div class="sp-media" aria-hidden="true">${media}</div>`;
}

function renderCollections(preVis){
  const el=document.getElementById("collections"); if(!el) return;
  if(!plainHome()){ el.hidden=true; return; }
  const vis=preVis||narrowPool(); // the filters stay on inside a collection, so count with them on
  el.hidden=false;
  const counts=new Int32Array(COLLECTIONS.length);
  for(let i=0;i<vis.length;i++){
    const r=vis[i];
    for(let c=0;c<COLLECTIONS.length;c++) if(COLLECTIONS[c].fn(r)) counts[c]++;
  }
  el.innerHTML=`<div class="colhead"><h3>Curated collections</h3></div><div class="colrail">${COLLECTIONS.map((c,i)=>{
    const cnt=counts[i];
    return `<button class="colcard col-${c.tone||"sage"}" data-col="${c.id}"><span class="col-ico" aria-hidden="true">${c.ico}</span><span class="col-txt"><b>${esc(c.name)}</b><span>${esc(c.sub)}</span><small>${cnt} ${cnt===1?"recipe":"recipes"}</small></span></button>`;
  }).join("")}</div>`;
}

/* 10-second Dinner Decider */
const DC_VIBES=[["any","Any vibe"],["fast","⚡ ≤20 min"],["chef","👨‍🍳 Master Chef"],["useup","⏰ Use it up"],["takeout","🥢 Takeout"],["world","🌍 Global"],["light","🪶 Lighter"],["cozy","🍲 Cozy"]];
const DC_MAINS=[["any","Anything"],["chicken","🍗 Chicken"],["beef","🥩 Beef"],["pork","🐖 Pork"],["turkey","🦃 Turkey"],["meatless","🌱 Meatless"]];
let dcVibe="any", dcMain="any", dcOff=0, dcSeed=1, dcSpinPick=null;
const dcHash=(id,s)=>{ let h=s^2166136261; for(let i=0;i<id.length;i++) h=Math.imul(h^id.charCodeAt(i),16777619); return h>>>0; };
const _DC_TXT_WM=new WeakMap();
const _dcIngTxt=r=>{ let t=_DC_TXT_WM.get(r.ings); if(t===undefined){ t=(r.title+" "+r.ings.map(i=>i[3]).join(" ")).toLowerCase(); _DC_TXT_WM.set(r.ings,t); } return t; };
function dcMatches(activePer){
  const pool=RECIPES.filter(r=>shown(r)&&["dinner","lunch","world","takeout"].includes(r.kind));
  const hasM=(r,re)=>re.test(_dcIngTxt(r));
  return pool.filter(r=>{
    if(dcVibe==="useup"&&(!activePer.length||!activePer.some(x=>recipeUsesKey(r,x.k)))) return false;
    if(dcVibe==="fast"&&minutes(r)>20) return false;
    if(dcVibe==="chef"&&!(r.also||[]).includes("chef")) return false;
    if(dcVibe==="takeout"&&!(r.kind==="takeout"||(r.also||[]).includes("takeout")||/Thai|Japanese|Korean|Chinese/i.test(r.cuisine||""))) return false;
    if(dcVibe==="world"&&!(r.kind==="world"||(r.also||[]).includes("world"))) return false;
    if(dcVibe==="light"&&!isLight(r)) return false;
    if(dcVibe==="cozy"&&!/soup|stew|pasta|curry|pot pie|dumpling|stroganoff|lasagna|jambalaya|pho|phở|shepherd|smothered|mac|gratin|chili|yassa|tagine|risotto|brais|coq au vin|osso buco|gnocchi/i.test(r.title+" "+r.desc)) return false;
    if(dcMain==="chicken"&&!hasM(r,/\bchicken\b|\bduck\b/)) return false;
    if(dcMain==="beef"&&!hasM(r,/\bbeef\b|steak|sirloin|ribeye|rib-eye|brisket|chuck|flank|short rib|filet|lamb/)) return false;
    if(dcMain==="pork"&&!hasM(r,/\bpork\b|bacon|ham\b|sausage|carnitas|pernil|griot|andouille/)) return false;
    if(dcMain==="turkey"&&!hasM(r,/\bturkey\b/)) return false;
    if(dcMain==="meatless"&&!isMeatless(r)) return false;
    return true;
  });
}
function renderDecider(){
  const tracked=(haveInit||(customFresh&&customFresh.length))&&typeof trackedPerishables==="function"?trackedPerishables():[];
  const activePer=tracked.filter(x=>!x.frozen&&!x.custom&&stillGood(x));
  const urgPer=activePer.filter(x=>x.left<=1);
  document.getElementById("dc-vibes").innerHTML=DC_VIBES.map(([k,l])=>`<button class="pchip" type="button" data-dcvibe="${k}" aria-pressed="${dcVibe===k}">${k==="useup"&&activePer.length?`${l} (${activePer.length})`:l}</button>`).join("");
  document.getElementById("dc-mains").innerHTML=DC_MAINS.map(([k,l])=>`<button class="pchip" type="button" data-dcmain="${k}" aria-pressed="${dcMain===k}">${l}</button>`).join("");
  const deck=document.getElementById("dc-deck"), more=document.getElementById("dc-more"), spin=document.getElementById("dc-spin"), cntEl=document.getElementById("dc-count");
  if(dcVibe==="useup"&&!activePer.length){
    if(cntEl) cntEl.textContent="";
    deck.innerHTML=`<div class="fr-empty"><b>No perishables checked in Pantry yet</b><p class="footnote">Tick your produce, meat, dairy, or bread in Pantry and we’ll build dinner ideas around what goes bad soonest.</p><button class="act primary" type="button" id="dc-pantry">Open Pantry →</button></div>`;
    more.hidden=true; if(spin) spin.hidden=true; return;
  }
  const list=dcMatches(activePer);
  const H=haveInit?haveSet():null, fillCache=H?new Map():null, favSet=new Set(fav);
  const tagPool=dcVibe==="useup"?activePer:urgPer;
  const ranked=list.map(r=>{
    const miss=H?missCountUpTo(r,H,4,fillCache):99;
    const hits=tagPool.length&&typeof perishableHits==="function"?perishableHits(r,tagPool):[];
    const rscore=hits.length&&typeof rescueScore==="function"?rescueScore(hits):0;
    const score=dcVibe==="useup"
      ?(miss===0?20:miss===1?12:miss<=3?6:0)+rscore+(favSet.has(r.id)?1:0)
      :(miss===0?3:miss===1?2:0)+(hits.length?1.5:0)+(favSet.has(r.id)?1:0);
    return {r,miss,hits,score,ord:dcHash(r.id,dcSeed)};
  }).sort((a,b)=>b.score-a.score||a.ord-b.ord);
  if(cntEl) cntEl.textContent=ranked.length?`${ranked.length} allergy-safe ${ranked.length===1?"match":"matches"}`:"No matches";
  if(!ranked.length){
    deck.innerHTML=`<p class="footnote">No dinners match that exact combo yet. Try switching Vibe or Main to Anything!</p>`;
    more.hidden=true; if(spin) spin.hidden=true; return;
  }
  const todayK=dkey(new Date()), todaySet=new Set(week[todayK]||[]);
  const cardHTML=({r,miss,hits},idx,winner)=>{
    const nn=nut(r), ptag=H&&miss===0?`<span class="ready">✓ Ready at home</span> · `:H&&miss<=2?`<span class="miss">Missing ${miss}</span> · `:"";
    const utag=hits.length?`<span class="urg-use">⏰ Uses ${esc(hits.slice(0,3).map(x=>nice(x.k)).join(", "))}${hits.length>3?` +${hits.length-3}`:""}</span>`:"";
    const planned=todaySet.has(r.id), isF=favSet.has(r.id), isChef=(r.also||[]).includes("chef");
    return `<div class="dc-item${winner?" dc-winner":""}" style="--di:${idx}">`+
      `<button class="row dc-card" data-dcopen="${r.id}">${badgeHTML(r)}<span><b>${esc(r.title)}</b><span class="meta">${isChef?"👨‍🍳 Chef · ":""}${ptag}${me.show&&nn?kcal(nn[0])+" cal · "+nn[1]+"g pro · ":""}${esc(r.time)}</span>${utag}<span class="dc-desc">${esc(r.desc)}</span></span></button>`+
      `<div class="dc-acts">`+
      `<button class="dc-act primary" type="button" data-dcopen="${r.id}">Cook this →</button>`+
      `<button class="dc-act${planned?" on":""}" type="button" data-dcplan="${r.id}">${planned?"✓ Planned":"🗓️ Plan today"}</button>`+
      `<button class="dc-act${isF?" on":""}" type="button" data-dcfav="${r.id}" aria-label="Favorite ${esc(r.title)}">${isF?"★ Saved":"☆ Save"}</button>`+
      `</div></div>`;
  };
  if(dcSpinPick){
    const hit=ranked.find(x=>x.r.id===dcSpinPick)||ranked[0];
    deck.innerHTML=`<p class="dc-win-lbl">🎉 Tonight's spin landed on:</p>`+cardHTML(hit,0,true);
    more.hidden=ranked.length<=1; if(spin) spin.hidden=ranked.length<=1; return;
  }
  const n=Math.min(3,ranked.length), start=(dcOff*3)%ranked.length;
  const picks=[]; for(let i=0;i<n;i++) picks.push(ranked[(start+i)%ranked.length]);
  deck.innerHTML=picks.map((p,i)=>cardHTML(p,i,false)).join("");
  more.hidden=ranked.length<=3;
  if(spin) spin.hidden=ranked.length<=1;
}
function spinDecider(){
  const activePer=typeof activePerishables==="function"?activePerishables().filter(x=>!x.custom):[];
  const list=dcMatches(activePer);
  if(!list.length) return;
  const pool=list.length>1?list.filter(r=>r.id!==dcSpinPick):list;
  dcSpinPick=pool[Math.floor(Math.random()*pool.length)].id;
  renderDecider();
}
function openDecider(){
  dcSeed=Math.floor(Math.random()*1e9); dcOff=0; dcSpinPick=null;
  document.getElementById("decide-bg").hidden=false;
  document.getElementById("decide-sheet").hidden=false;
  renderDecider();
}
function closeDecider(){
  document.getElementById("decide-bg").hidden=true;
  document.getElementById("decide-sheet").hidden=true;
}

/* what the Recipes tab is showing: the home page, one section/collection, or a sorted list */
const inSection=()=>filter!=="all"||!!sortBy||!!activeCol;
const tuckedHome=()=>inSection()||!!q;
const plainHome=()=>filter==="all"&&!q&&!sortBy&&!activeCol;
function setList(f,s,col){
  filter=f; sortBy=s||""; activeCol=col||"";
  document.querySelectorAll(".filter[data-f]").forEach(x=>x.setAttribute("aria-pressed",String(!activeCol&&x.dataset.f===filter)));
  const sel=document.getElementById("sort"); sel.value=sortBy; sel.classList.toggle("on",!!sortBy);
}
function renderSecBar(n){
  const bar=document.getElementById("secbar"), on=inSection(); bar.hidden=!on;
  if(on){
    const col=colOf(activeCol), sec=MEALS.find(m=>m[0]===filter), sel=document.getElementById("sort"), how=sortBy&&sortBy!=="all"?" · "+sel.selectedOptions[0].textContent.replace("Sort: ",""):"";
    document.getElementById("sec-name").textContent=col?col.name:(sec?sec[1]:"All recipes");
    document.getElementById("sec-count").textContent=n+(n===1?" recipe":" recipes")+how;
  }
  const t=tuckedHome(); document.getElementById("top").classList.toggle("tucked",t); document.body.classList.toggle("inlist",view==="recipes"&&t);
  const hp=document.getElementById("home-pills"); if(hp) hp.hidden=t;
  if(t&&!document.getElementById("looks").hidden) showLooks(false);
}
function leaveSection(){ q=""; document.getElementById("q").value=""; setList("all","",""); renderList(); window.scrollTo(0,0); navRecord(); }
const _NO_PANTRY_BADGE=new Set(["drink","cocktail","sauce","basic"]);
function renderList(){
  const list=document.getElementById("list");
  const H=haveInit&&typeof haveSet==="function"&&typeof missCountUpTo==="function"?haveSet():null;
  const fillCache=H?new Map():null, favSet=new Set(fav), planSet=new Set(plan.map(p=>p.id));
  const showFlags=!!(me.allergy&&!me.allergy.hide), showPro=me.show&&sortBy==="pro", showMopt=meatlessOnly||activeCol==="meatless-dinners";
  const hideChefTag=filter==="chef"||activeCol==="master-chef";
  const item=r=>{
    const f=favSet.has(r.id), n=nut(r), pro=showPro&&n?n[1]+"g pro · ":"";
    let aflag="";
    if(showFlags){
      const hits=allergenHits(r);
      if(hits.length){
        const names=[]; for(let i=0;i<hits.length&&names.length<2;i++) if(!names.includes(hits[i].name)) names.push(hits[i].name);
        aflag=`<span class="ap-flag">⚠️ ${esc(names.join(", "))}</span> · `;
      }
    }
    const isChef=!!(r.also&&r.also.includes("chef"));
    const ctag=isChef&&!hideChefTag?`<span class="cheftag">👨‍🍳 Chef</span> · `:"";
    const missN=H&&!_NO_PANTRY_BADGE.has(r.kind)?missCountUpTo(r,H,2,fillCache):99;
    const ptag=missN===0?`<span class="ready">✓ Ready</span> · `:missN===1?`<span class="miss">1 away</span> · `:"";
    const mopt=showMopt&&hasMeat(r)&&hasMeatlessOpt(r)?`<span class="ready">🌱 Meatless option</span> · `:"";
    const meta=aflag+ctag+ptag+mopt+lovedTag(r)+(isLight(r)?"🪶 ":"")+(me.show&&n?kcal(n[0])+" cal · "+pro:"")+esc(r.time);
    const et=esc(r.title);
    return `<div class="item${isChef?" is-chef":""}"><button class="row" data-id="${r.id}">${badgeHTML(r)}<span><b>${et}</b><span class="meta">${meta}</span></span></button>`+cartBtn(r,planSet,et)+
      `<button class="mini star${f?" on":""}" data-fav="${r.id}" aria-pressed="${f}" aria-label="${f?"Remove from favorites":"Add to favorites"}: ${et}"></button></div>`;
  };
  const S=searchWords(q), words=S.words;
  const col=colOf(activeCol);
  const all=filter==="all"&&!col, narrowed=words.length||favOnly||quick||prepOnly||lite||meatlessOnly;
  // When searching, compute matchTier once per recipe instead of twice (once in narrowPool, again in ranked)
  const tierMap=words.length?new Map():null;
  const basePool=[];
  for(let i=0;i<RECIPES.length;i++){
    const r=RECIPES[i];
    if(!shown(r)) continue;
    if(favOnly&&!favSet.has(r.id)) continue;
    if(quick&&minutes(r)>30) continue;
    if(prepOnly&&!(PREP[r.id]&&PREP[r.id][0])) continue;
    if(lite&&!isLight(r)) continue;
    if(meatlessOnly&&!isMeatless(r)) continue;
    if(words.length){
      const t=matchTier(r,words);
      if(t<0) continue;
      tierMap.set(r.id,t);
    }
    basePool.push(r);
  }
  const pool=col?basePool.filter(col.fn):basePool;
  const visPool=(all||!!col)?pool:pool.filter(r=>inSec(r,filter));
  const count=visPool.length;
  renderSecBar(count); list.classList.remove("nolazy");
  if(typeof renderWelcomeStrip==="function") renderWelcomeStrip();
  renderSpotlight(); renderCollections(basePool);
  const grpStyle=(rows,subs)=>` style="contain-intrinsic-size:auto ${Math.max(120,70*rows+40*subs+50)}px"`;
  if(sortBy&&sortBy!=="all"){
    const last=r=>{ const m=made[r.id]; return m&&m.length?m[m.length-1]:0; }, az=(a,b)=>a.title.localeCompare(b.title);
    const rank=r=>({love:2,good:1,no:-1})[ratings[r.id]]||0; // Loved, then Good, then not rated yet, and Not again last
    const rs=visPool.slice().sort(
      sortBy==="cal"?(a,b)=>(nut(a)?nut(a)[0]:1e9)-(nut(b)?nut(b)[0]:1e9)||az(a,b):sortBy==="pro"?(a,b)=>(nut(b)?nut(b)[1]:-1)-(nut(a)?nut(a)[1]:-1)||az(a,b):sortBy==="quick"?(a,b)=>minutes(a)-minutes(b)||az(a,b):sortBy==="recent"?(a,b)=>last(b)-last(a)||az(a,b):sortBy==="new"?(a,b)=>(last(a)?1:0)-(last(b)?1:0)||az(a,b):sortBy==="loved"?(a,b)=>rank(b)-rank(a)||az(a,b):az);
    const none=sortBy==="loved"&&!rs.some(r=>ratings[r.id]==="love")?`<p class="footnote">Nothing here is marked Loved yet. After you cook, tap “We made this today” and pick Loved it ♥.</p>`:"";
    list.innerHTML=rs.length?fixedNote(S,q)+`<div class="group"${grpStyle(rs.length,0)}>${none}${rs.map(item).join("")}</div>`:`<p class="footnote">Nothing here matches these filters yet.</p>`;
    if(typeof refreshJumpSpy==="function") refreshJumpSpy();
    badge(); renderToday(plainHome()?basePool:null); return;
  }
  let html;
  const jumps=[], jumpId=l=>{ const id="j"+jumps.length; jumps.push([id,l]); return ` id="${id}"`; };
  // "eggs", "peanut butter": say why there's none instead of showing near misses. A title with those exact words still shows ("egg roll")
  const qf=words.length?fold(q).trim():"";
  let onlyAllergen=false;
  if(words.length&&!/free/.test(qf)&&qf.split(/\s+/).length<=2){
    const note=allergyNote(q);
    if(note){
      const phraseRe=new RegExp("\\b"+qf.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b");
      const phraseHit=RECIPES.some(r=>shown(r)&&phraseRe.test(titleFold(r)));
      if(!phraseHit){ onlyAllergen=true; html=note; }
    }
  }
  if(onlyAllergen){}
  else if(words.length){
    // one list without repeats: recipes named for it first, then ones that use it; your favorites and loved ones lead each group
    const said=words.join(" "), starts=r=>{ const tf=titleFold(r); for(let i=0;i<words.length;i++) if(!_hasWordPrefix(tf,words[i])) return 0; return 1; };
    const pull=r=>(favSet.has(r.id)?2:0)+(({love:2,good:1,no:-1})[ratings[r.id]]||0);
    const ranked=visPool.map(r=>({r,t:tierMap.get(r.id),s:starts(r),p:pull(r)})).sort((a,b)=>a.t-b.t||b.s-a.s||b.p-a.p);
    const named=[], other=[];
    for(let i=0;i<ranked.length;i++) (ranked[i].t===0?named:other).push(ranked[i].r);
    html=(named.length||other.length?fixedNote(S,q):"")+hpHit(q);
    if(named.length) html+=`<div class="group"${grpStyle(named.length,0)}><h3 class="tabh" aria-level="2"><span>Called “${esc(said)}”</span></h3>${named.map(item).join("")}</div>`;
    if(other.length) html+=`<div class="group"${grpStyle(other.length,0)}><h3 class="tabh" aria-level="2"><span>${named.length?"Other recipes with it":"Recipes with “"+esc(said)+"”"}</span></h3>${other.map(item).join("")}</div>`;
  }
  else if(col){
    html=pool.length?`<div class="group"${grpStyle(pool.length,0)}><p class="footnote colintro">${esc(col.sub)}</p>${pool.map(item).join("")}</div>`:`<p class="footnote">Nothing in this collection matches your active filters.</p>`;
  }
  else if(all&&!narrowed&&sortBy!=="all"){
    const counts=new Int32Array(MEALS.length);
    const mine=[];
    for(let i=0;i<pool.length;i++){
      const r=pool[i], sm=secMask(r);
      if(r.custom) mine.push(r);
      for(let j=0;j<MEALS.length;j++) if(sm&(1<<j)) counts[j]++;
    }
    html=(mine.length?`<div class="group"${grpStyle(mine.length,0)}><h3 class="tabh" aria-level="2"><span>My added recipes</span></h3>${mine.map(item).join("")}</div>`:"")+
      DIR.map(([h,keys])=>`<div class="group"><h3 class="tabh" aria-level="2"><span>${esc(h)}</span></h3><div class="secgrid">${keys.map(k=>{ const mi=MEALS.findIndex(x=>x[0]===k), m=MEALS[mi]; return `<button class="secard" data-f="${k}"><span class="secico" aria-hidden="true">${m[3]}</span><b>${esc(m[1])}</b><span>${counts[mi]} recipes</span></button>`; }).join("")}</div></div>`).join("")+
      `<div class="dirfoot"><button class="act showall" id="show-all">Show all ${pool.length} recipes</button><button class="cando" data-v="checklist"><span class="cando-ico" aria-hidden="true">✅</span><span><b>Cooking checklist</b><span id="ck-sub">Tick off recipes as you try them</span></span></button></div>`;
  } else {
    let allBuckets=null;
    if(all){
      allBuckets=MEALS.map(()=>[]);
      for(let i=0;i<pool.length;i++){ const r=pool[i], sm=secMask(r); for(let j=0;j<MEALS.length;j++) if(sm&(1<<j)) allBuckets[j].push(r); }
    }
    html=MEALS.map(([k,label],mi)=>{
    if(!all&&filter!==k) return "";
    const rs=all?allBuckets[mi]:visPool;
    let subCount=0;
    const subh=l=>{ subCount++; return `<h4 class="sub"${all?"":jumpId(l)}>${esc(l)}</h4>`; };
    if(!rs.length) return (all||narrowed)?"":`<p class="footnote">No ${label.toLowerCase()} recipes yet.</p>`;
    let body;
    if(k==="dinner"){
      const byS=Object.create(null), rest=[];
      for(let i=0;i<rs.length;i++){ const r=rs[i], s=SUB[r.id]; if(s) (byS[s]||(byS[s]=[])).push(r); else rest.push(r); }
      const parts=SUBS.map(s=>[s,byS[s]]).filter(x=>x[1]&&x[1].length);
      body=parts.map(([s,l])=>`${subh(s)}${l.map(item).join("")}`).join("")+(rest.length&&parts.length?subh("More dinners"):"")+rest.map(item).join("");
    } else if(k==="world"){
      const byC=new Map();
      for(let i=0;i<rs.length;i++){ const r=rs[i], c=r.cuisine||""; let g=byC.get(c); if(!g){ g=[]; byC.set(c,g); } g.push(r); }
      body=[...byC.keys()].sort((a,b)=>!a-!b).map(c=>`${subh(c||"More")}${byC.get(c).map(item).join("")}`).join("");
    } else if(SUBG[k]){
      body=(k==="holiday"&&!narrowed?HP_LINK:"")+SUBG[k].map(([l,fn])=>{ const g=rs.filter(fn); return g.length?`${subh(l)}${l.includes("Thanksgiving")&&!narrowed?THANKS:""}${g.map(item).join("")}`:""; }).join("");
    } else {
      body=(k==="cocktail"&&!narrowed?BAR:"")+rs.map(item).join("");
    }
    return `<div class="group"${grpStyle(rs.length,subCount)}>${all?`<h3 class="tabh" aria-level="2"${sortBy==="all"?jumpId(label):""}><span>${esc(label)}</span></h3>`:""}${body}</div>`;
  }).join("");
  }
  if(!html){
    const where=col?col.name:all?"":(MEALS.find(m=>m[0]===filter)||[])[1], elsewhere=where&&basePool.length;
    if(words.length) html=hpHit(q)+(allergyNote(q)||`<p class="footnote">No recipes${where?" in "+esc(where):""} match “${esc(q)}”${favOnly||quick||prepOnly||lite||meatlessOnly?" with these filters on":""}. ${elsewhere?`<button class="linkbtn" data-f="all">Search every recipe</button>`:"Try an ingredient, like chicken or potato."}</p>`);
    else if(favOnly&&!fav.length) html=`<p class="footnote">No favorites yet. Tap the ☆ on any recipe to save it here.</p>`;
    else if(lite&&filter!=="all"&&!RECIPES.some(r=>inSec(r,filter)&&isLight(r))) html=`<p class="footnote">Treats, drinks, snacks and sauces don't get the 🪶. To find the lightest ones, turn off Lighter and sort by Fewest calories.</p>`;
    else html=`<p class="footnote">Nothing here matches these filters yet.</p>`;
  }
  if(hidden.length&&filter==="all"&&!narrowed&&!col) html+=`<details class="gd"><summary>Removed recipes (${hidden.length})</summary><div class="gdb view" style="gap:8px">${hidden.map(id=>recipeById(id)).filter(Boolean).map(r=>`<div class="item"><button class="row" data-id="${r.id}"><span class="badge ${r.kind}" aria-hidden="true">${ICONS[r.id]||"🍽️"}</span><span><b>${esc(r.title)}</b><span>Removed</span></span></button><button class="mini" data-restore="${r.id}" aria-label="Put back ${esc(r.title)}">↩</button></div>`).join("")}</div></details>`;
  const showJumps=inSection()&&!words.length&&jumps.length>=3&&count>=15;
  if(showJumps){
    html=`<nav class="filters jumps" aria-label="Jump to part of this list">${jumps.map(([id,l])=>`<button class="filter" data-jump="${id}">${esc(l)}</button>`).join("")}</nav>`+html;
  }
  list.innerHTML=html;
  if(typeof refreshJumpSpy==="function") refreshJumpSpy();
  badge(); renderToday(plainHome()?basePool:null);
}
/* speed: sections off screen aren't laid out until you scroll near them (content-visibility in styles.css).
   Until then the page holds their place with a guess from how many rows they have, so the scrollbar and the
   jump links are close; once a section has been drawn the browser remembers its real height. */
function sizeGuess(root){
  root.querySelectorAll(".group,.aisle").forEach(g=>{
    const rows=g.querySelectorAll(".item,li").length, chips=g.querySelectorAll(".pchip").length, subs=g.querySelectorAll("h4.sub").length;
    const h=g.classList.contains("group")?70*rows+40*subs+50:chips?25*chips+60:57*rows+50;
    g.style.containIntrinsicSize="auto "+Math.max(120,h)+"px";
  });
}


/* recently opened, kept on this phone: the last few recipes you looked at, so yesterday's is one tap away.
   These buttons use data-recent, not data-id: Back finds your place in a list by its data-id rows, and a
   second copy of a recipe above the list would send it to the wrong one. */
const RECENT="recipebox.recent";
let recent=[];
try{ const a=JSON.parse(localStorage.getItem(RECENT)||"[]"); if(Array.isArray(a)) recent=a.filter(x=>typeof x==="string"&&okId(x)).slice(0,8); }catch(e){}
function noteRecent(id){ recent=[id,...recent.filter(x=>x!==id)].slice(0,8); try{ localStorage.setItem(RECENT,JSON.stringify(recent)); }catch(e){} }
const stepsDone=r=>r.steps.reduce((n,_,i)=>n+(checked[r.id+"s"+i]?1:0),0);
// the recipe you're partway through: some steps ticked but not all, or one of its timers started. Ticks only last 12 hours.
function cookingNow(){
  if(Date.now()-cookAt>12*HOUR) return null;
  const busy=r=>{ const n=stepsDone(r); return (n>0&&n<r.steps.length)||Object.values(timers).some(T=>T.rid===r.id&&(T.running||T.ringing||T.left!==T.total)); };
  const seen=recent.map(id=>recipeById(id)).filter(r=>r&&shown(r));
  return seen.find(busy)||RECIPES.find(r=>shown(r)&&!recent.includes(r.id)&&busy(r))||null;
}
function renderRecent(){
  const kc=document.getElementById("keepcook"), rc=document.getElementById("recents"); if(!kc||!rc) return;
  const home=plainHome(), r=home?cookingNow():null;
  kc.hidden=!r;
  if(r){ const n=stepsDone(r), T=Object.values(timers).find(t=>t.rid===r.id&&(t.running||t.ringing));
    kc.dataset.recent=r.id;
    kc.innerHTML=`<span class="cando-ico" aria-hidden="true">${ICONS[r.id]||"🍳"}</span><span><b>Keep cooking: ${esc(r.title)}</b><span>${n?`${n} of ${r.steps.length} steps done`:"Timer started"}${T?(T.ringing?" · timer done":" · timer running"):""} · tap to resume</span></span>`; }
  const ids=home?recent.filter(id=>{ if(r&&id===r.id) return false; const x=recipeById(id); return x&&shown(x); }).slice(0,6):[];
  rc.hidden=!ids.length;
  rc.innerHTML=ids.length?`<span class="rc-lbl">Recent</span>`+ids.map(id=>`<button class="filter" data-recent="${id}"><span aria-hidden="true">${ICONS[id]||"🍽️"}</span> ${esc(titleOf(id))}</button>`).join(""):"";
}
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-recent]"); if(b&&okId(b.dataset.recent)) open(b.dataset.recent); });

/* a search for a holiday also offers that holiday's planner (data/holidays.js) */
const HP_WORDS=[["reveyon",/r[eé]veyon|christmas eve/],["christmas",/christmas|xmas/],["newyear",/new year|joumou/],["superbowl",/super ?bowl|game day/],["valentines",/valentine/],
  ["easter",/easter/],["cookout",/cookout|4th of july|fourth of july|july 4|independence day|memorial day|labor day/],["halloween",/halloween/],["thanksgiving",/thanksgiving|friendsgiving|turkey day/]];
function hpHit(q){
  const t=aliased(q), hit=HP_WORDS.find(([,re])=>re.test(t)), P=hit&&HOLIDAY_PLANS.find(x=>x.id===hit[0]); if(!P) return "";
  return `<button class="cando hp-hit" data-v="holiday" data-hp="${P.id}"><span class="cando-ico" aria-hidden="true">${P.ico}</span><span><b>${P.id==="cookout"?"Cookout":esc(hpName(P,hpNext(P)))} planner</b><span>${P.id==="cookout"?"Memorial Day, the Fourth and Labor Day: menu, shopping and timing":"The menu, shopping list and when to cook each dish"}</span></span></button>`;
}
/* nothing found for an excluded allergen: say why instead of a plain "no recipes" */
const ALLERGY_Q=[[/shrimp|crab|lobster|shellfish|scallop|clam|mussel|oyster|crawfish|prawn|lanbi|conch/,"shellfish","shellfish"],[/\bfish|salmon|tuna|\bcod\b|tilapia|\bbass\b|anchov|sardine|halibut|snapper|herring|aransò/,"fish","fish"],
  [/peanut|\bnuts?\b|almond|cashew|pecan|walnut|pistachio|hazelnut|macadamia/,"peanuts and tree nuts","peanuts"],[/coconut/,"coconut","coconut"],[/sesame|tahini/,"sesame","sesame"],[/sunflower/,"sunflower","sunflower"],
  [/\bpeas?\b|pea protein|split pea/,"peas","peas"],[/berr(?:y|ies)/,"berries","berries"],[/\beggs?\b|omelet|frittata|quiche|meringue|deviled/,"eggs","eggs"]];
function allergyNote(q){
  const t=fold(q);
  if(/\bcilantro\b/.test(t)) return `<p class="footnote allergy-miss">🌿 Built-in recipes skip fresh cilantro (parsley or green onion is used instead). You can customize your allergens anytime in <button class="linkbtn" data-v="guide">Allergies</button>.</p>`;
  const hit=ALLERGY_Q.find(([re])=>re.test(t)); if(!hit) return "";
  const what=hit[1], aid=hit[2], plural=/s$/.test(what)&&what!=="sesame";
  const inMine=me.allergy&&me.allergy.on&&(me.allergy.on.includes(aid)||(aid==="peanuts"&&me.allergy.on.includes("treenuts")));
  return `<p class="footnote allergy-miss">🛡️ ${what[0].toUpperCase()+what.slice(1)} ${plural?"are":"is"} ${inMine?"on your allergy list and ":""}not used in the built-in recipes. You can add your own recipes, or change your list in <button class="linkbtn" data-v="guide">Allergies</button>.</p>`;
}
