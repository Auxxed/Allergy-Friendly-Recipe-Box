// the homemade parts a recipe calls for, so their store-bought ingredients get the same checks
function partsOf(r,seen=new Set([r.id])){
  return r.ings.flatMap(i=>partIdsOf(i[3]).flatMap(id=>{ const p=!seen.has(id)&&recipeById(id); if(!p) return []; seen.add(id); return [p,...partsOf(p,seen)]; }));
}
const PARTS=new Map(), LABELS_CACHE=new Map();
const withParts=r=>{ let p=PARTS.get(r.id); if(!p){ p=[r,...partsOf(r)]; PARTS.set(r.id,p); } return p; };
const labelsFor=r=>{ let L=LABELS_CACHE.get(r.id); if(!L){ const wp=withParts(r); L=LABELS.filter(([n,re])=>wp.some(x=>(x.lab||[]).includes(n)||x.ings.some(i=>re.test(i[3])))); LABELS_CACHE.set(r.id,L); } return L; };
const checksFor=r=>CHECKS.filter(([,re,,aid])=>{
  if(aid&&me.allergy){
    const on=me.allergy.on||[];
    if(aid==="mustard"){ if(!on.includes("mustard")&&!isDefaultAllergyProfile()) return false; }
    else if(!on.includes(aid)) return false;
  }
  return withParts(r).some(x=>x.ings.some(i=>re.test(i[3])));
});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

const SUG_ALL=SUGGEST.flatMap(g=>g[1]);
const hasBrand=(i,b)=>brands.some(x=>x.i.toLowerCase()===i.toLowerCase()&&x.b.toLowerCase()===b.toLowerCase());
function addBrand(i,b){ if(!hasBrand(i,b)) brands.push({i,b,t:Date.now()}); }
function renderSuggest(){
  const el=document.getElementById("b-sug"), left=SUG_ALL.filter(s=>!hasBrand(s[0],s[1])), okLeft=left.filter(s=>!s[2].startsWith(CHK)).length;
  const open=el.open;
  el.innerHTML=`<summary>Pre-checked store products (${left.length} not added)</summary>`+
   `<p class="footnote">Checked against the default box allergens (egg, pea, coconut, nuts, sunflower, sesame, fish, shellfish, berries). If you added other allergens like dairy, wheat or soy, always read the box first.</p>`+
   (okLeft?`<button class="act primary" id="b-addall">Add the ${okLeft} clear ones</button>`:"")+
   SUGGEST.map(([h,items])=>`<p class="bhead">${esc(h)}</p><ul class="blist">`+items.map(s=>{ const k=SUG_ALL.indexOf(s), got=hasBrand(s[0],s[1]);
     return `<li class="${s[2].startsWith(CHK)?"chk":""}"><span><b>${esc(s[0])}</b> · ${esc(s[1])}${s[2]?`<small>${esc(s[2])}</small>`:""}</span>${got?`<span class="footnote">✓ Added</span>`:`<button class="mini" data-badd="${k}" aria-label="Add ${esc(s[1])} ${esc(s[0])}">+</button>`}</li>`; }).join("")+`</ul>`).join("")+
   `<p class="footnote">Left out: Gushers Strawberry Splash (berry), Wegmans Oats &amp; Honey with Almonds, and the blueberry and strawberry shredded wheats. Always recheck ingredient labels since formulas change.</p>`;
  el.open=open;
}
const brandTxt=x=>x.i+" · "+x.b, brandOn=x=>extras.some(e=>e.txt===brandTxt(x));
function renderBrands(){
  const el=document.getElementById("b-list"), old=Date.now()-182*864e5;
  el.innerHTML=brands.length?[...brands].sort((a,b)=>a.i.localeCompare(b.i)).map(x=>{ const k=brands.indexOf(x);
    return `<li><span><b>${esc(x.i)}</b> · ${esc(x.b)}<small class="${x.t<old?"stale":""}">${x.t<old?"Checked "+shortDate(x.t)+" · time to recheck":"Label checked "+shortDate(x.t)}</small></span><button class="mini cart${brandOn(x)?" on":""}" data-bcart="${k}" aria-pressed="${brandOn(x)}" aria-label="${brandOn(x)?"Take "+esc(x.i)+" off the shopping list":"Add "+esc(x.i)+" to the shopping list"}">🛒</button><button class="mini" data-bre="${k}" aria-label="Mark ${esc(x.b)} ${esc(x.i)} as rechecked today">✓</button><button class="mini" data-bdel="${k}" aria-label="Remove ${esc(x.b)} ${esc(x.i)}">✕</button></li>`; }).join("")
    :`<li class="footnote">Nothing saved yet. Add a product after you read its label.</li>`;
  renderSuggest();
}
/* look something up in the allergy guide. Finding nothing never reads as safe */
const ASKING=new Set("is are was were be it its a an the this that these those of in on to for from and or with without can could would should may might does do did has have had she her he him his they them their we our us my me you your safe okay ok fine allowed eat eating eats ate contain contains containing any there".split(" "));
function renderLookup(){
  const el=document.getElementById("g-res"), asked=fold(document.getElementById("g-q").value).split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>1), words=asked.filter(w=>!ASKING.has(w));
  el.hidden=!asked.length; if(!asked.length){ el.innerHTML=""; return; }
  if(!words.length){ el.innerHTML=`<p class="lu-none">Type a food or an ingredient, like tahini or mayo.</p>`; return; }
  const para=t=>t?`<p>${esc(t)}</p>`:"";
  const find=test=>{
    const out=[], has=(...t)=>test(fold(t.filter(Boolean).join(" "))), card=(src,name,body)=>out.push(`<li><span class="lu-src">${src}</span><b>${esc(name)}</b>${body}</li>`);
    for(const g of GUIDE) if(words.some(w=>hit(fold(g.n),w))||has(g.n,g.h,g.s)) card("Allergen guide",g.n,`<h4>Where it hides</h4>${para(g.h)}<h4>What to use instead</h4>${para(g.s)}`);
    for(const [n,,why] of CHECKS) if(has(n,why)) card("⚠️ Double-check",cap(n),para(why));
    for(const [n,,why] of LABELS) if(has(n,why)) card("🏷️ Check the label",cap(n),para(why));
    for(const g of STAPLES) for(const s of g.items) if((s.why||s.ok)&&has(s.n,s.why,s.ok)) card("Our staples",s.n,para(s.why)+para(s.ok));
    for(const x of brands) if(has(x.i,x.b)) card("Saved safe brands",x.i+" · "+x.b,para("Label checked "+shortDate(x.t)));
    for(const s of SUG_ALL) if(!hasBrand(s[0],s[1])&&has(s[0],s[1],s[2])) card("Pre-checked products",s[0]+" · "+s[1],para(s[2]));
    return out;
  };
  let out=find(f=>words.every(w=>hit(f,w))), wide=false;
  if(!out.length&&words.length>1){ out=find(f=>words.some(w=>hit(f,w))); wide=true; }
  if(!out.length){ el.innerHTML=`<p class="lu-none">Not in the guide yet. That doesn't mean it's safe — read the full ingredient list, or ask Kitchen AI below.</p>`; return; }
  const shownList=out.slice(0,15);
  el.innerHTML=(wide?`<p class="footnote">No one note has all of those words, so these have any of them.</p>`:"")+`<ul>${shownList.join("")}</ul>`+(out.length>shownList.length?`<p class="footnote">${out.length-shownList.length} more. ${wide?"Try one word.":"Add another word to narrow it down."}</p>`:"")+`<p class="footnote">These are kitchen reference notes, not a guarantee. Read the full label every time.</p>`;
}
function renderAllergyProfile(){
  const el=document.getElementById("allergy-profile"); if(!el) return;
  const a=me.allergy||defaultAllergy(), onSet=new Set(a.on), cust=a.custom||[];
  const total=RECIPES.filter(r=>!hidden.includes(r.id)).length;
  const safeCnt=RECIPES.filter(r=>!hidden.includes(r.id)&&!allergenHits(r).length).length;
  const activeCount=a.on.length+cust.length;
  const top=ALLERGEN_CATALOG.filter(x=>x.group==="top"), more=ALLERGEN_CATALOG.filter(x=>x.group!=="top");
  const chip=x=>`<button class="pchip ap-chip" type="button" data-atog="${x.id}" aria-pressed="${onSet.has(x.id)}">${esc(x.name)}</button>`;
  el.innerHTML=
    `<div class="ap-head"><div><h3>My allergy profile</h3><p class="ap-sub">${activeCount?`<b>${safeCnt}</b> of ${total} recipes fit your ${activeCount} selected avoid${activeCount===1?"":"s"}`:`No allergens selected · showing all <b>${total}</b> recipes`}</p></div>`+
    `<div class="ap-acts">${activeCount?`<button class="linkbtn" id="ap-clear" type="button">Clear all</button>`:""}${!isDefaultAllergyProfile()?`<button class="linkbtn" id="ap-reset" type="button">Reset defaults</button>`:""}</div></div>`+
    `<p class="footnote">Tap any allergen to turn it on or off for <b>this device</b>. Your recipes, Chef Card, and Kitchen AI adapt instantly.</p>`+
    `<div class="ap-grp"><span class="dc-lbl">Top allergens</span><div class="pchips ap-chips">${top.map(chip).join("")}</div></div>`+
    `<div class="ap-grp"><span class="dc-lbl">More allergens &amp; avoids</span><div class="pchips ap-chips">${more.map(chip).join("")}</div></div>`+
    `<form class="ap-form" id="ap-form" autocomplete="off"><input class="search" id="ap-in" type="text" maxlength="40" placeholder="Add your own (e.g. avocado, cinnamon, mushrooms)" aria-label="Add a custom allergen or ingredient to avoid"><button class="act primary" type="submit">+ Add</button></form>`+
    (cust.length?`<div class="ap-tags">${cust.map(t=>`<span class="ap-tag">${esc(t)}<button type="button" data-acdel="${esc(t)}" aria-label="Remove ${esc(t)}">✕</button></span>`).join("")}</div>`:"")+
    `<label class="ap-hide-row"><input type="checkbox" id="ap-hide"${a.hide?" checked":""}><span>Hide recipes containing my allergens <small>(turn off to browse all ${total} recipes with instant safe swaps &amp; 1-tap AI adaptation)</small></span></label>`;
}
function renderGuide(){
  renderAllergyProfile();
  renderLookup();
  const act=activeAllergens(), actIds=new Set(act.map(x=>x.id)), rest=GUIDE.filter(g=>!actIds.has(g.id));
  const row=g=>`<details class="gd"><summary>${esc(g.n)}</summary><div class="gdb"><h4>Where it hides</h4><p>${esc(g.h)}</p><h4>What to use instead</h4><p>${esc(g.s)}</p></div></details>`;
  document.getElementById("g-top").innerHTML=
    (act.length?`<section><h3>Your active allergy guide (${act.length})</h3><div class="gdlist">${act.map(x=>row({n:x.name,h:x.h,s:x.s})).join("")}</div></section>`:"")+
    (rest.length?`<details class="gd"><summary>📚 Browse ${act.length?"other":"all"} common allergen guides (${rest.length})</summary><div class="gdb view" style="gap:8px">${rest.map(row).join("")}</div></details>`:"");
  renderBrands();
  document.getElementById("g-body").innerHTML=
   `<div class="gnote"><h3>Check labels every time</h3><ul>`+
   `<li>Recipes and store brands change, so read the full ingredient list, not just the bold allergen line.</li>`+
   `<li>US labels only have to call out milk, egg, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy and sesame. Peas, coconut, sunflower, berries, corn and mustard may not show up in a Contains line.</li>`+
   `<li>Clams, oysters, scallops and squid aren't on that list either. If a shellfish allergy includes them, look for them by name.</li>`+
   `<li>Check the may contain and made in a facility lines too.</li>`+
   `<li>Hidden names: lysozyme and albumin (egg), casein and whey (milk), lecithin (sunflower or soy), pea protein, MCT oil (often coconut), tahini (sesame), natural flavors, spices and vegetable oil.</li></ul></div>`+
   `<details class="gd"><summary>🏷️ What to check, item by item</summary><div class="gdb"><p class="footnote">Each recipe lists the store-bought items it uses under Before you cook. Here's what to look for on each one.</p><ul class="labtbl">${[...LABELS].sort((a,b)=>a[0].localeCompare(b[0])).map(([n,,why])=>`<li><b>${esc(cap(n))}.</b> ${esc(why)}</li>`).join("")}</ul></div></details>`+
   `<div class="gnote"><h3>Built-in box baseline</h3><p>All ${RECIPES.filter(r=>!r.custom).length} built-in recipes are crafted without eggs, peas, coconut, peanuts, tree nuts, sunflower, sesame, fish, berries, shellfish, or fresh cilantro — and automatically filter or flag any extra allergens you enable above. Always check labels on the brands you buy.</p></div>`+
   `<button class="n-link" data-v="staples">🧂 Pantry staples and what to check on each label<span>Our staples →</span></button>`+
   `<p class="footnote">This is a kitchen guide, not medical advice. An allergist can confirm what is and isn't safe for you.</p>`;
}

/* what can I make: recipes ranked by how many ingredients are missing */
// the everyday things almost every recipe leans on; "+ Add the basics" ticks them all, and Our staples marks them
const BASICS=["salt","black pepper","olive or canola oil","all-purpose flour","granulated sugar","light brown sugar","baking powder","baking soda","vanilla extract","butter","milk",
  "garlic","onion","garlic powder","onion powder","smoked paprika","ground cinnamon","dried oregano or Italian seasoning","dried thyme",
  "long-grain white rice","bouillon cube","cornstarch","soy sauce","honey","white vinegar","ketchup"];
const BASICS_SET=new Set(BASICS);
const basicFits=k=>!me.allergy||!me.allergy.hide||!allergenIdsIn(k==="soy sauce"?"soy sauce, sesame-free":k).size;
let _basicsCache=null, _basicsVer=-1;
function basicsForProfile(){
  syncAllergyCaches();
  if(_basicsVer!==_allergyVer||!_basicsCache){ _basicsCache=BASICS.filter(basicFits); _basicsVer=_allergyVer; }
  return _basicsCache;
}
// "What can I make?" asks about the things you keep at home, one name each (data/pantry.js): lemons, not lemon juice,
// and one salt whatever a recipe calls it. haveKey is what a recipe line needs; itemOf is what gets ticked when
// someone says they have it (a "corn or flour tortillas" line has no item of its own, so its first choice is ticked).
const haveKey=k=>SAME[k]||k;
const itemOf=k=>{ k=haveKey(k); return EITHER[k]?EITHER[k][0]:k; };
const NEEDS={}, ALL_KEYS={};
const nice=k=>HOMENAME[k]||PLURAL[k]||k, chipName=k=>nice(k)+(HOMEMORE[k]?" ("+HOMEMORE[k]+")":"");
const listOf=ks=>{ const n=ks.map(nice); return n.length>2?n.slice(0,-1).join(", ")+" and "+n[n.length-1]:n.join(" and "); };
// the other wordings each item covers, so searching "kosher" finds salt and a swap's label checks still match
const ALSO={}; for(const k in SAME) (ALSO[SAME[k]]=ALSO[SAME[k]]||[]).push(k);
// what at home covers a need: the item itself, either choice of a "this or that" line, or a stand-in (swap: true,
// with a tip when it isn't one for one). null when nothing does. Stand-ins don't chain.
// A stand-in may not add an allergen the need doesn't already have (flour tortillas for corn tortillas
// only while gluten is off; butter for shortening only while dairy is off). The item the recipe asked for is never blocked.
let _aidCache=new Map(), _standinCache=new Map(), _aidVer=-1;
function _syncPantryAllergy(){
  if(typeof syncAllergyCaches==="function") syncAllergyCaches();
  if(_aidVer!==_allergyVer){ _aidCache.clear(); _standinCache.clear(); _aidVer=_allergyVer; }
}
function allergenIdsIn(label){
  if(typeof allergenHitsInIngs!=="function") return new Set();
  _syncPantryAllergy();
  let s=_aidCache.get(label);
  if(s===undefined){
    const hs=allergenHitsInIngs([["0000",1,"",label]]);
    s=new Set();
    for(let i=0;i<hs.length;i++) s.add(hs[i].id);
    _aidCache.set(label,s);
  }
  return s;
}
function standinOk(candidate,need){
  _syncPantryAllergy();
  const ck=candidate+"\u0000"+need;
  let ok=_standinCache.get(ck);
  if(ok!==undefined) return ok;
  const cand=allergenIdsIn(candidate);
  ok=true;
  if(cand.size){
    const already=allergenIdsIn(need);
    for(const id of cand) if(!already.has(id)){ ok=false; break; }
  }
  _standinCache.set(ck,ok);
  return ok;
}
function filledBy(k,H,cache){
  if(H.has(k)) return {by:[k]};
  if(cache){ const hit=cache.get(k); if(hit!==undefined) return hit; }
  let res=null;
  const or=EITHER[k];
  if(or){
    let got=null;
    for(let i=0;i<or.length;i++){ const o=or[i]; if(H.has(o)&&!allergenIdsIn(o).size){ got=o; break; } }
    if(!got) for(let i=0;i<or.length;i++){ const o=or[i]; if(H.has(o)&&standinOk(o,k)){ got=o; break; } }
    if(got) res={by:[got]};
  }
  if(!res){
    const ns=or||[k];
    outer: for(let ni=0;ni<ns.length;ni++){
      const n=ns[ni], subs=STANDIN[n];
      if(!subs) continue;
      for(let si=0;si<subs.length;si++){
        const a=subs[si], all=Array.isArray(a)?a:[a];
        let ok=true;
        for(let ai=0;ai<all.length;ai++) if(!H.has(all[ai])||!standinOk(all[ai],k)){ ok=false; break; }
        if(ok){ const t=SWAPTIP[n+">"+all[0]]; res={by:all,swap:true,tip:t!==undefined?t:SWAPTIP[n]||""}; break outer; }
      }
    }
  }
  if(cache) cache.set(k,res);
  return res;
}
// fast early-exit count of missing items up to `cap` (used by recipe list rows that only distinguish 0, 1, or 2+)
function missCountUpTo(r,H,cap,cache){
  const ns=NEEDS[r.id]; if(!ns) return 0;
  let miss=0;
  for(let i=0;i<ns.length;i++){
    const k=ns[i];
    if(H.has(k)||filledBy(k,H,cache)) continue;
    if(++miss>=cap) return miss;
  }
  return miss;
}
// the stand-ins a recipe is leaning on right now, one per ingredient: [{k, by, tip, opt}]
function swapsIn(r,H=haveSet()){
  const out=[];
  for(const g of r.ings){ const k=homeKey(g[3]), f=k&&filledBy(k,H); if(f&&f.swap&&!out.some(s=>s.k===k)) out.push({k,opt:isOpt(g[3]),...f}); }
  return out;
}
const swapTxt=s=>listOf(s.by)+" for "+nice(s.k);
// a stand-in brings its own label check: the ones the recipe doesn't already list, for Before you cook
const swapLabels=r=>{ const has=labelsFor(r), ns=swapsIn(r).flatMap(s=>s.by).map(k=>[chipName(k),k,...(ALSO[k]||[])].join(" | ")); return ns.length?LABELS.filter(l=>!has.includes(l)&&ns.some(n=>l[1].test(n))):[]; };
// on a recipe, anything not ticked in What can I make? shows as missing.
// Until that page has been opened, the basics count as at home, the same way it starts out.
let pantryBack="recipes";
const dayNum=ts=>{ const d=new Date(ts); return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); };
function addHave(k,fresh){ have.add(k); if(typeof SHELF!=="undefined"&&SHELF[k]&&(fresh||!haveAt[k])) haveAt[k]={t:Date.now()}; }
function dropHave(k){ have.delete(k); delete haveAt[k]; }
const freshLabel=(left,frozen)=>frozen?"Frozen":left<0?(left===-1?"1d past — check it":`${-left}d past — check it`):left===0?"Use today":left===1?"Use by tomorrow":`${left} days left`;
function freshInfo(k,now=Date.now()){
  if(!have.has(k)||typeof SHELF==="undefined"||!SHELF[k]) return null;
  const rec=haveAt[k]||{t:now}, total=rec.d||SHELF[k];
  if(rec.f) return {k,frozen:true,left:Infinity,age:0,total,status:"frozen",label:"Frozen",cat:catOf(k)};
  const age=Math.max(0,dayNum(now)-dayNum(rec.t)), left=total-age;
  const status=left<=0?"over":left<=2?"soon":"ok";
  return {k,frozen:false,left,age,total,status,label:freshLabel(left,false),cat:catOf(k)};
}
function customFreshInfo(x,now=Date.now()){
  const total=x.d||3, k="c:"+x.id;
  if(x.f) return {k,id:x.id,name:x.name,custom:true,frozen:true,left:Infinity,age:0,total,status:"frozen",label:"Frozen",cat:"Custom"};
  const age=Math.max(0,dayNum(now)-dayNum(x.t)), left=total-age;
  const status=left<=0?"over":left<=2?"soon":"ok";
  return {k,id:x.id,name:x.name,custom:true,frozen:false,left,age,total,status,label:freshLabel(left,false),cat:"Custom"};
}
const freshName=item=>item.custom?item.name:nice(item.k);
function trackedPerishables(){
  const now=Date.now(), out=[];
  for(const k of have){ const info=freshInfo(k,now); if(info) out.push(info); }
  for(const x of (customFresh||[])) out.push(customFreshInfo(x,now));
  return out.sort((a,b)=>(a.frozen?1:0)-(b.frozen?1:0)||a.left-b.left||freshName(a).localeCompare(freshName(b)));
}
// meat, dairy and leftovers past their date stay on the list to check or throw out, but nothing suggests cooking with them.
// Tired produce and bread can still be worth using up.
const stillGood=x=>x.left>=0||x.cat==="Produce"||x.cat==="Bread & tortillas";
function urgentPerishables(){ return (haveInit||(customFresh&&customFresh.length))?trackedPerishables().filter(x=>!x.frozen&&x.left<=1):[]; }
function activePerishables(){ return (haveInit||(customFresh&&customFresh.length))?trackedPerishables().filter(x=>!x.frozen&&stillGood(x)):[]; }
function perishableHits(r,items){ return items.filter(x=>!x.custom&&recipeUsesKey(r,x.k)); }
function rescueScore(hits){
  if(!hits.length) return 0;
  let s=0;
  for(const x of hits) s+=x.left<=0?10:x.left===1?7:x.left<=3?4:x.left<=7?2:1;
  return s+(hits.length-1)*3; // bonus for knocking out multiple perishables in one dish
}
function adjustFresh(k,delta){
  const now=Date.now();
  if(k.startsWith("c:")){
    const x=customFresh.find(c=>c.id===k.slice(2)); if(!x) return;
    const cur=customFreshInfo(x,now), base=x.d||3;
    const nextLeft=Math.max(-14,Math.min(60,(cur.frozen?base:cur.left)+delta));
    delete x.f;
    if(nextLeft>=base){ x.t=now; x.d=nextLeft; }
    else { x.t=now-(base-nextLeft)*864e5; }
    return;
  }
  if(!have.has(k)||typeof SHELF==="undefined"||!SHELF[k]) return;
  const base=SHELF[k], cur=freshInfo(k,now);
  const nextLeft=Math.max(-14,Math.min(60,(cur&&!cur.frozen?cur.left:base)+delta));
  if(nextLeft>=base) haveAt[k]={t:now,d:nextLeft};
  else haveAt[k]={t:now-(base-nextLeft)*864e5};
}
function toggleFreeze(k){
  if(k.startsWith("c:")){
    const x=customFresh.find(c=>c.id===k.slice(2)); if(!x) return false;
    if(x.f){ delete x.f; x.t=Date.now(); return false; }
    x.f=1; return true;
  }
  if(!have.has(k)||typeof SHELF==="undefined"||!SHELF[k]) return false;
  const rec=haveAt[k]||{t:Date.now()};
  if(rec.f){ haveAt[k]={t:Date.now()}; return false; }
  haveAt[k]={t:rec.t||Date.now(),f:1}; return true;
}
function addCustomFresh(name,days){
  const nm=String(name||"").trim().slice(0,40); if(!nm) return null;
  const d=Math.max(1,Math.min(60,Math.round(+days)||3));
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const rec={id,name:nm,t:Date.now(),d};
  customFresh.unshift(rec);
  if(customFresh.length>30) customFresh.length=30;
  return rec;
}
const haveSet=()=>haveInit?have:new Set([...have,...basicsForProfile()]);
function startHave(){ if(!haveInit){ basicsForProfile().forEach(k=>addHave(k)); haveInit=true; } }
const homeKey=n=>{ const k=ingKey(n); return k?haveKey(k):null; };
function _buildRecipePantry(r){
  if(!r||!r.id) return;
  const ings=r.ings||[], needsSet=new Set(), allSet=new Set();
  for(let i=0;i<ings.length;i++){
    const txt=ings[i][3], k=homeKey(txt);
    if(!k) continue;
    if(!isOpt(txt)) needsSet.add(k);
    allSet.add(k);
    const or=EITHER[k];
    if(or) for(let j=0;j<or.length;j++) allSet.add(or[j]);
  }
  NEEDS[r.id]=[...needsSet];
  ALL_KEYS[r.id]=allSet;
}
function indexRecipePantry(r){
  if(!r||!r.id) return;
  // what we worked out from the old ingredients (label checks, allergens, what counts as a pantry item) is worked out again
  PARTS.clear(); LABELS_CACHE.clear(); pantryKeys=null; clearAllergenCache();
  _buildRecipePantry(r);
}
for(let i=0;i<RECIPES.length;i++) _buildRecipePantry(RECIPES[i]);
const recipeUsesKey=(r,k)=>ALL_KEYS[r.id]?ALL_KEYS[r.id].has(k):r.ings.some(i=>{ const hk=homeKey(i[3]); return hk===k||(EITHER[hk]||[]).includes(k); });
function missingIn(r){
  const H=haveSet(), need=[], opt=[];
  for(const g of r.ings){ const k=homeKey(g[3]); if(!k||filledBy(k,H)) continue; (isOpt(g[3])?opt:need).push(k); }
  const N=[...new Set(need)];
  // swaps: needed ingredients a stand-in is covering, so the recipe still counts as ready
  return {need:N, opt:[...new Set(opt)].filter(k=>!N.includes(k)), swaps:swapsIn(r,H).filter(s=>!s.opt)};
}
function renderHave(r){
  const el=document.getElementById("d-have"); if(!el) return;
  const {need,opt,swaps}=missingIn(r), names=ks=>esc(cap(ks.map(nice).join(", "))), upd=`<button class="linkbtn" data-v="pantry">Update what I have</button>`;
  // one swap is named here; with more, each ingredient line below says its own
  const sw=swaps.length?`<span class="hb-sub hb-swap" style="flex-basis:100%">↔ ${swaps.length>1?`With ${swaps.length} swaps from what's at home, marked below`:"With a swap: "+esc(swapTxt(swaps[0]))}</span>`:"";
  el.hidden=false;
  if(!need.length){
    el.className="havebar ok";
    el.innerHTML=`<span class="hb-t">✓ You have everything${opt.length?" you need":""}</span>${upd}${sw}`+(opt.length?`<span class="hb-sub" style="flex-basis:100%">Optional, not at home: ${names(opt)}</span>`:"");
    return;
  }
  const on=inPlan(r.id);
  el.className="havebar no";
  el.innerHTML=`<span class="hb-head"><span class="hb-t">🧺 Missing ${need.length} ${need.length>1?"items":"item"}</span><span class="hb-list">${names(need)}</span></span>`+
    (opt.length?`<span class="hb-sub">Optional, also not at home: ${names(opt)}</span>`:"")+
    `<span class="hb-sub hb-tip">Have one after all? Tap <b>Missing</b> next to it.${haveInit?"":" Everyday basics like salt and oil count as at home."}</span>`+
    `<div class="actions">${on?`<button class="act on" data-v="list">✓ On the list</button>`:`<button class="act" id="d-needcart">🛒 Add to list</button>`}${upd}</div>`;
}
function rerenderHave(){
  if(view==="detail") renderDetail();
  else if(view==="cook"){ const was=!!(document.querySelector("#c-box .cookprep")||{}).open; renderCook(); const p=document.querySelector("#c-box .cookprep"); if(p) p.open=was; }
  else if(view==="pantry") renderPantry();
  else if(view==="list") renderShop();
  else if(view==="staples") renderStaples();
}

// every name a staple goes by, so a typed "soy sauce" or "Lemons" on the list counts as that staple
const stNorm=s=>fold(String(s)).replace(/[^a-z0-9]+/g," ").trim();
const ST_BY=new Map(), ST_KEY={};
for(const g of STAPLES) for(const s of g.items){ ST_KEY[s.k]=s;
  for(const x of [s.n,s.k,...(s.ks||[]),...(s.al||[])]){ const v=stNorm(x); for(const w of [v,v.replace(/s$/,""),v+"s"]) if(w&&!ST_BY.has(w)) ST_BY.set(w,s); } }
const ST_MEMO=new Map(), stapleOf=txt=>{ if(ST_MEMO.has(txt)) return ST_MEMO.get(txt); const v=stNorm(txt), s=ST_BY.get(v)||ST_BY.get(v.replace(/s$/,""))||null; ST_MEMO.set(txt,s); return s; };
const onListAsItem=s=>extras.some(x=>stapleOf(x.txt)===s);
const stapleOn=s=>s.id?inPlan(s.id):onListAsItem(s);
// what to know at the store: the brand we've checked, or else what to check on the label
function stapleStoreNote(s,old=Date.now()-182*864e5){
  const bs=brands.filter(b=>stapleOf(b.i)===s), lab=s.lab&&LABELS.find(([n])=>n===s.lab);
  if(bs.length) return `<small class="st-ok">✓ We use ${esc(bs.map(b=>b.b).join(" or "))}${old&&bs.some(b=>b.t<old)?' <span class="stale">· time to recheck the label</span>':""}</small>`;
  if(lab) return `<small class="st-lab">🏷️ ${esc(lab[2])}</small>`;
  return s.why?`<small class="st-lab">🏷️ ${esc(s.why)}</small>`:"";
}
let staplesBack="list";
// a staple your profile avoids (butter with dairy on) isn't one to keep stocked. The soy sauce we mean is the sesame-free one
const stapleFits=s=>!me.allergy||!me.allergy.hide||!(s.id?allergenHits(RECIPES.find(r=>r.id===s.id)):allergenHitsInIngs([["0000",1,"",s.k==="soy sauce"?"soy sauce, sesame-free":s.k]])).length;
function renderStaples(){
  // things a planned recipe already put on the list (and that aren't marked as at home)
  const via=new Set(plan.length?shopGroups().flatMap(([,ls])=>ls.filter(l=>!l.home).flatMap(l=>l.keys)):[]);
  const R=RECIPES.filter(shown), old=Date.now()-182*864e5;
  let added=0;
  const row=s=>{
    const keys=[...new Set([s.k,...(s.ks||[])].map(haveKey))], n=R.filter(r=>(NEEDS[r.id]||[]).some(k=>keys.includes(k))||(s.sv&&(r.lab||[]).includes(s.sv))).length;
    // rec: a recipe on the list already buys it, so there's nothing to add (a homemade one can still add its own recipe)
    const on=stapleOn(s), rec=!on&&keys.some(k=>via.has(k)), p=s.id&&PREP[s.id], tip=p?[p[3],p[4]&&p[4]+"."].filter(Boolean).join(" "):s.tip;
    if(on) added++;
    const name=s.id?`<button class="linkbtn st-n" data-id="${s.id}">${esc(s.n)}</button>`:`<b class="st-n">${esc(s.n)}</b>`;
    const meta=[n?`In ${n} recipe${n>1?"s":""}`:"",rec&&s.id?"a recipe on the list needs a batch":""].filter(Boolean).join(" · ");
    const btn=rec&&!s.id?`<button class="stbtn via" disabled aria-label="${esc(s.n)} is on the list for a recipe">✓ On list</button>`
      :`<button class="stbtn" data-stap="${esc(s.k)}" aria-pressed="${on}" aria-label="${esc(s.id?s.n+" ingredients on the shopping list":s.n+" on the shopping list")}">${on?"✓ On list":"🛒 Add"}</button>`;
    return `<li class="st"><div class="st-txt"><span class="st-top">${name}${BASICS.includes(s.k)?'<span class="sttag">Basic</span>':""}</span>`+
      (meta?`<small>${meta}</small>`:"")+(rec&&!s.id?`<small>On the list for a recipe</small>`:"")+stapleStoreNote(s,old)+(s.ok?`<small class="st-ok">✓ ${esc(s.ok)}</small>`:"")+(tip?`<small>${esc(tip)}</small>`:"")+
      `</div>${btn}</li>`;
  };
  const out=STAPLES.flatMap(g=>g.items).filter(s=>!stapleFits(s)).map(s=>s.n);
  const body=STAPLES.map(g=>[g,g.items.filter(stapleFits)]).filter(([,xs])=>xs.length).map(([g,xs])=>`<section class="aisle"><h3><span aria-hidden="true">${g.ico}</span> ${esc(g.g)}</h3><ul class="stlist">${xs.map(row).join("")}</ul>${g.note?`<p class="footnote">${esc(g.note)}</p>`:""}</section>`).join("")+
    (out.length?`<p class="footnote">Left out because of your allergy profile: ${esc(out.join(", "))}.</p>`:"");
  document.getElementById("st-sum").innerHTML=`<span>${added?`<b>${added}</b> added to the list`:"Nothing added yet"}</span><button class="act" data-v="list">View list</button>`;
  document.getElementById("st-body").innerHTML=body;
}

const PZONE_ICO={"Produce":"🥬 Produce & fridge","Meat":"🥩 Meat & freezer","Dairy":"🧀 Dairy & cold","Bread & tortillas":"🍞 Bread","Pantry":"🥫 Pantry & spices","Drinks & bar":"🍹 Drinks & bar","Make first":"🥣 Homemade"};
const PZONE_SHORT={"Produce":"Produce","Meat":"Meat","Dairy":"Dairy","Bread & tortillas":"Bread","Pantry":"Pantry","Drinks & bar":"Drinks","Make first":"Homemade"};
let pZone="all", pFocus="", pMeatless=false;
let _pAisleCache=[];
function _rebuildPantryChipCache(){
  const aisles=document.querySelectorAll("#p-chips .aisle");
  _pAisleCache=[];
  for(let i=0;i<aisles.length;i++){
    const a=aisles[i], chipEls=a.querySelectorAll(".pchip"), chips=[];
    for(let j=0;j<chipEls.length;j++){
      const c=chipEls[j], k=c.dataset.have;
      chips.push({el:c,k,hay:fold(c.textContent+" "+k+" "+(c.dataset.also||"")),cov:false,title:""});
    }
    _pAisleCache.push({el:a,cat:a.dataset.cat,chips});
  }
}
function renderPantryZones(){
  const el=document.getElementById("p-zones"); if(!el) return;
  const checkedCnt=have.size;
  const bp=basicsForProfile(), basicsCnt=bp.filter(k=>have.has(k)).length;
  const tracked=trackedPerishables(), urgCnt=tracked.filter(x=>!x.frozen&&x.left<=1).length;
  const chips=[`<button class="filter" data-pzone="all" aria-pressed="${pZone==="all"}">All</button>`];
  chips.push(`<button class="filter" data-pzone="__basics" aria-pressed="${pZone==="__basics"}">⭐ Basics (${basicsCnt}/${bp.length})</button>`);
  chips.push(`<button class="filter${urgCnt?" urg":""}" data-pzone="__fresh" aria-pressed="${pZone==="__fresh"}">⏰ Use soon${tracked.length?` (${urgCnt?urgCnt+"!":tracked.length})`:""}</button>`);
  if(checkedCnt) chips.push(`<button class="filter" data-pzone="__have" aria-pressed="${pZone==="__have"}">✓ Have (${checkedCnt})</button>`);
  for(let i=0;i<_pAisleCache.length;i++){
    const a=_pAisleCache[i], cs=a.chips; let n=0;
    for(let j=0;j<cs.length;j++) if(have.has(cs[j].k)) n++;
    chips.push(`<button class="filter" data-pzone="${esc(a.cat)}" aria-pressed="${pZone===a.cat}">${esc(PZONE_ICO[a.cat]||a.cat)}${n?` (${n})`:""}</button>`);
  }
  el.innerHTML=chips.join("");
}
function renderUrgentBanner(){
  const el=document.getElementById("p-urgent"); if(!el) return;
  const urg=urgentPerishables();
  if(!urg.length){ el.hidden=true; el.innerHTML=""; return; }
  const shownList=RECIPES.filter(shown), urgPantry=urg.filter(x=>!x.custom&&stillGood(x));
  const recCnt=urgPantry.length?shownList.filter(r=>urgPantry.some(x=>recipeUsesKey(r,x.k))).length:0;
  const summary=urg.slice(0,4).map(x=>`${freshName(x)} (${x.left<0?"past its date, check it":x.left===0?"today":"tomorrow"})`).join(", ")+(urg.length>4?` + ${urg.length-4} more`:"");
  el.hidden=false;
  el.innerHTML=`<div class="urg-txt"><b>⏰ Use soon (${urg.length})</b><span>${esc(cap(summary))}</span></div>`+
    `<div class="urg-acts">${recCnt?`<button class="act primary" data-pfocus="__urgent">🍳 Recipes (${recCnt})</button>`:""}${pZone!=="__fresh"?`<button class="act" data-pzone="__fresh">Manage →</button>`:""}</div>`;
}
function renderFreshness(){
  const el=document.getElementById("p-fresh"); if(!el) return;
  const tracked=trackedPerishables();
  const addForm=`<form class="fr-add" id="fr-add" autocomplete="off"><input class="search" id="fr-name" type="text" maxlength="40" placeholder="Track a fridge item (leftovers, rotisserie chicken…)" aria-label="Custom fridge item to track"><select class="search fr-days" id="fr-days" aria-label="Days until use by"><option value="2">2 days</option><option value="3" selected>3 days</option><option value="4">4 days</option><option value="5">5 days</option><option value="7">7 days</option><option value="14">14 days</option></select><button class="act primary" type="submit">+ Track</button></form>`;
  if(!tracked.length){
    el.innerHTML=addForm+`<div class="fr-empty"><b>Nothing perishable tracked yet</b><p class="footnote">Check off produce, meat, dairy, or bread in the other tabs — or add leftovers above — and their freshness countdowns will appear here.</p></div>`;
    return;
  }
  const shownList=RECIPES.filter(shown);
  const activePantry=tracked.filter(x=>!x.frozen&&!x.custom&&stillGood(x));
  const comboCnt=activePantry.length?shownList.filter(r=>activePantry.some(x=>recipeUsesKey(r,x.k))).length:0;
  const topNames=activePantry.slice(0,3).map(x=>nice(x.k)).join(", ")+(activePantry.length>3?` + ${activePantry.length-3} more`:"");
  const cookCard=comboCnt?`<div class="fr-cook"><div><b>Cook before it goes bad</b><span>Prioritizes recipes using the most soon-to-spoil items (${esc(topNames)})</span></div><button class="act primary" type="button" data-pfocus="__fresh">🍳 Best recipes (${comboCnt})</button></div>`:"";
  const row=item=>{
    const nm=freshName(item);
    const cnt=item.custom||!stillGood(item)?0:shownList.filter(r=>recipeUsesKey(r,item.k)).length;
    const base=item.custom?item.total:(SHELF[item.k]||5);
    const canFresh=!item.frozen&&(item.age>0||item.left<base);
    return `<li class="fr-row fr-${item.status}">`+
      `<div class="fr-top"><div class="fr-info"><b>${esc(cap(nm))}</b><span class="fr-cat">${esc(PZONE_SHORT[item.cat]||item.cat)}</span></div><span class="fr-pill ${item.status}">${esc(item.label)}</span></div>`+
      `<div class="fr-acts">`+
      (cnt?`<button class="fr-btn primary" type="button" data-pfocus="${esc(item.k)}">🍳 ${cnt} recipe${cnt===1?"":"s"}</button>`:"")+
      (!item.frozen?`<button class="fr-btn" type="button" data-fadj="${esc(item.k)}" data-fdelta="-1" aria-label="1 day less for ${esc(nm)}">−1d</button><button class="fr-btn" type="button" data-fadj="${esc(item.k)}" data-fdelta="2" aria-label="2 days more for ${esc(nm)}">+2d</button>`:"")+
      (canFresh?`<button class="fr-btn" type="button" data-ffresh="${esc(item.k)}" aria-label="Reset ${esc(nm)} to fresh today">↻ Fresh</button>`:"")+
      `<button class="fr-btn" type="button" data-ffreeze="${esc(item.k)}" aria-pressed="${item.frozen}">${item.frozen?"☀️ Thaw":"❄️ Freeze"}</button>`+
      `<button class="fr-btn done" type="button" data-fused="${esc(item.k)}" aria-label="Mark ${esc(nm)} used up">✓ Used</button>`+
      `</div></li>`;
  };
  el.innerHTML=cookCard+addForm+`<p class="footnote">Estimated fridge/counter life from when you ticked each item (or put groceries away). Tap a recipe count to cook with it, adjust days, or freeze it.</p>`+
    `<ul class="fr-list">${tracked.map(row).join("")}</ul>`;
}
let _pChipsSig="", _pChipKeySet=null;
function renderPantry(){
  if(!haveInit){ startHave(); save(); }
  const bp=basicsForProfile();
  document.getElementById("p-bnote").innerHTML=`${bp.length} everyday basics (tap <button class="linkbtn" data-pzone="__basics">Basics</button> to check them off one by one, or view <button class="linkbtn" data-v="staples">pantry staples</button>) · <b>≈</b> means a close stand-in works.`;
  const baseSig=_allergyVer+"|"+RECIPES.length;
  let needBuild=_pChipsSig!==baseSig||!_pAisleCache.length;
  if(!needBuild&&_pChipKeySet){ for(const k of have) if(!_pChipKeySet.has(k)){ needBuild=true; break; } }
  if(needBuild){
    // one button per thing at home: a "this or that" line shows as its choices, never as a button of its own
    const keySet=new Set(bp);
    for(const id in NEEDS){ const ns=NEEDS[id]; for(let i=0;i<ns.length;i++){ const k=ns[i], or=EITHER[k]; if(or) for(let j=0;j<or.length;j++) keySet.add(or[j]); else keySet.add(k); } }
    for(const k of have) keySet.add(k);
    _pChipKeySet=keySet; _pChipsSig=baseSig;
    const byCat=new Map();
    for(const k of keySet){ const c=catOf(k); let a=byCat.get(c); if(!a){ a=[]; byCat.set(c,a); } a.push(k); }
    document.getElementById("p-chips").innerHTML=CAT.map(([c])=>{
      const ks=byCat.get(c); if(!ks||!ks.length) return "";
      ks.sort((a,b)=>nice(a).localeCompare(nice(b)));
      return `<div class="aisle" data-cat="${esc(c)}" style="contain-intrinsic-size:auto ${Math.max(120,25*ks.length+60)}px"><h3>${esc(PZONE_ICO[c]||c)}</h3><div class="pchips">${ks.map(k=>`<button class="pchip" data-have="${esc(k)}" data-also="${esc((ALSO[k]||[]).join(" "))}" aria-pressed="${have.has(k)}">${esc(chipName(k))}</button>`).join("")}</div></div>`;
    }).join("");
    _rebuildPantryChipCache();
  } else {
    for(let i=0;i<_pAisleCache.length;i++){
      const cs=_pAisleCache[i].chips;
      for(let j=0;j<cs.length;j++){ const c=cs[j]; c.el.setAttribute("aria-pressed",String(have.has(c.k))); }
    }
  }
  renderPantryZones();
  renderUrgentBanner();
  renderPantryResults(); filterChips();
}
// an item that isn't ticked but that something ticked can stand in for gets a ≈, so it's clear why recipes stop asking for it.
// CHOICE: items no recipe asks for by name, only as one choice of a "this or that" line (taco shells). They're covered
// once every such line is.
const CHOICE={}; { const direct=new Set(Object.values(NEEDS).flat()); for(const e in EITHER) for(const o of EITHER[e]) if(!direct.has(o)) (CHOICE[o]=CHOICE[o]||[]).push(e); }
function markCovered(fillCache){
  for(let i=0;i<_pAisleCache.length;i++){
    const cs=_pAisleCache[i].chips;
    for(let j=0;j<cs.length;j++){
      const item=cs[j], k=item.k, lines=CHOICE[k];
      const f=!have.has(k)&&(filledBy(k,have,fillCache)||(lines&&lines.every(e=>filledBy(e,have,fillCache))&&filledBy(lines[0],have,fillCache)));
      const on=!!f;
      if(item.cov!==on){ item.cov=on; item.el.classList.toggle("cov",on); }
      const ttl=f?cap(listOf(f.by))+" can stand in for this":"";
      if(item.title!==ttl){ item.title=ttl; if(ttl) item.el.title=ttl; else item.el.removeAttribute("title"); }
    }
  }
}
// the ingredient search + zone filter in My pantry & fridge: hides chips that don't match without redrawing them
function filterChips(){
  const inp=document.getElementById("p-q"); if(!inp) return;
  const words=fold(inp.value.trim()).split(/\s+/).filter(Boolean); let any=false;
  const activeZone=words.length?"all":pZone;
  const chipsWrap=document.getElementById("p-chips"), freshWrap=document.getElementById("p-fresh");
  if(activeZone==="__fresh"){
    if(chipsWrap) chipsWrap.hidden=true;
    if(freshWrap){ freshWrap.hidden=false; renderFreshness(); }
    document.getElementById("p-qnone").hidden=true;
    return;
  }
  if(chipsWrap) chipsWrap.hidden=false;
  if(freshWrap) freshWrap.hidden=true;
  const bpSet=activeZone==="__basics"?new Set(basicsForProfile()):null;
  for(let i=0;i<_pAisleCache.length;i++){
    const a=_pAisleCache[i];
    const zoneOk=activeZone==="all"||activeZone==="__have"||activeZone==="__basics"||a.cat===activeZone;
    let n=0;
    if(zoneOk){
      const cs=a.chips;
      for(let j=0;j<cs.length;j++){
        const item=cs[j];
        let on=(activeZone!=="__have"||have.has(item.k))&&(!bpSet||bpSet.has(item.k));
        if(on&&words.length){
          for(let wi=0;wi<words.length;wi++) if(!hit(item.hay,words[wi])){ on=false; break; }
        }
        if(item.el.hidden===on) item.el.hidden=!on;
        if(on) n++;
      }
    }
    if(a.el.hidden===(n>0)) a.el.hidden=!n;
    if(n) any=true;
  }
  document.getElementById("p-qnone").hidden=any||(!words.length&&activeZone!=="__have");
}
// what a recipe still needs from the store, and the stand-ins it would lean on, given what's ticked
function shortOf(r,H,cache){
  const miss=[], swaps=[], ns=NEEDS[r.id];
  if(ns) for(let i=0;i<ns.length;i++){ const k=ns[i], f=filledBy(k,H,cache); if(!f) miss.push(k); else if(f.swap) swaps.push({k,...f}); }
  return {r,miss,swaps};
}
// Smart restock: missing ingredients that unlock the most new allergy-safe recipes right now (1-away weighted first, then 2-away)
function pantryUnlocks(scored){
  const counts=new Map();
  for(const x of scored){
    if(x.miss.length!==1&&x.miss.length!==2) continue;
    for(const raw of x.miss){
      const k=itemOf(raw);
      if(!k||have.has(k)||!basicFits(k)) continue;
      let e=counts.get(k); if(!e){ e={k,one:0,two:0}; counts.set(k,e); }
      if(x.miss.length===1) e.one++; else e.two++;
    }
  }
  return [...counts.values()]
    .filter(e=>e.one>0||e.two>=2)
    .sort((a,b)=>b.one-a.one||b.two-a.two||nice(a.k).localeCompare(nice(b.k)))
    .slice(0,5);
}
const _KIND_MEAL_IDX=Object.create(null);
for(let mi=0;mi<MEALS.length;mi++) for(const kd of MEALS[mi][2]) if(_KIND_MEAL_IDX[kd]===undefined) _KIND_MEAL_IDX[kd]=mi;
function renderPantryResults(){
  const fillCache=new Map();
  markCovered(fillCache); // ticking one thing can cover others, so the ≈ marks are redrawn along with the results
  const tracked=(haveInit||(customFresh&&customFresh.length))?trackedPerishables():[];
  const active=tracked.filter(x=>!x.frozen&&!x.custom&&stillGood(x));
  const urg=tracked.filter(x=>!x.frozen&&!x.custom&&x.left<=1&&stillGood(x));
  if(pFocus==="__urgent"&&!urg.length) pFocus="";
  else if(pFocus==="__fresh"&&!active.length) pFocus="";
  else if(pFocus&&pFocus!=="__urgent"&&pFocus!=="__fresh"&&!have.has(pFocus)) pFocus="";
  let pool=RECIPES.filter(shown);
  if(pMeatless) pool=pool.filter(isMeatless);
  if(pFocus==="__urgent") pool=pool.filter(r=>urg.some(x=>recipeUsesKey(r,x.k)));
  else if(pFocus==="__fresh") pool=pool.filter(r=>active.some(x=>recipeUsesKey(r,x.k)));
  else if(pFocus) pool=pool.filter(r=>recipeUsesKey(r,pFocus));
  // fewest missing first; within each tier, recipes that rescue the most / soonest-expiring items float to the top
  const trackForTags=pFocus==="__fresh"?active:urg;
  const m=pool.map(r=>{
    const s=shortOf(r,have,fillCache), hits=trackForTags.length?perishableHits(r,trackForTags):[], rscore=hits.length?rescueScore(hits):0;
    return {...s,urg:hits.length?hits.map(x=>x.k):_EMPTY_HITS,rscore};
  }).sort((a,b)=>a.miss.length-b.miss.length||b.rscore-a.rscore||b.urg.length-a.urg.length||a.swaps.length-b.swaps.length||a.r.title.localeCompare(b.r.title));
  const ready=[], close=[]; let far=0;
  for(let i=0;i<m.length;i++){ const l=m[i].miss.length; if(l===0) ready.push(m[i]); else if(l<=3) close.push(m[i]); else far++; }
  document.getElementById("p-sum").innerHTML=`<span><b>${ready.length}</b> ready to make · <b>${close.length}</b> missing 1–3 items</span>`+
    `<span class="pjumps">${ready.length?`<button class="act" data-pjump="p-ready">Ready ↓</button>`:""}${close.length?`<button class="act" data-pjump="p-close">Missing 1–3 ↓</button>`:""}${!ready.length&&!close.length?`<button class="act" data-pjump="p-results-sec">See recipes ↓</button>`:""}</span>`;
  const focusLabel=pFocus==="__fresh"?"your use-soon items (best combos first)":pFocus==="__urgent"?"your expiring items":nice(pFocus);
  const focusBar=pFocus?`<div class="pfocus"><span>🍳 Showing recipes using <b>${esc(focusLabel)}</b> (${m.length})</span><button class="linkbtn" id="p-focus-clr" type="button">Show all ✕</button></div>`:"";
  const unlocks=!pFocus?pantryUnlocks(m):[];
  const unlockCard=unlocks.length?`<section class="prepbox punlock" aria-label="Smart restock suggestions"><h3>✨ Buy next · unlocks the most recipes</h3><ul class="punlock-list">${unlocks.map(u=>{
    const nm=cap(nice(u.k)), bought=typeof isBuyingOne==="function"&&isBuyingOne(u.k);
    const sub=u.one?`Unlocks ${u.one} recipe${u.one===1?"":"s"} right away${u.two?` (+${u.two} closer)`:""}`:`Brings ${u.two} recipes within 1 item`;
    return `<li><span><b>${esc(nm)}</b><small>${esc(sub)}</small></span><span class="punlock-acts"><button class="needpill" type="button" data-gotit="${esc(u.k)}" aria-label="Mark ${esc(nm)} as at home">+ Have</button><button class="needpill buy${bought?" on":""}" type="button" data-pbuy="${esc(u.k)}" aria-pressed="${bought}" aria-label="${bought?"Remove "+esc(nm)+" from shopping list":"Add "+esc(nm)+" to shopping list"}">${bought?"✓ On list":"+ Buy"}</button></span></li>`;
  }).join("")}</ul></section>`:"";
  const swapLine=sw=>`With a swap: ${esc(swapTxt(sw[0]))}${sw.length>1?` and ${sw.length-1} more`:""}`;
  const urgTag=ks=>ks.length?`<span class="urg-use">⏰ Uses ${esc(ks.slice(0,3).map(nice).join(", "))}${ks.length>3?` +${ks.length-3}`:""}</span>`:"";
  const planSet=new Set(plan.map(p=>p.id));
  const row=({r,miss,swaps,urg:uk})=>`<div class="item"><button class="row" data-id="${r.id}"><span class="badge ${r.kind}" aria-hidden="true">${ICONS[r.id]||"🍽️"}</span><span><b>${esc(r.title)}</b>${miss.length?`<span class="miss">Missing: ${esc(miss.slice(0,4).map(nice).join(", "))}${miss.length>4?` and ${miss.length-4} more`:""}</span>`:`<span class="ready">${swaps.length?swapLine(swaps):"You have everything"}</span>`}${urgTag(uk)}</span></button>${cartBtn(r,planSet)}</div>`;
  // each recipe sits under its own section (Breakfast, Dinner, Desserts...), in the same order as the recipe list
  const byCat=xs=>{
    const buckets=MEALS.map(()=>[]);
    for(let i=0;i<xs.length;i++){ const mi=_KIND_MEAL_IDX[xs[i].r.kind]; if(mi!==undefined) buckets[mi].push(xs[i]); }
    let out="";
    for(let mi=0;mi<MEALS.length;mi++){
      const g=buckets[mi]; if(!g.length) continue;
      out+=`<p class="p-cat"><span aria-hidden="true">${MEALS[mi][3]}</span> ${esc(MEALS[mi][1])} <span>${g.length}</span></p>`+g.map(row).join("");
    }
    return out;
  };
  const renderTier=xs=>(pFocus==="__fresh"||pFocus==="__urgent")?xs.map(row).join(""):byCat(xs);
  document.getElementById("p-results").innerHTML=focusBar+unlockCard+
    (ready.length?`<h4 class="sub" id="p-ready">Ready to make · ${ready.length}</h4>${renderTier(ready)}`:"")+
    (close.length?`<h4 class="sub" id="p-close">Missing 1–3 items · ${close.length}</h4>${renderTier(close)}`:"")+
    (!ready.length&&!close.length?`<p class="footnote">${pFocus?"No recipes match with 3 or fewer missing items right now.":"Tick a few more things you have and matches will show up here."}</p>`:"")+
    (far?`<p class="footnote">${far} more recipe${far>1?"s need":" needs"} 4 or more items.</p>`:"");
}

/* cooked it: list every ingredient the recipe used so you can tap anything you ran out of (including staples and spices),
   taking it off what's at home and optionally putting it straight on the shopping list. */
const KEEPS=/^dried |^ground (?!beef|turkey|pork|lamb|chicken)|powder$|paprika|pepper flakes|peppercorns|black pepper|cayenne|chili powder|garam masala|extract|seasoning|saz[oó]n|adobo|bay leaves|whole cloves|cinnamon sticks|nutmeg|salt$|^salt|baking (soda|powder)|cornstarch|yeast|vinegar|soy sauce|honey|ketchup|hot sauce|maple|molasses|mustard|tomato paste|oil$|sugar$|flour$/i;
const isStapleKeep=k=>BASICS.includes(k)||KEEPS.test(k);
function usedUpKeys(r){
  const H=haveSet();
  // every ingredient the recipe used: the item itself (or the stand-in that covered it) if it's at home
  const ks=[...new Set(r.ings.flatMap(g=>{ const k=homeKey(g[3]), f=k&&filledBy(k,H); return f?f.by:[]; }))].filter(k=>H.has(k));
  const rank=k=>{ if(isStapleKeep(k)) return 10; const c=catOf(k); return c==="Meat"?0:/^canned /.test(k)?1:c==="Produce"?2:c==="Dairy"?3:c==="Bread & tortillas"?4:5; };
  return ks.sort((a,b)=>rank(a)-rank(b)||nice(a).localeCompare(nice(b)));
}
let uu=null; // the open "Used anything up?" sheet: {r, ks, sel, ret}
const uuLabel=()=>uu&&uu.sel.size?`Mark ${uu.sel.size} as out`:"Done";
function offerUsedUp(r){
  if(!haveInit){ startHave(); save(); }
  const ks=usedUpKeys(r); if(!ks.length) return;
  const main=ks.filter(k=>!isStapleKeep(k)), staples=ks.filter(isStapleKeep);
  // meat and canned goods usually go in whole, so they start out picked; everything else (including staples & spices) is one tap away
  uu={r,ks,sel:new Set(main.filter(k=>catOf(k)==="Meat"||/^canned /.test(k))),ret:document.activeElement};
  document.getElementById("uu-sub").textContent=`Tap any ingredient ${r.title} used up. It comes off your pantry so What can I make? stays accurate.`;
  const chip=k=>`<button class="pchip" data-uu="${esc(k)}" aria-pressed="${uu.sel.has(k)}">${esc(nice(k))}</button>`;
  document.getElementById("uu-chips").innerHTML=
    (main.length?`<div class="uu-grp"><span class="dc-lbl">Main &amp; fresh ingredients</span><div class="pchips">${main.map(chip).join("")}</div></div>`:"")+
    (staples.length?`<div class="uu-grp"><span class="dc-lbl">Staples, oils &amp; spices</span><div class="pchips">${staples.map(chip).join("")}</div></div>`:"");
  const rb=document.getElementById("uu-rebuy"); if(rb) rb.checked=false;
  document.getElementById("uu-done").textContent=uuLabel();
  document.getElementById("uu-bg").hidden=false; const s=document.getElementById("usedup"); s.hidden=false;
  const f=s.querySelector(".pchip"); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
}
function closeUsedUp(){
  if(!uu) return; const ret=uu.ret; uu=null;
  document.getElementById("usedup").hidden=true; document.getElementById("uu-bg").hidden=true;
  if(ret&&ret.isConnected) try{ ret.focus({preventScroll:true}); }catch(e){}
}
function applyUsedUp(){
  if(!uu) return;
  const ks=[...uu.sel], rb=document.getElementById("uu-rebuy"), rebuy=!!(rb&&rb.checked);
  closeUsedUp();
  if(!ks.length) return;
  const prev=new Set(have), prevAt=clone(haveAt), prevExtras=clone(extras), added=[];
  ks.forEach(k=>{
    dropHave(k);
    if(rebuy){
      const txt=cap(nice(k)), target=stNorm(nice(k));
      if(!extras.some(x=>stNorm(x.txt)===target||extraKey(x)===k)){
        const item={id:Date.now().toString(36)+added.length.toString(36)+Math.random().toString(36).slice(2,5),txt};
        extras.push(item); added.push(item.id);
      }
    }
  });
  save(); badge(); rerenderHave();
  const msg=added.length?`Marked ${ks.length} as out & added ${added.length} to shopping list`:`Marked ${ks.length} as out of stock`;
  toast(msg,"Undo",()=>{
    have=prev; haveAt=prevAt;
    if(added.length){ extras=prevExtras; for(const id of added) delete got["x:"+id]; }
    save(); badge(); rerenderHave();
  });
}

/* make tonight: a few recipes you can make right now from what's at home, fitted to the time of day.
   Favorites, recipes using expiring perishables, and things you haven't made lately come first; the order changes each day. */
let tonightOff=0;
function tonightList(){
  const h=new Date().getHours(), slot=h<11?"breakfast":h<15?"lunch":"dinner";
  const H=haveSet(), fillCache=new Map(), day=dkey(new Date()), planned=new Set(week[day]||[]), favSet=new Set(fav), now=Date.now();
  const urgKeys=urgentPerishables().filter(stillGood).map(x=>x.k);
  const rnd=id=>{ let x=7; for(const c of day+id) x=(x*31+c.charCodeAt(0))>>>0; return (x%997)/997; };
  const score=(r,urg)=>{ let s=rnd(r.id); if(favSet.has(r.id)) s+=2; if(slot==="lunch"&&r.kind==="lunch") s+=1.5;
    if(urg.length) s+=2.5;
    const m=made[r.id], l=m&&m.length?m[m.length-1]:0, d=l?(now-l)/864e5:1e9;
    if(d<7) s-=3; else if(d<14) s-=1; else if(!l) s+=.5;
    if(ratings[r.id]==="love") s+=1.5; else if(ratings[r.id]==="no") s-=3;
    if(me.goal&&isLight(r)) s+=1; return s; };
  const kinds=slot==="breakfast"?["breakfast"]:slot==="lunch"?["lunch","dinner","world","takeout"]:["dinner","world","takeout"];
  const ready=[], near=[];
  for(let i=0;i<RECIPES.length;i++){
    const r=RECIPES[i];
    if(!kinds.includes(r.kind)||planned.has(r.id)||!shown(r)) continue;
    const mc=missCountUpTo(r,H,2,fillCache);
    if(mc>1) continue;
    const s=shortOf(r,H,fillCache), urg=urgKeys.length?urgKeys.filter(k=>recipeUsesKey(r,k)):_EMPTY_HITS;
    const item={...s,urg,s:score(r,urg)};
    if(mc===0) ready.push(item); else near.push(item);
  }
  const by=(a,b)=>b.s-a.s; ready.sort(by); near.sort(by);
  // late in the day, something that can't be on the table by about 8 goes to the back of the line
  const left=slot==="dinner"?Math.max(45,(20-h)*60):Infinity, fits=x=>minutes(x.r)<=left;
  return {slot,list:[...ready.filter(fits),...near.filter(fits),...ready.filter(x=>!fits(x)),...near.filter(x=>!fits(x))]};
}
const tonightN=()=>window.innerWidth>=960?3:2; // two ideas on a phone, so the recipe sections start sooner
function renderTonight(){
  const el=document.getElementById("tonight"); if(!el) return;
  if(!haveInit||!plainHome()){ el.hidden=true; return; }
  const {slot,list}=tonightList(); if(!list.length){ el.hidden=true; return; }
  if(tonightOff>=list.length) tonightOff=0;
  const many=tonightN(), picks=[...new Set(Array.from({length:many},(_,i)=>list[(tonightOff+i)%list.length]))];
  const head={breakfast:["🍳","Make this morning"],lunch:["🥪","Make for lunch"],dinner:["🍽️","Make tonight"]}[slot];
  el.hidden=false;
  el.innerHTML=`<div class="tn-head"><h3 id="tn-title"><span aria-hidden="true">${head[0]}</span> ${head[1]}</h3>${list.length>many?`<button class="linkbtn" id="tn-more">↻ Other ideas</button>`:""}</div>`+
    picks.map(({r,miss,swaps,urg})=>{ const n=nut(r);
      return `<div class="item"><button class="row" data-id="${r.id}">${badgeHTML(r)}<span><b>${esc(r.title)}</b><span class="meta tn-meta">${lovedTag(r)}${miss.length?`<span class="miss">Missing: ${esc(nice(miss[0]))}</span>`:`<span class="ready">✓ ${swaps.length?"Ready with a swap":"All at home"}</span>`}${urg&&urg.length?` · <span class="urg-use">⏰ Uses ${esc(nice(urg[0]))}</span>`:""} · ${me.show&&n?kcal(n[0])+" cal · ":""}${esc(r.time)}</span></span></button>${cartBtn(r)}</div>`; }).join("")+
    `<button class="linkbtn tn-all" data-v="pantry">See everything you can make →</button>`;
}

