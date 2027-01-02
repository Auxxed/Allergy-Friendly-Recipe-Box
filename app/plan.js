for(const r of RECIPES) if(r.lite){ if(!PREP[r.id]&&PREP[r.lite]) PREP[r.id]=PREP[r.lite]; if(!ICONS[r.id]&&ICONS[r.lite]) ICONS[r.id]=ICONS[r.lite]; if(!SUB[r.id]&&SUB[r.lite]) SUB[r.id]=SUB[r.lite]; }
function prepHTML(r){
  const p=PREP[r.id]; if(!p) return "";
  const [good,fridge,freezer,tip,counter]=p, rows=[];
  if(counter) rows.push(["Counter or pantry",counter]);
  if(fridge) rows.push(["Fridge",fridge]);
  if(freezer||fridge) rows.push(["Freezer",freezer||"Not recommended"]);
  const safe=fridge&&!["dessert","basic","snack","celebrate","drink","cocktail"].includes(r.kind);
  const met=me.unit==="metric"&&typeof convertTemps==="function";
  const tipTxt=met?convertTemps(tip):tip;
  const safeTxt=met?"Cool leftovers within 2 hours, keep them in shallow containers, and reheat until steaming hot (74°C).":"Cool leftovers within 2 hours, keep them in shallow containers, and reheat until steaming hot (165°F).";
  return `<h3>🍱 Meal prep and storage</h3><p class="prep-verdict ${good?"ok":"no"}">${good?"Good for meal prep":"Best eaten fresh"}</p>`+
    (rows.length?`<dl class="prep-dl">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`:"")+
    `<p>${esc(tipTxt)}</p>`+(safe?`<p class="footnote">${safeTxt}</p>`:"");
}

/* week planner */
function dkey(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function weekDays(){ const out=[], d=new Date(); d.setHours(12,0,0,0); for(let i=0;i<7;i++){ out.push(new Date(d)); d.setDate(d.getDate()+1); } return out; }
function dayLabel(d,i){ const wd=d.toLocaleDateString(undefined,{weekday:"long"}); return i===0?"Today · "+wd:i===1?"Tomorrow · "+wd:wd+" · "+d.toLocaleDateString(undefined,{month:"short",day:"numeric"}); }
const titleOf=id=>{ const r=recipeById(id); return r?r.title:""; };
/* the meal picker for a day of the week: search, then quick picks (favorites, recently made, ready from what's at home), then every section */
let mp=null; // the open picker: {k: the day}
// focus goes back to the day's "add" button, found fresh because adding a meal redraws the day
const pickBtn=k=>[...document.querySelectorAll("[data-pick]")].find(x=>x.dataset.pick===k);
const _MP_VALID_KIND=new Set(MEALS.flatMap(([, , ks])=>ks));
const mpPool=()=>RECIPES.filter(r=>r.kind!==undefined&&_MP_VALID_KIND.has(r.kind)&&shown(r));
function mpRow(r,onSet){
  const n=nut(r), on=onSet?onSet.has(r.id):(week[mp.k]||[]).includes(r.id);
  return `<div class="item"><button class="row" data-mp="${r.id}"${on?' aria-disabled="true"':""}>${badgeHTML(r)}<span><b>${esc(r.title)}</b>${loved(r)}<span class="meta">${on?"Already on this day · ":""}${me.show&&n?kcal(n[0])+" cal · ":""}${esc(r.time)}</span></span></button></div>`;
}
function renderPick(){
  if(!mp) return;
  const body=document.getElementById("mp-body"), n=document.getElementById("mp-n"), typed=document.getElementById("mp-q").value, S=searchWords(typed), words=S.words, pool=mpPool(), onSet=new Set(week[mp.k]||[]);
  // recipes whose name matches come before ones that only match an ingredient
  if(words.length){ const rs=pool.map(r=>({r,t:matchTier(r,words)})).filter(x=>x.t>=0).sort((a,b)=>a.t-b.t).map(x=>x.r), c=rs.length?rs.length+(rs.length>1?" recipes":" recipe"):"No recipes match";
    n.textContent=c; body.innerHTML=`<h3 class="sub">${c}</h3>`+(rs.length?fixedNote(S,typed)+rs.map(r=>mpRow(r,onSet)).join(""):`<p class="footnote">Try an ingredient, like chicken or potato.</p>`); return; }
  n.textContent="";
  // a recipe shows in the first quick group it fits, so the three never repeat each other
  const last=r=>{ const m=made[r.id]; return m&&m.length?m[m.length-1]:0; }, seen=new Set(), favSet=new Set(fav);
  const take=(rs,max)=>{ const out=[]; for(let i=0;i<rs.length&&out.length<max;i++){ const r=rs[i]; if(!seen.has(r.id)){ seen.add(r.id); out.push(r); } } return out; };
  const qFav=take(pool.filter(r=>favSet.has(r.id)),12);
  const qRec=take(pool.filter(last).sort((a,b)=>last(b)-last(a)),5);
  const qHome=[];
  if(haveInit){
    const H=haveSet(), fillCache=new Map();
    for(let i=0;i<pool.length&&qHome.length<5;i++){
      const r=pool[i];
      if(!seen.has(r.id)&&missCountUpTo(r,H,1,fillCache)===0){ seen.add(r.id); qHome.push(r); }
    }
  }
  const quick=[["★ Favorites",qFav],["Recently made",qRec],["Ready from what's at home",qHome]];
  const buckets=MEALS.map(()=>[]);
  for(let i=0;i<pool.length;i++){ const mi=_KIND_MEAL_IDX[pool[i].kind]; if(mi!==undefined) buckets[mi].push(pool[i]); }
  body.innerHTML=quick.filter(([,rs])=>rs.length).map(([h,rs])=>`<h3 class="sub">${h}</h3>${rs.map(r=>mpRow(r,onSet)).join("")}`).join("")+
    `<h3 class="sub">Every recipe</h3>`+MEALS.map(([k,label,,ico],mi)=>{ const rs=buckets[mi]; return rs.length?`<details class="gd"><summary><span><span aria-hidden="true">${ico}</span> ${esc(label)} <span class="footnote">${rs.length}</span></span></summary><div class="gdb">${rs.map(r=>mpRow(r,onSet)).join("")}</div></details>`:""; }).join("");
}
function openPick(k){
  const i=weekDays().findIndex(d=>dkey(d)===k); if(i<0) return;
  mp={k};
  const left=me.show&&me.goal?me.goal-dayTotals(week[k]||[]).k:null;
  document.getElementById("mp-sub").textContent="For "+dayLabel(weekDays()[i],i)+(left===null?"":left<0?` · ${kcal(-left)} cal over your goal`:` · ${kcal(left)} cal left`);
  document.getElementById("mp-q").value=""; renderPick();
  document.getElementById("mp-bg").hidden=false; const s=document.getElementById("mealpick"); s.hidden=false; document.getElementById("mp-body").scrollTop=0;
  // with a mouse and keyboard, start in the search; on a phone, don't pop the keyboard over the quick picks
  const fine=window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  try{ (fine?document.getElementById("mp-q"):s).focus({preventScroll:true}); }catch(e){}
}
function closePick(){
  if(!mp) return; const ret=pickBtn(mp.k); mp=null;
  document.getElementById("mealpick").hidden=true; document.getElementById("mp-bg").hidden=true;
  if(ret) try{ ret.focus({preventScroll:true}); }catch(e){}
}
function pickMeal(id){
  if(!mp||!okId(id)) return; const k=mp.k;
  if(!weekDays().some(d=>dkey(d)===k)){ closePick(); renderWeek(); toast("That day is over. Pick another day."); return; }
  if((week[k]||[]).includes(id)){ toast("Already planned for that day"); return; }
  (week[k]=week[k]||[]).push(id); save(); renderWeek(); closePick();
  const i=weekDays().findIndex(d=>dkey(d)===k); toast("Planned "+titleOf(id)+" for "+dayWord(weekDays()[i],i));
}
// Tab stays inside an open sheet, wrapping at either end
function trapTab(e,box){
  const f=[...box.querySelectorAll("button,input,summary")].filter(x=>!x.disabled&&x.getClientRects().length&&(x.tagName==="SUMMARY"||!x.closest("details:not([open])"))); if(!f.length) return;
  const a=f[0], z=f[f.length-1], at=document.activeElement;
  if(!box.contains(at)||at===box){ e.preventDefault(); (e.shiftKey?z:a).focus(); }
  else if(e.shiftKey&&at===a){ e.preventDefault(); z.focus(); }
  else if(!e.shiftKey&&at===z){ e.preventDefault(); a.focus(); }
}
// planned before the allergy profile changed: which of the foods we avoid it has
const avoidsIn=id=>listNames([...new Set(allergenHits(recipeById(id)).map(h=>h.name))]);
const listNames=n=>n.length>2?n.slice(0,2).join(", ")+" and more":n.join(" and ");
function dayTotals(ids){ let k=0, p=0, known=0; for(const id of ids){ const n=nut(recipeById(id)); if(n){ const m=por(id); k+=n[0]*m; p+=Math.round(n[1]*m); known++; } } return {k,p,known}; }
function renderGoal(){
  const el=document.getElementById("w-goal"); if(!el) return;
  const where="🔒 Saved on this device only.";
  if(goalEdit){
    el.innerHTML=`<form class="goalcard g-form" id="g-form" autocomplete="off"><h3>🎯 Your daily goal</h3>`+
      `<label for="g-cal">Calories a day<input type="number" id="g-cal" inputmode="numeric" min="800" max="6000" step="1" placeholder="1500" value="${me.goal||""}"></label>`+
      `<label for="g-pro">Protein a day in grams (optional)<input type="number" id="g-pro" inputmode="numeric" min="0" max="400" step="1" placeholder="100" value="${me.pgoal||""}"></label>`+
      `<label class="g-check"><input type="checkbox" id="g-show" ${me.show?"checked":""}>Show calories on recipes</label>`+
      `<p class="footnote">${where}</p>`+
      `<div class="actions"><button class="act primary" type="submit">Save</button><button class="act" type="button" id="g-cancel">Cancel</button>${me.goal?`<button class="act" type="button" id="g-clear">Remove goal</button>`:""}</div></form>`;
    return;
  }
  if(!me.goal&&!goalMsg){ el.innerHTML=`<section class="goalcard slim"><div class="g-top"><h3>🎯 Daily calorie goal</h3><button class="linkbtn" id="g-edit">Set a goal</button></div></section>`; return; }
  el.innerHTML=`<section class="goalcard"><div class="g-top"><h3>🎯 Your daily goal</h3><button class="linkbtn" id="g-edit">${me.goal?"Edit":"Set a goal"}</button></div>`+
    (me.goal?`<p class="g-val"><b>${kcal(me.goal)}</b> cal a day${me.pgoal?` · <b>${me.pgoal}</b> g protein`:""}</p>`:`<p>Set a daily calorie goal to see how each planned day adds up and what's left.</p>`)+
    (goalMsg?`<p class="status" role="status">${esc(goalMsg)}</p>`:"")+
    `<p class="footnote">${where}</p><button class="g-swaps" data-v="swaps"><span>🥗 Lighter swaps and snacks</span><span aria-hidden="true">→</span></button></section>`;
}
/* Fill the week: one dinner for each empty day. Favorites and recipes we loved come first and ones made in the last
   10 days wait their turn; weeknights get an hour or less with no marinating; the main ingredient changes
   from one day to the next; holiday roasts, deep-frying and "Not again" recipes are left out. Undo puts it all back. */
const _PROT_WM=new WeakMap();
function proteinOf(r){
  if(!r||!r.ings) return "veg";
  let p=_PROT_WM.get(r.ings);
  if(p!==undefined) return p;
  const n=r.ings.map(i=>i[3]).filter(ingHasMeat).join(" ").toLowerCase().replace(/\([^)]*\)/g,"").replace(/(chicken|beef)( or [a-z]+)? (broth|stock|bouillon)/g,"");
  p=/chicken|wings/.test(n)?"chicken":/turkey/.test(n)?"turkey":/beef|steak|chuck|brisket/.test(n)?"beef":/pork|\bham\b|chorizo|sausage|bacon|pancetta|prosciutto|pepperoni|salami/.test(n)?"pork":/lamb/.test(n)?"lamb":/duck/.test(n)?"duck":/hot dog/.test(n)?"dogs":n.trim()?"other":"veg";
  _PROT_WM.set(r.ings,p);
  return p;
}
const totalMins=t=>{ t=t.replace(/½/g,".5"); let m=0; const h=t.match(/(\d+(?:\.\d+)?)\s*hr/), mm=t.match(/(\d+)\s*min/); if(h) m+=h[1]*60; if(mm) m+=+mm[1]; return m||60; };
function fillScore(r,favSet){
  let s=Math.random()*3;
  if(favSet?favSet.has(r.id):fav.includes(r.id)) s+=3;
  if(ratings[r.id]==="love") s+=3; else if(ratings[r.id]==="good") s+=1;
  const last=(made[r.id]||[]).slice(-1)[0]; if(last&&Date.now()-last<10*864e5) s-=4;
  if(isLight(r)) s+=.4; if((r.also||[]).includes("veggie")) s+=.3; if(r.kind==="lunch") s-=1;
  return s;
}
// a holiday with a planner on this day (Halloween's is a candy guide, so dinner still happens as usual)
const holidayOn=d=>{ const k=dkey(d); return (typeof HOLIDAY_PLANS==="undefined"?[]:HOLIDAY_PLANS).find(P=>[].concat(P.date(d.getFullYear())).some(x=>dkey(x)===k)); };
let lastFill=null; // the last fill, in memory: what it picked and what it has offered so far, so "Different dinners" can roll again
// one dinner for each empty day, put straight into the week: what it picked, and the food at home those dinners use up
function pickDinners(avoid){
  const days=weekDays(), empty=days.filter(d=>!(week[dkey(d)]||[]).length), bigDay=d=>{ const h=holidayOn(d); return h&&h.id!=="halloween"; };
  const used=new Set(Object.values(week).flat()), base=r=>r.lite||r.id, favSet=new Set(fav);
  for(const id of [...used]){ const r=recipeById(id); if(r) used.add(base(r)); }
  let pool=RECIPES.filter(r=>(COURSE_ID[r.id]||KIND_COURSE[r.kind])==="main"&&shown(r)&&ratings[r.id]!=="no"&&!["holiday","seasonal"].includes(r.kind)&&!isFried(r)&&!/day|overnight/.test(r.time)&&!used.has(r.id)&&!used.has(base(r))&&!(avoid&&avoid.has(r.id)))
    .map(r=>({r,s:fillScore(r,favSet),p:proteinOf(r),m:totalMins(r.time),wait:/\+/.test(r.time)})).sort((a,b)=>b.s-a.s);
  const protOn=d=>{ const ids=week[dkey(d)]||[]; return ids.map(id=>proteinOf(recipeById(id))); }, count={};
  Object.values(week).flat().forEach(id=>{ const r=recipeById(id); if(r){ const p=proteinOf(r); count[p]=(count[p]||0)+1; } });
  // prioritize recipes that use up soon-to-spoil pantry items on the earliest days of the week
  let leftPer=typeof activePerishables==="function"?activePerishables().filter(x=>!x.custom&&x.left<=5):[];
  const rescued=new Set();
  const picks={};
  for(const d of empty){
    if(bigDay(d)) continue; // the holiday planner has that day's menu
    const yd=new Date(d); yd.setDate(yd.getDate()-1); const H0=holidayOn(yd), soup="leftover-turkey-soup";
    if(H0&&H0.id==="thanksgiving"&&hpSettings(H0).menu.includes(soup)&&hpShown(soup)&&!used.has(soup)&&!Object.values(picks).includes(soup)){ week[dkey(d)]=[soup]; picks[dkey(d)]=soup; continue; } // the day after: the leftovers soup from the planner
    const tm=new Date(d); tm.setDate(tm.getDate()+1); const eve=bigDay(tm); // the day before a holiday is for prep, so dinner stays at 30 minutes
    const wk=d.getDay()>=1&&d.getDay()<=5, near=[-1,1].flatMap(o=>{ const x=new Date(d); x.setDate(x.getDate()+o); return protOn(x); });
    const ok=c=>(!wk||(c.m<=60&&!c.wait))&&c.m<=150&&(!eve||c.m<=30);
    const soupy=t=>/soup|stew|chili|bouyon/i.test(t), nearSoup=[-1,1].some(o=>{ const x=new Date(d); x.setDate(x.getDate()+o); return (week[dkey(x)]||[]).some(id=>soupy(titleOf(id))); });
    const dayIdx=days.indexOf(d);
    const ranked=(dayIdx<=2&&leftPer.length&&typeof perishableHits==="function")
      ?[...pool].sort((a,b)=>{
          const mult=dayIdx===0?1.8:dayIdx===1?1.2:0.7;
          const sa=a.s+rescueScore(perishableHits(a.r,leftPer))*mult;
          const sb=b.s+rescueScore(perishableHits(b.r,leftPer))*mult;
          return sb-sa;
        })
      :pool;
    const pick=ranked.find(c=>ok(c)&&!near.includes(c.p)&&(count[c.p]||0)<3&&!(nearSoup&&soupy(c.r.title)))||ranked.find(c=>ok(c)&&!near.includes(c.p))||ranked.find(ok);
    if(!pick) continue;
    week[dkey(d)]=[pick.r.id]; picks[dkey(d)]=pick.r.id; count[pick.p]=(count[pick.p]||0)+1;
    if(leftPer.length&&typeof perishableHits==="function"){
      const hits=perishableHits(pick.r,leftPer);
      hits.forEach(x=>rescued.add(x.k));
      if(hits.length) leftPer=leftPer.filter(x=>!hits.includes(x));
    }
    pool=pool.filter(c=>c!==pick&&base(c.r)!==base(pick.r));
  }
  return {picks,rescued};
}
// save a fill and say so. offered: what "Different dinners" shouldn't bring back yet
function keepFill(prev,prevFill,picks,offered,n,rescued){
  lastFill={picks,avoid:offered.size>40?new Set(Object.values(picks)):offered};
  save(); renderWeek();
  const rNames=[...rescued].slice(0,3).map(nice).join(", ");
  toast(`Planned ${n} dinner${n>1?"s":""}${rNames?` (using up ${rNames})`:""}`,"Undo",()=>{ week=prev; lastFill=prevFill; save(); if(view==="plan") renderWeek(); });
}
function fillWeek(){
  if(!weekDays().some(d=>!(week[dkey(d)]||[]).length)){ toast("Every day already has a meal"); return; }
  const prev=clone(week), {picks,rescued}=pickDinners(), ids=Object.values(picks);
  if(!ids.length){ toast("No more recipes fit those days"); return; }
  keepFill(prev,null,picks,new Set(ids),ids.length,rescued);
}
// roll the last fill again with dinners it hasn't offered yet; only while those picks are still untouched
const freshFill=()=>!!lastFill&&Object.entries(lastFill.picks).every(([k,id])=>(week[k]||[]).length===1&&week[k][0]===id);
// only its own picks change: meals added since stay, and a day nothing new fits keeps the dinner it has
function refillWeek(){
  if(!freshFill()) return;
  const prev=clone(week), prevFill=lastFill, today=dkey(new Date()), old=Object.fromEntries(Object.entries(lastFill.picks).filter(([k])=>k>=today)), ks=Object.keys(old);
  const roll=avoid=>{ week=clone(prev); ks.forEach(k=>delete week[k]); const f=pickDinners(avoid); f.n=ks.filter(k=>f.picks[k]&&f.picks[k]!==old[k]).length; f.week=week; return f; };
  // once most dinners have been offered, start over rather than leave days as they were
  let f=roll(lastFill.avoid); if(f.n<ks.length){ const g=roll(new Set(Object.values(old))); if(g.n>f.n) f={...g,again:true}; }
  week=f.week;
  if(!f.n){ week=prev; toast("No other dinners fit those days"); return; }
  for(const k of ks) if(!f.picks[k]) week[k]=[f.picks[k]=old[k]];
  keepFill(prev,prevFill,f.picks,new Set([...(f.again?Object.values(old):prevFill.avoid),...Object.values(f.picks)]),f.n,f.rescued);
}
// shuffle just one day's dinner without disturbing the rest of the week, or that day's breakfast and lunch
function shuffleDay(k){
  const days=weekDays(), idx=days.findIndex(d=>dkey(d)===k); if(idx<0) return;
  const d=days[idx], prev=clone(week), curIds=week[k]||[];
  const used=new Set(Object.values(week).flat());
  const wk=d.getDay()>=1&&d.getDay()<=5;
  const near=[-1,1].flatMap(o=>{ const x=new Date(d); x.setDate(x.getDate()+o); return (week[dkey(x)]||[]).map(id=>proteinOf(recipeById(id))); });
  const pool=RECIPES.filter(r=>(COURSE_ID[r.id]||KIND_COURSE[r.kind])==="main"&&shown(r)&&ratings[r.id]!=="no"&&!["holiday","seasonal"].includes(r.kind)&&!isFried(r)&&!/day|overnight/.test(r.time)&&!used.has(r.id))
    .map(r=>({r,s:fillScore(r)+Math.random()*4,p:proteinOf(r),m:totalMins(r.time),wait:/\+/.test(r.time)})).sort((a,b)=>b.s-a.s);
  const ok=c=>(!wk||(c.m<=60&&!c.wait))&&c.m<=150;
  const pick=pool.find(c=>ok(c)&&!near.includes(c.p))||pool.find(ok)||pool[0];
  if(!pick){ toast("No other dinners available to swap in"); return; }
  const main=id=>{ const r=recipeById(id); return r&&(COURSE_ID[id]||KIND_COURSE[r.kind])==="main"?(r.kind==="lunch"&&curIds.length>1?0:1):0; }, at=curIds.map(main).lastIndexOf(1);
  week[k]=at<0?[...curIds,pick.r.id]:curIds.map((id,j)=>j===at?pick.r.id:id); save(); renderWeek();
  toast(`${at<0?"Rolled":"Swapped"} ${dayWord(d,idx)} → ${pick.r.title}`,"Undo",()=>{ week=prev; save(); if(view==="plan") renderWeek(); });
}
function renderWeek(){
  renderGoal();
  const days=weekDays();
  const bigs=days.map(d=>[d,holidayOn(d)]).filter(([d,H])=>H&&H.id!=="halloween"&&!(week[dkey(d)]||[]).length).map(([d,H])=>hpName(H,d));
  const free=days.filter(d=>!(week[dkey(d)]||[]).length&&!(holidayOn(d)&&holidayOn(d).id!=="halloween")).length, nf=freshFill()?Object.keys(lastFill.picks).length:0;
  const soonPer=typeof activePerishables==="function"?activePerishables().filter(x=>!x.custom&&x.left<=5):[];
  // weekly variety & nutrition summary
  const allPlanned=days.flatMap(d=>week[dkey(d)]||[]), plannedDays=days.filter(d=>(week[dkey(d)]||[]).length).length;
  let wkSummary="";
  if(allPlanned.length){
    const prots={}; for(const id of allPlanned){ const r=recipeById(id); if(r){ const p=proteinOf(r); prots[p]=(prots[p]||0)+1; } }
    const pNames={chicken:"🍗 Chicken",beef:"🥩 Beef",pork:"🐖 Pork",turkey:"🦃 Turkey",lamb:"🍖 Lamb",duck:"🦆 Duck",dogs:"🌭 Hot dogs",other:"🍽️ Other meat or fish",veg:"🌱 Meatless"};
    const tags=Object.entries(prots).map(([p,c])=>`<span class="wk-pill">${pNames[p]||p} ×${c}</span>`).join("");
    const dayCals=days.map(d=>dayTotals(week[dkey(d)]||[])).filter(t=>t.known);
    const avgCal=dayCals.length?Math.round(dayCals.reduce((a,b)=>a+b.k,0)/dayCals.length):0;
    const avgPro=dayCals.length?Math.round(dayCals.reduce((a,b)=>a+b.p,0)/dayCals.length):0;
    wkSummary=`<div class="wksum"><div class="wksum-top"><b>${plannedDays} of 7 days planned</b><span>${allPlanned.length} ${allPlanned.length===1?"meal":"meals"}${me.show&&avgCal?` · avg ${kcal(avgCal)} cal / ${avgPro}g pro`:""}</span></div><div class="wksum-tags">${tags}</div></div>`;
  }
  document.getElementById("w-body").innerHTML=wkSummary+(nf&&!free?`<button class="cando" id="w-refill"><span class="cando-ico" aria-hidden="true">🔀</span><span><b>Different dinners</b><span>Swap ${nf===1?"the new pick":"all "+nf+" new picks"} for ones it hasn't suggested yet</span></span></button>`:"")+(free?`<button class="cando" id="w-fill"><span class="cando-ico" aria-hidden="true">✨</span><span><b>Fill ${free===7?"the week":free+" empty "+(free>1?"days":"day")} with dinners</b><span>${soonPer.length?"Uses up your soonest pantry items first, then your favorites, ":"Your favorites first, "}quick ones on weeknights, a different main every day${bigs.length?`. ${esc(bigs.join(" and "))} ${bigs.length>1?"stay":"stays"} with ${bigs.length>1?"their planners":"its planner"}`:""}</span></span></button>`:"")+`<div class="wk-grid">`+days.map((d,i)=>{
    const k=dkey(d), ids=week[k]||[], label=dayLabel(d,i), t=dayTotals(ids), H=holidayOn(d);
    const hday=H?`<button class="hpday" data-v="holiday" data-hp="${H.id}"><span aria-hidden="true">${H.ico}</span> ${esc(hpName(H,d))} · open the planner</button>`:"";
    const meals=ids.map((id,j)=>{ const n=nut(recipeById(id)), bad=avoidsIn(id), to=days.map((d2,i2)=>[dkey(d2),dayLabel(d2,i2)]).filter(([k2])=>k2!==k&&!(week[k2]||[]).includes(id)); return `<div class="dmeal"><button class="plname" data-id="${id}">${ICONS[id]||""} ${esc(titleOf(id))}${bad?` <small class="ap-flag">⚠️ Has ${esc(bad)}</small>`:""}</button>${me.show&&n?`<span class="mcal">${por(id)!==1?"×"+fmt(por(id))+" · ":""}${kcal(n[0]*por(id))} cal</span>`:"<span></span>"}<label class="mini movebtn"><span aria-hidden="true">⇄</span><select data-move="${k}|${id}" aria-label="Move ${esc(titleOf(id))} to another day"><option value="">Move to…</option>${to.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join("")}</select></label><button class="mini" data-unplan="${k}|${j}" aria-label="Remove ${esc(titleOf(id))} from ${esc(label)}">✕</button></div>`; }).join("");
    let tot="", meter="";
    if(me.show&&t.known){
      tot=`<span class="daytot"><b>${kcal(t.k)}</b> cal</span>`;
      if(me.goal){
        const left=me.goal-t.k, over=left<0;
        meter=`<div class="meter${over?" over":""}" role="img" aria-label="${kcal(t.k)} of ${kcal(me.goal)} calories planned"><span style="width:${Math.min(100,Math.round(t.k/me.goal*100))}%"></span></div>`+
          `<p class="daynote${over?" over":""}">${over?`${kcal(-left)} cal over your goal`:`${kcal(left)} cal left`} · ${t.p} g protein${me.pgoal?` of ${me.pgoal}`:""}</p>`;
      }
    }
    const rollBtn=`<button class="mini rollbtn" type="button" data-roll="${k}" title="Roll a random dinner for ${esc(label)}" aria-label="Roll a random dinner for ${esc(label)}">🎲</button>`;
    if(!ids.length) return `<div class="day free"><div class="dayhead"><h3>${esc(label)}</h3><div class="dayacts">${rollBtn}<button class="addchip" data-pick="${k}" aria-haspopup="dialog" aria-label="Add a meal to ${esc(label)}">+ Add</button></div></div>${hday}</div>`;
    return `<div class="day"><div class="dayhead"><h3>${esc(label)}</h3><div class="dayacts">${tot}${rollBtn}</div></div>${hday}${meter}<div class="dmeals">${meals}</div>${new Set(ids).size>1?`<button class="ct-open" data-together="${k}" aria-haspopup="dialog"><span aria-hidden="true">⏲️</span> Have it all ready at once</button>`:""}<button class="daypick" data-pick="${k}" aria-haspopup="dialog" aria-label="Add another meal to ${esc(label)}">+ Add another meal…</button></div>`;
  }).join("")+`</div>`+(me.show?`<p class="footnote">Day totals count how much you usually eat of each recipe: 1 serving, unless you change it under the calories on the recipe page.</p>`:"");
}
function weekToList(){
  const count={};
  for(const d of weekDays()) for(const id of (week[dkey(d)]||[])) count[id]=(count[id]||0)+1;
  let n=0;
  for(const id in count){
    const r=recipeById(id), target=Math.min(planMax(r),r.base*count[id]), p=plan.find(x=>x.id===id);
    if(p){ if(p.serv<target) p.serv=target; } else plan.push({id,serv:target,at:Date.now()+n});
    n++;
  }
  save(); badge();
  if(n) toast(`Added ${n} recipe${n>1?"s":""} to the shopping list`,"View list",()=>show("list"));
  else toast("Nothing is planned this week yet");
}
// the app can stay open past midnight: when the day changes, the open page moves on with it
// (and again at 4 AM, when a holiday night that ran late is over)
const dayMark=()=>{ const d=new Date(); return dkey(d)+(d.getHours()<4?" night":""); };
let drawnDay=dayMark();
function dayCheck(){ if(!document.hidden&&dayMark()!==drawnDay&&redraw()){ drawnDay=dayMark(); badge(); } }
document.addEventListener("visibilitychange",dayCheck);
(function again(){ setTimeout(()=>{ dayCheck(); again(); },60e3); })();
const CHEF_RANKS=[[0,"🥚","Prep Cook"],[1,"🔪","Line Cook"],[5,"🍳","Station Chef"],[12,"🔥","Sous Chef"],[25,"⭐","Chef de Cuisine"],[50,"👨‍🍳","Master Chef"]];
function chefRankOf(n){ let r=CHEF_RANKS[0]; for(const x of CHEF_RANKS) if(n>=x[0]) r=x; return r; }
function renderToday(preShown){
  const el=document.getElementById("today"), ids=week[dkey(new Date())]||[];
  const onHome=plainHome();
  el.hidden=!ids.length||!onHome;
  if(ids.length&&onHome){ const t=dayTotals(ids), one=ids.length===1, bad=listNames([...new Set(ids.flatMap(id=>allergenHits(recipeById(id)).map(h=>h.name)))]);
    if(one){ el.dataset.id=ids[0]; delete el.dataset.v; } else { el.dataset.v="plan"; delete el.dataset.id; }
    el.innerHTML=`<span class="cando-ico" aria-hidden="true">🗓️</span><span><b>Today: ${esc(ids.map(titleOf).join(" + "))}</b><span>${me.show&&t.known?`${kcal(t.k)} cal planned${me.goal?` of ${kcal(me.goal)}`:""} · ${one?"tap to open it":"tap to see the week"}`:one?"Tap to open it.":"Tap to see the rest of the week."}${bad?` <span class="ap-flag">⚠️ Has ${esc(bad)}</span>`:""}</span></span>`; }
  const cs=onHome?document.getElementById("ck-sub"):null;
  if(cs){ const rs=preShown||RECIPES.filter(shown), n=rs.filter(madeIt).length, rk=chefRankOf(n); cs.textContent=n?`${rk[1]} ${rk[2]} · ${n} of ${rs.length} cooked`:"Track your Chef Rank & tick off recipes as you try them"; }
  renderTonight(); renderSeason(); renderRecent();
}
/* coming up: the next holiday with a planner (data/holidays.js), from 4 weeks out (3 for cookouts) through the day itself.
   Tapping the card opens that holiday's planner. */
let _seasonCacheKey="", _seasonCacheVal=null;
function nextHoliday(){
  // (and on the day after, if there's still something to cook)
  const up=HOLIDAY_PLANS.map(P=>({P,days:hpDays(P)})).filter(h=>h.days<0?(hpToday(h.P)||{}).left:h.days<=(h.P.lead||28)).sort((a,b)=>a.days-b.days);
  return up[0]||null;
}
function renderSeason(){
  const el=document.getElementById("season");
  if(!plainHome()){ el.hidden=true; return; }
  const sk=dayMark()+"|"+_allergyVer+"|"+(typeof hpState==="object"?JSON.stringify(hpState):"");
  let h;
  if(sk===_seasonCacheKey) h=_seasonCacheVal;
  else { h=nextHoliday(); _seasonCacheKey=sk; _seasonCacheVal=h; }
  el.hidden=!h; if(!h) return;
  const d=hpNow(h.P), when=h.days<=0?"Today":h.days===1?"Tomorrow":`In ${h.days} days · ${d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}`;
  el.dataset.season=h.P.id;
  el.innerHTML=`<span class="cando-ico" aria-hidden="true">${h.P.ico}</span><span><b>${h.days<0?"After":"Coming up:"} ${esc(hpName(h.P,d))}</b><span>${when} · ${hpCardLine(h.P)}</span></span>`;
}
function seasonGo(id){ hpUse(id); show("holiday"); }
/* cooking checklist & Kitchen Passport: every recipe, ticked once we've made it (the same record as "We made this today") */
let ckFilter="all";
const madeIt=r=>(made[r.id]||[]).length>0;
function renderChecklist(){ renderChecklistInner(); sizeGuess(document.getElementById("ck-body")); }
function renderChecklistInner(){
  const rs=RECIPES.filter(shown), cookedList=rs.filter(madeIt), n=cookedList.length, pct=rs.length?Math.round(n/rs.length*100):0;
  const rk=chefRankOf(n), nextRk=CHEF_RANKS.find(x=>x[0]>n);
  const cuisines=new Set(cookedList.map(r=>r.cuisine).filter(Boolean));
  const chefDone=cookedList.filter(r=>(r.also||[]).includes("chef")).length;
  const fastDone=cookedList.filter(r=>minutes(r)<=20).length;
  const badges=[
    [n>=1,"🔥","First Cook","Cook 1 recipe"],
    [fastDone>=2,"⚡","Speed Demon","2 express dishes"],
    [chefDone>=1,"👨‍🍳","Chef's Table","1 Master Chef dish"],
    [cuisines.size>=3,"🌍","World Traveler","3 global cuisines"],
    [n>=10,"⭐","House Favorite","10 unique recipes"],
    [chefDone>=5,"🏆","Michelin Star","5 Master Chef dishes"]
  ];
  const pctLbl=n>0&&pct===0?"<1%":pct+"%", barW=n>0?Math.max(2,pct):0;
  document.getElementById("ck-prog").innerHTML=`<div class="g-top"><h3>${rk[1]} Kitchen Passport · ${esc(rk[2])}</h3><span class="ck-pct">${pctLbl}</span></div>`+
    `<p class="g-val"><b>${n}</b> of ${rs.length} recipes cooked${cuisines.size?` · ${cuisines.size} world ${cuisines.size===1?"cuisine":"cuisines"}`:""}</p>`+
    `<div class="meter" style="align-self:stretch"><span style="width:${barW}%"></span></div>`+
    `<p class="footnote">${nextRk?`${nextRk[0]-n} more unique ${nextRk[0]-n===1?"recipe":"recipes"} to reach ${nextRk[1]} ${nextRk[2]}.`:n===rs.length?"You've cooked every recipe in the box! 🎉":"Maximum rank achieved — Master Chef of the kitchen! 🏆"}</p>`+
    `<div class="pass-badges">${badges.map(([on,ic,nm,sub])=>`<span class="pbadge${on?" on":""}" title="${esc(sub)}"><span aria-hidden="true">${ic}</span><b>${esc(nm)}</b><small>${esc(sub)}</small></span>`).join("")}</div>`;
  document.querySelectorAll("[data-ckf]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ckf===ckFilter)));
  const row=r=>{ const ts=made[r.id]||[], last=ts[ts.length-1];
    return `<li class="xi"><label><input type="checkbox" data-ck="${r.id}" ${last?"checked":""}><span>${ICONS[r.id]||"🍽️"} ${esc(r.title)}${last?`<small>Made ${ts.length===1?"once":ts.length+" times"} · last on ${shortDate(last)}</small>`:""}</span></label><button class="mini" data-id="${r.id}" aria-label="Open ${esc(r.title)}">›</button></li>`; };
  const html=MEALS.map(([,label,kinds,ico])=>{
    const g=rs.filter(r=>kinds.includes(r.kind)); if(!g.length) return "";
    const d=g.filter(madeIt).length, pick=g.filter(r=>ckFilter==="all"||(ckFilter==="done")===madeIt(r)).sort((a,b)=>a.title.localeCompare(b.title));
    return pick.length?`<div class="aisle"><h3>${ico} ${esc(label)} · ${d} of ${g.length}</h3><ul class="ings ck">${pick.map(row).join("")}</ul></div>`:"";
  }).join("");
  document.getElementById("ck-body").innerHTML=html||`<p class="footnote">${ckFilter==="todo"?"Nothing left to try. You've made everything!":"Nothing ticked yet. Tick a recipe once you've made it."}</p>`;
}
const dayWord=(d,i)=>i===0?"today":i===1?"tomorrow":d.toLocaleDateString(undefined,{weekday:"long"});
function renderPlanned(){
  const el=document.getElementById("d-planned"), days=weekDays().map((d,i)=>[d,i]).filter(([d])=>(week[dkey(d)]||[]).includes(cur.id));
  el.hidden=!days.length;
  el.textContent=days.length?"🗓️ Planned for "+days.map(([d,i])=>dayWord(d,i)).join(", "):"";
}

/* "How did it go?": after "We made this today", a rating and one line that joins our notes. Only in memory, and dismissible */
let howgo=null; // {id, line: the line it added to the notes, so typing more replaces it instead of piling up}
const howgoPhotoHTML=r=>photos[r.id]
  ?`<div class="hg-thumb"><img src="${photoURL(r.id)}" alt=""><span>Photo saved</span><button class="linkbtn" data-hgphoto>Change</button></div>`
  :`<button class="pchip hg-photo-btn" data-hgphoto>📷 Add a photo of how it turned out</button>`;
const howgoHTML=(r,pre)=>`<div class="hg-head"><b id="${pre}-hg-h">How did it go?</b><button class="linkbtn" data-hgx>${ratings[r.id]?"Done":"Not now"}</button></div>`+
  `<div class="pchips" role="group" aria-labelledby="${pre}-hg-h">${RATES.map(([k,l])=>`<button class="pchip" data-rate="${k}" aria-pressed="${ratings[r.id]===k}">${l}</button>`).join("")}</div>`+
  `<input class="search" data-hgnote id="${pre}-hg-note" maxlength="120" value="${esc(howgo.line)}" placeholder="A line for next time (optional)" aria-label="A line for next time, added to our notes" autocomplete="off" enterkeyhint="done">`+
  `<div class="hg-photo">${howgoPhotoHTML(r)}</div>`;
function rateIt(k){
  const id=cur.id; if(ratings[id]===k) delete ratings[id]; else ratings[id]=k; save();
  // redrawn in place, so the tapped button keeps focus
  document.querySelectorAll(".howgo [data-rate]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.rate===ratings[id])));
  document.querySelectorAll(".howgo [data-hgx]").forEach(x=>{ x.textContent=ratings[id]?"Done":"Not now"; });
  renderMine();
}
function hgNote(v){
  if(!howgo||howgo.id!==cur.id) return;
  const id=cur.id, was=notes[id]||"", old=howgo.line, line=v.trim();
  // take back what this box added last time (if the note still ends with it), then add the new line under the rest
  const base=old&&was.endsWith(old)?was.slice(0,-old.length).replace(/\s+$/,""):was;
  const n=base.trim()&&line?base.replace(/\s+$/,"")+"\n"+line:base.trim()?base:line;
  howgo.line=line; if(n.trim()) notes[id]=n; else delete notes[id]; save();
  const ta=document.getElementById("d-mynote"); if(ta.dataset.rid===id) ta.value=notes[id]||"";
  renderMine();
  // the box is drawn twice (cooking mode and the recipe page): keep the other copy in step, or typing there would replace this line with an old one
  document.querySelectorAll(".howgo [data-hgnote]").forEach(x=>{ if(x.value!==v) x.value=v; });
}
function closeHowgo(){
  if(!howgo) return; howgo=null; const inCook=view==="cook";
  if(inCook) renderCook(); else renderMine();
  const b=document.getElementById(inCook?"c-made":"d-made"); if(b) try{ b.focus({preventScroll:true}); }catch(e){}
}
/* our notes and the last time we made it */
function renderMine(){
  const r=cur, list=made[r.id]||[], last=list[list.length-1], today=!!last&&new Date(last).toDateString()===new Date().toDateString();
  const bm=document.getElementById("d-made"), mine=document.getElementById("d-mine"), note=notes[r.id];
  document.getElementById("d-made-info").textContent=last?`Made ${list.length===1?"once":list.length+" times"} · last on ${shortDate(last)}`:"Not made yet";
  bm.textContent=today?"✓ Made today (tap to undo)":"✓ We made this today"; bm.className="act"+(today?" on":""); bm.setAttribute("aria-pressed",String(today));
  const rt=rateTxt(r.id), when=[last?"Last made "+shortDate(last):"",rt].filter(Boolean).join(" · ");
  mine.hidden=!note&&!when;
  mine.textContent=(note?"📝 "+note.trim():"")+(note&&when?"\n":"")+when;
  if(howgo&&howgo.id!==r.id) howgo=null; // it belongs to the recipe it was opened on
  const hg=document.getElementById("d-howgo"); hg.hidden=!howgo;
  if(!howgo) hg.innerHTML=""; else if(!hg.innerHTML) hg.innerHTML=howgoHTML(r,"d");
}

