/* Holiday planners: one page that plans any holiday in HOLIDAY_PLANS (data/holidays.js).
   Pick the menu, the number of people and the time, and it lays out what to do each day before, with clock
   times on the day. When a holiday has a roast, the side dishes share the oven while it rests: this works out
   when each one goes in so they all come out together. Choices and ticks are kept on this phone. */
const HPSTORE="recipebox.hp";
let hpState={cur:"",plans:{}};
function hpLoad(){ try{ const s=JSON.parse(localStorage.getItem(HPSTORE)||"null"); if(isObj(s)){ if(typeof s.cur==="string") hpState.cur=s.cur; if(isObj(s.plans)) hpState.plans=s.plans; } }catch(e){} }
hpLoad();
// settings from when this was just the Thanksgiving planner
try{ const o=JSON.parse(localStorage.getItem("recipebox.tg")||"null"); if(isObj(o)&&!hpState.plans.thanksgiving) hpState.plans.thanksgiving={main:o.turkey,guests:o.guests,time:o.time,menu:o.menu,done:{}}; }catch(e){}
// one-time move (Nov 2026): guests come at 5, so a Thanksgiving dinner saved at 4:00 PM moves to 5:00 PM
try{ if(!localStorage.getItem("recipebox.tg5pm")){ const t=hpState.plans.thanksgiving; if(isObj(t)&&t.time===16*60){ t.time=17*60; localStorage.setItem(HPSTORE,JSON.stringify(hpState)); } localStorage.setItem("recipebox.tg5pm","1"); } }catch(e){}
// one-time move (Nov 26 2026): dinner pushed back, so this year's Thanksgiving dinner moves to 6:15 PM
try{ if(!localStorage.getItem("recipebox.tg615")){ const t=hpState.plans.thanksgiving; if(isObj(t)){ t.time=18*60+15; localStorage.setItem(HPSTORE,JSON.stringify(hpState)); } localStorage.setItem("recipebox.tg615","1"); } }catch(e){}
function hpSave(){ keepOn(()=>localStorage.setItem(HPSTORE,JSON.stringify(hpState))); }
const hpPlan=id=>HOLIDAY_PLANS.find(p=>p.id===id);
const hpDish=(P,id)=>P.dishes.find(d=>d[0]===id);
const hpShown=id=>!!id&&RECIPES.some(r=>r.id===id&&shown(r));
const hpOn=(P,st,id)=>st.menu.includes(id)&&hpShown(id);
const dayStart=d=>{ const x=new Date(d); x.setHours(0,0,0,0); return x; };
// the next date this holiday falls on, today included
function hpNext(P){
  const now=dayStart(new Date());
  for(const y of [now.getFullYear(),now.getFullYear()+1]){ const ds=[].concat(P.date(y)).map(dayStart).sort((a,b)=>a-b); const d=ds.find(x=>x>=now); if(d) return d; }
  return null;
}
// a night that runs past midnight (New Year's Eve) isn't over at midnight
const hpLate=(P,d)=>new Date().getHours()<4&&-hpGap(d)===1&&hpSchedule(P,hpChoices(P)).items.some(x=>x.t>=1440);
const hpGap=d=>Math.round((dayStart(d)-dayStart(new Date()))/864e5);
// the date the planner is about: the next one, or the one just gone while it still has jobs after it
// (the leftovers soup, the New Year's Day cooking), so those days still have their page and keep their ticks
function hpNow(P){
  const y=new Date().getFullYear(), gone=[y-1,y].flatMap(yr=>[].concat(P.date(yr))).map(dayStart).filter(d=>hpGap(d)<0).sort((a,b)=>b-a)[0];
  if(gone&&-hpGap(gone)<=6&&(Object.keys(hpAhead(P,hpChoices(P))).some(o=>o>=-hpGap(gone))||hpLate(P,gone))) return gone;
  return hpNext(P);
}
const hpName=(P,d)=>P.title?P.title(d||hpNow(P)):P.name;
// days until it; below 0 once it's over and only the jobs after it are left
const hpDays=P=>{ const d=hpNow(P), n=hpGap(d); return n===-1&&hpLate(P,d)?0:n; };
const hpInDays=n=>n===0?"today":n===1?"tomorrow":n===-1?"yesterday":n<0?-n+" days ago":n+" days";
// nearest first; one that's over waits at the end unless it has something to do today
const hpSoon=P=>{ const n=hpDays(P); return n>=0||hpToday(P)?n:n+400; }, hpByDate=()=>HOLIDAY_PLANS.map(P=>[P,hpSoon(P)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
// this holiday's saved choices, checked against the plan; ticks start fresh for each year's date
function hpSettings(P){
  const s=isObj(hpState.plans[P.id])?hpState.plans[P.id]:{}, when=dkey(hpNow(P));
  const st={...hpChoices(P),done:isObj(s.done)&&s.for===when?s.done:{}, for:when};
  hpState.plans[P.id]=st; return st;
}
function hpChoices(P){
  const s=isObj(hpState.plans[P.id])?hpState.plans[P.id]:{};
  return {
    main:P.mains?(P.mains[s.main]?s.main:P.main):null,
    guests:s.guests>=1&&s.guests<=30?Math.round(s.guests):P.guests,
    time:typeof s.time==="number"&&s.time>=P.times[0]&&s.time<=P.times[1]?s.time:P.time,
    menu:Array.isArray(s.menu)?s.menu.filter(id=>hpDish(P,id)):P.dishes.filter(d=>d[2]).map(d=>d[0])};
}
// the one you picked until it's over, then the nearest again (not next year's Thanksgiving all December)
function hpCur(){
  const P=hpPlan(hpState.cur), s=P&&hpState.plans[P.id];
  return P&&!(isObj(s)&&s.for&&s.for!==dkey(hpNow(P)))?P:hpByDate()[0];
}
function hpUse(id){ const P=hpPlan(id); if(P){ hpState.cur=id; hpSettings(P); hpSave(); } }
const hpClock=m=>{ m=Math.round(m); const h=Math.floor(((m%1440)+1440)%1440/60), mm=((m%60)+60)%60; return (h%12||12)+":"+String(mm).padStart(2,"0")+" "+(h<12?"AM":"PM"); };
const hpDayName=(d,o)=>{ const x=new Date(d); x.setDate(x.getDate()+o); return x.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"}); };
const hpLink=id=>id?` <button class="linkbtn tg-open" data-id="${id}">${esc(titleOf(id))} →</button>`:"";
const hpOpen=id=>id?`<button class="mini" data-id="${id}" aria-label="Open ${esc(titleOf(id))}">›</button>`:"";
// the main dish: your choice, or the first other one that fits while yours is hidden by your allergies (your choice is kept)
const hpMainKey=(P,st)=>{ const ok=k=>!P.mains[k].id||hpShown(P.mains[k].id); return !P.mains||!st.main?"":ok(st.main)?st.main:Object.keys(P.mains).find(ok)||""; };
const hpMain=(P,st)=>{ const M=P.mains&&P.mains[hpMainKey(P,st)]; return M&&M.id?M:null; };

/* the day itself, worked back from the meal. Oven dishes share 4 spots (2 racks, 2 dishes side by side),
   longest first; rolls go in last so they're warm. Everything comes out 10 minutes before the meal. */
function hpSchedule(P,st){
  const T=st.time, M=hpMain(P,st), E=T+(M&&M.end||-10), items=[], add=(t,text,id,k)=>items.push({t,text,id,k});
  const on=st.menu.filter(id=>hpOn(P,st,id));
  const oven=on.map(id=>({id,...(hpDish(P,id)[3].oven||{})})).filter(o=>o.min);
  const crowd=oven.filter(o=>!o.last).length>2?5:0;
  const slots=[[],[],[],[]], load=s=>s.reduce((n,o)=>n+o.dur,0);
  for(const o of oven.filter(o=>!o.last).map(o=>({...o,dur:o.min+crowd})).sort((a,b)=>b.dur-a.dur)){
    if(o.rack){ const pair=[[0,1],[2,3]].sort((a,b)=>Math.max(...a.map(i=>load(slots[i])))-Math.max(...b.map(i=>load(slots[i]))))[0]; slots[pair[0]].push(o); slots[pair[1]].push({...o,ghost:true}); }
    else slots.slice().sort((a,b)=>load(a)-load(b))[0].push(o);
  }
  for(const o of oven.filter(o=>o.last)) slots.slice().sort((a,b)=>load(a)-load(b))[0].push({...o,dur:o.min});
  let W=0;
  for(const s of slots){ let t=E; for(const o of s.slice().reverse()){ o.end=t; o.start=t-o.dur; t=o.start; } W=Math.max(W,E-t); }
  const placed=slots.flat().filter(o=>!o.ghost);
  let out=null, rest=0;
  if(M){
    out=Math.min(E-W-10,T-20-M.restMin); rest=T-20-out;
    const inn=out-M.roast, oven=placed.length?(M.ovenUp||` Turn the oven up to ${P.oven}°F, with racks in the upper and lower middle.`):"";
    M.day.forEach(([a,m,txt],i)=>add((a==="in"?inn:a==="out"?out:T)+m,txt.replace("{OVEN}",oven),M.id,"mn-"+hpMainKey(P,st)+"-"+i));
    // a breakfast that bakes (like cinnamon rolls) can't share the oven with an early roast
    const heat=Math.min(...M.day.filter(([a,,txt])=>a==="in"&&/°F/.test(txt)).map(([,m])=>inn+m));
    for(const id of on){ const u=hpDish(P,id)[3].ovenUse; if(u&&heat<u[1]&&heat>u[0]-240) add(Math.min(u[0],heat)-60,`Heads up: the ${M.noun} needs the oven from ${hpClock(heat)}. Bake the ${(P.short&&P.short[id]||titleOf(id)).toLowerCase()} the day before and warm them, or move dinner later.`,id,"clash-"+id); }
  } else if(placed.length) add(E-W-15,`Heat the oven to ${P.oven}°F, with racks in the upper and lower middle.`,null,"ov-heat");
  if(placed.length){
    const first=Math.min(...placed.map(o=>o.start)), cold=placed.filter(o=>!o.last).map(o=>o.name||titleOf(o.id).toLowerCase());
    if(cold.length) add(first-45,`Take the ${cold.length>1?cold.slice(0,-1).join(", ")+" and "+cold[cold.length-1]:cold[0]} out of the fridge so ${cold.length>1?"they bake":"it bakes"} evenly.`,null,"ov-cold");
    for(const o of placed){ add(o.start,o.in+".",o.id,"ov-"+o.id); for(const [m,txt] of (o.mid||[])) if(o.start+m<o.end) add(o.start+m,txt+".",o.id,"ov-"+o.id+"-"+m); }
    if(crowd) add(first+20,"With this many dishes in, swap the racks top to bottom for even browning.",null,"ov-swap");
    if(!(M&&M.end)) add(E,M?`Everything comes out of the oven. Keep it covered while the ${M.noun} is carved.`:"Everything comes out of the oven. Keep it covered until it's time to eat.",null,"ov-out");
  }
  for(const id of on) (hpDish(P,id)[3].stove||[]).forEach(([m,txt,abs],i)=>add(abs?m:T+m,txt,id,"st-"+id+"-"+i));
  for(const c of P.dayIf||[]) if(c.ids.some(id=>on.includes(id))) c.items.forEach(([m,txt],i)=>add(T+m,txt,null,"if-"+c.k+"-"+i));
  for(const [m,txt,k,abs] of P.day||[]) add(abs?m:T+m,txt,null,"pd-"+k);
  items.sort((a,b)=>a.t-b.t);
  return {items,W,rest,out,M,crowd,placed};
}
// the days before and after: shopping, thawing, make-ahead jobs
function hpAhead(P,st){
  const days={}, add=(o,text,id,k)=>(days[o]=days[o]||[]).push({text,id,k}), M=hpMain(P,st), on=st.menu.filter(id=>hpOn(P,st,id)), v=x=>typeof x==="function"?x(st):x;
  for(const [o,txt,k] of P.ahead||[]) add(v(o),v(txt),null,"g-"+k);
  if(M) (M.ahead||[]).forEach(([o,txt],i)=>add(v(o),v(txt),M.id,"mn-"+hpMainKey(P,st)+"-a"+i));
  for(const id of on) (hpDish(P,id)[3].ahead||[]).forEach(([o,txt],i)=>add(o,txt,id,"a-"+id+"-"+i));
  for(const [o,txt,k] of P.aheadLast||[]) add(o,txt,null,"g-"+k);
  for(const id of on) (hpDish(P,id)[3].after||[]).forEach(([o,txt],i)=>add(o,txt,id,"a-"+id+"-"+i));
  if(Object.keys(days).some(o=>o>0)) for(const [o,txt,k] of P.after||[]) add(o,txt,null,"g-"+k);
  return days;
}
// today's page of the plan and how much of it is left (null when today isn't a plan day)
function hpToday(P){
  P=P||hpCur(); const st=hpSettings(P), o=-hpDays(P);
  const list=o===0?hpSchedule(P,st).items:(hpAhead(P,st)[o]||null);
  return list?{o,left:list.filter(x=>!st.done[x.k]).length,total:list.length}:null;
}
function hpCardLine(P){ const T=hpToday(P); return T&&T.total?(T.left?T.left+" job"+(T.left>1?"s":"")+" on today's plan":"today's jobs done ✓"):"menu and cooking plan"; }
function hpTask(st,x,timeTxt,next){
  const on=!!st.done[x.k];
  return `<li class="xi tg-task${on?" ticked":""}${next?" next":""}"${next?' id="tg-next"':""}><label><input type="checkbox" data-hpdone="${esc(x.k)}" ${on?"checked":""}><span>${timeTxt?`<b class="tg-time">${timeTxt}</b>`:""}${x.id&&ICONS[x.id]?`<span aria-hidden="true">${ICONS[x.id]}</span> `:""}${esc(x.text)}</span></label>${hpOpen(x.id)}</li>`;
}
// how much of each to make: the roast by size, pies and cookies by the batch, everything else at least one batch per person
function hpServ(P,st,r){
  const g=st.guests, M=hpMain(P,st), how=(hpDish(P,r.id)||[])[3]?.serv;
  if(M&&M.id===r.id) return M.serv?M.serv(g):r.base;
  if(how==="base") return r.base;
  if(how==="batch") return Math.min(planMax(r),Math.ceil(g/r.base*.8)*r.base||r.base);
  if(r.id==="dinner-rolls") return Math.max(r.base,g*2);
  if(r.id==="make-ahead-turkey-gravy") return Math.max(r.base,g*2);
  return Math.min(planMax(r),Math.max(r.base,g));
}
// the link at the top of Recipes › Holidays
const HP_LINK=`<button class="cando" data-v="holiday"><span class="cando-ico" aria-hidden="true">🗓️</span><span><b>Holiday planners</b><span>Menus and day-by-day cooking plans for ${HOLIDAY_PLANS.length} holidays</span></span></button>`;
function renderHP(){
  const el=document.getElementById("hp-body"); if(!el) return;
  const P=hpCur(), st=hpSettings(P), d=hpNow(P), left=hpDays(P), name=hpName(P,d);
  PLACE.holiday=name+" planner";
  document.getElementById("hp-title").textContent=P.ico+" "+name;
  document.getElementById("hp-when").textContent=d.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:d.getFullYear()!==new Date().getFullYear()?"numeric":undefined})+" · "+(left===0?"Today!":left>1?"in "+left+" days":cap(hpInDays(left)));
  const S=hpSchedule(P,st), A=hpAhead(P,st), M=hpMain(P,st), mk=hpMainKey(P,st);
  const times=[]; for(let m=P.times[0];m<=P.times[1];m+=30) times.push(m);
  if(!times.includes(st.time)) times.push(st.time), times.sort((a,b)=>a-b);
  const short=id=>(P.short&&P.short[id])||titleOf(id);
  const picker=hpByDate().map(H=>{ return `<button class="filter" data-hpset="${H.id}" aria-pressed="${H===P}">${H.ico} ${esc(hpName(H))} <small>${hpInDays(hpDays(H))}</small></button>`; }).join("");
  const menu=(P.groups||[]).map(([g,label])=>{
    const ds=P.dishes.filter(x=>x[1]===g&&hpShown(x[0]));
    if(!ds.length) return "";
    return `<div class="tg-grp"><h4 class="sub">${esc(label)}</h4><div class="pchips">${ds.map(([id])=>`<button class="pchip" data-hpdish="${id}" aria-pressed="${st.menu.includes(id)}" ${titleOf(id).toLowerCase().includes(short(id).toLowerCase())?"":` aria-label="${esc(short(id))}: ${esc(titleOf(id))}"`}>${ICONS[id]||""} ${esc(short(id))}</button>`).join("")}</div></div>`;
  }).join("");
  const isTodayOff=o=>o===-left;
  const dayHTML=(list,label,isToday)=>`<section class="tg-day${isToday?" today":""}"${isToday?' id="tg-today"':""}><h3>${esc(label)}${isToday?` <span class="tg-now">Today</span>`:""}</h3><ul class="ings tg-list">${list}</ul></section>`;
  const offs=Object.keys(A).map(Number);
  const when=o=>o<0?`${hpDayName(d,o)} · ${-o} day${o===-1?"":"s"} before`:hpDayName(d,o);
  const longRest=S.out!=null&&S.rest>S.M.restMax;
  const ovenNote=S.placed.length?`<p class="footnote tg-oven">🔥 ${S.placed.length} dish${S.placed.length>1?"es":""} share the oven at ${P.oven}°F for ${S.W} minutes${S.out!=null?` while the ${S.M.noun} rests for ${S.rest}`:""}. Two racks, two 9×13 dishes side by side on each.${longRest?` <b>That's a long rest.</b> To shorten it, take one casserole off the menu, or bake it on the top rack during the last 45 minutes of roasting and add 15 minutes.`:""}</p>`:"";
  const doneN=Object.values(st.done).filter(Boolean).length;
  const T=hpToday(P);
  const now=new Date(), nm=now.getHours()*60+now.getMinutes()+(dkey(now)===dkey(d)?0:1440), nx=left===0?S.items.find(x=>!st.done[x.k]&&x.t>=nm-15):null;
  el.innerHTML=
   `<nav class="filters hp-pick" aria-label="Pick a holiday">${picker}</nav>
    <section class="prepbox tg-set">
      <div class="tg-row"><span class="tg-lbl" id="hp-glbl">People</span><div class="stepper" role="group" aria-labelledby="hp-glbl"><button data-hpg="-1" aria-label="Fewer people"${st.guests<=1?" disabled":""}>−</button><output class="num">${st.guests}</output><button data-hpg="1" aria-label="More people"${st.guests>=24?" disabled":""}>+</button></div></div>
      <div class="tg-row"><label class="tg-lbl" for="hp-time">${esc(P.event)} at</label><select class="filter" id="hp-time">${times.map(m=>`<option value="${m}"${m===st.time?" selected":""}>${hpClock(m)}</option>`).join("")}</select></div>
      ${P.mains?`<div class="tg-row tg-turkey" role="group" aria-label="Main dish">${Object.entries(P.mains).filter(([,m])=>!m.id||hpShown(m.id)).map(([k,m])=>`<button class="pchip" data-hpmain="${k}" aria-pressed="${mk===k}">${esc(m.chip)}</button>`).join("")}</div>`:""}
      ${M&&M.size?`<p class="footnote">${esc(M.size(st.guests))}${hpLink(M.id)}</p>`:""}
      ${P.hint?`<p class="footnote">${esc(P.hint)}</p>`:""}
    </section>
    <section class="tg-menu"><h3>Our menu</h3><p class="footnote">Tap a dish to add it or take it off. The plan below updates.</p>${menu}</section>
    <div class="actions"><button class="act primary" id="hp-shop">🛒 Add the menu to the shopping list</button></div>
    <p class="footnote">Sized for ${st.guests}. ${esc(P.servNote||"Each dish makes at least one serving per person; change any of it on the shopping list.")}</p>
    <h3 class="tg-h">Game plan</h3>
    ${T&&T.total?`<button class="cando today-card" id="hp-jump"><span class="cando-ico" aria-hidden="true">📍</span><span><b>${T.o===0?"It's today! Jump to what's next":"Today's jobs"}</b><span>${T.left?`${T.left} of ${T.total} left to do`:"All done for today 🎉"}</span></span></button>`:""}
    ${offs.filter(o=>o<0).sort((a,b)=>a-b).map(o=>dayHTML(A[o].map(x=>hpTask(st,x)).join(""),when(o),isTodayOff(o))).join("")}
    ${dayHTML(S.items.map(x=>hpTask(st,x,hpClock(x.t),x===nx)).join(""),name,left===0)}
    ${ovenNote}
    ${offs.filter(o=>o>0).sort((a,b)=>a-b).map(o=>dayHTML(A[o].map(x=>hpTask(st,x)).join(""),when(o),isTodayOff(o))).join("")}
    ${doneN?`<p class="footnote">${doneN} done. <button class="linkbtn" id="hp-reset">Clear all ticks</button></p>`:""}
    <details class="gd"><summary>🛡️ Allergy watch-outs</summary><div class="gdb">${P.notes()}</div></details>
    <details class="gd"><summary>🌡️ Food safety</summary><div class="gdb">${P.safety}</div></details>`;
  const cur=el.querySelector(".hp-pick [aria-pressed=true]"); if(cur) try{ cur.scrollIntoView({block:"nearest",inline:"center"}); }catch(e){}
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("button"); if(!b) return;
  if(b.dataset.hp) hpUse(b.dataset.hp); // a link to one holiday's planner (main.js then shows the page)
  if(view!=="holiday") return;
  const P=hpCur(), st=hpSettings(P);
  const keep=fn=>{ const y=window.scrollY; fn(); hpSave(); renderHP(); window.scrollTo(0,y); };
  if(b.dataset.hpset){ hpUse(b.dataset.hpset); renderHP(); window.scrollTo(0,0); }
  else if(b.dataset.hpdish){ const id=b.dataset.hpdish; keep(()=>{ st.menu=st.menu.includes(id)?st.menu.filter(x=>x!==id):[...st.menu,id]; });
    const nb=document.querySelector(`[data-hpdish="${id}"]`); if(nb) try{ nb.focus({preventScroll:true}); }catch(err){} }
  else if(b.dataset.hpmain){ const k=b.dataset.hpmain; keep(()=>{ st.main=k; if(P.onMain) P.onMain(k,st); }); }
  else if(b.dataset.hpg){ keep(()=>{ st.guests=Math.min(24,Math.max(1,st.guests+Number(b.dataset.hpg))); }); }
  else if(b.id==="hp-jump"){ const t=document.getElementById("tg-next")||document.getElementById("tg-today"); if(t) jumpTo(t); }
  else if(b.id==="hp-reset"){ const prev=st.done; keep(()=>{ st.done={}; }); toast("Cleared the ticks","Undo",()=>{ st.done=prev; hpSave(); if(view==="holiday") renderHP(); }); }
  else if(b.id==="hp-shop"){
    const before=plan.map(p=>({...p})); let n=0;
    const ids=[(hpMain(P,st)||{}).id,...st.menu].filter(id=>id&&hpShown(id)&&!(hpDish(P,id)||[])[3]?.noshop);
    for(const id of new Set(ids)){ const r=RECIPES.find(x=>x.id===id), sv=hpServ(P,st,r), p=plan.find(x=>x.id===id); if(p) p.serv=sv; else { plan.push({id,serv:sv,at:Date.now()}); n++; } }
    save(); badge();
    toast(n?`Added ${n} dish${n>1?"es":""} to the shopping list`:"The menu is already on the shopping list","Undo",()=>{ plan=before; save(); badge(); if(view==="list") renderShop(); });
  }
});
document.addEventListener("change",e=>{
  if(view!=="holiday") return;
  const P=hpCur(), st=hpSettings(P);
  if(e.target.id==="hp-time"){ const y=window.scrollY; st.time=+e.target.value; hpSave(); renderHP(); window.scrollTo(0,y); }
  else if(e.target.dataset.hpdone){ const k=e.target.dataset.hpdone; if(e.target.checked) st.done[k]=1; else delete st.done[k]; hpSave(); e.target.closest("li").classList.toggle("ticked",e.target.checked); }
});
// recipes that use another of our recipes as an ingredient (their label checks and shopping follow it)
Object.assign(MAKE_ID,{"buttermilk cornbread":"egg-free-cornbread","pan of our buttermilk cornbread":"egg-free-cornbread","sweet & smoky bbq sauce":"bbq-sauce"});
