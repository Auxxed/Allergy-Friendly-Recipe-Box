/* Cook together: pick the dishes and the time you want to eat, and get one list of what to start when, so everything
   is ready at once. The times are worked back from the meal with each recipe's own timers. A timer is never cut short;
   what is left of the recipe's total time is shared between the steps that have none. */
const EATSTORE="recipebox.eat";
let ct=null; // the open sheet: {day: the week day or "", ids: the dishes offered, on: the ones picked}
let eatAt=18*60;
function loadEat(){ try{ const n=JSON.parse(localStorage.getItem(EATSTORE)||"null"); if(Number.isInteger(n)&&n>=0&&n<1440) eatAt=n; }catch(e){} }
loadEat();

// "1½ hr", "50 min", "1–2 days", "overnight" -> minutes. A range counts from its low end, like the timers do
function minsIn(t){
  t=String(t||"").toLowerCase().replace(/(\d)\s*½/g,"$1.5").replace(/½/g,".5"); let m=0;
  for(const [,n,u] of t.matchAll(/(\d*\.?\d+)(?:\s*(?:-|–|to)\s*\d*\.?\d+)?\s*(days?|h(?:ou)?rs?|h|min(?:ute)?s?|m)\b/g)) m+=n*(u[0]==="d"?1440:u[0]==="h"?60:1);
  return m||(/overnight/.test(t)?480:0);
}
// a recipe's total time: the cooking part, and the wait written after it ("1 hr + 3 hr chill"). Capped, since people type their own
function timeParts(t){
  const m=String(t||"").match(/^(.*?)(?:\+|\(|,|\bplus\b)(.*)$/i), rest=m&&!/ahead|spread|\bwith\b/i.test(m[2])?m[2]:"";
  return {base:Math.min(minsIn(m?m[1]:t),2880), more:!!rest, extra:Math.min(minsIn(rest),4320)};
}
const CT_WAIT=/marinat|chill|\bris(e|ing)\b|\bcool|soak|\bset\b(?! (up|out|the))|freez|brine|\bsalt (ahead|the)|warm up|pickle|overnight|\brest\b|\bdrain the yogurt|\bahead\b/i,
  CT_COOKS=/\b(rice|bake|roast|simmer|braise|stew|boil|fry|sear|grill|broil)/i,
  CT_LEFT=/bak(e|ing)|roast|simmer|braise|\bboil|steam|\bcover|\boven\b|slow cook|\bwarm|without lifting|\blet (it|them)/i,
  CT_BUSY=/constantly|in batches|knead|\bturning|stir[- ]?fry|\bwhisk/i;
// how long a wait with no timer takes, from its own words
function waitMins(txt){
  txt=txt.replace(/,? (?:or )?up to (?:\d|a)[^.,;]*/gi,"");
  const ls=txt.match(/at least (\d+)\s*(hours?|days?|min)/i); if(ls) return minsIn(ls[0]);
  return minsIn((txt.match(/\d+(?:\s*(?:-|–|to)\s*\d+)?\s*(?:hours?|days?|minutes?)\b/i)||[""])[0])||(/overnight|day before/i.test(txt)?480:0);
}
const CT_STOVE=/^heat the|boil|\bsear|\bfry|brown the|\bgrill|sauce|\btoss|butter$|flip and finish/i;
// the steps as they are with the chosen options and the pan that matches the servings
function stepsNow(r){
  const n=servs[r.id]||r.base, p=r.pans&&r.pans.find(x=>Math.round(r.base*x.k)===n), src=r.pans&&r._o?r._o.steps:r.steps;
  return {time:(p&&p.time)||r.time, steps:p&&p.steps?src.map((s,i)=>p.steps[i]?[s[0],p.steps[i][0],p.steps[i][1]]:s):src};
}
/* one dish as a list of steps with minutes, counted from its own start: {i: step number, title, at, min, wait, hands, oven} */
function dishPlan(r){
  const {time,steps}=stepsNow(r), T=timeParts(time), ss=[]; let temp=0;
  steps.forEach(([title,text,sec],i)=>{
    title=String(title||""); text=String(text||"");
    if(/\(optional\)/i.test(title)) return;
    const all=title+". "+text, heat=all.match(/\b(?:oven|bake|roast)\b[^.(]*?\b(?:to|at) ([2-5]\d\d)\s*°\s*F/i)||all.match(/\b([2-5]\d\d)\s*°\s*F oven/i);
    if(heat) temp=+heat[1];
    let min=sec>0?sec/60:0;
    const said=title+(min>=20?(text.match(/marinat\w*|refrigerat\w*|\b(?:chill|freeze|rest)(?: \w+)?(?: for)?(?: at least)?(?: about)? \d+|\blet (?:it|them|the \w+) (?:sit|rest|rise|cool)/i)||[""])[0].replace(/^(?=.)/," "):"");
    let wait=!/or serve/i.test(title)&&((CT_WAIT.test(title)&&!/^(prep|start)/i.test(title))||(said!==title&&!CT_COOKS.test(title)));
    if(wait&&!min) wait=!!(min=waitMins(text));
    else if(wait){ const then=text.match(/\bthen (?:refrigerate|chill|freeze)[^.]*?(\d+)\s*hours?/i); if(then&&then[1]*60>min) min+=then[1]*60; }
    // "Heat the oven" on its own isn't baking yet
    const doing=title+". "+text.replace(/[^.]*\b(?:pre)?heat (?:up )?the oven[^.]*(\.|$)/gi," ").replace(/\b(while|meanwhile)\b[^.,]*[.,]/gi," ").replace(/roasting pan/gi,"pan");
    const oven=!wait&&min>0&&temp>=225&&!/air.?fr/i.test(all)&&!/^prep/i.test(title)&&!(CT_STOVE.test(title)&&!/bak|roast|broil|braise/i.test(title))&&/\b(bake|baking|roast|roasting|broil|oven)\b/i.test(doing)?temp:0;
    const alone=wait||(min>=8&&!!(oven||/^simmer/i.test(title)||(CT_LEFT.test(all)&&!CT_BUSY.test(all))));
    ss.push({i,title,min,timed:min>0,wait,hands:!alone,oven,text});
  });
  if(!ss.length) return {steps:[],len:0};
  // the wait that comes on top of the cooking time: the longest ones, until they cover what the recipe says
  const waits=ss.filter(s=>s.wait).sort((a,b)=>b.min-a.min), on=new Set(); let left=T.extra;
  if(T.more&&waits.length){
    const sum=waits.reduce((n,s)=>n+s.min,0); if(sum<T.extra) waits[0].min+=T.extra-sum;
    for(const s of waits){ if(on.size&&left<=0) break; on.add(s); left-=s.min; }
  }
  if(T.base) for(const s of waits) if(s.min>=T.base) on.add(s);
  // "While the wings bake, make the dip" happens inside the step before it
  ss.forEach((s,j)=>{ let h=j-1; while(h>=0&&ss[h].host) h--; const H=ss[h]; if(!H||H.hands||s.wait||!/^(while|meanwhile)\b/i.test(s.text)) return;
    const m=s.min||5, used=ss.slice(h+1,j).reduce((n,x)=>n+x.min,0); if(used+m<=H.min+1){ s.host=H; s.in=used; s.min=m; s.timed=true; } });
  // the rest of the total time goes to the steps without a timer: longer ones get more, the last touch gets a few minutes
  const bare=ss.filter(s=>!s.timed), adds=s=>s.host||on.has(s)?0:s.min, tail=ss.length>1&&!ss[ss.length-1].timed?ss[ss.length-1]:null, share=bare.filter(s=>s!==tail), w=s=>Math.min(400,Math.max(40,s.text.length));
  const spent=ss.reduce((n,s)=>n+adds(s),0)+(tail?3:0), spare=T.base-spent, W=share.reduce((n,s)=>n+w(s),0); let over=Math.max(0,spare);
  if(tail) tail.min=3;
  for(const s of share){ s.min=T.base?Math.min(20,Math.max(2,spare*w(s)/W)):5; over-=s.min; }
  if(T.base&&over>=1){ // chopping and measuring nobody wrote down
    const f=ss[0]; if(!f.timed) f.min+=over; else ss.unshift({i:f.i,title:"Get everything ready",min:over,hands:true,wait:false,oven:0,text:""});
  }
  // recipes that do two things at once ("while the rice cooks") add up to more than their total time: the next steps start inside the long one
  let extra=T.base?ss.reduce((n,s)=>n+adds(s),0)-T.base:0, at=0;
  ss.forEach((s,j)=>{
    if(s.host){ s.at=s.host.at+s.in; return; }
    s.at=at; const after=ss.slice(j+1).filter(x=>!x.host), nx=after[0], rest=after.reduce((n,x)=>n+x.min,0);
    const both=extra>1&&nx&&!s.hands&&!nx.wait&&!on.has(s)&&(/\brice\b|heat the (oven|pan)|drain/i.test(s.title)||/\b(while|meanwhile)\b/i.test(nx.text)), cut=both?Math.min(extra,s.min,rest):0;
    extra-=cut; at+=s.min-cut;
  });
  return {steps:ss.map(({i,title,at,min,wait,hands,oven})=>({i,title,at,min,wait,hands,oven})),len:Math.max(...ss.map(s=>s.at+s.min))};
}
/* how early a dish may be done: crisp food finishes last, soups and stews wait well on low heat, cold food can sit in the
   fridge. [minutes it is best done ahead, the most it can be] */
function holdFor(r){
  const co=COURSE_ID[r.id]||KIND_COURSE[r.kind], p=PREP[r.id]||[], t=r.title.toLowerCase(), last=r.steps[r.steps.length-1]||[""];
  if((/salad|slaw/.test(t)||(co!=="main"&&/\bdips?\b|salsa|guacamole|pudding|pikliz/.test(t)))&&!/\bhot\b|baked|warm|fried/.test(t)||co==="sauce"||co==="drink"||/chill|freeze|\bset\b/i.test(last[0])) return [15,120];
  if(isFried(r)||/crisp|crunch|fries|wings|toast/.test(t)||/crisp|crunch/i.test(p[3]||"")) return [0,0];
  if(co==="dessert") return [15,120];
  if(p[0]&&/soup|stew|chili|\bbeans\b|braise|pulled|curry|ragu|bolognese|mash|habichuelas|gumbo/.test(t)) return [5,30];
  return [0,0];
}
const lap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
// where two dishes get in each other's way: both need your hands, or the oven at two temperatures. Finishing touches don't count
function clashes(A,B){
  const out=[];
  for(const x of A.steps) for(const y of B.steps){
    if(A.ahead>=x.i||B.ahead>=y.i) continue;
    const a=A.t0+x.at, b=B.t0+y.at, m=lap(a,a+x.min,b,b+y.min), at=Math.max(a,b);
    if(x.hands&&y.hands&&m>=5) out.push({k:"hands",m,at,A,B});
    if(x.oven&&y.oven&&Math.abs(x.oven-y.oven)>=15&&m>=2) out.push({k:"oven",m,at,A,B,ta:x.oven,tb:y.oven});
  }
  return out;
}
/* the whole meal. Every time is in minutes before the meal (t is 0 when you eat). now: minutes before the meal it is right now */
function ctLayout(rs,eat,now,tight){
  const ds=rs.map(r=>({r,...dishPlan(r),hold:holdFor(r)})).filter(d=>d.steps.length), late=tight||ds.some(d=>-d.len<now), max=Math.max(0,...ds.map(d=>d.len));
  // steps before a long wait move to the night before, when they'd otherwise start in the middle of the night
  const eve=mealDay(eat), early=new Date(eve); early.setHours(7); const floor=Math.min((early-eat)/6e4,-90), canEve=!late&&now<(eve-eat)/6e4;
  for(const d of ds){
    d.ahead=-1; if(!canEve) continue;
    let c=null; for(const s of d.steps) if(s.wait&&s.min>=480) c=s;
    if(!c&&-d.len<floor) c=d.steps.filter(s=>s.wait&&s.min>=120).sort((a,b)=>b.min-a.min)[0]||null;
    if(c){ d.ahead=c.i; d.gone=c.at+c.min; d.back=c.min>=1200?"The day before":"The night before"; }
  }
  const put=(d,off)=>{ d.off=off; d.t0=-off-d.len; }, done=[];
  for(const d of [...ds].sort((a,b)=>a.hold[1]-b.hold[1])){
    let best=null; const fits=off=>late?off+d.len<=max:-off-d.len>=now;
    for(let off=!late&&fits(d.hold[0])?d.hold[0]:0; off<=d.hold[1]&&(off===0||fits(off)); off+=5){
      put(d,off); const cost=done.reduce((n,x)=>n+clashes(d,x).reduce((m,c)=>m+c.m,0),0)+off*.05;
      if(!best||cost<best[1]-1e-9) best=[off,cost];
    }
    put(d,best?best[0]:0); done.push(d);
  }
  const slack=Math.min(...ds.map(d=>d.off)); if(slack>0) ds.forEach(d=>put(d,d.off-slack)); // something has to come out right on time
  return {ds,late,need:Math.max(0,...ds.map(d=>d.len+d.off))};
}
// the day a meal belongs to: one that runs past midnight is still last night's
const mealDay=eat=>dayStart(new Date(eat.getTime()-4*36e5));
const ctName=r=>r.title.replace(/\s*\([^)]*\)/g,"").replace(/^(.{8,}?),? with .*$/i,"$1").trim()||r.title;
function ctSchedule(rs,eat,now){
  const at=n=>(n-eat)/6e4; let L=ctLayout(rs,eat,at(now)), ready=eat;
  if(L.late){ // too soon: start now, and say when it would really be ready (on the next 5 minutes)
    ready=new Date(Math.ceil((now.getTime()+L.need*6e4)/3e5)*3e5); L=ctLayout(rs,ready,at(now),true);
  }
  const rows=[], ahead={};
  for(const d of L.ds){
    const name=ctName(d.r), pre=d.steps.filter(s=>s.i<=d.ahead); let started=false, inOven=false;
    if(pre.length){ (ahead[d.back]=ahead[d.back]||[]).push({id:d.r.id,step:pre[0].i,text:"Start the "+name,titles:pre.map(s=>s.title),min:pre.filter(s=>!s.wait).reduce((n,s)=>n+s.min,0)}); started=true; }
    for(const s of d.steps){
      if(s.i<=d.ahead) continue;
      const goes=s.oven&&!inOven; inOven=!!s.oven;
      rows.push({t:d.t0+s.at,id:d.r.id,step:s.i,name,text:!started?"Start the "+name:goes?`Put the ${name} in the oven`:"",titles:[s.title],min:s.min,hands:s.hands,oven:s.oven,wait:s.wait}); started=true;
    }
  }
  rows.sort((a,b)=>a.t-b.t);
  // one dish's quick steps in a row are one line, and dishing up at the end is "time to eat"
  const lines=[], last={};
  for(const x of rows){ const p=last[x.id]; if(p&&x.hands&&x.min<=5&&x.t>-6&&/\b(serve|eat|carve)\b/i.test(x.titles[0])) continue;
    if(p&&p.hands&&x.hands&&!p.oven&&!x.oven&&x.t-p.t-p.min<=10){ p.titles.push(...x.titles); p.min+=x.min; } else lines.push(last[x.id]=x); }
  const all=L.ds.flatMap((d,i)=>L.ds.slice(i+1).flatMap(e=>clashes(d,e))), worst=k=>all.filter(c=>c.k===k).sort((a,b)=>b.m-a.m)[0]||null;
  return {late:L.late,ready,lines,ahead,hands:worst("hands"),oven:worst("oven")};
}

/* the sheet */
// the moment you eat on that day. A time after midnight belongs to the night before it, unless that night is the one you're in
function eatDate(day,now){
  const d=day?new Date(...day.split("-").map((x,i)=>i===1?x-1:+x)):new Date(now), today=dkey(d)===dkey(now);
  d.setHours(0,eatAt+(eatAt<240&&!(today&&now.getHours()<4)?1440:0),0,0); return d;
}
const ctClock=d=>hpClock(d.getHours()*60+d.getMinutes());
const ctLong=m=>{ m=m<60?Math.max(1,Math.round(m)):Math.round(m/5)*5; const h=Math.floor(m/60); return h?h+" hr"+(m%60?" "+m%60+" min":""):m+" min"; };
const ctDay=(d,now)=>{ const n=Math.round((dayStart(d)-dayStart(now))/864e5); return n===0?"today":n===1?"tomorrow":d.toLocaleDateString(undefined,{weekday:"long"}); };
function openTogether(o){
  const rs=[...new Set(o.ids)].map(id=>RECIPES.find(r=>r.id===id)).filter(Boolean).slice(0,10); if(rs.length<2) return;
  // a dish with something you avoid is offered with its warning, never picked for you; breakfast and dinner are rarely cooked together
  const ok=rs.filter(r=>!allergenHits(r).length), co=r=>COURSE_ID[r.id]||KIND_COURSE[r.kind], meal=ok.filter(r=>!["breakfast","drink"].includes(co(r)));
  ct={day:o.day||"",ids:rs.map(r=>r.id),on:new Set(o.on||(meal.length>1?meal:ok).map(r=>r.id))};
  renderTogether(); document.getElementById("ct-bg").hidden=false; document.getElementById("together").hidden=false; document.getElementById("ct-body").scrollTop=0;
}
function closeTogether(){ ct=null; document.getElementById("ct-bg").hidden=true; document.getElementById("together").hidden=true; }
const ctList=ts=>ts.map((t,i)=>i&&/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t).join(", ");
const ctRow=(x,time)=>`<li><button class="ct-row" data-ctid="${x.id}" data-ctstep="${x.step}"><span>${time?`<b class="tg-time">${time}</b>`:""}<span aria-hidden="true">${ICONS[x.id]||"🍽️"}</span> ${esc(x.text||x.name+": "+x.titles[0])}`+
  `<small>${esc([x.text?ctList(x.titles):x.titles.length>1?"then "+ctList(["",...x.titles.slice(1)]).slice(2):"",x.oven?(me.unit==="metric"?convertTemps(x.oven+"°F"):x.oven+"°F"):"","about "+ctLong(x.min)+(x.hands===false?", hands off":"")].filter(Boolean).join(" · "))}</small></span><span class="ct-go" aria-hidden="true">›</span></button></li>`;
function renderTogether(){
  if(!ct) return;
  const now=new Date();
  if(ct.day&&ct.day<dkey(now)&&eatDate(ct.day,now)<now){ closeTogether(); toast("That day is over. Pick another day."); return; }
  const i=ct.day?weekDays().findIndex(d=>dkey(d)===ct.day):0, rs=ct.ids.map(id=>RECIPES.find(r=>r.id===id)).filter(Boolean), pick=rs.filter(r=>ct.on.has(r.id));
  document.getElementById("ct-sub").textContent=i<0?"":"For "+dayLabel(weekDays()[i],i);
  document.getElementById("ct-time").value=String(Math.floor(eatAt/60)).padStart(2,"0")+":"+String(eatAt%60).padStart(2,"0");
  document.getElementById("ct-chips").innerHTML=rs.map(r=>{ const bad=avoidsIn(r.id); return `<button class="pchip" data-ctdish="${r.id}" aria-pressed="${ct.on.has(r.id)}">${ICONS[r.id]||""} ${esc(ctName(r))}${bad?` <small class="ap-flag">⚠️ Has ${esc(bad)}</small>`:""}</button>`; }).join("");
  const el=document.getElementById("ct-plan");
  if(!pick.length){ el.innerHTML=`<p class="footnote">Pick the dishes you're making.</p>`; return; }
  const eat=eatDate(ct.day,now), S=ctSchedule(pick,eat,now), when=t=>new Date(Math.min(Math.round((S.ready.getTime()+t*6e4)/3e5)*3e5,S.ready.getTime())), note=t=>`<p class="ct-note">${t}</p>`;
  const same=dkey(S.ready)===dkey(now), notes=[];
  if(S.late) notes.push(note(`${ctClock(eat)}${dkey(eat)===dkey(now)?"":" "+ctDay(eat,now)} is too soon. If you start now, it would all be ready around <b>${ctClock(S.ready)}${same?"":" "+ctDay(S.ready,now)}</b>. The times below are for that.`));
  if(S.oven) notes.push(note(`Heads up: around ${ctClock(when(S.oven.at))}, ${esc(ctName(S.oven.A.r))} needs the oven at ${me.unit==="metric"?convertTemps(S.oven.ta+"°F"):S.oven.ta+"°F"} and ${esc(ctName(S.oven.B.r))} at ${me.unit==="metric"?convertTemps(S.oven.tb+"°F"):S.oven.tb+"°F"}. Bake one first and keep it warm.`));
  if(S.hands) notes.push(note(`Heads up: around ${ctClock(when(S.hands.at))}, ${esc(ctName(S.hands.A.r))} and ${esc(ctName(S.hands.B.r))} both need your hands. Start one a little early, or get a helper.`));
  // one block per day: what waits overnight first, then the clock times, split where midnight falls
  const eve=mealDay(eat); eve.setDate(eve.getDate()-1);
  const blocks=Object.keys(S.ahead).sort().map(k=>[k+" · "+hpDayName(eve,0),S.ahead[k].map(x=>ctRow(x,"")).join("")]), days=[];
  for(const x of S.lines){ const d=when(x.t), k=dkey(d); if(!days.length||days[days.length-1][0]!==k) days.push([k,hpDayName(d,0),""]); days[days.length-1][2]+=ctRow(x,ctClock(d)); }
  const end=`<li class="ct-end"><b class="tg-time">${ctClock(S.ready)}</b><span aria-hidden="true">🍽️</span> ${pick.length>1?"Everything is ready. Time to eat!":"Time to eat!"}</li>`, rk=dkey(S.ready);
  if(!days.length||days[days.length-1][0]!==rk) days.push([rk,hpDayName(S.ready,0),""]);
  days[days.length-1][2]+=end;
  for(const [,h,html] of days) blocks.push([blocks.length||days.length>1?h:"",html]);
  el.innerHTML=notes.join("")+blocks.map(([h,html])=>`<section class="tg-day">${h?`<h3>${esc(h)}</h3>`:""}<ul class="ings tg-list ct-list">${html}</ul></section>`).join("")+
    `<p class="footnote">Times are estimates from each recipe, so give yourself a little extra. Tap a line to open that step.</p>`;
}
// on a recipe page: the main with the sides it goes well with
const togetherSides=r=>pairsFor(r).filter(shown);
function togetherBtn(){ const b=document.getElementById("d-together"); if(b) b.hidden=!cur||!shown(cur)||!togetherSides(cur).length; }
function openAtStep(id,i){
  closeTogether(); open(id);
  const el=document.querySelectorAll("#d-steps .step")[i]; if(!el||!cur||cur.id!==id) return;
  jumpTo(el,document.querySelector(".dtop")); el.classList.remove("washere"); void el.offsetWidth; el.classList.add("washere"); setTimeout(()=>el.classList.remove("washere"),2400);
}
document.addEventListener("click",e=>{
  if(e.target.id==="ct-bg"){ closeTogether(); return; }
  const b=e.target.closest&&e.target.closest("button"); if(!b) return;
  if(b.dataset.together) openTogether({day:b.dataset.together,ids:week[b.dataset.together]||[]});
  else if(b.id==="d-together"&&cur){ const S=togetherSides(cur); openTogether({ids:[cur.id,...S.map(r=>r.id)],on:[cur.id,...S.slice(0,1).map(r=>r.id)]}); }
  else if(b.id==="ct-close") closeTogether();
  else if(b.dataset.ctdish&&ct){ const id=b.dataset.ctdish; if(ct.on.has(id)) ct.on.delete(id); else ct.on.add(id); renderTogether();
    const n=[...document.querySelectorAll("[data-ctdish]")].find(x=>x.dataset.ctdish===id); if(n) try{ n.focus({preventScroll:true}); }catch(err){} }
  else if(b.dataset.ctid) openAtStep(b.dataset.ctid,+b.dataset.ctstep);
});
document.addEventListener("change",e=>{
  if(e.target.id!=="ct-time") return;
  const m=/^(\d\d):(\d\d)/.exec(e.target.value); if(!m){ renderTogether(); return; }
  eatAt=(m[1]*60+ +m[2])%1440; keepOn(()=>localStorage.setItem(EATSTORE,JSON.stringify(eatAt))); renderTogether();
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&ct){ e.stopPropagation(); closeTogether(); } },true);
// left open while time passes: keep "too soon" and the day true when you come back to it
document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&ct) renderTogether(); });
