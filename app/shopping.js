/* shopping list: combine ingredients across the chosen recipes */
const VOL={pinch:1/16,tsp:1,tbsp:3,cup:48,"fl oz":6}, WT={oz:1,lb:16}, EACH_OZ={"russet potatoes":8,"sweet potatoes":10,"chicken breast":8,"chicken breasts":8,"chicken thighs":4,"bone-in chicken thighs":6,"carrot":3}, CUP_OZ={"baby spinach":1};
const catOf=key=>AISLE[key]?AISLE[key]:MAKE[key]?"Make first":BAR_RE.test(key)?"Drinks & bar":/^(shallots?|rosemary|sage leaves|thyme leaves|sprigs thyme)$/.test(key)?"Produce":/\bduck\b|^pepperoni$/.test(key)?"Meat":/powder|canned|broth|\bstock\b|paste|sauce|ketchup|pineapple|cider|\bflour$|bouillon|cookies|crackers/i.test(key)?"Pantry":/tortilla|breadcrumb|bread|bun|\brolls?\b|biscuit/i.test(key)?"Bread & tortillas":CAT.find(([,re])=>re.test(key))[0];
const isOpt=n=>/optional|mustard option|mustard-free option/i.test(n);
const KEY_MEMO=new Map();
// Trie-factored fast-reject regex + chunked matcher for ALIAS (exact first-match priority, ~3x faster on boot)
const ALIAS_ANY_RE=(()=>{
  if(typeof _splitTopRe==="function"&&typeof _trieGroupRe==="function"){
    const wb=[], any=[], rest=[];
    for(const [re] of ALIAS){
      for(const b of _splitTopRe(re.source)){
        if(b.startsWith("\\b")) wb.push(b.slice(2));
        else if(b[0]>="a"&&b[0]<="z"&&b[1]!=="?"&&b[1]!=="*"&&b[1]!=="+") any.push(b);
        else rest.push(b);
      }
    }
    const parts=[];
    if(wb.length) parts.push("\\b(?:"+_trieGroupRe(wb,0)+")");
    if(any.length) parts.push("(?:"+_trieGroupRe(any,0)+")");
    for(const r of rest) parts.push("(?:"+r+")");
    return new RegExp(parts.join("|"));
  }
  return new RegExp(ALIAS.map(([re])=>"(?:"+re.source+")").join("|"));
})();
const ALIAS_CHUNKS=[];
for(let i=0;i<ALIAS.length;i+=10){
  const slice=ALIAS.slice(i,i+10);
  ALIAS_CHUNKS.push([new RegExp(slice.map(([re])=>"(?:"+re.source+")").join("|")),slice]);
}
const _RK_PAREN=/\([^)]*\)/g, _RK_BONELESS=/boneless,?\s*skinless/, _RK_BONEIN=/bone-in,?\s*skin-on/, _RK_RIPE=/\bvery ripe\b/;
const _RK_ADJ=/\b(cold|unsalted|packed|fresh|large|small|medium|light|raw|scrubbed|thinly|sliced(?! cheddar)|diced|minced)\b/g, _RK_WS=/\s+/g;
const _RK_WATER=/\bwater\b/, _RK_WATER_OK=/water chestnut|\b(coconut|rose|blossom|flower|sparkling|tonic|soda|seltzer|mineral) water|\bin water\b/;
const _RK_SLICE=/^slices (.*\b(?:american|cheddar|provolone|swiss)\b.*) cheese$/;
function ingKey(name){ let k=KEY_MEMO.get(name); if(k===undefined){ k=rawKey(name); KEY_MEMO.set(name,k); } return k; }
function rawKey(name){
  // cut words before a comma ("bone-in, skin-on chicken thighs") would otherwise become the whole key
  let n=name.toLowerCase();
  if(n.includes("(")) n=n.replace(_RK_PAREN,"");
  if(n.includes("boneless")) n=n.replace(_RK_BONELESS,"");
  if(n.includes("bone-in")) n=n.replace(_RK_BONEIN,"bone-in");
  if(n.includes("very ripe")) n=n.replace(_RK_RIPE,"");
  const ci=n.indexOf(","); if(ci>=0) n=n.slice(0,ci);
  n=n.replace(_RK_ADJ,"").replace(_RK_WS," ").trim();
  if((_RK_WATER.test(n)&&!_RK_WATER_OK.test(n))||n==="ice") return null;
  if(n==="flour") return "all-purpose flour"; // how people write it in their own recipes
  if(n.startsWith("slices ")) n=n.replace(_RK_SLICE,"$1 cheese slices"); // counted in slices, so not a bag of shredded
  if(!ALIAS_ANY_RE.test(n)) return n;
  for(let c=0;c<ALIAS_CHUNKS.length;c++){
    const ch=ALIAS_CHUNKS[c];
    if(!ch[0].test(n)) continue;
    const sl=ch[1];
    for(let j=0;j<sl.length;j++) if(sl[j][0].test(n)) return sl[j][1];
  }
  return n;
}
// the label checks that go with an ingredient, and the allergen word the list must not lose ("soy sauce, sesame-free")
const LAB_BY=new Map(), labsOf=n=>{ if(!LAB_BY.has(n)) LAB_BY.set(n,LABELS.filter(([,re])=>re.test(n))); return LAB_BY.get(n); };
// every "-free" product tag on the ingredient, not option labels like "(mustard-free option)"
const freeTags=n=>{ const tags=[]; for(const m of String(n).matchAll(/\b[a-z]+(?:-[a-z]+)?-free\b(?!\s+option\b)/gi)){ const tag=m[0].toLowerCase(); if(!tags.includes(tag)) tags.push(tag); } return tags; };
const withFree=(name,free)=>free.size?name+" ("+[...free].join(", ")+")":name;
// units only people's own recipes use ("200 g flour", "3 cloves garlic", "1 stick butter"), turned into ones the list adds up.
// Anything else ("2 cans") keeps its unit, and the line says it
const OWN_VOL={ml:.2029,l:202.9,pint:96,quart:192,gallon:768}, OWN_WT={g:.03527,kg:35.27};
function ownUnit(u,a,n){
  u=u.toLowerCase().replace(/^(pinch|bunch|dash)es$/,"$1").replace(/([^s])s$/,"$1");
  if(OWN_VOL[u]) return ["tsp",a*OWN_VOL[u],n];
  if(OWN_WT[u]) return ["oz",a*OWN_WT[u],n];
  if(u==="stick"&&/\bbutter\b/i.test(n)) return ["tbsp",a*8,n];
  if(u==="clove"&&/\bgarlic\b/i.test(n)) return ["",a,"garlic cloves"];
  if(u==="slice"&&/\bbacon\b/i.test(n)) return ["",a,"slices bacon"];
  return [u,a,n];
}
function buildShop(){
  const m={};
  for(const p of plan){
    const r=recipeById(p.id); if(!r) continue;
    const k=p.serv/r.base, pan=typeof panFor==="function"?panFor(r,p.serv):null;
    for(const g of r.ings){
      let [id,,u,n]=g, fixed=pan&&pan.fixed&&pan.fixed[id]!=null;
      let a=fixed?pan.fixed[id]:qtyFor(g,k);
      if(pan&&pan.names&&pan.names[id]) n=pan.names[id];
      if(u&&!(u in VOL)&&!(u in WT)) [u,a,n]=ownUnit(u,a,n);
      const key=ingKey(n); if(!key) continue;
      let fam=u===""?"ct":(u in VOL?"vol":(u in WT?"wt":u)), base=fam==="vol"?a*VOL[u]:fam==="wt"?a*WT[u]:a;
      if(fam==="ct"&&EACH_OZ[key]){ fam="wt"; base=a*EACH_OZ[key]; }
      if(fam==="vol"&&CUP_OZ[key]){ fam="wt"; base=base/48*CUP_OZ[key]; }
      const mk=key+"|"+fam, it=m[mk]||(m[mk]={key,fam,mk,total:0,recipes:new Set(),optional:true,labs:new Set(),free:new Set()});
      it.total+=base; it.recipes.add(r.title); if(!isOpt(n)) it.optional=false;
      for(const l of labsOf(n)) it.labs.add(l);
      for(const tag of freeTags(n)) if(!key.toLowerCase().includes(tag)) it.free.add(tag);
    }
  }
  return Object.values(m);
}
function fmtAmt(it){
  const t=it.total;
  if(it.fam==="vol"){ if(t>=12) return fmt(t/48)+(t/48>1.0001?" cups":" cup"); if(t>=3) return fmt(t/3)+" tbsp"; if(t<.2) return "a pinch"; return fmt(t)+" tsp"; }
  if(it.fam==="wt") return (t>=16&&!/canned/.test(it.key))?fmt(t/16)+" lb":fmt(t)+" oz";
  return fmt(t)+(it.fam==="ct"?"":" "+(t>1.0001?plural(it.fam):it.fam));
}
function itemName(it){
  return PLURAL[it.key]&&(it.fam!=="ct"||it.total>1.0001)?PLURAL[it.key]:it.key;
}
const BUYBY={}; for(const r of BUY) for(const key in r.k) BUYBY[key]=r;
const makeNote=it=>{ const m=MAKE[it.key], b=Math.max(1,Math.ceil(it.total/m[0]-.05)); return "make "+b+(b>1?" batches":" batch")+" · "+m[1]; };
const AISLES=["Make first","Produce","Meat","Dairy","Bread & tortillas","Pantry","Drinks & bar"];
const plural=w=>w==="loaf"?"loaves":/(ch|sh|x|s)$/.test(w)?w+"es":w+"s";
function pickPack(n,packs){
  for(const p of packs) if(n<=p[0]*1.05) return [1,p];
  const p=packs[packs.length-1]; return [Math.max(1,Math.ceil(n/p[0]-.05)),p];
}
// the "needs" line names each part when the store item looks different from the recipe (lemons vs. lemon juice)
function needLabel(rule,c,name,multi){
  if(rule.as&&rule.as[c.mk]) return rule.as[c.mk];
  if((rule.packs&&!multi)||c.key===name||c.key===rule.name) return "";
  return c.fam==="ct"&&c.total>1.0001&&PLURAL[c.key]?PLURAL[c.key]:c.key;
}
function buyLine(rule,comps){
  let shared=0, add=0;
  for(const c of comps){ const m=rule.k[c.key], u=c.total/m[c.fam]; if(m.s) shared=Math.max(shared,u); else add+=u; }
  const n=shared+add; let amt, name, note=rule.note||"";
  if(rule.say){ const s=rule.say(n); amt=s[0]; name=s[1]; if(s[2]) note=s[2]; }
  else if(rule.each){ const c=Math.max(1,Math.ceil(n-.1)); amt=String(c); name=rule.each[c>1?1:0]; }
  else { const [c,p]=pickPack(n,rule.packs); amt=c===1&&p[1].startsWith("½")?p[1]:c+" "+(c>1?plural(p[1]):p[1]); name=rule.name; note=[p[2],rule.note].filter(Boolean).join(" · "); }
  const multi=new Set(comps.map(c=>c.key)).size>1;
  const needs=comps.map(c=>{ const l=needLabel(rule,c,name,multi); return fmtAmt(c)+(l?" "+l:""); }).join(" + ");
  const buys=q=>rule.say?rule.say(q)[0]:rule.each?String(Math.max(1,Math.ceil(q-.1))):pickPack(q,rule.packs).join();
  return {id:"b:"+rule.id, qty:n, buys, keys:comps.map(c=>haveKey(c.key)), cat:catOf(comps[0].key), amt, name:withFree(name,new Set(comps.flatMap(c=>[...c.free]))), note, needs:needs===amt||needs===amt+" "+name?"":needs,
    recipes:new Set(comps.flatMap(c=>[...c.recipes])), optional:comps.every(c=>c.optional), labs:[...new Set(comps.flatMap(c=>[...c.labs]))]};
}
// without a pack rule only whole produce, meat by weight and things named by their container (cans, a bottle) are store amounts;
// a bunch of herbs, a jar of spice or a homemade sauce shows what the recipes need instead
const storeAmt=(it,cat)=>it.fam==="ct"?(cat==="Produce"&&!/leaves|sprigs|stalks/.test(it.key))||/^(cans?|bottles?|packets?|loaf|heads?)\b/.test(it.key):it.fam==="wt"&&cat==="Meat";
// one of something a recipe names in the plural: "1 pork chop", not "1 pork chops"
const oneWord=k=>/[^s]$|ss$|bitters$/.test(k)?k:k.endsWith("leaves")?k.slice(0,-6)+"leaf":k.replace(/(tomato|potato)es$/,"$1").replace(/s$/,"");
const oneOf=k=>/^(can|bottle|packet|head)s\b/.test(k)?k.replace(/^(can|bottle|packet|head)s\b/,"$1"):k.split(" or ").map(oneWord).join(" or ");
function plainLine(it){
  const cat=it.fam==="can"?"Pantry":catOf(it.key); let amt=fmtAmt(it), name=itemName(it), needs="";
  const buys=q=>it.fam==="ct"?Math.max(1,Math.ceil(q-.1)):it.fam==="wt"&&cat==="Meat"?Math.ceil(q/4-.01)*4:fmtAmt({...it,total:q}), qty=it.total;
  if(it.fam!=="ct"&&!storeAmt(it,cat)) return {id:it.mk, qty, buys, key:it.key, keys:[haveKey(it.key)], cat, amt:"", need:amt, name:withFree(name,it.free), note:MAKE[it.key]?makeNote(it):"", needs, recipes:it.recipes, optional:it.optional, labs:[...it.labs]};
  if(it.fam==="ct"){
    const c=Math.max(1,Math.ceil(it.total-.1)); // a sliver over a whole one is still one, as with the store-size rules
    if(c>it.total+.01&&amt!==String(c)) needs=amt;
    amt=String(c); name=c>1?(PLURAL[it.key]||it.key):oneOf(it.key);
  } else if(it.fam==="wt"&&cat==="Meat"){
    const oz=Math.ceil(it.total/4-.01)*4; if(Math.abs(oz-it.total)>.01) needs=amt;
    amt=oz>=16?fmt(oz/16)+" lb":oz+" oz";
  }
  return {id:it.mk, qty, buys, key:it.key, keys:[haveKey(it.key)], cat, amt, name:withFree(name,it.free), note:MAKE[it.key]?makeNote(it):"", needs, recipes:it.recipes, optional:it.optional, labs:[...it.labs]};
}
// a line ticked at one amount and now asking for more to buy isn't done any more
const moreNeeded=l=>typeof got[l.id]==="number"&&l.qty>got[l.id]*1.001&&l.buys(got[l.id])!==l.buys(l.qty), moreNow=new Set();
let _shopCacheKey="", _shopCacheVal=null;
function _shopSig(){
  if(typeof syncAllergyCaches==="function") syncAllergyCaches();
  let k=haveInit?"1|":"0|";
  k+=_allergyVer+"|"+RECIPES.length+"|";
  for(let i=0;i<plan.length;i++){
    const p=plan[i], r=recipeById(p.id);
    k+=p.id+":"+p.serv+":"+(panPick[p.id]||"")+":"+(r?r.ings.length:0)+",";
  }
  if(typeof optPick==="object"&&optPick){
    for(let i=0;i<plan.length;i++){ const op=optPick[plan[i].id]; if(op) k+="|o:"+plan[i].id+":"+JSON.stringify(op); }
  }
  k+="|h:"+have.size+":";
  for(const x of have) k+=x+",";
  return k;
}
function shopGroups(){
  if(!plan.length) return [];
  const sig=_shopSig();
  if(sig===_shopCacheKey&&_shopCacheVal) return _shopCacheVal;
  const lines=[], byRule=new Map();
  for(const it of buildShop()){
    const rule=BUYBY[it.key];
    if(rule&&rule.k[it.key][it.fam]){ if(!byRule.has(rule)) byRule.set(rule,[]); byRule.get(rule).push(it); }
    else lines.push(plainLine(it));
  }
  for(const [rule,comps] of byRule) lines.push(buyLine(rule,comps));
  // at home: the thing itself is ticked (under any of its names). A stand-in doesn't take a line off the list,
  // since this is what to buy, but the line says what at home would do instead (l.sub)
  // (until the pantry has been opened the basics count as at home, so the number on the tab matches the list)
  const H=haveSet(), fillCache=new Map();
  for(const l of lines){ const fs=l.keys.map(k=>filledBy(k,H,fillCache)); l.home=fs.every(f=>f&&!f.swap);
    l.sub=!l.home&&fs.every(Boolean)?[...new Set(fs.filter(f=>f.swap).flatMap(f=>f.by))]:null; }
  const out=AISLES.map(c=>[c,lines.filter(l=>l.cat===c).sort((a,b)=>a.name.localeCompare(b.name))]).filter(g=>g[1].length);
  _shopCacheKey=sig; _shopCacheVal=out;
  return out;
}
// homemade things on the list: the recipe that makes each one
const MAKE_ID={"Haitian epis":"haitian-epis","homemade taco seasoning":"taco-seasoning","biscuits":"southern-biscuits","burger sauce":"burger-sauce","simple syrup":"simple-syrup","ranch-style dressing":"ranch-dressing","egg-free mayo":"milk-mayo","caesar dressing":"caesar-dressing","nut-free basil pesto":"nut-free-pesto","pikliz":"pikliz","Sòs Ti Malice":"ti-malice"};
// the recipes for the homemade things one ingredient line names
const PART_IDS=new Map(), _NO_PARTS=[];
let _makeKeys=null, _makeLower=null, _makeCount=0, _makeFastRe=null;
function syncMakeFast(){
  const ks=Object.keys(MAKE_ID);
  if(ks.length===_makeCount) return;
  _makeCount=ks.length; _makeKeys=ks; _makeLower=ks.map(m=>m.toLowerCase());
  // any word that could match a MAKE_ID key directly or via ALIAS (e.g. "ti malice", "mayo", "pesto", "biscuit")
  const tokens=new Set(["ti malice"]);
  for(const m of _makeLower){
    tokens.add(m);
    const parts=m.split(/\s+/);
    const last=parts[parts.length-1];
    if(last&&last.length>=4) tokens.add(last.replace(/s$/,""));
  }
  _makeFastRe=new RegExp([...tokens].map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"i");
  PART_IDS.clear();
}
function partIdsOf(name){
  syncMakeFast();
  let res=PART_IDS.get(name);
  if(res!==undefined) return res;
  if(!_makeFastRe.test(name)){ PART_IDS.set(name,_NO_PARTS); return _NO_PARTS; }
  const k=ingKey(name), n=name.toLowerCase();
  let out=null;
  for(let i=0;i<_makeKeys.length;i++){
    const m=_makeKeys[i];
    if(m===k||n.includes(_makeLower[i])){
      const id=MAKE_ID[m];
      if(!out) out=[id]; else if(!out.includes(id)) out.push(id);
    }
  }
  res=out||_NO_PARTS;
  PART_IDS.set(name,res);
  return res;
}
// what to know in the aisle: the brand we've checked, or what to read on the label
function storeNote(it){
  if(it.home) return "";
  const s=it.keys.map(k=>ST_KEY[k]).find(x=>x&&!x.id), mine=s?stapleStoreNote(s):"", done=s&&s.lab;
  return mine+(it.labs||[]).filter(l=>l[0]!==done).map(l=>`<small class="st-lab">🏷️ ${esc(l[2])}</small>`).join("");
}
function shopRow(it){
  const id="g-"+it.id.replace(/[^a-zA-Z0-9]+/g,"-"), info=[moreNow.has(it.id)&&"more needed since you ticked it",it.note,it.needs&&"needs "+it.needs].filter(Boolean).join(" · "), mk=it.key&&MAKE_ID[it.key]&&okId(MAKE_ID[it.key])?MAKE_ID[it.key]:"", tk=got[it.id]?" ticked":"";
  const on=!!mk&&inPlan(mk), mr=mk&&recipeById(mk), batch=mr?Math.min(planMax(mr),mr.base*Math.max(1,MAKE[it.key]?Math.ceil(it.qty/MAKE[it.key][0]-.05):1)):0, btn=mk?`<button class="stbtn" data-cart="${mk}" data-serv="${batch}" aria-pressed="${on}" aria-label="${esc((on?"Take the ingredients for "+titleOf(mk)+" off":"Add the ingredients for "+titleOf(mk)+" to")+" the shopping list")}">${on?"✓ On list":"+ Ingredients"}</button>`:"";
  return `<li class="${(mk?"xi":"")+tk}"><label><input type="checkbox" id="${id}" data-g="${esc(it.id)}" data-q="${it.qty}" ${got[it.id]?"checked":""}><span>${it.need?`${esc(it.name)} <span class="needq">· need ${esc(it.need)}</span>`:`<b class="qty">${esc(it.amt)}</b> ${esc(it.name)}`}${it.optional?' <em class="opt">optional</em>':""}${info?`<small class="buyinfo">${esc(info)}</small>`:""}${it.sub?`<small class="buyinfo">Or use what's at home: ${esc(listOf(it.sub))}</small>`:""}${storeNote(it)}<small>${esc([...it.recipes].join(", "))}</small></span></label>${btn}</li>`;
}
function renderShop(){
  const body=document.getElementById("l-body"), sub=document.getElementById("l-sub");
  if(!haveInit){ startHave(); save(); }
  const addForm=`<form class="bform" id="x-form" autocomplete="off"><input id="x-item" class="search" maxlength="80" placeholder="Add an item, like paper towels" aria-label="Add your own item to the list"><button class="act primary" type="submit">Add</button></form>`,
    staplesLink=`<button class="n-link" data-v="staples">🧂 Running low on a staple?<span>Pantry staples →</span></button>`;
  const plsWasOpen=!!(document.querySelector("#l-body .plsbox")||{}).open;
  // our staples on the list show the brand we've checked, or what to check on the label
  const xNote=x=>{ const s=stapleOf(x.txt); return s&&!s.id?stapleStoreNote(s):""; };
  const extraHTML=extras.length?`<div class="aisle"><h3>Your items</h3><ul class="ings">${extras.map(x=>`<li class="xi${got["x:"+x.id]?" ticked":""}"><label><input type="checkbox" id="g-x-${x.id}" data-g="x:${x.id}" ${got["x:"+x.id]?"checked":""}><span>${esc(x.txt)}${xNote(x)}</span></label><button class="mini" data-xdel="${x.id}" aria-label="Remove ${esc(x.txt)}">✕</button></li>`).join("")}</ul></div>`:"";
  const bar=`<div class="shopbar"><span class="sb-left" id="l-left" role="status"></span><button class="chipbtn" id="l-hide" aria-pressed="false">Hide ticked</button><button class="chipbtn" id="l-awake" aria-pressed="false"></button></div>`;
  if(!plan.length){
    // no recipes left, so no recipe item can still be ticked
    let pruned=false; for(const k in got) if(!k.startsWith("x:")){ delete got[k]; pruned=true; } if(pruned) save();
    sub.textContent=extras.length?"Your own items. Add recipes too and their ingredients show up here.":"Pick recipes and this page adds up everything you need to buy.";
    shopNeedIds=new Set();
    body.innerHTML=(extras.length?bar:"")+addForm+extraHTML+staplesLink+putAwayHTML()+(extras.length?`<div class="actions"><button class="act" id="l-copy">Copy list</button><button class="act" data-send>📱 Send to another phone</button><button class="act" data-sendpaste>📥 Paste a link</button><button class="act" id="l-clear">Clear list</button></div><p class="status" id="l-status" role="status"></p><textarea class="fallback" id="l-fallback" readonly hidden aria-label="Shopping list as text"></textarea>`
      :`<div class="empty"><p>Nothing on the list yet.</p><p>Open a recipe and tap Add to list, send your week from the Week tab, or type your own items above.</p><div class="actions"><button class="act" data-v="recipes">Browse recipes</button><button class="act" data-sendpaste>📥 Paste a link</button></div></div>`);
    updPutAway();
    return;
  }
  sub.textContent=plan.length+(plan.length===1?" recipe":" recipes")+" · what to buy, or what the recipes need";
  const plans=plan.map(p=>{
    const r=recipeById(p.id);
    return `<div class="pl"><button class="plname" data-id="${r.id}">${ICONS[r.id]||""} ${esc(r.title)}</button><div class="stepper"><button data-ps="${r.id}" data-delta="-1" aria-label="Fewer servings of ${esc(r.title)}"${p.serv<=1?" disabled":""}>−</button><output class="num" aria-label="${p.serv} servings">${p.serv}</output><button data-ps="${r.id}" data-delta="1" aria-label="More servings of ${esc(r.title)}"${p.serv>=planMax(r)?" disabled":""}>+</button></div><button class="mini" data-cart="${r.id}" aria-label="Remove ${esc(r.title)} from the list">✕</button></div>`;
  }).join("");
  const home=[], groups=shopGroups();
  // ticks for items no recipe on the list needs any more would pop up already ticked next time
  const liveIds=new Set(groups.flatMap(([,ls])=>ls.map(l=>l.id))); let pruned=false;
  for(const k in got) if(!k.startsWith("x:")&&!liveIds.has(k)){ delete got[k]; pruned=true; }
  for(const [,ls] of groups) for(const l of ls) if(moreNeeded(l)){ delete got[l.id]; moreNow.add(l.id); pruned=true; }
  if(pruned) save();
  const aisles=groups.map(([c,items])=>{ const need=items.filter(it=>!it.home); home.push(...items.filter(it=>it.home));
    return need.length?`<div class="aisle"><h3>${c}</h3><ul class="ings">${need.map(shopRow).join("")}</ul></div>`:""; }).join("");
  const homeHTML=home.length?`<details class="gd athome"><summary>Already at home (${home.length})</summary><div class="gdb aisle"><p class="footnote">These are marked as at home, from What can I make? or from putting away what you bought. When you run low, untick them in What can I make? and they move back to the list.</p><ul class="ings">${home.map(shopRow).join("")}</ul></div></details>`:"";
  shopNeedIds=new Set(groups.flatMap(([,ls])=>ls.filter(l=>!l.home).map(l=>l.id)));
  body.innerHTML=`${bar}<details class="gd plsbox"${plsWasOpen?" open":""}><summary>🍳 ${plan.length} recipe${plan.length===1?"":"s"} · change servings or remove</summary><div class="gdb"><div class="pls">${plans}</div></div></details>${addForm}${extraHTML}${aisles}${putAwayHTML()}${homeHTML}${staplesLink}`+
    `<p class="footnote">Where we know the store sizes, amounts are rounded up to what stores sell, like whole lemons, sticks of butter and 8 oz bags of cheese, and \"needs\" shows how much the recipes use. Everything else, like spices, jars and herbs, shows what the recipes need, so check what you already have before you buy more. Items marked optional are only needed if you use that option.</p>`+
    `<div class="actions"><button class="act" id="l-copy">Copy list</button><button class="act" data-send>📱 Send to another phone</button><button class="act" data-sendpaste>📥 Paste a link</button><button class="act" id="l-clear">Clear list</button></div><p class="status" id="l-status" role="status"></p>`+
    `<textarea class="fallback" id="l-fallback" readonly hidden aria-label="Shopping list as text"></textarea>`;
  updPutAway();
}
/* back from the store: what you bought goes into what's at home (the same list as What can I make?),
   so recipes stop calling it missing and it moves to "Already at home" here */
let shopNeedIds=new Set(); // the list lines still to buy, as drawn
let hideTicked=false; // in the store: ticked rows step out of the way
let pantryKeys=null; // every ingredient What can I make? knows, built the first time it's needed
// one of our own list items as a pantry ingredient: a staple we keep, or something the recipes use; anything else (paper towels) has none
function extraKey(x){ const s=stapleOf(x.txt); if(s) return itemOf(s.k); const k=homeKey(x.txt); pantryKeys=pantryKeys||new Set(Object.values(NEEDS).flat()); return k&&pantryKeys.has(k)?itemOf(k):null; }
const checkedCount=()=>[...shopNeedIds].filter(id=>got[id]).length+extras.filter(x=>got["x:"+x.id]).length;
function putAwayHTML(){
  if(!shopNeedIds.size&&!extras.length) return "";
  return `<section class="putaway" aria-label="Back from the store"><div><b>🧺 Back from the store?</b><p class="footnote">Put away what you bought and it's marked as at home in What can I make?, so recipes stop listing it as missing. Your own items, like paper towels, just come off the list.</p></div>`+
    `<div class="actions"><button class="act primary" id="pa-checked"></button><button class="act" id="pa-all">Put away everything</button></div></section>`;
}
function updPutAway(){
  const b=document.getElementById("pa-checked");
  if(b){ const n=checkedCount(); b.disabled=!n; b.textContent=n?`✓ Put away ${n} checked`:"✓ Put away checked"; }
  const el=document.getElementById("l-left"); if(!el) return;
  const left=[...shopNeedIds].filter(id=>!got[id]).length+extras.filter(x=>!got["x:"+x.id]).length;
  el.textContent=left?left+" left":"All ticked off";
  document.getElementById("l-body").classList.toggle("hideticked",hideTicked);
  const h=document.getElementById("l-hide"); h.setAttribute("aria-pressed",String(hideTicked)); h.classList.toggle("on",hideTicked);
  const a=document.getElementById("l-awake"); a.textContent=stayAwake?"✓ Screen stays on":"🔆 Keep screen on"; a.classList.toggle("on",stayAwake); a.setAttribute("aria-pressed",String(stayAwake));
}
function putAway(all){
  const lines=plan.length?shopGroups().flatMap(([,ls])=>ls).filter(l=>!l.home):[];
  const pick=lines.filter(l=>all||got[l.id]), xs=extras.filter(x=>all||got["x:"+x.id]);
  if(!pick.length&&!xs.length){ toast(all?"Everything is already at home":"Check off what you bought first"); return; }
  const prev={have:new Set(have),haveAt:clone(haveAt),haveInit,got:{...got},extras:[...extras]};
  startHave();
  for(const l of pick){ l.keys.forEach(k=>addHave(itemOf(k),true)); delete got[l.id]; }
  for(const x of xs){ const k=extraKey(x); if(k) addHave(k,true); delete got["x:"+x.id]; }
  extras=extras.filter(x=>!xs.includes(x));
  save(); badge(); keepPlace(renderShop);
  const n=pick.length+xs.length;
  toast(`Put away ${n} item${n>1?"s":""}. ${n>1?"They're":"It's"} marked as at home`,"Undo",()=>{
    have=prev.have; haveAt=prev.haveAt; haveInit=prev.haveInit; got=prev.got;
    extras=[...prev.extras,...extras.filter(x=>!prev.extras.some(p=>p.id===x.id))];
    save(); badge(); if(view==="list") keepPlace(renderShop); });
}
function listText(){
  const mine=extras.filter(x=>!got["x:"+x.id]).map(x=>"- "+x.txt);
  return (mine.length?["Your items\n"+mine.join("\n")]:[]).concat(plan.length?shopGroups().map(([c,items])=>{
    const left=items.filter(it=>!got[it.id]&&!it.home);
    return left.length?c+"\n"+left.map(it=>"- "+(it.need?it.name+" · need "+it.need:it.amt+" "+it.name)+(it.note?" ("+it.note+")":"")+(it.optional?" (optional)":"")).join("\n"):"";
  }):[]).filter(Boolean).join("\n\n");
}
function copyList(){
  const text=listText(), st=document.getElementById("l-status"), fb=document.getElementById("l-fallback");
  if(!text){ st.textContent="Everything is checked off, so there's nothing left to copy."; return; }
  const manual=()=>{ fb.hidden=false; fb.value=text; fb.focus(); fb.select(); st.textContent="Copying isn't allowed here. The list is below and selected, so you can copy it yourself."; };
  try{ navigator.clipboard.writeText(text).then(()=>{ fb.hidden=true; st.textContent="Copied the items you still need. Paste them into Notes or a message."; },manual); }
  catch(e){ manual(); }
}

