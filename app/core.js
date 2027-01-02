for(const l of LIGHTER){ const i=RECIPES.findIndex(r=>r.id===l.lite); RECIPES.splice(i<0?RECIPES.length:i+1,0,l); }
const RECIPE_BY_ID=new Map();
let _rIdxLen=-1;
function rebuildRecipeIndex(){ RECIPE_BY_ID.clear(); for(let i=0;i<RECIPES.length;i++) RECIPE_BY_ID.set(RECIPES[i].id,RECIPES[i]); _rIdxLen=RECIPES.length; }
function recipeById(id){ if(!id) return null; if(_rIdxLen!==RECIPES.length) rebuildRecipeIndex(); return RECIPE_BY_ID.get(id)||null; }
rebuildRecipeIndex();
for(const id of ["roasted-broccoli","stuffed-peppers","sheet-pan-adobo-chicken","beef-and-broccoli","soup-joumou"]){ const r=recipeById(id); if(r) r.also=[...(r.also||[]),"veggie"]; }
for(const id of ["buffalo-wings","bbq-wings","parmesan-wedges","pretzel-bites"]){ const r=recipeById(id); if(r) r.also=[...(r.also||[]),"gameday"]; }
for(const id of ["alton-rib-eye","birria-tacos","moroccan-lemon-chicken","lomo-saltado","bananas-foster"]){ const r=recipeById(id); if(r&&!(r.also||[]).includes("chef")) r.also=[...(r.also||[]),"chef"]; }
/* simple: quick (35 min or less, no long rests or marinating), 9 or fewer real ingredients (salt, pepper, water and
   optional extras don't count), 6 or fewer steps, and no deep-frying. Drinks, cocktails and sauces have their own sections. */
{ const triv=/^(salt|black pepper|water|ice)\b/i;
  for(const r of RECIPES){
    if(["drink","cocktail","sauce","basic"].includes(r.kind)||/\+|overnight|day|hr/.test(r.time)) continue;
    const mins=[...r.time.matchAll(/(\d+)\s*min/g)].reduce((n,m)=>n+ +m[1],0), real=r.ings.filter(i=>!triv.test(i[3])&&!/optional/i.test(i[3])).length;
    if(mins&&mins<=35&&real<=9&&r.steps.length<=6&&!r.ings.some(i=>/for frying|deep/i.test(i[3]))) r.also=[...(r.also||[]),"simple"];
  } }
const MEALS=[["breakfast","Breakfast",["breakfast"],"🥞"],["lunch","Lunch",["lunch"],"🥪"],["dinner","Dinner",["dinner"],"🍗"],["simple","Simple & quick",["simple"],"⚡"],["chef","Master Chef",["chef"],"👨‍🍳"],["world","World flavors",["world"],"🌍"],["takeout","Takeout at home",["takeout"],"🥡"],["side","Sides",["side"],"🥦"],["veggie","Veggie-packed",["veggie"],"🥬"],["snack","Snacks & game day",["snack","gameday"],"🏈"],["dessert","Desserts",["dessert","celebrate"],"🍰"],["drink","Drinks",["drink"],"🥤"],["cocktail","Cocktails",["cocktail"],"🍸"],["holiday","Holidays",["seasonal","holiday"],"🎉"],["basic","Sauces & basics",["sauce","basic"],"🥫"]];
const SEC=Object.fromEntries(MEALS.map(m=>[m[0],m[2]]));
const _SEC_BIT=Object.fromEntries(MEALS.map((m,i)=>[m[0],1<<i]));
const _KIND_SECMASK=Object.create(null);
for(let i=0;i<MEALS.length;i++) for(const kd of MEALS[i][2]) _KIND_SECMASK[kd]=(_KIND_SECMASK[kd]||0)|(1<<i);
const _R_SECMASK=new WeakMap();
function secMask(r){
  let m=_R_SECMASK.get(r);
  if(m===undefined){
    m=_KIND_SECMASK[r.kind]||0;
    const a=r.also;
    if(a) for(let i=0;i<a.length;i++) m|=(_KIND_SECMASK[a[i]]||0);
    _R_SECMASK.set(r,m);
  }
  return m;
}
const inSec=(r,k)=>(secMask(r)&(_SEC_BIT[k]||0))!==0;
const isGD=r=>r.kind==="gameday"||(r.also||[]).includes("gameday");
const isPancake=r=>/-pancakes$/.test(r.id), SWEET_AM=new Set(["egg-free-french-toast","egg-free-waffles","cinnamon-rolls","baked-oatmeal","overnight-oats","monkey-bread","cinnamon-coffee-cake","cinnamon-sugar-muffins","labouyi-bannann","maple-cinnamon-granola"]);
const SUBG={
  simple:[["Dinners",r=>(COURSE_ID[r.id]||KIND_COURSE[r.kind])==="main"],["Breakfast",r=>(COURSE_ID[r.id]||KIND_COURSE[r.kind])==="breakfast"],["Sides",r=>(COURSE_ID[r.id]||KIND_COURSE[r.kind])==="side"],["Snacks & sweets",r=>["snack","dessert"].includes(COURSE_ID[r.id]||KIND_COURSE[r.kind])]],
  chef:[["Showstopper mains",r=>r.kind!=="dessert"&&SUB[r.id]!=="Pasta"&&SUB[r.id]!=="Meatless"],["Artisan risotto & gnocchi",r=>SUB[r.id]==="Pasta"||SUB[r.id]==="Meatless"],["Patisserie & desserts",r=>r.kind==="dessert"]],
  breakfast:[["Pancakes",isPancake],["Sweet",r=>!isPancake(r)&&SWEET_AM.has(r.id)],["Savory",r=>!isPancake(r)&&!SWEET_AM.has(r.id)]],
  snack:[["Snacks",r=>!isGD(r)],["Game day",isGD]],
  dessert:[["Everyday treats",r=>r.kind!=="celebrate"],["Celebrations",r=>r.kind==="celebrate"]],
  holiday:[["🎃 Halloween & fall",r=>r.grp==="Halloween"],["🦃 Thanksgiving",r=>r.kind==="holiday"||(r.also||[]).includes("holiday")],["🎄 Christmas",r=>r.grp==="Christmas"]],
  veggie:[["Meals",r=>["main","breakfast"].includes(COURSE_ID[r.id]||KIND_COURSE[r.kind])],["Sides & snacks",r=>["side","snack"].includes(COURSE_ID[r.id]||KIND_COURSE[r.kind])],["Sauces",r=>KIND_COURSE[r.kind]==="sauce"]],
  basic:[["Sauces & dressings",r=>r.kind==="sauce"],["Seasonings & staples",r=>r.kind!=="sauce"]]
};
const DIR=[["Everyday meals",["breakfast","lunch","dinner","simple","side","veggie","snack","dessert"]],["Chef's table & world",["chef","world","takeout"]],["Drinks, holidays & staples",["drink","cocktail","holiday","basic"]]];
const MEAL_LABEL={simple:"Simple",chef:"Master Chef",cocktail:"Cocktail",breakfast:"Breakfast",lunch:"Lunch",dinner:"Dinner",world:"World flavors",side:"Side",veggie:"Veggie-packed",snack:"Snack",dessert:"Dessert",holiday:"Thanksgiving",basic:"Basic",gameday:"Game day",sauce:"Sauce",takeout:"Takeout at home",celebrate:"Celebration",drink:"Drink",seasonal:"Halloween & Christmas"};
const SUBS=["Chicken","Pork","Beef","Turkey","Pasta","Meatless","Wings","Pizza"];

const MEAT_RE=/\b(chicken|beef|steak|sirloin|rib[- ]?eye|brisket|chuck|flank|skirt steak|t-bone|porterhouse|filet mignon|oxtail|veal|lamb|short ribs?|rib roast|pork|bacon|ham|sausage|pepperoni|salami|pancetta|prosciutto|guanciale|lard|andouille|carnitas|pernil|griot|chorizo|turkey|duck|goose|venison|bison|meatball|meatloaf|hot dogs?|bologna|pastrami|corned beef|deli meat|pulled pork|wings|drumsticks?|ground meat|rotisserie|poultry|ribs|fish|salmon|tuna|cod|tilapia|halibut|snapper|anchov\w*|shrimp|prawn|crab|lobster|clam|oyster|scallop|squid|mussel)\b/i;
const _MEAT_MEMO=new Map();
function ingHasMeat(s){
  const t=String(s||"");
  const hit=_MEAT_MEMO.get(t); if(hit!==undefined) return hit;
  let res=false;
  if(!/\(optional|\boptional\b/i.test(t)){
    const cleaned=t
      .replace(/\b(chicken|beef|turkey|pork|ham)(\s+or\s+[a-z]+)?\s+(broth|stock|bouillon|base)\b/gi,"") // "chicken or vegetable broth" too
      .replace(/\b(meatless|no[- ]meat|vegetarian|plant[- ]based|oyster mushroom)\b/gi,"");
    res=MEAT_RE.test(cleaned);
  }
  _MEAT_MEMO.set(t,res);
  return res;
}
const _HAS_MEAT_WM=new WeakMap(), _MEATLESS_OPT_WM=new WeakMap(), _FRIED_WM=new WeakMap();
function hasMeat(r){
  if(!r||!r.ings) return false;
  let v=_HAS_MEAT_WM.get(r.ings);
  if(v===undefined){ v=r.ings.some(i=>ingHasMeat(i[3])); _HAS_MEAT_WM.set(r.ings,v); }
  return v;
}
function hasMeatlessOpt(r){
  if(!r) return false;
  let v=_MEATLESS_OPT_WM.get(r);
  if(v!==undefined) return v;
  const base=(r._base&&r._base.ings)||r.ings||[];
  const opts=[...(r.opts||[]),...(r.optGroups||[]).flatMap(g=>g.opts||[])];
  v=opts.some(o=>{
    if(!o) return false;
    if(o.id==="meatless"||/\bmeatless\b/i.test(o.n||"")) return true;
    if(!o.drop||!o.drop.length) return false;
    const dropSet=new Set(o.drop), repMap=new Map((o.ings||[]).map(i=>[i[0],i]));
    const eff=base.filter(i=>!dropSet.has(i[0])).map(i=>repMap.get(i[0])||i);
    for(const i of (o.ings||[])) if(!base.some(b=>b[0]===i[0])) eff.push(i);
    return !eff.some(i=>ingHasMeat(i[3]));
  });
  _MEATLESS_OPT_WM.set(r,v);
  return v;
}
const isMeatless=r=>!!r&&(!hasMeat(r)||hasMeatlessOpt(r));

const nut=r=>r&&NUTRI[r.id]||null;
// lighter picks are real meals only: [most calories, least protein] per serving, so a pick still stays filling.
// Fried food, treats, drinks, snacks and sauces never count, however low their calories.
const LIGHT_RULES={breakfast:[400,15],main:[550,20],side:[150,0]};
const _FRIED_RE=/for (deep[- ])?frying/i;
function isFried(r){
  if(!r||!r.ings) return false;
  let v=_FRIED_WM.get(r.ings);
  if(v===undefined){ v=r.ings.some(i=>_FRIED_RE.test(i[3])); _FRIED_WM.set(r.ings,v); }
  return v;
}
const isLight=r=>{ const n=nut(r), x=LIGHT_RULES[COURSE_ID[r.id]||KIND_COURSE[r.kind]||"main"]; return !!n&&!!x&&n[0]<=x[0]&&n[1]>=x[1]&&!isFried(r); };
const LITE_OF={}; for(const r of RECIPES) if(r.lite) LITE_OF[r.lite]=r.id;
const NUMF=new Intl.NumberFormat(), kcal=n=>NUMF.format(Math.round(n));
const FR=[[0,""],[1/8,"⅛"],[1/4,"¼"],[1/3,"⅓"],[3/8,"⅜"],[1/2,"½"],[5/8,"⅝"],[2/3,"⅔"],[3/4,"¾"],[7/8,"⅞"],[1,""]];
function fmt(x){
  if(!Number.isFinite(x)||x<=0) return "0";
  let w=Math.floor(x+1e-9), f=x-w, best=FR[0];
  for(const c of FR) if(Math.abs(c[0]-f)<Math.abs(best[0]-f)) best=c;
  if(best[0]===1){w+=1;best=FR[0];}
  if(w===0 && !best[1]) return x>0?"⅛":"0";
  return (w?String(w):"")+best[1];
}
// how much of one ingredient a batch needs. Most scale straight up; a few carry limits in a 5th field:
// per: one piece covers that many servings (1 lemon gives 4 twists), max: never more than this (rim salt on a plate),
// pl: the name to show once there's more than one
function qtyFor(g,k){ const a=g[1], o=g[4]; let x=a*k; if(o&&o.per) x=Math.max(a,Math.ceil(x/o.per-1e-9)); if(o&&o.max!=null) x=Math.min(x,Math.max(a,o.max)); return x; }
function unitLabel(u,x){
  if(!u) return "";
  if(x>1.0001){ if(u==="cup") return "cups"; if(u==="pinch") return "pinches"; }
  return u;
}
const _ESC_RE=/[&<>"]/, _ESC_G=/[&<>"]/g, _ESC_MAP={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"};
const esc=s=>{ const t=s==null?"":String(s); return _ESC_RE.test(t)?t.replace(_ESC_G,c=>_ESC_MAP[c]):t; };
const clock=s=>{ const n=Math.max(0,Math.floor(Number(s)||0)); return Math.floor(n/60)+":"+String(n%60).padStart(2,"0"); };
const MAXS=24; // most servings on the recipe page; the shopping list and the week stop at planMax
const maxServ=r=>r&&r.kind==="cocktail"?Math.max(60,r.base*8):MAXS;
const planMax=r=>r?Math.max(maxServ(r),r.base*4):MAXS;

let filter="all", q="", favOnly=false, quick=false, prepOnly=false, lite=false, meatlessOnly=false, swapsBack="guide", cur=null, serv=1, view="recipes", from="recipes";
let stayAwake=false, awakeMsg="";
const scrollMem={};
const timers={}; // key -> {left, total, running, ringing, end, rid, step}
const checked={};

