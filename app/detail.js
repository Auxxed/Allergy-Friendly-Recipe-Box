const tipHTML=t=>`<details class="gd" id="tip-${t.id}"><summary>${esc(t.t)}</summary><div class="gdb"><p>${esc(t.b)}</p></div></details>`;
function renderTips(){
  const groups=[...new Set(TIPS.map(t=>t.g))];
  document.getElementById("tips-body").innerHTML=groups.map(g=>`<section><h3>${esc(g)}</h3><div class="gdlist">${TIPS.filter(t=>t.g===g).map(tipHTML).join("")}</div></section>`).join("");
}
const TOOL_BASIC=new Set(["knife","measure","bowls","spoon"]);
const TOOLS_OPT={slow:/slow cooker|crock ?pot/,pressure:/pressure cooker|instant pot/,airfryer:/air fryer/,stick:/stick blender|immersion blender/};
const toolCache={};
function toolsOf(r){
  if(toolCache[r.id]) return toolCache[r.id];
  const steps=(r.pans&&r._o?r._o.steps:r.steps).map(x=>x[0]+". "+x[1]).join(" ").toLowerCase(), names=r.ings.map(i=>i[3].toLowerCase()).join(" | "),
    units=r.ings.map(i=>i[2]).join(" "), notes=r.notes.join(" ").toLowerCase();
  const need=[], opt=[];
  for(const t of TOOLS){
    if(t.k&&!t.k.test(r.kind)) continue;
    const tx=t.s==="units"?units:t.s==="steps"?steps:steps+" | "+names;
    if(t.re.test(tx)&&!(t.x&&t.x.test(tx))) need.push(t.id);
    else if(TOOLS_OPT[t.id]&&TOOLS_OPT[t.id].test(notes)) opt.push(t.id);
  }
  return toolCache[r.id]={need,opt};
}
const TOOL_BY=Object.fromEntries(TOOLS.map(t=>[t.id,t]));
const _PAIR_CACHE=new Map();
let _PAIR_CACHE_HID="";
const TSTORE="recipebox.tools";
let toolHave=new Set(), toolsMissingOnly=false, toolsBack="tips";
function loadTools(){
  toolHave=new Set();
  try{ const a=JSON.parse(localStorage.getItem(TSTORE)||"[]"); if(Array.isArray(a)) toolHave=new Set(a.filter(x=>typeof x==="string")); }catch(e){}
}
loadTools();
function saveTools(){ keepOn(()=>localStorage.setItem(TSTORE,JSON.stringify([...toolHave]))); }
function toolsLine(r){
  // with one of our own pans picked, that pan stands in for the one the recipe was written for
  const pan=activePan(r), own=pan&&pan.mine?pan.n+"-inch pan":"", t=toolsOf(r), opt=t.opt, need=own?t.need.filter(id=>!["d913","d88","dish","loaf","round","pieplate"].includes(id)):t.need;
  const main=need.filter(id=>!TOOL_BASIC.has(id)), miss=main.filter(id=>toolHave.size&&!toolHave.has(id));
  if(!main.length&&!opt.length&&!own) return "";
  const nm=id=>esc(TOOL_BY[id].n), got=main.filter(id=>!miss.includes(id));
  return `<p class="toolline"><b>🍳 You'll need</b> ${[...(own?[own]:[]),...main.map(nm)].join(", ")||"just the basics"}`+
    (miss.length?`<span class="tlmiss">Still need to get: ${miss.map(nm).join(", ")}</span>`:"")+
    (opt.length?`<span class="tlopt">Also works with: ${opt.map(id=>esc(TOOL_BY[id].n)).join(", ")}</span>`:"")+
    ` <button class="linkbtn" data-v="tools">All our tools →</button></p>`;
}
function renderTools(){
  const vis=RECIPES.filter(shown), uses={}, opts={};
  for(const r of vis){ const t=toolsOf(r); t.need.forEach(id=>(uses[id]=uses[id]||[]).push(r)); t.opt.forEach(id=>(opts[id]=opts[id]||[]).push(r)); }
  const list=TOOLS.filter(t=>uses[t.id]||opts[t.id]), groups=[...new Set(list.map(t=>t.g))];
  const total=list.length, have=list.filter(t=>toolHave.has(t.id)).length;
  document.getElementById("to-sum").innerHTML=`<span><b>${have}</b> of <b>${total}</b> tools on hand</span>`+
    `<button class="pchip" id="to-miss" aria-pressed="${toolsMissingOnly}">Only what we still need</button>`;
  const row=t=>{
    const rs=(uses[t.id]||[]).slice().sort((a,b)=>a.title.localeCompare(b.title)), os=(opts[t.id]||[]), on=toolHave.has(t.id);
    const cnt=rs.length?(TOOL_BASIC.has(t.id)?`Used in almost every recipe`:`Used in ${rs.length} recipe${rs.length>1?"s":""}`):`Optional in ${os.length} recipe${os.length>1?"s":""}`;
    const links=(rs.length&&!TOOL_BASIC.has(t.id)?rs:os).map(r=>`<li><button class="linkbtn" data-id="${r.id}">${esc(r.title)}</button></li>`).join("");
    return `<li class="toolrow${on?" have":""}"><label class="toolck"><input type="checkbox" data-tool="${t.id}" ${on?"checked":""}><span class="tool-ico" aria-hidden="true">${t.ico}</span><span><b>${esc(t.n)}</b><small>${cnt}</small></span></label>`+
      ((links||t.tip)?`<details class="tooldet"><summary>${links?(t.tip?"Tip and recipes":"Recipes"):"Tip"}</summary>${t.tip?`<p>${esc(t.tip)}</p>`:""}${links?`<ul>${links}</ul>`:""}</details>`:"")+`</li>`;
  };
  const body=groups.map(g=>{
    const ts=list.filter(t=>t.g===g&&(!toolsMissingOnly||!toolHave.has(t.id)));
    if(!ts.length) return "";
    const h=list.filter(t=>t.g===g&&toolHave.has(t.id)).length, n=list.filter(t=>t.g===g).length;
    return `<section><h3>${esc(g)} <span class="tcount">${h} of ${n}</span></h3><ul class="toollist">${ts.map(row).join("")}</ul></section>`;
  }).join("");
  document.getElementById("to-body").innerHTML=body||`<div class="empty"><p>🎉 We have everything the recipes call for.</p></div>`;
}
function tipsFor(r){
  const x=(r.steps.map(s=>s[0]+" "+s[1]).join(" ")+" "+r.ings.map(i=>i[3]).join(" ")+" "+r.notes.join(" "));
  return TIPS.filter(t=>t.m&&(typeof t.m==="function"?t.m(r,x):t.m.test(x))).slice(0,5);
}

/* pan sizes: a recipe with `pans` gets a button per pan. Choosing one sets the servings to match (base × k),
   and can swap in its own yield, time, step text/timers, fixed ingredient amounts and ingredient names. */
const panServ=(r,p)=>Math.round(r.base*p.k);
// the pan for n servings. Two pans can hold the same batch, so the one that was tapped (panPick) wins while the servings still fit it
function panFor(r,n){ if(!r||!r.pans) return null; const fit=r.pans.filter(p=>panServ(r,p)===n); return fit.find(p=>p.n===panPick[r.id])||fit[0]||null; }
function activePan(r){ return panFor(r,serv); }
// "1/12 of the cake" is only true for the original pan
function servText(r){ const s=SERV[r.id]||"", p=activePan(r); return p&&p.mine?s.replace(/^\S+ of the \w+$/,`1/${serv} of the pan`).replace(/1\/\d+ of the/,`1/${serv} of the`):s; }
function syncPan(r){
  if(!r||!r.pans) return;
  if(!r._o) r._o={steps:r.steps};
  const p=activePan(r), ov=p&&p.steps;
  r.steps=ov?r._o.steps.map((s,i)=>ov[i]?[s[0],ov[i][0],ov[i][1]]:s):r._o.steps;
}
/* recipe options: a recipe with `opts` (single row) or `optGroups` (multiple rows) gets pill switchers
   (e.g. Base sauce: Ranch vs. Garlic butter, or Method: Oven vs. Air fryer).
   Switching updates ingredients, steps, time, yield, description, nutrition, tools, pantry index and shopping list. */
const OSTORE="recipebox.opts";
let optPick={};
function loadOpts(){
  optPick={};
  try{ const o=JSON.parse(localStorage.getItem(OSTORE)||"{}"); if(o&&typeof o==="object"&&!Array.isArray(o)) optPick=o; }catch(e){}
  for(const r of RECIPES) if((r._base||optPick[r.id])&&optGroupsOf(r).length) syncOpt(r);
}
function saveOpts(){ keepOn(()=>localStorage.setItem(OSTORE,JSON.stringify(optPick))); }
function optGroupsOf(r){
  if(!r) return [];
  if(Array.isArray(r.optGroups)&&r.optGroups.length) return r.optGroups;
  if(Array.isArray(r.opts)&&r.opts.length) return [{key:"_",label:r.optsLabel||"Style",opts:r.opts}];
  return [];
}
function activeOpts(r){
  const gs=optGroupsOf(r), curPick=optPick[r.id];
  return gs.map(g=>{
    const want=typeof curPick==="string"?(g.key==="_"?curPick:null):(curPick&&curPick[g.key]);
    return g.opts.find(o=>o.id===want)||g.opts[0];
  });
}
function activeOpt(r){ const a=activeOpts(r); return a.length?a[0]:null; }
function syncOpt(r){
  const gs=optGroupsOf(r);
  if(!gs.length) return;
  if(!r._base) r._base={ings:r.ings,steps:r.steps,desc:r.desc,time:r.time,yield:r.yield,notes:(r.notes||[]).slice(),nutri:NUTRI[r.id]?NUTRI[r.id].slice():null};
  let ings=r._base.ings.map(g=>g.slice());
  let steps=r._base.steps.map(s=>s.slice());
  let desc=r._base.desc, time=r._base.time, yld=r._base.yield, rnotes=(r._base.notes||[]).slice();
  let nutri=r._base.nutri?r._base.nutri.slice():null;
  for(const o of activeOpts(r)){
    if(!o) continue;
    if(o.drop) ings=ings.filter(g=>!o.drop.includes(g[0]));
    if(o.ings){
      for(const g of o.ings){
        const idx=ings.findIndex(x=>x[0]===g[0]);
        if(idx>=0) ings[idx]=g.slice(); else ings.push(g.slice());
      }
    }
    if(Array.isArray(o.steps)) steps=o.steps.map(s=>s.slice());
    else if(o.steps) steps=steps.map((s,i)=>o.steps[i]?o.steps[i].slice():s);
    if(o.stepTitles){
      const next=[];
      for(const s of steps){
        if(Object.prototype.hasOwnProperty.call(o.stepTitles,s[0])){
          const rep=o.stepTitles[s[0]];
          if(rep) next.push(rep.slice());
        } else next.push(s);
      }
      steps=next;
    }
    if(o.desc) desc=o.desc;
    if(o.time) time=o.time;
    if(o.yield) yld=o.yield;
    if(Array.isArray(o.notes)) rnotes=o.notes.slice();
    if(o.nutri) nutri=o.nutri.slice();
    else if(o.nutriDelta&&nutri) nutri=[Math.max(0,nutri[0]+o.nutriDelta[0]),Math.max(0,nutri[1]+o.nutriDelta[1])];
  }
  r.ings=ings; r.steps=steps; r.desc=desc; r.time=time; r.yield=yld; r.notes=rnotes;
  if(nutri) NUTRI[r.id]=nutri;
  delete toolCache[r.id];
  if(typeof _PAIR_CACHE!=="undefined") _PAIR_CACHE.delete(r.id);
  if(typeof indexRecipePantry==="function") indexRecipePantry(r);
  if(typeof clearAllergenCache==="function") clearAllergenCache();
}
function setOpt(r,id,gkey){
  const gs=optGroupsOf(r); if(!gs.length) return;
  const g=gs.find(x=>x.key===(gkey||"_"))||gs[0];
  const o=g.opts.find(x=>x.id===id); if(!o) return;
  if(gs.length===1&&g.key==="_"){
    if(o===g.opts[0]) delete optPick[r.id]; else optPick[r.id]=o.id;
  } else {
    const curObj=(optPick[r.id]&&typeof optPick[r.id]==="object")?{...optPick[r.id]}:{};
    if(o===g.opts[0]) delete curObj[g.key]; else curObj[g.key]=o.id;
    if(Object.keys(curObj).length) optPick[r.id]=curObj; else delete optPick[r.id];
  }
  saveOpts(); syncOpt(r);
  if(cur&&cur.id===r.id) renderDetail();
}
loadOpts();
const METRIC_DENSITY=[
  [/powdered sugar|confectioners/i,120],
  [/brown sugar/i,215],
  [/\bsugar\b/i,200],
  [/\bflour\b/i,120],
  [/\bbutter\b/i,227,/peanut|apple|cocoa|butternut/i],
  [/\boats\b/i,90],
  [/cocoa powder/i,85],
  [/\brice\b/i,185,/vinegar|cereal|flour|noodle/i],
  [/cornmeal|masa harina|grits/i,150],
  [/breadcrumbs/i,110],
  [/chocolate chips/i,170],
  [/cheddar|mozzarella|parmigiano|parmesan|pecorino|feta|monterey|cheese/i,115,/cream cheese|ricotta|cottage|sauce/i]
];
function metricAmt(x,u,n){
  if(!x||!u) return null;
  const gFmt=g=>g>=1000?(Math.round(g/50)/20)+" kg":(g>=25?Math.round(g/5)*5:Math.max(1,Math.round(g)))+" g";
  const mlFmt=ml=>ml>=1000?(Math.round(ml/50)/20)+" L":(ml>=50?Math.round(ml/5)*5:Math.max(1,Math.round(ml)))+" ml";
  if(u==="lb") return gFmt(x*453.592);
  if(u==="oz") return gFmt(x*28.3495);
  if(u==="fl oz") return mlFmt(x*29.5735);
  if(u==="stick"||u==="sticks") return gFmt(x*113.4);
  n=String(n).replace(/\([^)]*\)/g,""); // "water (for the rice)" is water, not rice
  if(u in VOL){
    const t=x*VOL[u];
    if(t<1) return null; // keep fractions like ¼ tsp or ½ tsp natural
    if(t>=3){
      for(const [re,gpc,no] of METRIC_DENSITY) if(re.test(n)&&(!no||!no.test(n))) return gFmt((t/48)*gpc);
    }
    return mlFmt(t*5);
  }
  return null;
}
const PLURAL_HEAD=/\b(onion|shallot|lemon|lime|orange|apple|peach|pear|potato|tomato|jalapeño|jalapeno|pepper|carrot|clove|stick|sprig|stalk|bunch|head|can|loaf|leaf|strip|slice|tortilla|bun|roll|pita|flatbread|breast|thigh|chop|steak|shank|rack|cutlet|sausage|link|banana|plantain|avocado|zucchini|cucumber|chayote|star anise|bay leaf|bouillon cube|packet|block|bag|jar|bottle|lime wedge|lemon wedge)\b/i;
function pluralizeIng(name){
  const m=name.match(/^([^,(]+)/);
  if(!m) return name;
  const head=m[1], rest=name.slice(head.length);
  if(/\b(cloves|onions|lemons|limes|oranges|apples|peaches|pears|potatoes|tomatoes|peppers|carrots|sticks|sprigs|stalks|bunches|heads|cans|loaves|leaves|strips|slices|tortillas|buns|rolls|pitas|flatbreads|breasts|thighs|chops|steaks|shanks|racks|cutlets|sausages|links|bananas|plantains|avocados|cucumbers|cubes|packets|blocks|bags|jars|bottles|wedges|halves|pieces)\b/i.test(head)) return name;
  if(/\b(half|halved|or)\b/i.test(head)&&!/\bor\s+(red|yellow|white|sweet|green|fresh|large|small|medium)\b/i.test(head)) return name;
  const fixed=head
    .replace(/\bbay leaf\b/i,"bay leaves")
    .replace(/\b(loaf)\b/i,"loaves")
    .replace(/\b(leaf)\b/i,"leaves")
    .replace(/\b(potato|tomato)\b/i,"$1es")
    .replace(/\b(peach|bunch)\b/i,"$1es")
    .replace(/\b(onion|shallot|lemon|lime|orange|apple|pear|jalapeño|jalapeno|pepper|carrot|clove|stick|sprig|stalk|head|can|strip|slice|tortilla|bun|roll|pita|flatbread|breast|thigh|chop|steak|shank|rack|cutlet|sausage|link|banana|plantain|avocado|cucumber|cube|packet|block|bag|jar|bottle|wedge)\b/i,"$1s");
  return fixed+rest;
}
function amounts(r,s){
  const k=(s||serv)/r.base, m={}, p=(s&&s!==serv)?{}:activePan(r)||{}, met=me.unit==="metric";
  r.ings.forEach(g=>{
    const [id,a,u,n,o]=g, fixed=p.fixed&&p.fixed[id]!=null, x=fixed?p.fixed[id]:qtyFor(g,k), same=fixed||Math.abs(x-a)<1e-9;
    let amt=same?(fmt(x)+" "+unitLabel(u,x)).trim():scaledAmt(x,u,n);
    let name=(p.names&&p.names[id])||(o&&o.pl&&x>a+1e-9?o.pl:n);
    if(!u&&x>1.0001&&!(o&&o.pl)&&!(p.names&&p.names[id])&&!/^dash(es)?\s/i.test(n)&&PLURAL_HEAD.test(name)) name=pluralizeIng(name);
    // bitters: past a few dashes, measure with a spoon (a dash is about 1/8 tsp)
    if(!u&&!same&&/^dash(es)?\s/i.test(n)){ if(x>=8){ amt=scaledAmt(x/8,"tsp",n); name=n.replace(/^dash(es)?\s+/i,""); } else if(x>1.0001) name=n.replace(/^dash\s/i,"dashes "); }
    else if(met){ const ma=metricAmt(x,u,name); if(ma) amt=ma; }
    if(o&&o.plain) amt=""; // my own recipes: "salt to taste" has no amount to show
    m[id]={amt,name};
  });
  return m;
}
// single cocktails scaled up: the list shows the whole batch, the steps still build one glass
const perGlass=r=>r.kind==="cocktail"&&r.base===1&&serv>1;
const stepAmts=(r,A)=>perGlass(r)?amounts(r,r.base):A;
// a scaled amount in the unit a cook would reach for: 48 tbsp is 3 cups, 1/24 cup is 2 tsp, 8 pinches is 1/2 tsp
function scaledAmt(x,u,n){
  const S=(v,un)=>(fmt(v)+" "+unitLabel(un,Math.round(v*8)/8)).trim();
  // spirits and mixers: fl oz for a few drinks, cups once it's a pitcher (8 fl oz = 1 cup)
  if(u==="fl oz") return x<8-1e-9?S(x,"fl oz"):S(x/8,"cup");
  if(u in VOL){
    const t=x*VOL[u];
    if(t<.1) return "a pinch";
    // under a cup, ⅜ or ⅝ cup isn't on a measuring cup, so say it in tablespoons
    if(t>=12) return t<46&&/[⅛⅜⅝⅞]/.test(fmt(t/48))?S(t/3,"tbsp"):S(t/48,"cup");
    if(t>=3){ const tb=t/3, w=Math.floor(tb+1e-9), r=t-3*w; return Math.abs(tb*2-Math.round(tb*2))<.09?S(tb,"tbsp"):w+" tbsp + "+S(r,"tsp"); }
    return S(t,"tsp");
  }
  if(u==="oz"&&x>=16&&!/canned|\bcans?\b/i.test(n)) return S(x/16,"lb");
  if(u==="lb"&&x<.75) return S(Math.max(.5,Math.round(x*16*2)/2),"oz");
  return S(x,u);
}

function setHidden(id,on){
  hidden=hidden.filter(x=>x!==id);
  if(on){ hidden.push(id); plan=plan.filter(p=>p.id!==id); for(const k in week){ week[k]=week[k].filter(x=>x!==id); if(!week[k].length) delete week[k]; } }
  save(); badge(); if(typeof updateHomeEyebrow==="function") updateHomeEyebrow();
}
// the recipe page's toolbar: an icon over a short label, pressed when it's on
function setTool(el,ico,lbl,on){
  el.querySelector(".tool-ico").innerHTML=ico; el.querySelector(".tool-lbl").textContent=lbl;
  el.classList.toggle("on",!!on); if(el.tagName==="BUTTON") el.setAttribute("aria-pressed",String(!!on));
}
// the allergy rows under "Before you cook": the same words on the recipe page and in cooking mode
const alertHTML=(ico,head,items,extra)=>`<summary><span aria-hidden="true">${ico}</span><span><b>${head}:</b> ${items.map(([n])=>esc(n)).join(" · ")}</span></summary><ul>${items.map(([n,,why])=>`<li><b>${esc(cap(n))}.</b> ${esc(why)}${extra?extra(n):""}</li>`).join("")}</ul>`;
// a label we've already read on a brand we buy goes last and says so, so the ones nobody has checked lead the row
const vettedFor=n=>{ const ss=Object.values(ST_KEY).filter(s=>s.lab===n); return ss.length?brands.filter(b=>ss.includes(stapleOf(b.i))):[]; };
// butter and oil are on almost every recipe, and the rule never changes (real butter; olive or canola oil), so they get a
// calm "Our staples" line instead of the warning color. A warning on every recipe stops being read, and the real ones matter.
const QUIET={butter:"real butter",oil:"olive or canola oil"};
// on the page, the label checks also cover whatever is standing in for a missing ingredient right now
const pageLabels=r=>[...labelsFor(r),...swapLabels(r)];
const labelRows=r=>pageLabels(r).filter(l=>!QUIET[l[0]]).map(l=>[l,vettedFor(l[0]).length?1:0]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
function labelBox(r){
  const L=labelRows(r), Q=pageLabels(r).filter(l=>QUIET[l[0]]), SW=swapLabels(r);
  if(!L.length&&!Q.length) return "";
  const li=l=>`<li><b>${esc(cap(l[0]))}.</b> ${esc(l[2])}${SW.includes(l)?' <small class="st-lab">For the swap you\'re making.</small>':""}${labelExtra(l[0])}</li>`;
  const sum=L.length?`<summary><span aria-hidden="true">🏷️</span><span><b>Check labels:</b> ${L.map(([n])=>esc(n)).join(" · ")}</span></summary>`
    :`<summary><span aria-hidden="true">🧈</span><span><b>Our staples:</b> ${Q.map(([n])=>esc(QUIET[n])).join(" · ")}</span></summary>`;
  return sum+`<ul>${L.map(li).join("")}${Q.map(li).join("")}</ul>`;
}
const labelExtra=n=>{ const v=vettedFor(n), old=Date.now()-182*864e5; return v.length?` <small class="st-ok">✓ We use ${esc(v.map(b=>b.b).join(" or "))}.${v.some(b=>b.t<old)?' <span class="stale">Time to recheck the label.</span>':""}</small>`:""; };
// a recipe's notes, word for word: some carry cautions that the label checks don't cover
const noteRowHTML=r=>`<summary><span aria-hidden="true">📝</span><span><b>Notes:</b> ${r.notes.length} to read</span></summary><ul>${r.notes.map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`;
let showAllergySwaps=true;
function renderDetail(){
  { const bh=document.getElementById("d-hide"), h=hidden.includes(cur.id), isC=!!cur.custom;
    bh.hidden=isC; bh.textContent=h?"↩ Put back in our box":"🗑 Remove recipe";
    const be=document.getElementById("d-edit-custom"), bd=document.getElementById("d-del-custom");
    if(be) be.hidden=!isC; if(bd) bd.hidden=!isC; }
  const r=cur, A=amounts(r), pan=activePan(r); syncPan(r);
  { const aw=document.getElementById("d-apwarn"), hits=allergenHits(r);
    if(aw){
      aw.hidden=!hits.length;
      if(hits.length){
        const byA={};
        for(const h of hits){ (byA[h.name]=byA[h.name]||[]).push(h.ing); }
        const list=Object.entries(byA).map(([a,ings])=>`<li><b>${esc(a)}:</b> ${esc([...new Set(ings)].slice(0,4).join(", "))}</li>`).join("");
        aw.innerHTML=`<p class="ap-warn-h">⚠️ Contains allergens in your profile</p><ul>${list}</ul>`+
          `<div class="actions">`+
          `<button class="act primary" id="d-apwarn-adapt" type="button">✨ Adapt &amp; save my safe version</button>`+
          `<button class="act${showAllergySwaps?" on":""}" id="d-apwarn-swaps" type="button" aria-pressed="${showAllergySwaps}">${showAllergySwaps?"✓ Showing inline swaps":"🔄 Show inline swaps"}</button>`+
          `<button class="act" id="d-apwarn-ai" type="button">Ask Kitchen AI</button>`+
          `<button class="linkbtn" data-v="guide" type="button">Edit allergies</button>`+
          `</div>`;
      } else aw.innerHTML="";
    }
  }
  { const oe=document.getElementById("d-opts");
    if(oe){
      const gs=optGroupsOf(r), act=activeOpts(r); oe.hidden=!gs.length;
      oe.innerHTML=gs.map((g,gi)=>{
        const lbl=g.label||"Style";
        return `<div class="pans" role="group" aria-label="${esc(lbl)}"><span class="plbl">${esc(lbl)}</span>`+
          g.opts.map(o=>`<button class="pchip" data-opt="${esc(o.id)}" data-optg="${esc(g.key)}" aria-pressed="${act[gi]===o}">${esc(o.n)}</button>`).join("")+`</div>`;
      }).join("");
    } }
  { const pe=document.getElementById("d-pans"); pe.hidden=!r.pans;
    pe.innerHTML=r.pans?`<span class="plbl">Pan size</span>`+r.pans.map((p,i)=>`<button class="pchip" data-pan="${i}" aria-pressed="${pan===p}">${esc(p.n)} pan</button>`).join(""):""; }
  { const im=document.getElementById("d-photo"), p=photos[r.id]; im.hidden=!p; if(p) im.src=photoURL(r.id); else im.removeAttribute("src");
    document.getElementById("d-photo-lbl").textContent=p?"📷 Change photo":"📷 Add photo"; document.getElementById("d-photo-del").hidden=!p;
    // no photo yet: no big box above the title (it pushed the ingredients off a phone screen); adding one is in ⋯ and under Our notes
    document.getElementById("d-photo-pick").textContent=p?"📷 Change photo":"📷 Add a photo"; }
  const isChef=(r.also||[]).includes("chef"), isFast=!isChef&&minutes(r)<=20&&["dinner","lunch","world","takeout","breakfast"].includes(r.kind);
  document.getElementById("d-kind").textContent=(r.cuisine?r.cuisine+" · "+(r.kind==="world"?"Dinner":MEAL_LABEL[r.kind]):MEAL_LABEL[r.kind])+(isChef?" · 👨‍🍳 Master Chef":isFast?" · ⚡ Express":"")+(r.lite?" · Lighter version":"");
  document.getElementById("d-title").textContent=r.title;
  { const nn=nut(r), facts=[
      `<span class="fact">⏱ ${esc((pan&&pan.time)||r.time)}</span>`,
      `<span class="fact">${esc(r.kind==="basic"?r.yield:"Serves "+serv)}${serv!==r.base&&!pan?" (scaled)":""}</span>`
    ];
    if(isChef) facts.push(`<span class="fact fact-chef">👨‍🍳 Master Chef</span>`);
    if(me.show&&nn){ facts.push(`<span class="fact">${esc(kcal(nn[0]))} cal</span>`); if(nn[1]) facts.push(`<span class="fact">${nn[1]}g protein</span>`); }
    document.getElementById("d-facts").innerHTML=facts.join(`<span class="fdot" aria-hidden="true"> · </span>`); }
  document.getElementById("d-desc").textContent=r.desc;
  document.getElementById("d-tools").innerHTML=toolsLine(r);
  const ta=document.getElementById("d-mynote");
  const fresh=ta.dataset.shown!==r.id; ta.dataset.shown=r.id; // a change from another phone redraws these, but must not fold or unfold anything
  const optSig=r.id+"|"+activeOpts(r).map(o=>o&&o.id||"").join(","), prepSig=r.id+"|"+me.unit, daySig=r.id+"|"+dkey(new Date());
  const pairSig=optSig+"|"+hidden.join(",")+"|"+plan.map(p=>p.id).join(",");
  if(ta.dataset.pairSig!==pairSig){ ta.dataset.pairSig=pairSig; renderPairs(r); }
  renderNutri();
  const f=fav.includes(r.id), c=inPlan(r.id), ba=document.getElementById("d-awake"), am=document.getElementById("d-awake-msg");
  setTool(document.getElementById("d-fav"),f?SVG_STAR_ON:SVG_STAR_OFF,"Favorite",f);
  setTool(document.getElementById("d-plan"),SVG_CART,c?"On the list":"Add to list",c);
  ba.textContent=stayAwake?"✓ Screen stays on":"🔆 Keep screen on"; ba.className="chipbtn"+(stayAwake?" on":""); ba.setAttribute("aria-pressed",String(stayAwake));
  am.hidden=!awakeMsg; am.textContent=awakeMsg;
  if(ta.dataset.rid!==r.id){
    ta.value=notes[r.id]||""; ta.dataset.rid=r.id;
  }
  if(ta.dataset.optSig!==optSig){
    ta.dataset.optSig=optSig;
    document.getElementById("d-notes").hidden=!r.notes.length;
    const NR=document.getElementById("d-noterow");
    NR.hidden=!r.notes.length; if(fresh) NR.open=false; NR.innerHTML=r.notes.length?noteRowHTML(r):"";
    document.getElementById("d-notes-box").hidden=!r.notes.length;
    document.getElementById("d-notes").innerHTML=r.notes.map(n=>`<li>${esc(n)}</li>`).join("");
    const tips=tipsFor(r), ts=document.getElementById("d-tips-sec");
    ts.hidden=!tips.length; document.getElementById("d-tips").innerHTML=tips.map(tipHTML).join("");
  }
  if(ta.dataset.prepSig!==prepSig){
    ta.dataset.prepSig=prepSig;
    const pr=prepHTML(r), pb=document.getElementById("d-prep"); pb.hidden=!pr; pb.innerHTML=pr;
  }
  if(ta.dataset.daySig!==daySig){
    ta.dataset.daySig=daySig;
    document.getElementById("d-planday").innerHTML=`<option value="">🗓️ Plan for a day…</option>`+weekDays().map((d,i)=>`<option value="${dkey(d)}">${esc(dayLabel(d,i))}</option>`).join("");
  }
  { const K=checksFor(r), kb=document.getElementById("d-checks");
    kb.hidden=!K.length; if(fresh) kb.open=true;
    kb.innerHTML=K.length?alertHTML("⚠️","Double-check first",K):"";
    const h=labelBox(r), lb=document.getElementById("d-labels"); // drawn every time: brands & allergy profile can change
    lb.hidden=!h; if(fresh) lb.open=false; lb.classList.toggle("quiet",!labelRows(r).length);
    lb.innerHTML=h;
    document.getElementById("d-alerts").hidden=!h&&!K.length&&!r.notes.length; }
  renderMine(); renderPlanned();
  document.getElementById("d-serv").textContent=serv;
  document.getElementById("minus").disabled=serv<=1; document.getElementById("plus").disabled=serv>=maxServ(r);
  document.getElementById("d-yield").textContent=(pan&&pan.yield)||(serv===r.base?r.yield:r.kind==="cocktail"?"Makes "+serv+" drinks · scaled from "+r.base:"Scaled from "+r.base+" · pan size and times may change");
  { const sb=document.getElementById("d-scalebar");
    if(sb){
      const half=Math.max(1,Math.round(r.base/2)), dbl=Math.min(maxServ(r),r.base*2), met=me.unit==="metric";
      const btns=[], times=n=>{ const k=n/r.base, f=k-Math.floor(k); return FR.some(([v])=>Math.abs(v-f)<1e-6)?fmt(k)+"×":""; }; // half of 3 is really ⅔×, and 16 stops at 24, which is 1½×
      if(half<r.base&&times(half)) btns.push(`<button class="sbtn" type="button" data-scale="${half}" aria-pressed="${serv===half}">${times(half)}</button>`);
      btns.push(`<button class="sbtn" type="button" data-scale="${r.base}" aria-pressed="${serv===r.base}">1×</button>`);
      if(dbl>r.base&&times(dbl)) btns.push(`<button class="sbtn" type="button" data-scale="${dbl}" aria-pressed="${serv===dbl}">${times(dbl)}</button>`);
      btns.push(`<button class="sbtn unit" type="button" id="d-unit" aria-pressed="${met}" aria-label="Switch between US and Metric units">${met?"Metric (g/ml/°C)":"US (cups/°F)"}</button>`);
      sb.innerHTML=btns.join("");
    }
  }
  { const h=document.getElementById("d-steps-hint"), on=perGlass(r); h.hidden=!on; h.textContent=on?"Steps show one drink. The ingredients above are for all "+serv+"; to mix a pitcher, see Party batch in the notes.":""; }
  const SA=stepAmts(r,A);
  document.getElementById("d-ings").innerHTML=ingsHTML(r,A,"i");
  renderHave(r);
  document.getElementById("d-steps").innerHTML=r.steps.map(([t,c,sec],i)=>{
    const key=r.id+"s"+i;
    const text=fillStep(c,SA);
    let tm="";
    if(sec){ const T=timers[key]||(timers[key]={left:sec,total:sec,running:false,ringing:false,rid:r.id,step:i});
      if(T.total!==sec&&!T.running&&!T.ringing){ T.total=T.left=sec; }
      const note=T.running?(sec>=900?"Long timer: set your phone's timer too":(wake?"The screen is staying on while this runs":"Keep the screen on to hear the alarm")):"";
      tm=`<div class="timer${T.ringing?" ringing":""}" id="t-${key}"><span class="clock">${clock(T.left)}</span><button class="tstart" data-t="${key}">${T.ringing?"Stop alarm":T.running?"Pause":T.left!==T.total?"Resume":"Start timer"}</button>${T.running||T.ringing?`<button class="treset tplus" data-tplus="${key}" aria-label="Add one minute">+1 min</button>`:""}${!T.running&&!T.ringing&&T.left!==T.total?`<button class="treset" data-r="${key}">Reset</button>`:""}${note?`<span class="tnote">${note}</span>`:""}</div>`; }
    return `<li class="step${checked[key]?" done":""}"><span class="t">${esc(t)}</span><span class="c">${text}</span>${tm}<button class="stepdone" data-d="${key}">${checked[key]?"Mark not done":"Mark done"}</button></li>`;}).join("");
  renderProgress();
}
// under the steps: how far along you are, with a visual progress bar and quick restart
function renderProgress(){
  const el=document.getElementById("d-progress"), r=cur; if(!el||!r) return;
  const n=stepsDone(r), ing=r.ings.filter(g=>checked[r.id+g[0]]).length, pct=r.steps.length?Math.round(n/r.steps.length*100):0;
  el.hidden=!n&&!ing;
  el.innerHTML=el.hidden?"":`<div class="dprog-row"><span>${n?`${n} of ${r.steps.length} ${r.steps.length===1?"step":"steps"} done (${pct}%)`:`${ing} of ${r.ings.length} ingredients ticked`}</span><button class="linkbtn" id="d-restart">Start over</button></div>${n?`<div class="meter dprog-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>`:""}`;
}

function renderNutri(){
  const el=document.getElementById("d-nutri"), r=cur; if(!el||!r) return;
  const n=nut(r), lr=LITE_OF[r.id]&&recipeById(LITE_OF[r.id]), orig=r.lite&&recipeById(r.lite), parts=[];
  const lrShown=lr&&shown(lr)?lr:null;
  if(n&&me.show){
    parts.push(`<div class="n-row"><span class="n-big"><b>${kcal(n[0])}</b> cal</span><span class="n-big"><b>${n[1]} g</b> protein</span>${isLight(r)?`<span class="n-tag">🪶 Lighter pick</span>`:""}</div>`);
    parts.push(`<p class="n-sub">Per serving${SERV[r.id]?": "+esc(servText(r)):""}</p>`);
    const m=por(r.id);
    parts.push(`<div class="n-por"><span>I usually eat</span><div class="stepper"><button data-por="-0.5" aria-label="Eat less of this"${m<=.5?" disabled":""}>−</button><output class="num" aria-live="polite">${esc(porTxt(m))}</output><button data-por="0.5" aria-label="Eat more of this"${m>=4?" disabled":""}>+</button></div></div>`);
    if(m!==1) parts.push(`<p class="n-mine">My portion: ${kcal(n[0]*m)} cal · ${Math.round(n[1]*m)} g protein</p>`);
    if(me.goal) parts.push(`<p class="n-goal">About ${Math.round(n[0]*m/me.goal*100)}% of your ${kcal(me.goal)}-calorie day</p>`);
  } else if(isLight(r)) parts.push(`<div class="n-row"><span class="n-tag">🪶 Lighter pick</span></div>`);
  if(lrShown){ const ln=nut(lrShown); parts.push(`<button class="n-link" data-id="${lrShown.id}">🪶 Try the lighter version<span>${me.show&&ln?kcal(ln[0])+" cal ":""}→</span></button>`); }
  if(orig){ const on=nut(orig); parts.push(`<button class="n-link" data-id="${orig.id}">A lighter take on ${esc(orig.title)}<span>${me.show&&on?kcal(on[0])+" cal ":""}→</span></button>`); }
  if(n&&me.show) parts.push(`<p class="n-note">Estimated from standard nutrition data. <button class="linkbtn" data-v="swaps" data-open="how">How we count</button></p>`);
  el.hidden=!parts.length; el.innerHTML=parts.join("");
}
function renderSwaps(){
  const L=RECIPES.filter(r=>r.lite&&shown(r));
  document.getElementById("s-lite").innerHTML=L.length?`<section><h3>Lighter versions of our favorites</h3><div class="list">${L.map(r=>{ const n=nut(r), o=nut(recipeById(r.lite));
    return `<button class="row" data-id="${r.id}">${badgeHTML(r)}<span><b>${esc(r.title)}</b><span>${me.show&&n?`${kcal(n[0])} cal · ${n[1]} g protein${o?` · ${kcal(o[0]-n[0])} fewer than the original`:""}`:esc(r.time)}</span></span></button>`; }).join("")}</div></section>`:"";
}
function fToC(f){ const fv=+f, cv=(fv-32)*5/9; return fv>=250?Math.round(cv/5)*5:Math.round(cv); }
function convertTemps(str){
  return String(str||"")
    .replace(/\b(\d{2,3})\s*([–-])\s*(\d{2,3})\s*°\s*F\b/g,(_,a,dash,b)=>fToC(a)+dash+fToC(b)+"°C")
    .replace(/\b(\d{2,3})\s*°\s*F\b/g,(_,f)=>fToC(f)+"°C");
}
function recipeText(r,A){
  const SA=stepAmts(r,A), plain=c=>{ let s=c.replace(/\*\*(.+?)\*\*/g,"$1").replace(/\{(\d{4})\}/g,(_,id)=>SA[id].amt+" "+SA[id].name.replace(/\s*\([^)]*\)\s*$/,"")); return me.unit==="metric"?convertTemps(s):s; };
  const n=nut(r);
  const pn=activePan(r), opts=activeOpts(r);
  return [r.title+(opts.length?" ("+opts.map(o=>o.n).join(" · ")+")":""), pn&&pn.yield?pn.yield+" · "+(pn.time||r.time):serv===r.base?r.yield+" · "+r.time:"Makes "+serv+(r.kind==="cocktail"?" drinks":" servings")+" (scaled from "+r.base+")"+(perGlass(r)?" · steps are for one drink":""), ...(n&&me.show?["About "+kcal(n[0])+" cal and "+n[1]+" g protein per serving"+(SERV[r.id]?" ("+servText(r)+")":"")]:[]), "",
    r.custom||allergenHits(r).length?"From Our Recipe Box.":"Allergy-friendly recipe from Our Recipe Box.", "",
    "INGREDIENTS", ...r.ings.map(([id])=>"• "+(A[id].amt?A[id].amt+" ":"")+A[id].name), "",
    "STEPS", ...r.steps.map(([t,c],i)=>(i+1)+". "+t+": "+plain(c)),
    ...(checksFor(r).length?["", "DOUBLE-CHECK FIRST", ...checksFor(r).map(([n,,why])=>"• "+cap(n)+": "+why)]:[]),
    ...(labelsFor(r).length?["", "CHECK LABELS", ...labelsFor(r).map(([n,,why])=>"• "+cap(n)+": "+why)]:[]),
    ...(r.notes.length?["", "NOTES", ...r.notes.map(n=>"• "+n)]:[])].join("\n");
}
function shareRecipe(){
  const r=cur, text=recipeText(r,amounts(r)), st=document.getElementById("d-share-msg"), fb=document.getElementById("d-share-fb");
  const say=t=>{ st.hidden=false; st.textContent=t; };
  const manual=()=>{ fb.hidden=false; fb.value=text; fb.focus(); fb.select(); say("Sharing isn't allowed here. The recipe is below and selected, so you can copy it yourself."); };
  const copy=()=>{ try{ navigator.clipboard.writeText(text).then(()=>{ fb.hidden=true; say("Copied the recipe. Paste it into a text or email."); },manual); }catch(e){ manual(); } };
  if(navigator.share) navigator.share({title:r.title,text}).then(()=>{ st.hidden=true; },e=>{ if(e&&e.name!=="AbortError") copy(); });
  else copy();
}
function copyRecipeLink(){
  if(!cur) return;
  // a recipe you added isn't on other phones, so its link carries the whole recipe (app/send.js)
  const own=cur.custom&&customRecipes.find(c=>c.id===cur.id), url=own?sendURL({r:[packOwn(own)]}):location.href.split("#")[0]+"#"+cur.id;
  if(url.length>SEND_MAX){ toast("This recipe is too long for a link. To send it, use Share recipe.","OK",()=>{}); return; }
  const byHand=()=>own?sendByHand(url):toast(url);
  try{ navigator.clipboard.writeText(url).then(()=>toast(own?"Link copied. The whole recipe is in it, so it opens on any phone.":"Link copied"),byHand); }
  catch(e){ byHand(); }
}
function addPhoto(file){
  const st=document.getElementById("d-photo-msg"), id=cur.id;
  if(!file||!/^image\//.test(file.type)) return;
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{
    let data="";
    for(const [px,q] of [[900,.72],[720,.6],[560,.5]]){
      const k=Math.min(1,px/Math.max(img.width,img.height)), c=document.createElement("canvas");
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      data=c.toDataURL("image/jpeg",q); if(data.length<230000) break;
    }
    URL.revokeObjectURL(url);
    const prev=photos[id]; photos[id]=data;
    if(!savePhotos()){ if(prev) photos[id]=prev; else delete photos[id]; st.hidden=false; st.textContent="There's no more room for photos on this phone. Remove a photo from another recipe to add this one."; }
    else { st.hidden=true; toast("Photo saved to this recipe"); }
    if(view==="detail"&&cur.id===id) renderDetail();
    if(cur&&cur.id===id) document.querySelectorAll(".howgo .hg-photo").forEach(el=>{ el.innerHTML=howgoPhotoHTML(cur); });
  };
  img.onerror=()=>{ URL.revokeObjectURL(url); st.hidden=false; st.textContent="That photo couldn't be opened. Try a different one."; };
  img.src=url;
}
function fillStep(c,A){
  let out=esc(c).replace(/\*\*(.+?)\*\*/g,'<b class="flag">$1</b>').replace(/\{(\d{4})\}/g,(_,id)=>`<b>${esc(A[id].amt)}</b> ${esc(A[id].name.replace(/\s*\([^)]*\)\s*$/,""))}`);
  if(me.unit==="metric") out=convertTemps(out);
  return out;
}
function isBuyingOne(kItem){
  if(cur&&inPlan(cur.id)) return true;
  const target=stNorm(nice(kItem));
  return extras.some(x=>stNorm(x.txt)===target||extraKey(x)===kItem);
}
function ingsHTML(r,A,pre){
  const H=haveSet(), fillCache=new Map();
  return r.ings.map(([id,,,n])=>{ const key=r.id+id, hk=homeKey(n), f=hk&&filledBy(hk,H,fillCache), miss=hk&&!f, o=miss&&isOpt(n);
    let pill="";
    if(miss){
      const kItem=itemOf(hk), gotBtn=`<button class="needpill${o?" opt":""}" data-gotit="${esc(kItem)}" aria-label="Missing: ${esc(nice(hk))}${o?" (optional)":""}. Tap to mark it as at home">Missing</button>`;
      if(pre==="i"){
        const bought=isBuyingOne(kItem);
        const buyBtn=`<button class="needpill buy${bought?" on":""}" data-buyone="${esc(kItem)}" aria-pressed="${bought}" aria-label="${bought?"Remove "+esc(nice(kItem))+" from shopping list":"Add "+esc(nice(kItem))+" to shopping list"}">${bought?"✓ On list":"+ Buy"}</button>`;
        pill=`<span class="needacts">${gotBtn}${buyBtn}</span>`;
      } else pill=gotBtn;
    }
    const swap=f&&f.swap?`<small class="swapnote">↔ Swap: use ${esc(listOf(f.by))}${f.tip?". "+esc(f.tip):""}</small>`:"";
    const ah=ingAllergenHits(n);
    const aswap=ah.length&&showAllergySwaps?ah.map(h=>`<small class="ap-swapnote">↳ Safe swap (${esc(h.name)}): ${esc(h.swap)}</small>`).join(""):"";
    const cls=[miss?"need":"",ah.length?"ing-hit":""].filter(Boolean).join(" ");
    return `<li${cls?` class="${cls}"`:""}><label><input type="checkbox" id="${pre}-${key}" data-k="${key}" ${checked[key]?"checked":""}><span class="amt">${esc(A[id].amt)}</span><span>${esc(A[id].name)}${aswap}${swap}</span></label>${pill}</li>`; }).join("");
}

/* cooking mode: one step at a time, big text */
let cookStep=-1, prevAwake=false, speaking=false;
function stopRead(){
  speaking=false;
  try{ if(typeof speechSynthesis!=="undefined") speechSynthesis.cancel(); }catch(e){}
  const rb=document.getElementById("c-read");
  if(rb){ rb.textContent="🔊 Read"; rb.classList.remove("on"); rb.setAttribute("aria-pressed","false"); }
}
function toggleReadStep(){
  if(typeof speechSynthesis==="undefined"||typeof SpeechSynthesisUtterance==="undefined") return;
  if(speaking){ stopRead(); return; }
  const t=document.getElementById("c-step")?.textContent||"", body=document.getElementById("c-text")?.textContent||"";
  const txt=(t&&body?t+". "+body:body||t).trim();
  if(!txt) return;
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(txt);
    u.rate=0.98;
    u.onend=u.onerror=()=>{ stopRead(); };
    speaking=true;
    const rb=document.getElementById("c-read");
    if(rb){ rb.textContent="⏹ Stop"; rb.classList.add("on"); rb.setAttribute("aria-pressed","true"); }
    speechSynthesis.speak(u);
  }catch(e){ stopRead(); }
}
function startCook(){
  const n=cur.steps.length; let i=0;
  while(i<n&&checked[cur.id+"s"+i]) i++;
  cookStep=(i===0||i>=n)?-1:i;
  prevAwake=stayAwake; stayAwake=true; awakeMsg="";
  show("cook");
  keepAwake().then(ok=>{
    if(!ok&&view==="cook"){
      awakeMsg="Tip: turn off Auto-Lock in your phone's settings if the screen dims while cooking.";
      const aw=document.getElementById("c-awake"); if(aw){ aw.hidden=false; aw.textContent=awakeMsg; }
    }
  });
}
function exitCook(){
  stopRead();
  stayAwake=prevAwake; awakeMsg="";
  if(!stayAwake&&!activeTimers()) releaseWake();
  show("detail");
}
function cookGo(d){
  stopRead();
  const n=cur.steps.length;
  if(d>0&&cookStep>=0&&cookStep<n){ checked[cur.id+"s"+cookStep]=true; cooked(); }
  cookStep=Math.max(-1,Math.min(n,cookStep+d));
  renderCook(); window.scrollTo(0,0);
}
function renderCook(){
  const r=cur, A=amounts(r); syncPan(r); const n=r.steps.length, i=cookStep;
  document.getElementById("c-title").textContent=r.title;
  document.getElementById("c-prog").innerHTML=Array.from({length:n},(_,k)=>`<i class="${k<i?"done":k===i?"now":""}"></i>`).join("");
  document.getElementById("c-count").textContent=i<0?"Before you start":i>=n?"Finished":`Step ${i+1} of ${n}`;
  const stepEl=document.getElementById("c-step"), textEl=document.getElementById("c-text"), box=document.getElementById("c-box");
  document.getElementById("c-ings-box").hidden=i<0||i>=n;
  if(i<0){
    stepEl.textContent="Get ready";
    textEl.textContent="Set out and measure everything before you turn on the heat.";
    const K=checksFor(r), LB=labelBox(r), checks=K.length||LB||r.notes.length?`<div class="notes alerts"><h3>Before you cook</h3>${K.length?`<details class="labels" open>${alertHTML("⚠️","Double-check first",K)}</details>`:""}${LB?`<details class="labels${labelRows(r).length?"":" quiet"}">${LB}</details>`:""}${r.notes.length?`<details class="labels">${noteRowHTML(r)}</details>`:""}</div>`:"";
    box.innerHTML=checks+`<details class="gd cookprep" open><summary>🧺 ${r.ings.length} ingredients · tick them off as you set them out</summary><div class="gdb"><ul class="ings big" id="c-prepings">${ingsHTML(r,A,"cr")}</ul></div></details>`;
  } else if(i>=n){
    const list=made[r.id]||[], last=list[list.length-1], today=!!last&&new Date(last).toDateString()===new Date().toDateString();
    stepEl.textContent="All done!";
    textEl.textContent="Nice work. Enjoy it!";
    box.innerHTML=`<div class="actions"><button class="act${today?" on":" primary"}" id="c-made">${today?"✓ Made today":"✓ We made this today"}</button><button class="act" id="c-exit2">Back to the recipe</button></div>`+
      (howgo&&howgo.id===r.id?`<div class="howgo">${howgoHTML(r,"c")}</div>`:"");
  } else {
    const [t,c,sec]=r.steps[i], key=r.id+"s"+i;
    stepEl.textContent=t; textEl.innerHTML=fillStep(c,stepAmts(r,A));
    if(sec){ const T=timers[key]||(timers[key]={left:sec,total:sec,running:false,ringing:false,rid:r.id,step:i});
      if(T.total!==sec&&!T.running&&!T.ringing){ T.total=T.left=sec; }
      box.innerHTML=`<div class="timer big${T.ringing?" ringing":""}" id="ck-${key}"><span class="clock">${clock(T.left)}</span><button class="tstart" data-t="${key}">${T.ringing?"Stop alarm":T.running?"Pause":T.left!==T.total?"Resume":"Start timer"}</button>${T.running||T.ringing?`<button class="treset tplus" data-tplus="${key}" aria-label="Add one minute">+1 min</button>`:""}${!T.running&&!T.ringing&&T.left!==T.total?`<button class="treset" data-r="${key}">Reset</button>`:""}${T.running&&sec>=900?`<span class="tnote">Long timer: set your phone's timer too</span>`:""}</div>`;
    } else box.innerHTML="";
    document.getElementById("c-ings").innerHTML=ingsHTML(r,A,"ci");
  }
  document.getElementById("c-prev").disabled=i<0;
  const nx=document.getElementById("c-next"); nx.hidden=i>=n; nx.textContent=i<0?"Start cooking →":i===n-1?"Finish ✓":"Next →";
  const up=document.getElementById("c-upnext"), nxt=i<n-1?r.steps[i+1]:null;
  up.hidden=!nxt; up.textContent=nxt?(i<0?"First up: ":"Up next: ")+nxt[0]:"";
  const aw=document.getElementById("c-awake"); aw.hidden=!awakeMsg; aw.textContent=awakeMsg;
  const rb=document.getElementById("c-read");
  if(rb){ const canRead=typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined"&&i>=0&&i<n; rb.hidden=!canRead; }
  renderTbar();
}


/* Goes well with: sides this recipe names in its own steps or notes come first, then sides that suit its cuisine
   or style. A side built on the same starch as the main (rice with a rice bowl, potatoes with potatoes) is skipped. */
const PAIR_SETS={
  haitian:["diri-ak-pwa","bannann-peze","pikliz","salade-russe","makawoni-o-gratin"],
  caribbean:["diri-ak-pwa","bannann-peze","creamy-coleslaw","garlic-butter-rice"],
  latin:["habichuelas-guisadas","bannann-peze","garlic-butter-rice","cucumber-tomato-salad"],
  mexican:["calabacitas","grilled-corn","habichuelas-guisadas","cucumber-tomato-salad"],
  indian:["garlic-naan","cheese-naan","garlic-butter-rice","cucumber-tomato-salad"],
  mideast:["cucumber-tomato-salad","garlic-naan","garlic-butter-rice","garlic-parm-cauliflower","honey-cumin-carrots"],
  asian:["garlic-butter-rice","roasted-broccoli","garlic-green-beans","garlic-spinach","cucumber-tomato-salad"],
  pizza:["garlic-parmesan-wings","buffalo-wings","cucumber-tomato-salad","roasted-broccoli"],
  salad:["egg-free-cornbread","garlic-bread","garlic-breadsticks"],
  hawaiian:["macaroni-salad","garlic-butter-rice","grilled-corn"],
  italian:["garlic-bread","garlic-breadsticks","roasted-broccoli","garlic-spinach","parmesan-zucchini-coins"],
  cookout:["baked-beans","creamy-coleslaw","grilled-corn","macaroni-salad","classic-potato-salad","egg-free-cornbread"],
  burger:["animal-fries","onion-rings","creamy-coleslaw","classic-potato-salad"],
  fried:["creamy-coleslaw","baked-mac-and-cheese","egg-free-cornbread","garlic-mashed-potatoes","collard-greens"],
  soup:["egg-free-cornbread","garlic-bread","dinner-rolls","cucumber-tomato-salad"],
  roast:["garlic-mashed-potatoes","garlic-green-beans","roasted-broccoli","dinner-rolls","roasted-asparagus","honey-cumin-carrots"],
  everyday:["garlic-mashed-potatoes","roasted-broccoli","garlic-green-beans","sazon-roasted-veggies","garlic-butter-rice","honey-cumin-carrots"]
};
function pairStyle(r){
  const c=(r.cuisine||"").toLowerCase(), t=r.title.toLowerCase();
  if(c==="haitian") return "haitian";
  if(/jamaican|caribbean/.test(c)) return "caribbean";
  if(/puerto rican|dominican|cuban|peruvian|venezuelan|latin|spanish|brazilian/.test(c)) return "latin";
  if(c==="mexican") return "mexican";
  if(c==="indian") return "indian";
  if(/middle eastern|greek|moroccan|west african|senegalese|nigerian|lebanese|mediterranean/.test(c)) return "mideast";
  if(c==="hawaiian") return "hawaiian";
  if(/chinese|japanese|korean|filipino|vietnamese|thai|asian/.test(c)) return "asian";
  if(/french|steakhouse/.test(c)) return "roast";
  if(/burger|slider|hot dog|sandwich|\bsub\b|\bwraps?\b|club|cheesesteak|sloppy joe|chopped cheese/.test(t)) return "burger";
  if(/pizza|flatbread/.test(t)&&!/boat|stuffed/.test(t)) return "pizza";
  if(/fried chicken|tenders|wings|nugget|crispy chicken|cutlet/.test(t)) return "fried";
  if(/ph[oở]|ramen|pad see ew|lo mein|stir.?fry|teriyaki|fried rice|bulgogi|katsu|lemongrass/.test(t)) return "asian";
  if(/soup|stew|chili|chowder/.test(t)) return "soup";
  if(/salad/.test(t)) return "salad";
  if(/taco|burrito|enchilada|quesadilla|fajita|nacho|carnitas|birria|tamale|crunchwrap/.test(t)) return "mexican";
  if(/greek|shawarma|gyro|kebab|souvlaki|kefta|suya|yassa/.test(t)) return "mideast";
  if(c==="italian"||/pasta|spaghetti|lasagna|alfredo|parm|ziti|meatball|penne|orzo|stroganoff|bolognese|cacio|carbonara|gnocchi|rigatoni|risotto|osso buco|piccata/.test(t)) return "italian";
  if(/bbq|barbecue|ribs|pulled|brisket|grilled/.test(t)) return "cookout";
  if(/roast|steak|t-bone|rib-eye|ribeye|chop|meatloaf|turkey|ham\b|prime rib|lamb|short rib|filet|coq au vin|duck/.test(t)) return "roast";
  return "everyday";
}
const starchOf=r=>{ const n=r.ings.map(i=>i[3].toLowerCase()).join(" | ").replace(/rice vinegar|rice wine|sweet potato\w*|cornstarch|potato starch|breadcrumbs?|bread crumbs?/g,"");
  return {rice:/\brice\b/.test(n), potato:/potato|fries/.test(n), pasta:/pasta|spaghetti|noodle|macaroni|penne|orzo|ziti|fettuccine|linguine/.test(n), bread:/\bbuns?\b|tortilla|pita|\bbread\b|rolls?\b|naan|biscuit|puff pastry/.test(n)}; };
let PAIR_IDX=null;
function pairIndex(){
  if(PAIR_IDX) return PAIR_IDX;
  PAIR_IDX=[];
  for(const x of RECIPES){ const co=COURSE_ID[x.id]||KIND_COURSE[x.kind]; if(!["side","sauce"].includes(co)) continue;
    const base=x.title.replace(/\s*\(.*\)\s*$/,"").toLowerCase(); if(base.length<5) continue;
    PAIR_IDX.push([x.id,new RegExp("\\b"+base.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i")]); }
  return PAIR_IDX;
}
const PAIR_PLAIN=/\b(garlic|roasted|butter|buttermilk|creamy|baked|grilled|honey|cumin|parm|parmesan|coins|glazed|brown|sugar|classic|salad|fresh|egg-free|and|with|the|mash|mashed)\b/g;
function pairsFor(r){
  if((COURSE_ID[r.id]||KIND_COURSE[r.kind])!=="main") return [];
  const hk=hidden.join(",");
  if(hk!==_PAIR_CACHE_HID){ _PAIR_CACHE.clear(); _PAIR_CACHE_HID=hk; }
  const cached=_PAIR_CACHE.get(r.id);
  if(cached) return cached;
  const txt=[...r.steps.map(s=>s[1]),...(r.notes||[])].join(" "), ingTxt=r.ings.map(i=>i[3]).join(" | ");
  const usesAsIng=id=>r.ings.some(i=>MAKE_ID[ingKey?ingKey(i[3]):i[3]]===id);
  // only sentences that are about serving count: "Use our Homemade Taco Seasoning" names a part of the dish, not a side
  const serveTxt=(txt.match(/.+?(?:[.!?](?=\s|$)|$)/gs)||[]).filter(x=>/\bserv(e|ed|ing)\b|alongside|on the side|(goes|pairs|great) (well )?with/i.test(x)).join(" ");
  const named=pairIndex().map(([id,re])=>{ const m=serveTxt.match(re); return m&&!re.test(ingTxt)&&!usesAsIng(id)?[id,m.index]:null; }).filter(Boolean).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  const st=starchOf(r), t=r.title.replace(/\s*\(.*\)\s*$/,"").toLowerCase(), seen=new Set([r.id]), out=[];
  for(const id of [...named,...PAIR_SETS[pairStyle(r)]]){
    if(out.length>=4||seen.has(id)||hidden.includes(id)) continue; seen.add(id);
    const x=recipeById(id); if(!x) continue;
    if(!named.includes(id)){
      const s2=starchOf(x); if(Object.keys(s2).some(k=>s2[k]&&st[k])) continue;
      const key=x.title.replace(/\s*\(.*\)\s*$/,"").toLowerCase().replace(PAIR_PLAIN,"").split(/[\s&-]+/).filter(w=>w.length>3);
      if(key.some(w=>new RegExp("\\b"+w.replace(/s$/,"")+"s?\\b").test(t))) continue; // Roasted Broccoli next to Beef and Broccoli
    }
    out.push(x);
  }
  out.named=named;
  _PAIR_CACHE.set(r.id,out);
  return out;
}
/* the other way round, for a side or a sauce: the mains that list it, the ones that name it in their own steps first */
let PAIR_REV=null, PAIR_REV_KEY="";
function mainsFor(r){
  const key=hidden.join(",");
  if(!PAIR_REV||PAIR_REV_KEY!==key){ PAIR_REV={}; PAIR_REV_KEY=key;
    for(const m of RECIPES){ if((COURSE_ID[m.id]||KIND_COURSE[m.kind])!=="main"||hidden.includes(m.id)) continue;
      const P=pairsFor(m); P.forEach((x,i)=>(PAIR_REV[x.id]=PAIR_REV[x.id]||[]).push([m,P.named.includes(x.id)?i-10:i])); } }
  const pull=m=>(fav.includes(m.id)?2:0)+(ratings[m.id]==="love"?2:ratings[m.id]==="no"?-3:0);
  return (PAIR_REV[r.id]||[]).slice().sort((a,b)=>a[1]-b[1]||pull(b[0])-pull(a[0])).slice(0,4).map(x=>x[0]);
}
function renderPairs(r){
  const el=document.getElementById("d-pairs"); if(!el) return;
  const co=COURSE_ID[r.id]||KIND_COURSE[r.kind], P=co==="main"?pairsFor(r):["side","sauce"].includes(co)?mainsFor(r):[]; el.hidden=!P.length;
  el.innerHTML=P.length?`<h3>${co==="main"?"Goes well with":"Serve it with"}</h3><div class="list">${P.map(x=>`<div class="item"><button class="row" data-id="${x.id}">${badgeHTML(x)}<span><b>${esc(x.title)}</b><span class="meta">${esc(x.time)}</span></span></button>${cartBtn(x)}</div>`).join("")}</div>`:"";
}
