const VIEWS={holiday:"tgview",swaps:"swapsview",chef:"chefview",recipes:"home",plan:"planview",list:"listview",guide:"guide",tips:"tipsview",pantry:"pantryview",checklist:"checklistview",staples:"staplesview",tools:"toolsview",detail:"detail",cook:"cookview"};
// where each Back link goes, named the way the tabs and headings name it
const PLACE={holiday:"Holiday planner",tools:"Kitchen tools",recipes:"Recipes",plan:"This week",list:"Shopping list",guide:"Allergies",tips:"Tips",pantry:"What can I make?",checklist:"Checklist",staples:"Our staples",swaps:"Lighter, and still safe"};
let settled=false; // set once the page has started, so focus never moves on first load
/* the phone's back button and swipe: every screen we show becomes a history entry, so back goes to the
   previous screen instead of leaving the recipe box. An in-app "← Back" to the screen just behind us
   steps back through history too, so the two never disagree. */
const nav={stack:[], n:0, popping:false, skipPop:0, sheet:false};
// inside Recipes, the home page and a section (or a search) are separate stops, so back from Dinner goes to the home page
const navKey=st=>st?st.v+"|"+((st.v==="detail"||st.v==="cook")?st.id:(st.v==="recipes"&&((st.f&&st.f!=="all")||st.s||st.c||st.q))?"sec":""):"";
const navHere=()=>({rb:1, v:view, id:cur?cur.id:"", f:view==="recipes"?filter:"", s:view==="recipes"?sortBy:"", c:view==="recipes"?activeCol:"", q:view==="recipes"?q:""});
// a link to one recipe (#lasagna) stays in the address only while that recipe is open, so a reload doesn't jump back to it later
const linkId=()=>{ try{ return decodeURIComponent(location.hash.replace(/^#(?:recipe\/)?/,"")); }catch(e){ return ""; } };
const navURL=st=>location.hash&&linkId()!==st.id?location.pathname+location.search:undefined;
function navRecord(){
  if(!settled||nav.popping) return;
  const st=navHere(), here=nav.stack[nav.n];
  if(here&&navKey(here)===navKey(st)){
    // one section to another replaces the stop, so back doesn't walk through every chip you tapped
    if(here.f!==st.f||here.s!==st.s||(here.c||"")!==(st.c||"")||(here.q||"")!==st.q){ st.n=nav.n; nav.stack[nav.n]=st; if(!nav.sheet) try{ history.replaceState(st,""); }catch(e){} }
    return;
  }
  // a sheet that just closed still has its own entry on top: the new screen takes that entry over
  const back=nav.n>0&&nav.stack[nav.n-1], top=nav.sheet; nav.sheet=false;
  try{
    if(back&&navKey(back)===navKey(st)){ nav.n--; nav.skipPop++; history.go(top?-2:-1); return; }
    nav.n++; nav.stack.length=nav.n; st.n=nav.n; nav.stack[nav.n]=st; history[top?"replaceState":"pushState"](st,"",navURL(st));
  }catch(e){}
}
function navStart(was){
  nav.n=was&&was.n||0; nav.stack=[]; nav.stack[nav.n]={...navHere(), n:nav.n};
  try{ if(was&&was.sheet){ nav.skipPop++; history.back(); } else history.replaceState(nav.stack[nav.n],""); }catch(e){}
}
/* the sheets that slide up (Decide, Chef Tools, Add a recipe, Kitchen AI, Add a meal, Use anything up?). Each gets a
   history entry while it's open, so the phone's back button closes the sheet instead of leaving the page or the app.
   The keyboard stays inside an open sheet, and goes back to the button that opened it. */
const SHEETS={usedup:()=>closeUsedUp(),mealpick:()=>closePick(),"ai-sheet":()=>closeAIChat(),"add-sheet":()=>closeAddSheet(),"decide-sheet":()=>closeDecider(),"cheat-sheet":()=>closeCheat(),together:()=>closeTogether(),sendsheet:()=>closeSend(),"label-sheet":()=>closeLabel(),"updates-sheet":()=>closeUpdates()};
const SHEET_STOPS="button,input,select,textarea,a[href]";
function trapSheet(e,box){
  const f=[...box.querySelectorAll(SHEET_STOPS)].filter(x=>!x.disabled&&x.getClientRects().length), at=document.activeElement; if(!f.length) return;
  const a=f[0], z=f[f.length-1], out=!box.contains(at)||at===box, to=e.shiftKey?(out||at===a)&&z:(out||at===z)&&a;
  if(to){ e.preventDefault(); to.focus(); }
}
const openSheet=()=>Object.keys(SHEETS).map(id=>document.getElementById(id)).find(s=>s&&!s.hidden)||null;
function closeSheets(){ for(let i=0,s;i<6&&(s=openSheet());i++) SHEETS[s.id](); }
let sheetOn=null, sheetRet=null; // the open sheet, and what had focus before it
function syncSheet(){
  const s=openSheet(), was=sheetOn, at=document.activeElement; sheetOn=s;
  const bg=document.querySelector(".wrap"), tb=document.getElementById("tbar");
  for(const el of [bg,tb]) if(el){
    if(s){ el.setAttribute("aria-hidden","true"); el.inert=true; }
    else { el.removeAttribute("aria-hidden"); el.inert=false; }
  }
  try{
    if(s&&!nav.sheet){ nav.sheet=true; history.pushState({...navHere(),n:nav.n,sheet:1},""); }
    else if(!s&&nav.sheet){ nav.sheet=false; nav.skipPop++; history.back(); }
  }catch(e){}
  if(s&&s!==was){ if(!was) sheetRet=at; if(!s.contains(at)) try{ s.focus({preventScroll:true}); }catch(e){} }
  else if(!s&&was){ const r=sheetRet; sheetRet=null; if((at===document.body||was.contains(at))&&r&&r.isConnected) try{ r.focus({preventScroll:true}); }catch(e){} }
}
if(window.MutationObserver){ const o=new MutationObserver(syncSheet); for(const id in SHEETS){ const s=document.getElementById(id); if(s) o.observe(s,{attributes:true,attributeFilter:["hidden"]}); } }
/* coming back to a list puts you where you were. The row you opened (or the top row you could see) goes back to the
   same spot on screen, even though the list is redrawn. The browser's own scroll restore is turned off: on Back it
   would jump to the top after we'd already put you in the right place. */
try{ if("scrollRestoration" in history) history.scrollRestoration="manual"; }catch(e){}
const anchorMem={};
let tapEl=null, restoreGen=0;
// any touch, wheel or key means the person is moving on their own, so late corrections stop
["touchstart","wheel","keydown","pointerdown"].forEach(t=>window.addEventListener(t,()=>{ restoreGen++; },{passive:true,capture:true}));
function anchorIn(v,pref){
  const root=document.getElementById(VIEWS[v]); if(!root||root.hidden) return null;
  if(!pref&&window.scrollY<40) return null;
  if(v==="recipes"&&!pref&&plainHome()) return null;
  const H=window.innerHeight, W=window.innerWidth, inView=x=>{ const r=x.getBoundingClientRect(); return r.bottom>0&&r.top<H; };
  let el=pref&&pref.isConnected&&root.contains(pref)&&pref.dataset.id&&inView(pref)?pref:null;
  if(!el){
    if(!root.querySelector("[data-id]")) return null;
    for(const y of [90,150,220,320,H*.5]){ for(const x of [W*.4,W*.25]){ const h=document.elementFromPoint(x,y), c=h&&h.closest&&h.closest("[data-id]"); if(c&&root.contains(c)){ el=c; break; } } if(el) break; }
  }
  if(!el) return null;
  const id=el.dataset.id, all=sameRows(root,id);
  return {id, i:Math.max(0,all.indexOf(el)), top:el.getBoundingClientRect().top, tapped:el===pref};
}
// a recipe can sit in more than one section, so the nth copy on the page is the one to come back to
const sameRows=(root,id)=>[...root.querySelectorAll("[data-id]")].filter(x=>x.dataset.id===id&&!x.closest("details:not([open])"));
function findAnchor(v,a){
  const root=document.getElementById(VIEWS[v]); if(!root) return null;
  const all=sameRows(root,a.id);
  return all[Math.min(a.i,all.length-1)]||null;
}
function restoreAnchor(v,a,mark){
  const el=findAnchor(v,a); if(!el) return false;
  const go=()=>{ const e=el.isConnected?el:findAnchor(v,a); if(!e) return; const d=e.getBoundingClientRect().top-a.top; if(Math.abs(d)>1) window.scrollTo(0,Math.max(0,window.scrollY+d)); };
  go();
  // long lists finish laying out over the next frames, so check again a few times unless the person has started scrolling
  const g=restoreGen, again=()=>{ if(g===restoreGen&&view===v) go(); };
  requestAnimationFrame(()=>{ again(); requestAnimationFrame(again); }); setTimeout(again,150); setTimeout(again,450);
  if(mark&&a.tapped){ const box=el.closest(".item")||el; box.classList.remove("washere"); void box.offsetWidth; box.classList.add("washere"); setTimeout(()=>box.classList.remove("washere"),2400); }
  return true;
}
// redraw the current list without losing your place in it
function keepPlace(fn){
  const a=view!=="detail"&&view!=="cook"?anchorIn(view,null):null, y=window.scrollY;
  fn();
  if(!(a&&restoreAnchor(view,a,false))) window.scrollTo(0,y);
}
// jump to a heading on a page with a sticky bar, without the bar covering it
function jumpTo(el,bar){
  if(!el) return;
  const at=()=>el.getBoundingClientRect().top+window.scrollY-(bar&&!bar.hidden?bar.offsetHeight:0)-8;
  window.scrollTo({top:Math.max(0,at()),behavior:calm()?"auto":"smooth"});
  // sections above the target may only now be drawn and turn out taller or shorter than guessed, so check
  // where it really is a few times, unless the person has started scrolling on their own
  const g=restoreGen, fix=()=>{ if(g!==restoreGen||!el.isConnected) return; const y=Math.max(0,at()); if(Math.abs(y-window.scrollY)>4) window.scrollTo(0,y); };
  for(const ms of [calm()?60:450,calm()?200:750,1100]) setTimeout(fix,ms);
}
window.addEventListener("popstate",e=>{
  const st=e.state;
  if(nav.skipPop){ nav.skipPop--; const here=nav.stack[nav.n]; if(st&&here&&st.n===nav.n) try{ history.replaceState(here,""); }catch(err){} return; }
  if(!st||!st.rb){ // a link to a recipe was tapped or typed while the box was already open
    if(!location.hash) return;
    nav.sheet=false; nav.popping=true; try{ closeSheets(); openLink(); }finally{ nav.popping=false; }
    nav.n++; nav.stack.length=nav.n; nav.stack[nav.n]={...navHere(),n:nav.n}; try{ history.replaceState(nav.stack[nav.n],""); }catch(err){}
    return;
  }
  if(st.sheet){ nav.skipPop++; history.back(); return; } // Forward onto a sheet that's closed: stay on the page
  if(nav.sheet){ nav.sheet=false; closeSheets(); if(st.n===nav.n) return; } // Back with a sheet open closes the sheet
  nav.n=typeof st.n==="number"?st.n:0; nav.stack[nav.n]=st;
  nav.popping=true; try{ goTo(st); }finally{ nav.popping=false; }
});
// put a remembered screen back: for Back and Forward, and after a reload
function goTo(st){
  const r=st.id&&recipeById(st.id);
  if(st.v==="cook"&&r){ if(!cur||cur.id!==r.id) open(r.id); startCook(); }
  else if(st.v==="detail"&&r){
    if(view==="cook"&&cur&&cur.id===r.id) exitCook();
    else if(view!=="detail"&&cur&&cur.id===r.id) show("detail",true);
    else if(!(view==="detail"&&cur&&cur.id===r.id)) open(r.id);
  }
  else if(VIEWS[st.v]&&st.v!=="detail"&&st.v!=="cook"){
    if(!document.getElementById("d-menu").hidden) document.getElementById("d-menu").hidden=true;
    if(view==="cook"){ stayAwake=prevAwake; awakeMsg=""; }
    const sq=typeof st.q==="string"?st.q:"", lists=st.v==="recipes"&&typeof st.f==="string"&&st.f&&(st.f!==filter||(st.s||"")!==sortBy||(st.c||"")!==activeCol||sq!==q);
    if(lists){ clearTimeout(qT); q=sq; document.getElementById("q").value=sq; setList(st.f,st.s,st.c); delete anchorMem.recipes; scrollMem.recipes=0; }
    if(lists&&view==="recipes"){ renderList(); window.scrollTo(0,0); }
    else show(st.v,true);
  }
  else if(!r) show("recipes",true); // that recipe has been deleted since
}
function show(v,keep){
  if(!VIEWS[v]) v=v==="thanksgiving"?"holiday":"recipes"; // an old link to a page that moved or no longer exists
  const prev=view;
  if(prev!==v&&prev!=="cook"){ scrollMem[prev]=window.scrollY; if(prev!=="detail") anchorMem[prev]=anchorIn(prev,tapEl); } // each view remembers where you were
  tapEl=null; if(prev!==v){ hideToast(); document.getElementById("totop").hidden=true; closeSheets(); }
  if(prev==="cook"&&v!=="cook"){ stopRead(); cookPop(false); }
  view=v;
  if(v!=="recipes"&&!document.getElementById("looks").hidden) showLooks(false);
  if(v!=="detail"&&v!=="cook"&&v!=="list"&&v!=="chef"&&stayAwake){ stayAwake=false; awakeMsg=""; if(!activeTimers()) releaseWake(); }
  for(const k in VIEWS) document.getElementById(VIEWS[k]).hidden=(k!==v);
  document.getElementById("top").hidden=(v!=="recipes");
  document.body.classList.toggle("cooking",v==="cook"); document.body.classList.toggle("wide",v==="detail");
  document.body.classList.toggle("onhome",v==="recipes"); document.body.classList.toggle("inlist",v==="recipes"&&tuckedHome());
  const noTabs=v==="cook"||v==="chef"||v==="detail"; document.querySelector(".tabs").hidden=noTabs; document.body.classList.toggle("notabs",noTabs);
  // the tab that stays lit: sub-pages belong to the tab you opened them from
  const tabOf=x=>x==="checklist"||x==="holiday"?"recipes":x==="tips"||x==="tools"||x==="chef"?"guide":x==="swaps"?(swapsBack==="plan"?"plan":"guide"):x;
  const ownerOf=x=>tabOf(x==="staples"?staplesBack:x), owner=ownerOf(v==="detail"?from:v);
  document.querySelectorAll(".tab").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.v===owner)));
  if(v==="detail"){ const c=colOf(activeCol), sec=from==="recipes"&&MEALS.find(m=>m[0]===filter); document.getElementById("back").textContent="← "+(from==="recipes"&&c?c.name:sec?sec[1]:PLACE[from]||"Back"); }
  if(v==="swaps") document.getElementById("s-back").textContent=swapsBack==="detail"&&cur?"← Back to the recipe":"← "+(PLACE[swapsBack]||"Back");
  if(v==="pantry"){ const pb=document.getElementById("p-back"); pb.hidden=!(pantryBack==="detail"&&cur); pb.textContent="← Back to the recipe"; }
  if(v==="staples") document.getElementById("st-back").textContent="← "+(PLACE[staplesBack]||"Shopping list");
  if(v==="tools") document.getElementById("to-back").textContent=toolsBack==="detail"&&cur?"← Back to the recipe":"← "+(PLACE[toolsBack]||"Tips");
  const ve=document.getElementById(VIEWS[v]);
  if(!calm()&&ve.animate) try{ ve.animate([{opacity:.4},{opacity:1}],{duration:180,easing:"ease-out"}); }catch(e){}
  if(v==="recipes") renderList(); else if(v==="list") renderShop(); else if(v==="guide") renderGuide(); else if(v==="tips") renderTips(); else if(v==="pantry") renderPantry(); else if(v==="plan") renderWeek(); else if(v==="cook") renderCook(); else if(v==="detail"){ renderDetail(); togetherBtn(); } else if(v==="swaps") renderSwaps(); else if(v==="checklist") renderChecklist(); else if(v==="staples") renderStaples(); else if(v==="tools") renderTools(); else if(v==="holiday") renderHP(); else if(v==="chef") renderChef();
  badge(); renderTbar();
  const am=keep&&prev!==v&&anchorMem[v];
  if(!(am&&restoreAnchor(v,am,prev==="detail"||prev==="cook"))) window.scrollTo(0,keep?(scrollMem[v]||0):0);
  // a new view gives keyboard and screen-reader focus to its heading, without moving the page
  if(settled&&prev!==v&&v!=="cook"){ const h=v==="recipes"?(inSection()?document.getElementById("sec-name"):document.querySelector("#top h1")):ve.querySelector("h2"); if(h){ h.tabIndex=-1; try{ h.focus({preventScroll:true}); }catch(e){} } }
  navRecord();
}
let toastT=null, toastFn=null;
const calm=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function hideToast(){ clearTimeout(toastT); document.getElementById("toast").hidden=true; toastFn=null; }
function toast(msg,label,fn){
  const el=document.getElementById("toast"), a=document.getElementById("toast-act");
  document.getElementById("toast-msg").textContent=msg; a.hidden=!fn; a.textContent=label||""; toastFn=fn||null;
  el.hidden=false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
  clearTimeout(toastT); toastT=setTimeout(hideToast,fn?5000:2200);
}
/* back to top: on a long page, scrolling back up brings out a button that goes straight to the top.
   It stays out of the way while you scroll down. */
(()=>{
  const b=document.getElementById("totop"); let lastY=window.scrollY, upFor=0, ticking=false, going=false;
  const update=()=>{
    ticking=false; const y=window.scrollY, dy=y-lastY; lastY=y;
    if(going){ if(y<8) going=false; b.hidden=true; return; }
    if(view==="cook"||y<window.innerHeight*1.5){ upFor=0; b.hidden=true; return; }
    if(dy<0){ upFor-=dy; if(upFor>80) b.hidden=false; } else if(dy>0){ upFor=0; b.hidden=true; }
  };
  window.addEventListener("scroll",()=>{ if(!ticking){ ticking=true; requestAnimationFrame(update); } },{passive:true});
  window.addEventListener("touchstart",()=>{ going=false; },{passive:true});
  b.addEventListener("click",()=>{ b.hidden=true; going=true; upFor=0; window.scrollTo({top:0,behavior:calm()?"auto":"smooth"}); });
})();
/* the jump links at the top of a long list light up the part you're in. The one you tapped stays lit until you
   next touch the page, because the last parts of a list can be too short to reach the top of the screen. */
let jumpPin=null, jumpPinGen=0, spyJumps=()=>{}, refreshJumpSpy=()=>{};
(()=>{
  let ticking=false, last=null, jumpBar=null, jumpPairs=null;
  refreshJumpSpy=()=>{
    last=null;
    jumpBar=document.querySelector("#list .jumps");
    jumpPairs=null;
  };
  spyJumps=()=>{
    ticking=false;
    if(view!=="recipes"||!jumpBar||!jumpBar.isConnected) return;
    if(!jumpPairs) jumpPairs=[...jumpBar.querySelectorAll("[data-jump]")].map(b=>[b,document.getElementById(b.dataset.jump)]).filter(p=>p[1]);
    let now=null;
    if(jumpPin&&jumpPin.isConnected&&jumpPinGen===restoreGen) now=jumpPin;
    else {
      jumpPin=null; const edge=jumpBar.getBoundingClientRect().bottom+12;
      for(let i=0;i<jumpPairs.length;i++) if(jumpPairs[i][1].getBoundingClientRect().top<=edge) now=jumpPairs[i][0];
    }
    if(now===last) return;
    if(last) last.removeAttribute("aria-current");
    last=now;
    if(now){ now.setAttribute("aria-current","true"); jumpBar.scrollTo({left:now.offsetLeft-(jumpBar.clientWidth-now.offsetWidth)/2}); }
  };
  window.addEventListener("scroll",()=>{ if(!ticking&&view==="recipes"&&jumpBar){ ticking=true; requestAnimationFrame(spyJumps); } },{passive:true});
})();
function setDTab(t,scroll){
  dTab=t==="about"?"about":"cook";
  document.getElementById("d-cookpane").hidden=dTab!=="cook"; document.getElementById("d-aboutpane").hidden=dTab!=="about";
  document.querySelectorAll(".dtab").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.dtab===dTab)));
  if(scroll){ const t=document.querySelector(".dtabs"), y=t.getBoundingClientRect().top+window.scrollY-document.querySelector(".dtop").offsetHeight-8; if(window.scrollY>y) window.scrollTo(0,y); }
}
let dTab="cook";
function open(id,el){
  tapEl=el||null; // the row that was tapped, so Back can bring it back to the same spot
  if(view==="pantry") pantryBack="recipes";
  if(view!=="detail"&&view!=="cook"){ from=view; scrollMem[view]=window.scrollY; }
  if(view==="cook"){ stayAwake=prevAwake; awakeMsg=""; }
  const next=recipeById(id); if(!next) return;
  cur=next; serv=servs[id]?Math.min(maxServ(cur),servs[id]):cur.base; noteRecent(id);
  document.getElementById("d-share-msg").hidden=true; document.getElementById("d-share-fb").hidden=true; document.getElementById("d-photo-msg").hidden=true;
  document.getElementById("d-menu").hidden=true; document.getElementById("d-more").setAttribute("aria-expanded","false");
  setDTab("cook");
  show("detail");
  navRecord();
}

// servings changed on a recipe stay changed for this cook: Back or a timer must not shrink the amounts halfway through
function setServ(n,pan){ serv=n; if(pan) panPick[cur.id]=pan.n; else delete panPick[cur.id]; if(n===cur.base) delete servs[cur.id]; else servs[cur.id]=n; saveLocal(); renderDetail(); }

/* timers, alarm and screen wake */
let actx=null, wake=null, tbarSig=null, _lastTbarH=-1, _lastTbarPad=null;
function beep(){
  try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==="suspended") actx.resume();
    [0,.35,.7].forEach(d=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.2,actx.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+d+.3);o.start(actx.currentTime+d);o.stop(actx.currentTime+d+.3);});
  }catch(e){}
  try{ if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)) navigator.vibrate([300,150,300]); }catch(e){}
}
async function keepAwake(){
  try{ if(!wake&&navigator.wakeLock){ wake=await navigator.wakeLock.request("screen"); wake.addEventListener&&wake.addEventListener("release",()=>{wake=null;}); } }catch(e){}
  return !!wake;
}
function releaseWake(){ if(wake){ try{wake.release();}catch(e){} wake=null; } }
const activeTimers=()=>Object.values(timers).some(T=>T.running||T.ringing);
// a timer paused from the bar keeps its place there (T.held): a timer you made yourself has nowhere else to start it again
function renderTbar(){
  const bar=document.getElementById("tbar");
  const hideKey=view==="cook"&&cur?cur.id+"s"+cookStep:null;
  const list=Object.entries(timers).filter(([k,T])=>(T.running||T.ringing||T.held)&&!(view==="detail"&&cur&&T.rid===cur.id)&&k!==hideKey);
  const sig=list.map(([k,T])=>k+(T.ringing?"!":T.running?"":"-")).join("|");
  const pctOf=T=>T.ringing?100:T.total?Math.min(100,Math.max(0,Math.round((1-T.left/T.total)*100))):0;
  if(sig!==tbarSig){
    tbarSig=sig;
    bar.hidden=!list.length; document.body.classList.toggle("tbar-on",list.length>0);
    bar.innerHTML=list.map(([k,T])=>{
      const pct=pctOf(T);
      const btns=T.ringing
        ?`<span class="tbs"><button class="tb alt" data-tplus="${k}" aria-label="Add one minute">+1m</button><button class="tb" data-t="${k}">Stop</button></span>`
        :`<span class="tbs">${T.running?`<button class="tb alt" data-tplus="${k}" aria-label="Add one minute">+1m</button>`:""}<button class="tb${T.running?" alt":""}" data-t="${k}" aria-label="${T.running?"Pause":"Resume"} timer">${T.running?"Pause":"Resume"}</button><button class="tb alt tb-x" data-tkill="${k}" aria-label="Dismiss timer">✕</button></span>`;
      if(T.custom){
        return `<div class="ti${T.ringing?" ringing":""}"><button class="tl" data-tjump="${k}">⏱ ${esc(T.label||"Kitchen timer")}<small>Custom timer</small></button><span class="clock" data-tk="${k}">${T.ringing?"Done":clock(T.left)}</span>${btns}<span class="tprog" aria-hidden="true"><i data-tp="${k}" style="width:${pct}%"></i></span></div>`;
      }
      const r=recipeById(T.rid); if(!r) return "";
      const st=r.steps[T.step];
      return `<div class="ti${T.ringing?" ringing":""}"><button class="tl" data-tjump="${k}">${ICONS[r.id]||""} ${esc(st?st[0]:"Timer")}<small>${esc(r.title)}</small></button><span class="clock" data-tk="${k}">${T.ringing?"Done":clock(T.left)}</span>${btns}<span class="tprog" aria-hidden="true"><i data-tp="${k}" style="width:${pct}%"></i></span></div>`;
    }).join("");
  } else if(list.length) {
    bar.querySelectorAll(".clock").forEach(c=>{ const T=timers[c.dataset.tk]; if(T&&!T.ringing) c.textContent=clock(T.left); });
    bar.querySelectorAll("[data-tp]").forEach(el=>{ const T=timers[el.dataset.tp]; if(T) el.style.width=pctOf(T)+"%"; });
  }
  const h=bar.hidden?0:bar.offsetHeight;
  if(h!==_lastTbarH){ _lastTbarH=h; document.documentElement.style.setProperty("--tbar-h",h+"px"); }
  const pad=(view==="cook"&&h)?(h+12)+"px":"";
  if(pad!==_lastTbarPad){ _lastTbarPad=pad; document.body.style.paddingTop=pad; }
}
function refreshTimers(full){
  if(full){ if(view==="detail"&&cur) renderDetail(); else if(view==="cook"&&cur) renderCook(); }
  else for(const k in timers) for(const pre of ["t-","ck-"]){ const el=document.getElementById(pre+k), c=el&&el.querySelector(".clock"); if(c) c.textContent=clock(timers[k].left); }
  renderTbar();
}
function tick(){
  let change=false, done=false; const now=Date.now();
  for(const k in timers){ const T=timers[k];
    if(T.running){ const left=Math.max(0,Math.ceil((T.end-now)/1000));
      if(left!==T.left){ T.left=left; change=true; }
      if(left<=0){ T.running=false; T.ringing=true; done=true; beep(); }
    } else if(T.ringing && now%3000<1000) beep();
  }
  if(done){ cooked(); refreshTimers(true); announceDone(); } else if(change) refreshTimers(false);
  const active=activeTimers();
  if(!active&&!stayAwake) releaseWake();
  return active;
}
function announceDone(){
  const el=document.getElementById("sr-alert"); if(!el) return;
  const names=Object.values(timers).filter(T=>T.ringing).map(T=>{ if(T.custom) return T.label||"Kitchen timer"; const r=recipeById(T.rid), st=r&&typeof T.step==="number"&&r.steps[T.step]; return st?st[0]:(typeof T.step==="string"?T.step:"a step"); });
  el.textContent=""; setTimeout(()=>{ el.textContent="Timer done: "+(names.join(", ")||"a step"); },50);
}
document.addEventListener("change",e=>{
  const t=e.target.closest&&e.target.closest("input[data-tool]"); if(!t) return;
  if(t.checked) toolHave.add(t.dataset.tool); else toolHave.delete(t.dataset.tool);
  saveTools(); const y=window.scrollY; renderTools(); window.scrollTo(0,y);
  const el=document.querySelector(`input[data-tool="${t.dataset.tool}"]`); if(el) try{ el.focus({preventScroll:true}); }catch(err){}
});
setInterval(tick,1000);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) return; const active=tick(); if(active||stayAwake) keepAwake(); });

document.addEventListener("click",e=>{
  { const m=document.getElementById("d-menu"); if(m&&!m.hidden&&(!e.target.closest(".dmore")||e.target.closest(".dmenu button"))){ m.hidden=true; document.getElementById("d-more").setAttribute("aria-expanded","false"); } }
  const b=e.target.closest("button"); if(!b) return;
  if(b.id==="toast-act"){ const f=toastFn; hideToast(); f&&f(); }
  else if(b.dataset.uu!==undefined){ if(!uu) return; const k=b.dataset.uu; if(uu.sel.has(k)) uu.sel.delete(k); else uu.sel.add(k); b.setAttribute("aria-pressed",String(uu.sel.has(k))); document.getElementById("uu-done").textContent=uuLabel(); }
  else if(b.id==="uu-done") applyUsedUp();
  else if(b.id==="uu-skip") closeUsedUp();
  else if(b.dataset.pick) openPick(b.dataset.pick);
  else if(b.dataset.rate) rateIt(b.dataset.rate);
  else if(b.dataset.hgx!==undefined) closeHowgo();
  else if(b.dataset.mp) pickMeal(b.dataset.mp);
  else if(b.id==="mp-close") closePick();
  else if(b.id==="tn-more"){ tonightOff+=tonightN(); renderTonight(); const m=document.getElementById("tn-more"); if(m) try{ m.focus({preventScroll:true}); }catch(err){} }
  else if(b.dataset.ckf){ ckFilter=b.dataset.ckf; renderChecklist(); }
  else if(b.id==="t-lite"){ lite=!lite; b.setAttribute("aria-pressed",String(lite)); document.getElementById("lite-note").hidden=!lite; renderList(); showNarrowed(); }
  else if(b.dataset.v==="swaps"){ if(view!=="swaps") swapsBack=view; show("swaps"); const d=b.dataset.open&&document.getElementById("sw-"+b.dataset.open); if(d){ d.open=true; d.scrollIntoView({block:"start"}); } }
  else if(b.id==="s-back") show(swapsBack==="detail"&&cur?"detail":(swapsBack||"guide"),true);
  else if(b.dataset.v==="tools"){ if(view!=="tools") toolsBack=view; show("tools"); }
  else if(b.id==="to-back") show(toolsBack==="detail"&&cur?"detail":(toolsBack||"tips"),true);
  else if(b.id==="to-miss"){ toolsMissingOnly=!toolsMissingOnly; renderTools(); }
  else if(b.dataset.v==="pantry"){ pantryBack=view==="detail"&&from!=="pantry"?"detail":"recipes"; document.getElementById("p-q").value=""; show("pantry"); }
  else if(b.dataset.v==="staples"){ if(view!=="staples"&&view!=="detail"&&view!=="cook") staplesBack=view; show("staples"); }
  else if(b.id==="st-back") show(staplesBack||"list",true);
  else if(b.id==="st-brands"){ show("guide"); const bx=document.getElementById("brandbox"); if(bx) bx.scrollIntoView({block:"start"}); }
  else if(b.dataset.stap!==undefined){
    // a staple goes on the shopping list as one of our own items; a homemade one adds its recipe, so the list has what a batch needs
    const s=ST_KEY[b.dataset.stap]; if(!s) return; const k=s.k, kept=document.activeElement===b;
    if(s.id){ toggleCart(s.id); badge(); }
    else if(onListAsItem(s)){ const gone=extras.filter(x=>stapleOf(x.txt)===s); extras=extras.filter(x=>!gone.includes(x)); for(const x of gone) delete got["x:"+x.id]; save(); }
    else { extras.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),txt:s.n}); save(); }
    renderStaples();
    // the row is redrawn, so keyboard focus goes back to the same button
    const nb=kept&&[...document.querySelectorAll("[data-stap]")].find(x=>x.dataset.stap===k); if(nb) try{ nb.focus({preventScroll:true}); }catch(err){} }
  else if(b.id==="g-edit"){ goalEdit=true; goalMsg=""; renderGoal(); const i=document.getElementById("g-cal"); if(i) i.focus(); }
  else if(b.id==="g-cancel"){ goalEdit=false; renderGoal(); }
  else if(b.id==="g-clear"){ me={...me,goal:0,pgoal:0}; goalEdit=false; goalMsg=""; saveMe(); renderWeek(); }
  else if(b.dataset.clearSearch){ const inp=document.getElementById(b.dataset.clearSearch); if(inp){ inp.value=""; inp.dispatchEvent(new Event("input",{bubbles:true})); inp.focus(); } }
  else if(b.classList.contains("tab")&&b.dataset.v===view){ if(view==="recipes"&&tuckedHome()) leaveSection(); else window.scrollTo({top:0,behavior:calm()?"auto":"smooth"}); }
  else if(b.id==="season") seasonGo(b.dataset.season);
  else if(b.id==="sec-back") leaveSection();
  else if(b.id==="sp-shuffle"){ spotOff++; renderSpotlight(); }
  else if(b.dataset.col){ setList("all","",b.dataset.col); renderList(); window.scrollTo(0,0); navRecord(); }
  else if(b.dataset.updates){ openUpdates(b.dataset.updates==="new"); }
  else if(b.id==="up-close"||b.id==="up-ok"){ closeUpdates(); }
  else if(b.id==="up-all"){ openUpdates(false); }
  else if(b.id==="home-decide") openDecider();
  else if(b.id==="home-cheat"||b.id==="d-cheat"||b.id==="c-cheat") openCheat();
  else if(b.id==="ch-close") closeCheat();
  else if(b.dataset.chtab){ chTab=b.dataset.chtab; renderCheat(); }
  else if(b.id==="ch-unit-tog"){ me={...me,unit:me.unit==="metric"?"us":"metric"}; saveMe(); renderCheat(); if(view==="detail") renderDetail(); else if(view==="cook") renderCook(); }
  else if(b.id==="dc-close") closeDecider();
  else if(b.id==="dc-spin") spinDecider();
  else if(b.id==="dc-more"){ dcSpinPick=null; dcOff++; renderDecider(); }
  else if(b.dataset.dcvibe){ dcVibe=b.dataset.dcvibe; dcOff=0; dcSpinPick=null; renderDecider(); }
  else if(b.dataset.dcmain){ dcMain=b.dataset.dcmain; dcOff=0; dcSpinPick=null; renderDecider(); }
  else if(b.dataset.dcopen){ const id=b.dataset.dcopen; closeDecider(); open(id); }
  else if(b.dataset.dcplan){ const id=b.dataset.dcplan, tk=dkey(new Date()); const list=week[tk]=week[tk]||[];
    if(list.includes(id)){ week[tk]=list.filter(x=>x!==id); if(!week[tk].length) delete week[tk]; toast("Removed from today's plan"); }
    else { list.push(id); toast("Planned "+titleOf(id)+" for today!","See week",()=>{ closeDecider(); show("plan"); }); }
    save(); renderDecider(); if(view==="recipes") renderToday(); }
  else if(b.dataset.dcfav){ const id=b.dataset.dcfav; toggleFav(id); renderDecider(); toast(fav.includes(id)?"Saved to favorites":"Removed from favorites"); }
  else if(b.id==="dc-pantry"){ closeDecider(); show("pantry"); }
  else if(b.dataset.roll){ shuffleDay(b.dataset.roll); }
  else if(b.dataset.jump){ jumpPin=b; jumpPinGen=restoreGen; jumpTo(document.getElementById(b.dataset.jump),b.closest(".jumps")); spyJumps(); }
  else if(b.dataset.f){ activeCol=""; filter=b.dataset.f; document.querySelectorAll(".filter[data-f]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.f===filter))); renderList();
    const c=document.getElementById("f-"+filter); c&&c.scrollIntoView({block:"nearest",inline:"center"});
    window.scrollTo(0,0); navRecord(); }
  else if(b.id==="t-fav"){ favOnly=!favOnly; b.setAttribute("aria-pressed",String(favOnly)); renderList(); showNarrowed(); }
  else if(b.id==="t-quick"){ quick=!quick; b.setAttribute("aria-pressed",String(quick)); renderList(); showNarrowed(); }
  else if(b.id==="t-prep"){ prepOnly=!prepOnly; b.setAttribute("aria-pressed",String(prepOnly)); renderList(); showNarrowed(); }
  else if(b.id==="t-meatless"){ meatlessOnly=!meatlessOnly; b.setAttribute("aria-pressed",String(meatlessOnly)); renderList(); showNarrowed(); }
  else if(b.id==="p-meatless"){ pMeatless=!pMeatless; b.setAttribute("aria-pressed",String(pMeatless)); renderPantryResults(); }
  else if(b.dataset.gotit!==undefined){
    // marking an ingredient as at home from a recipe, the same as ticking it in What can I make?
    const k=b.dataset.gotit, prev=new Set(have), prevAt=clone(haveAt), was=haveInit, kept=document.activeElement===b;
    const li=b.closest("li"), ul=li&&li.parentElement, idx=ul?[...ul.children].indexOf(li):-1, uid=ul&&ul.id;
    startHave(); addHave(k); save(); badge(); rerenderHave();
    const nl=kept&&uid&&document.getElementById(uid), inp=nl&&nl.children[idx]&&nl.children[idx].querySelector("input"); if(inp) try{ inp.focus({preventScroll:true}); }catch(err){}
    toast(`Marked ${nice(k)} as at home`,"Undo",()=>{ have=prev; haveAt=prevAt; haveInit=was; save(); badge(); rerenderHave(); }); }
  else if(b.dataset.pbuy!==undefined){
    const k=b.dataset.pbuy, txt=cap(nice(k)), target=stNorm(nice(k)), gone=extras.filter(x=>stNorm(x.txt)===target||extraKey(x)===k);
    if(gone.length){
      extras=extras.filter(x=>!gone.includes(x)); for(const x of gone) delete got["x:"+x.id];
      save(); badge(); renderPantryResults(); toast(`Removed ${nice(k)} from shopping list`);
    } else {
      extras.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),txt});
      save(); badge(); renderPantryResults(); toast(`Added ${nice(k)} to shopping list`,"View list",()=>show("list"));
    }
  }
  else if(b.dataset.buyone!==undefined){
    const k=b.dataset.buyone, txt=cap(nice(k));
    if(cur&&inPlan(cur.id)){ toast(`${txt} is already on the list with this recipe`,"View list",()=>show("list")); }
    else {
      const target=stNorm(nice(k)), gone=extras.filter(x=>stNorm(x.txt)===target||extraKey(x)===k);
      if(gone.length){
        extras=extras.filter(x=>!gone.includes(x)); for(const x of gone) delete got["x:"+x.id];
        save(); badge(); renderDetail(); toast(`Removed ${nice(k)} from shopping list`);
      } else {
        extras.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),txt});
        save(); badge(); renderDetail(); toast(`Added ${nice(k)} to shopping list`,"View list",()=>show("list"));
      }
    }
  }
  else if(b.dataset.scale!==undefined){
    if(cur) setServ(Math.max(1,Math.min(maxServ(cur),+b.dataset.scale||cur.base)));
  }
  else if(b.id==="d-unit"){
    me={...me,unit:me.unit==="metric"?"us":"metric"}; saveMe();
    if(view==="detail") renderDetail(); else if(view==="cook") renderCook();
    toast(me.unit==="metric"?"Switched to Metric (g, ml, °C)":"Switched to US (cups, oz, °F)");
  }
  else if(b.id==="c-read") toggleReadStep();
  else if(b.id==="d-needcart"){ const id=cur.id; startHave(); save(); if(!inPlan(id)) toggleCart(id,serv); renderDetail(); badge();
    toast("Added what's missing to the shopping list","View list",()=>show("list")); }
  else if(b.id==="p-back") show(pantryBack==="detail"&&cur?"detail":"recipes",true);
  else if(b.dataset.have!==undefined){ const k=b.dataset.have; if(have.has(k)) dropHave(k); else addHave(k); save(); badge(); b.setAttribute("aria-pressed",String(have.has(k))); renderPantryZones(); renderUrgentBanner(); renderPantryResults(); if(pZone==="__have") filterChips(); }
  else if(b.dataset.pzone!==undefined){ pZone=b.dataset.pzone; document.getElementById("p-q").value=""; renderPantryZones(); renderUrgentBanner(); filterChips(); const ac=document.querySelector('#p-zones [aria-pressed="true"]'); ac&&ac.scrollIntoView({block:"nearest",inline:"center"}); }
  else if(b.dataset.pfocus!==undefined){ pFocus=b.dataset.pfocus; renderPantryResults(); jumpTo(document.getElementById("p-results-sec"),document.getElementById("p-sum")); }
  else if(b.id==="p-focus-clr"){ pFocus=""; renderPantryResults(); }
  else if(b.dataset.fadj!==undefined){ adjustFresh(b.dataset.fadj,+b.dataset.fdelta||0); save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness(); renderPantryResults(); }
  else if(b.dataset.ffresh!==undefined){ const k=b.dataset.ffresh;
    if(k.startsWith("c:")){ const x=customFresh.find(c=>c.id===k.slice(2)); if(x){ x.t=Date.now(); delete x.f; save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness(); toast(`Marked ${x.name} fresh today`); } }
    else if(have.has(k)){ haveAt[k]={t:Date.now()}; save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness(); renderPantryResults(); toast(`Marked ${nice(k)} fresh today`); } }
  else if(b.dataset.ffreeze!==undefined){ const k=b.dataset.ffreeze;
    const nm=k.startsWith("c:")?(customFresh.find(c=>c.id===k.slice(2))||{}).name:nice(k);
    if(nm&&(k.startsWith("c:")||have.has(k))){ const fr=toggleFreeze(k); save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness(); renderPantryResults(); toast(fr?`Marked ${nm} as frozen`:`Moved ${nm} back to fridge`); } }
  else if(b.dataset.fused!==undefined){ const k=b.dataset.fused;
    if(k.startsWith("c:")){
      const id=k.slice(2), x=customFresh.find(c=>c.id===id);
      if(x){ const prevC=clone(customFresh); customFresh=customFresh.filter(c=>c.id!==id); save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness(); toast(`Removed ${x.name}`,"Undo",()=>{ customFresh=prevC; save(); badge(); if(view==="pantry"){ renderPantryZones(); renderUrgentBanner(); renderFreshness(); } }); }
    } else if(have.has(k)){ const prev=new Set(have), prevAt=clone(haveAt); dropHave(k); save(); badge(); renderPantry(); toast(`Removed ${nice(k)} from pantry`,"Undo",()=>{ have=prev; haveAt=prevAt; save(); badge(); if(view==="pantry") renderPantry(); }); } }
  else if(b.id==="p-basics"){ const prev=new Set(have), prevAt=clone(haveAt), bp=basicsForProfile(), add=bp.filter(k=>!have.has(k)); bp.forEach(k=>addHave(k)); save(); badge(); renderPantry();
    if(add.length) toast(`Ticked ${add.length} ${add.length>1?"basics":"basic"}`,"Undo",()=>{ have=prev; haveAt=prevAt; save(); badge(); if(view==="pantry") renderPantry(); });
    else toast("All the basics are already ticked"); }
  else if(b.id==="p-clear"){ if(!have.size) return; const prev=new Set(have), prevAt=clone(haveAt); have.clear(); haveAt={}; pFocus=""; if(pZone==="__have") pZone="all"; save(); badge(); renderPantry(); toast("Cleared everything you ticked","Undo",()=>{ have=prev; haveAt=prevAt; save(); badge(); if(view==="pantry") renderPantry(); }); }
  else if(b.dataset.pjump) jumpTo(document.getElementById(b.dataset.pjump),document.getElementById("p-sum"));
  else if(b.id==="d-cook") startCook();
  else if(b.id==="d-restart"){
    // clears this recipe's ticks and rewinds its paused timers; a timer that's still counting is left alone
    const r=cur, keys=[...r.steps.map((_,i)=>r.id+"s"+i),...r.ings.map(g=>r.id+g[0])].filter(k=>checked[k]);
    const tms=Object.entries(timers).filter(([,T])=>T.rid===r.id&&!T.running&&!T.ringing&&T.left!==T.total).map(([k,T])=>[k,T.left]);
    keys.forEach(k=>{ delete checked[k]; }); tms.forEach(([k])=>{ timers[k].left=timers[k].total; });
    cooked(); renderDetail();
    toast("Cleared the ticks on this recipe","Undo",()=>{
      keys.forEach(k=>{ checked[k]=true; }); tms.forEach(([k,l])=>{ const T=timers[k]; if(T&&!T.running&&!T.ringing) T.left=l; });
      cooked(); if(view==="detail"&&cur&&cur.id===r.id) renderDetail(); });
  }
  else if(b.id==="c-exit"||b.id==="c-exit2") exitCook();
  else if(b.id==="c-prev") cookGo(-1);
  else if(b.id==="c-next") cookGo(1);
  else if(b.id==="c-made"||b.id==="d-made"){
    const prevCount=RECIPES.filter(shown).filter(madeIt).length, prevRk=chefRankOf(prevCount);
    const list=made[cur.id]||[], last=list[list.length-1], undoing=!!last&&new Date(last).toDateString()===new Date().toDateString();
    if(undoing) list.pop(); else list.push(Date.now());
    if(list.length) made[cur.id]=list.slice(-20); else delete made[cur.id];
    // a fresh "How did it go?" each time; undoing hides it but leaves any rating as it was
    howgo=undoing?null:{id:cur.id,line:""};
    // cooking mode redraws the button, so focus goes to the new one (and "Use anything up?" returns there), not the top of the page
    save(); if(b.id==="c-made"){ renderCook(); const c=document.getElementById("c-made"); if(c) try{ c.focus({preventScroll:true}); }catch(e){} } else { renderMine(); if(howgo) document.getElementById("d-howgo").scrollIntoView({block:"nearest",behavior:calm()?"auto":"smooth"}); }
    if(!undoing){
      celebrateCook();
      const newCount=RECIPES.filter(shown).filter(madeIt).length, newRk=chefRankOf(newCount);
      if(newRk[0]>prevRk[0]) toast(`🎉 Rank up! You're now a ${newRk[1]} ${newRk[2]}!`,"Passport",()=>show("checklist"));
      offerUsedUp(cur);
    }
  }
  else if(b.dataset.tjump){ const T=timers[b.dataset.tjump]; if(!T||T.custom) return; if(view==="cook"&&cur&&T.rid===cur.id){ stopRead(); cookStep=T.step; renderCook(); window.scrollTo(0,0); } else open(T.rid); }
  else if(b.dataset.unplan){ const [k,j]=b.dataset.unplan.split("|"); if(week[k]){ week[k].splice(+j,1); if(!week[k].length) delete week[k]; } save(); renderWeek(); }
  else if(b.id==="w-shop") weekToList();
  else if(b.id==="w-fill") fillWeek();
  else if(b.id==="w-refill") refillWeek();
  else if(b.id==="w-clear"){
    if(!Object.keys(week).length){ toast("The week is already empty"); return; }
    const prev=clone(week); week={}; save(); renderWeek();
    toast("Cleared the week","Undo",()=>{ for(const k in prev) week[k]=[...new Set([...(week[k]||[]),...prev[k]])]; save(); if(view==="plan") renderWeek(); }); }
  else if(b.dataset.bdel){ const x=brands[+b.dataset.bdel]; if(!x) return; brands=brands.filter(y=>y!==x); save(); renderBrands();
    toast("Removed "+x.i+" · "+x.b,"Undo",()=>{ if(!brands.includes(x)) brands.push(x); save(); if(view==="guide") renderBrands(); }); }
  else if(b.dataset.badd){ const s=SUG_ALL[+b.dataset.badd]; if(s){ addBrand(s[0],s[1]); save(); renderBrands(); } }
  else if(b.id==="b-addall"){ SUG_ALL.filter(s=>!s[2].startsWith(CHK)).forEach(s=>addBrand(s[0],s[1])); save(); renderBrands(); }
  else if(b.dataset.bcart){ const x=brands[+b.dataset.bcart]; if(!x) return; const t=brandTxt(x);
    if(brandOn(x)){ const gone=extras.filter(e=>e.txt===t); extras=extras.filter(e=>e.txt!==t); for(const e of gone) delete got["x:"+e.id]; save(); renderBrands(); badge(); toast("Taken off the shopping list"); }
    else { extras.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),txt:t}); save(); renderBrands(); badge(); toast("Added "+x.i+" to the shopping list","View list",()=>show("list")); } }
  else if(b.dataset.bre){ const x=brands[+b.dataset.bre]; if(x){ x.t=Date.now(); save(); renderBrands(); } }
  else if(b.id==="surprise") surprise();
  else if(b.dataset.xdel){ const id=b.dataset.xdel; extras=extras.filter(x=>x.id!==id); delete got["x:"+id]; save(); renderShop(); }
  else if(b.id==="show-all") showEverything();
  else if(b.id==="d-share") shareRecipe();
  else if(b.id==="d-link") copyRecipeLink();
  else if(b.id==="d-print"||b.id==="cc-print") window.print();
  else if(b.dataset.cclang){ chefLang=b.dataset.cclang; renderChef(); }
  else if(b.id==="cc-share") shareChefCard();
  else if(b.id==="cc-awake"){
    if(stayAwake){ stayAwake=false; awakeMsg=""; if(!activeTimers()) releaseWake(); renderChef(); }
    else { stayAwake=true; renderChef(); keepAwake().then(ok=>{ if(!ok){ stayAwake=false; toast("Your phone didn't allow this here. Turning off Auto-Lock does the same thing."); } if(view==="chef") renderChef(); }); }
  }
  else if(b.dataset.hgphoto!==undefined){ document.getElementById("d-photo-in").click(); }
  else if(b.id==="d-photo-del"){ const id=cur.id, prev=photos[id]; delete photos[id]; if(photoURLs[id]){ try{ URL.revokeObjectURL(photoURLs[id].u); }catch(e){} delete photoURLs[id]; } savePhotos(); renderDetail();
    toast("Photo removed","Undo",()=>{ photos[id]=prev; if(!savePhotos()) delete photos[id]; if(view==="detail"&&cur&&cur.id===id) renderDetail(); }); }
  else if(b.dataset.restore){ setHidden(b.dataset.restore,false); renderList(); }
  else if(b.dataset.dtab){ setDTab(b.dataset.dtab,true); }
  else if(b.id==="d-more"){ const m=document.getElementById("d-menu"), o=m.hidden; m.hidden=!o; b.setAttribute("aria-expanded",String(o)); if(o){ const f=m.querySelector("select, button:not([hidden])"); if(f) f.focus(); } }
  else if(b.id==="d-photo-pick"){ document.getElementById("d-menu").hidden=true; const m=document.getElementById("d-more"); m.setAttribute("aria-expanded","false"); m.focus(); document.getElementById("d-photo-in").click(); }
  else if(b.id==="d-hide"){
    document.getElementById("d-menu").hidden=true; document.getElementById("d-more").setAttribute("aria-expanded","false");
    if(hidden.includes(cur.id)){ setHidden(cur.id,false); renderDetail(); toast("Back in our box"); }
    else {
      // removing takes it off the list and the week too, so Undo puts all of that back
      const id=cur.id, t=cur.title, onList=plan.find(p=>p.id===id), days=Object.keys(week).map(k=>[k,week[k].filter(x=>x===id).length]).filter(([,n])=>n);
      setHidden(id,true); show(from==="detail"||from==="cook"?"recipes":from,true);
      toast("Removed "+t,"Undo",()=>{ setHidden(id,false);
        if(onList&&!inPlan(id)) plan.push(onList);
        for(const [k,n] of days) for(let i=0;i<n;i++) (week[k]=week[k]||[]).push(id);
        save(); badge(); if(view==="recipes") renderList(); else if(view==="plan") renderWeek(); else if(view==="list") renderShop(); });
    }
  }
  else if(b.dataset.v) show(b.dataset.v,b.classList.contains("tab")||!!b.dataset.keep); // tabs and Back links return to where you were
  else if(b.dataset.id) open(b.dataset.id,b);
  else if(b.id==="back") show(from,true);
  else if(b.dataset.fav){ const id=b.dataset.fav; toggleFav(id); const on=fav.includes(id);
    // with ★ Favorites on, an unstarred recipe leaves the list; otherwise the star just flips where it is
    if(favOnly&&view==="recipes") keepPlace(renderList);
    else document.querySelectorAll(".mini.star[data-fav]").forEach(x=>{ if(x.dataset.fav!==id) return; x.classList.toggle("on",on); x.setAttribute("aria-pressed",String(on)); x.setAttribute("aria-label",(on?"Remove from favorites":"Add to favorites")+": "+titleOf(id)); });
    toast(on?"Saved to favorites":"Removed from favorites"); }
  else if(b.dataset.cart){ const id=b.dataset.cart, was=plan.find(p=>p.id===id), ticks=clone(got); toggleCart(id,+b.dataset.serv||0); syncCarts();
    if(was) toast("Taken off the shopping list","Undo",()=>{ if(!inPlan(id)){ plan.push(was); got={...ticks,...got}; save(); syncCarts(); } });
    else toast("Added to the shopping list","View list",()=>show("list")); }
  else if(b.id==="d-fav"){ toggleFav(cur.id); renderDetail(); toast(fav.includes(cur.id)?"Saved to favorites":"Removed from favorites"); }
  else if(b.id==="d-plan"){ const id=cur.id, was=plan.find(p=>p.id===id), ticks=clone(got); toggleCart(id,serv); renderDetail(); badge();
    if(inPlan(id)) toast("Added to the shopping list","View list",()=>show("list"));
    else toast("Taken off the shopping list","Undo",()=>{ if(!inPlan(id)){ plan.push(was); got={...ticks,...got}; save(); badge(); if(view==="detail"&&cur&&cur.id===id) renderDetail(); } }); }
  else if(b.id==="d-awake"){
    if(stayAwake){ stayAwake=false; awakeMsg=""; if(!activeTimers()) releaseWake(); renderDetail(); }
    else { stayAwake=true; awakeMsg=""; renderDetail();
      keepAwake().then(ok=>{ if(!ok){ stayAwake=false; awakeMsg="Your phone didn't allow this here. Turning off Auto-Lock in your phone's settings while you cook does the same thing."; } if(view==="detail") renderDetail(); }); }
  }
  else if(b.dataset.ps){ const p=plan.find(x=>x.id===b.dataset.ps); if(p){ p.serv=Math.min(planMax(recipeById(p.id)),Math.max(1,p.serv+Number(b.dataset.delta))); save(); renderShop(); } }
  else if(b.id==="l-hide"){ hideTicked=!hideTicked; updPutAway(); }
  else if(b.id==="l-awake"){
    if(stayAwake){ stayAwake=false; awakeMsg=""; if(!activeTimers()) releaseWake(); updPutAway(); }
    else { stayAwake=true; updPutAway(); keepAwake().then(ok=>{ if(!ok){ stayAwake=false; toast("Your phone didn't allow this here. Turning off Auto-Lock in your phone's settings does the same thing.","OK",()=>{}); } updPutAway(); }); } }
  else if(b.id==="l-copy") copyList();
  else if(b.id==="pa-checked") putAway(false);
  else if(b.id==="pa-all") putAway(true);
  else if(b.id==="l-clear"){ const prev={plan,got,extras}; plan=[]; got={}; extras=[]; save(); badge(); renderShop();
    toast("Cleared the shopping list","Undo",()=>{ plan=[...prev.plan,...plan.filter(p=>!prev.plan.some(x=>x.id===p.id))]; got={...prev.got,...got}; extras=[...prev.extras,...extras]; save(); badge(); if(view==="list") renderShop(); }); }
  else if(b.dataset.opt!==undefined&&cur&&optGroupsOf(cur).length){ setOpt(cur,b.dataset.opt,b.dataset.optg); }
  else if(b.dataset.pan!==undefined&&cur&&cur.pans){ const p=cur.pans[+b.dataset.pan]; if(p) setServ(Math.min(maxServ(cur),Math.max(1,panServ(cur,p))),p); }
  else if(b.id==="minus"&&serv>1) setServ(serv-1);
  else if(b.id==="plus"&&serv<maxServ(cur)) setServ(serv+1);
  else if(b.dataset.t){ const T=timers[b.dataset.t]; if(!T) return;
    if(T.ringing){ T.ringing=false; T.left=T.total; }
    else { T.running=!T.running; T.held=!T.running&&!!b.closest("#tbar"); if(T.running){ T.end=Date.now()+T.left*1000; keepAwake(); try{actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume&&actx.resume();}catch(e){} } }
    cooked(); refreshTimers(true); }
  else if(b.dataset.r){ const T=timers[b.dataset.r]; if(!T) return; T.running=false; T.ringing=false; T.held=false; T.left=T.total; cooked(); refreshTimers(true); }
  else if(b.dataset.tplus){ const T=timers[b.dataset.tplus]; if(!T) return;
    // one more minute: on a ringing timer it quiets the alarm and counts a fresh minute, on a running one it adds to what's left
    if(T.ringing){ T.ringing=false; T.running=true; T.left=60; T.end=Date.now()+60000; keepAwake(); }
    else if(T.running){ T.end+=60000; T.left+=60; }
    else return;
    cooked(); refreshTimers(true); }
  else if(b.dataset.tkill){ const k=b.dataset.tkill, T=timers[k]; if(!T) return;
    if(T.custom) delete timers[k]; else { T.running=false; T.ringing=false; T.held=false; T.left=T.total; }
    cooked(); refreshTimers(true); }
  else if(b.dataset.atog){ const id=b.dataset.atog, on=new Set((me.allergy&&me.allergy.on)||[]); if(on.has(id)) on.delete(id); else on.add(id); setAllergyProfile({on:[...on]}); renderGuide(); }
  else if(b.id==="ap-clear"){ setAllergyProfile({on:[],custom:[]}); renderGuide(); toast("Cleared all allergens — tap any to add your own"); }
  else if(b.id==="ap-reset"){ setAllergyProfile(defaultAllergy()); renderGuide(); toast("Restored default allergy profile"); }
  else if(b.dataset.acdel){ const term=b.dataset.acdel; setAllergyProfile({custom:customAllergens().filter(x=>x!==term)}); renderGuide(); }
  else if(b.dataset.d){ const k=b.dataset.d, on=!checked[k]; checked[k]=on; cooked();
    const li=b.closest&&b.closest(".step");
    if(li){ li.classList.toggle("done",on); b.textContent=on?"Mark not done":"Mark done"; renderProgress(); }
    else renderDetail(); }
});
document.addEventListener("change",e=>{
  if(e.target.id==="ap-hide"){ setAllergyProfile({hide:e.target.checked}); renderGuide(); }
  if(e.target.dataset.k){ checked[e.target.dataset.k]=e.target.checked; cooked(); if(view==="detail") renderProgress(); }
  if(e.target.dataset.g){ got[e.target.dataset.g]=e.target.checked?(+e.target.dataset.q||true):false; moreNow.delete(e.target.dataset.g); e.target.closest("li").classList.toggle("ticked",e.target.checked); save(); updPutAway(); badge(); }
  if(e.target.dataset.ck){ const id=e.target.dataset.ck, prev=made[id];
    if(e.target.checked){ made[id]=[...(prev||[]),Date.now()].slice(-20); save(); renderChecklist(); toast("Ticked off. Nice!"); }
    else { delete made[id]; save(); renderChecklist(); toast("Marked as not made yet","Undo",()=>{ if(prev) made[id]=prev; save(); if(view==="checklist") renderChecklist(); }); } }
  if(e.target.dataset.move&&e.target.value){ const [k,id]=e.target.dataset.move.split("|"), to=e.target.value, days=weekDays(), i=days.findIndex(d=>dkey(d)===to), at=(week[k]||[]).indexOf(id);
    if(i<0){ renderWeek(); return; } // the page was drawn before midnight and that day has passed
    week[k]=(week[k]||[]).filter(x=>x!==id); if(!week[k].length) delete week[k];
    (week[to]=week[to]||[]).push(id); save(); renderWeek();
    toast("Moved "+titleOf(id)+" to "+dayWord(days[i],i),"Undo",()=>{ // only this meal goes back: anything planned since stays
      if(week[to]){ week[to]=week[to].filter(x=>x!==id); if(!week[to].length) delete week[to]; }
      const day=week[k]=week[k]||[]; if(!day.includes(id)) day.splice(at<0?day.length:Math.min(at,day.length),0,id);
      save(); if(view==="plan") renderWeek(); }); }
  if(e.target.id==="d-planday"&&e.target.value){ const k=e.target.value;
    document.getElementById("d-menu").hidden=true; document.getElementById("d-more").setAttribute("aria-expanded","false");
    if((week[k]||[]).includes(cur.id)){ e.target.value=""; toast("Already planned for that day"); return; }
    (week[k]=week[k]||[]).push(cur.id); save(); e.target.value=""; renderPlanned();
    const i=weekDays().findIndex(d=>dkey(d)===k); toast("Planned for "+(i<0?k:dayWord(weekDays()[i],i)),"See the week",()=>show("plan")); }
});
document.addEventListener("submit",e=>{
  if(e.target.id==="fr-add"){
    e.preventDefault();
    const inp=document.getElementById("fr-name"), sel=document.getElementById("fr-days");
    const rec=addCustomFresh(inp&&inp.value,sel&&sel.value);
    if(!rec) return;
    inp.value=""; save(); badge(); renderPantryZones(); renderUrgentBanner(); renderFreshness();
    toast(`Tracking ${rec.name} (${rec.d} days)`);
    return;
  }
  if(e.target.id==="ap-form"){
    e.preventDefault(); const inp=document.getElementById("ap-in"), val=inp.value.trim(); if(!val) return;
    const curC=customAllergens();
    if(curC.some(x=>x.toLowerCase()===val.toLowerCase())){ inp.value=""; toast(val+" is already on your list"); return; }
    setAllergyProfile({custom:[...curC,val]}); inp.value=""; renderGuide(); toast("Added "+val+" to your allergy profile");
    const n=document.getElementById("ap-in"); n&&n.focus();
  } else if(e.target.id==="x-form"){
    e.preventDefault(); const inp=document.getElementById("x-item"), txt=inp.value.trim(); if(!txt) return;
    extras.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),txt}); save(); renderShop();
    const n=document.getElementById("x-item"); n&&n.focus();
  } else if(e.target.id==="g-form"){
    e.preventDefault();
    const c=Math.round(+document.getElementById("g-cal").value)||0, p=Math.round(+document.getElementById("g-pro").value)||0;
    me={...me,goal:c?Math.min(6000,Math.max(800,c)):0,pgoal:p?Math.min(400,p):0,show:document.getElementById("g-show").checked};
    goalEdit=false; goalMsg=me.goal&&me.goal<1200?"Most adults need more than 1,200 calories a day. A doctor or dietitian can help set a goal that's safe for you.":"";
    saveMe(); renderWeek();
  }
});
document.getElementById("b-form").addEventListener("submit",e=>{
  e.preventDefault();
  const it=document.getElementById("b-item"), br=document.getElementById("b-brand"), i=it.value.trim(), b=br.value.trim();
  if(!i||!b) return;
  const ex=brands.find(x=>x.i.toLowerCase()===i.toLowerCase()&&x.b.toLowerCase()===b.toLowerCase());
  if(ex) ex.t=Date.now(); else brands.push({i,b,t:Date.now()});
  it.value=""; br.value=""; save(); renderBrands(); it.focus();
});
function showEverything(){ setList("all","all"); renderList(); window.scrollTo(0,0); navRecord(); }
// a filter chip turned on at the home page: bring the filtered list up, since it starts below Make tonight
function showNarrowed(){
  if(!plainHome()||!(favOnly||quick||prepOnly||lite||meatlessOnly)) return;
  const bar=document.querySelector("#home .filters"), top=document.getElementById("list").getBoundingClientRect().top+window.scrollY-bar.offsetHeight-12;
  window.scrollTo({top:Math.max(0,top),behavior:calm()?"auto":"smooth"});
}
document.getElementById("sort").addEventListener("change",e=>{ e.target.classList.toggle("on",!!e.target.value); if(e.target.value==="all") showEverything(); else { sortBy=e.target.value; renderList(); window.scrollTo(0,0); navRecord(); } });
document.getElementById("d-photo-in").addEventListener("change",e=>{ addPhoto(e.target.files[0]); e.target.value=""; });
let qT=0; // search waits for a short pause in typing, so each keystroke doesn't rebuild the whole list
document.getElementById("q").addEventListener("keydown",e=>{ if(e.key==="Enter") e.target.blur(); });
document.getElementById("g-q").addEventListener("keydown",e=>{ if(e.key==="Enter") e.target.blur(); });
document.getElementById("g-q").addEventListener("input",renderLookup);
document.getElementById("q").addEventListener("input",e=>{ const sm=document.getElementById("surprise-msg"); if(sm) sm.hidden=true; clearTimeout(qT); const v=e.target.value.trim(); qT=setTimeout(()=>{ q=v; renderList(); navRecord(); },v?140:0); });
document.getElementById("p-q").addEventListener("input",filterChips);
document.getElementById("p-q").addEventListener("keydown",e=>{ if(e.key==="Enter") e.target.blur(); });
document.getElementById("uu-bg").addEventListener("click",closeUsedUp);
// Escape closes the "Use anything up?" sheet before anything else hears it (cooking mode uses Escape to exit)
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&uu){ e.stopPropagation(); closeUsedUp(); } },true);
document.getElementById("mp-bg").addEventListener("click",()=>closePick());
document.getElementById("mp-q").addEventListener("input",renderPick);
document.addEventListener("keydown",e=>{ if(!mp) return; if(e.key==="Escape"){ e.stopPropagation(); closePick(); } else if(e.key==="Tab") trapTab(e,document.getElementById("mealpick")); },true);
document.getElementById("home").addEventListener("click",e=>{ const f=e.target.closest(".filter"); if(f&&f.id!=="surprise"){ const sm=document.getElementById("surprise-msg"); if(sm) sm.hidden=true; } });
document.addEventListener("keydown",e=>{
  { const m=document.getElementById("d-menu"); if(e.key==="Escape"&&m&&!m.hidden){ m.hidden=true; const b=document.getElementById("d-more"); b.setAttribute("aria-expanded","false"); b.focus(); return; } }
  { const cs=document.getElementById("cheat-sheet"); if(e.key==="Escape"&&cs&&!cs.hidden){ closeCheat(); return; } }
  { const ds=document.getElementById("decide-sheet"); if(e.key==="Escape"&&ds&&!ds.hidden){ closeDecider(); return; } }
  { const ls=document.getElementById("label-sheet"); if(e.key==="Escape"&&ls&&!ls.hidden){ closeLabel(); return; } }
  { const us=document.getElementById("updates-sheet"); if(e.key==="Escape"&&us&&!us.hidden){ closeUpdates(); return; } }
  if(e.key==="Escape"&&!document.getElementById("looks").hidden){ showLooks(false); document.getElementById("look-open").focus(); return; }
  if(e.key==="Tab"&&!e.defaultPrevented){ const s=openSheet(); if(s&&!mp) trapSheet(e,s); return; }
  if(view!=="cook"||openSheet()||e.target.closest("input,textarea,select,button")) return;
  if(e.key==="ArrowRight") cookGo(1);
  else if(e.key==="ArrowLeft") cookGo(-1);
  else if(e.key==="Escape") exitCook();
  else if(e.key===" "&&cur&&cookStep>=0&&cookStep<cur.steps.length&&cur.steps[cookStep][2]){
    e.preventDefault();
    const btn=document.querySelector(`#ck-${cur.id}s${cookStep} .tstart`);
    if(btn) btn.click();
  }
});
let tx=null, ty=null;
document.getElementById("cookview").addEventListener("touchstart",e=>{ const t=e.changedTouches[0]; tx=t.clientX; ty=t.clientY; },{passive:true});
document.getElementById("cookview").addEventListener("touchend",e=>{
  if(tx===null) return; const t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty; tx=null;
  if(Math.abs(dx)>70&&Math.abs(dy)<50&&!e.target.closest("details,.timer,.cooknav,.howgo")) cookGo(dx<0?1:-1);
},{passive:true});
document.addEventListener("input",e=>{ if(e.target.dataset&&e.target.dataset.hgnote!==undefined) hgNote(e.target.value); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.hgnote!==undefined) e.target.blur(); });
document.getElementById("d-mynote").addEventListener("input",e=>{ const v=e.target.value; if(v.trim()) notes[cur.id]=v; else delete notes[cur.id]; save(); renderMine(); });
/* chef card: dynamically built from My Allergy Profile in English, Español and Kreyòl */
const CHEF_CARDS={
  en:{kicker:"⚠️ Food allergy",head:"Please make sure my food does not contain, or touch, any of these:",
    empty:"No allergens are selected in your profile yet. Go back to Allergies to turn on the allergens you want shown here.",
    cross:"Please check sauces, dressings, breading, the frying oil, and shared fryers and grills.",
    thanks:"Thank you so much!"},
  es:{kicker:"⚠️ Alergia alimentaria",head:"Por favor asegúrese de que mi comida no contenga, ni toque, ninguno de estos ingredientes:",
    empty:"Aún no has seleccionado alergias en tu perfil. Vuelve a Alergias para elegir las que quieras mostrar aquí.",
    cross:"Por favor revise salsas, aderezos, empanizados, el aceite para freír y las freidoras o parrillas compartidas.",
    thanks:"¡Muchas gracias!"},
  ht:{kicker:"⚠️ Alèji ak manje",head:"Tanpri asire w manje mwen an pa genyen, epi pa touche, okenn nan engredyan sa yo:",
    empty:"Ou poko chwazi okenn alèji nan pwofil ou. Retounen nan Alèji pou chwazi sa w vle montre isit la.",
    cross:"Tanpri tcheke sòs, vinègrèt, panur, lwil fri, ak fritez oswa gri ki pataje.",
    thanks:"Mèsi anpil!"}
};
let chefLang="en";
function chefItemsFor(lang){
  const act=activeAllergens().map(a=>(a.chef&&a.chef[lang])||a.name);
  const cust=customAllergens().map(x=>cap(x));
  return [...act,...cust];
}
function renderChef(){
  const c=CHEF_CARDS[chefLang]||CHEF_CARDS.en, card=document.getElementById("chefcard"), items=chefItemsFor(chefLang);
  if(card) card.innerHTML=items.length
    ?`<p class="cc-kicker">${c.kicker}</p><h2>${esc(c.head)}</h2><ul>${items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul><p>${esc(c.cross)}</p><p class="cc-thanks">${esc(c.thanks)}</p>`
    :`<p class="cc-kicker">${c.kicker}</p><p>${esc(c.empty)}</p>`;
  document.querySelectorAll("#cc-langs [data-cclang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cclang===chefLang)));
  const aw=document.getElementById("cc-awake");
  if(aw){ aw.textContent=stayAwake?"✓ Screen stays on":"🔆 Keep screen on"; aw.className="act"+(stayAwake?" on":""); aw.setAttribute("aria-pressed",String(stayAwake)); }
}
function shareChefCard(){
  const c=CHEF_CARDS[chefLang]||CHEF_CARDS.en, items=chefItemsFor(chefLang);
  if(!items.length){ toast("Select at least one allergen first"); return; }
  const text=[c.kicker,c.head,"",...items.map(i=>"• "+i),"",c.cross,c.thanks].join("\n");
  const copy=()=>{ try{ navigator.clipboard.writeText(text).then(()=>toast("Chef card copied"),()=>toast("Could not copy here")); }catch(e){ toast("Could not copy here"); } };
  if(navigator.share) navigator.share({title:"Food Allergy Chef Card",text}).catch(e=>{ if(e&&e.name!=="AbortError") copy(); });
  else copy();
}
/* looks: apply the chosen look, and the picker that opens from the title card */
const lookOf=id=>LOOKS.find(l=>l.id===id)||LOOKS[0];
const SVG_SUN=`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
const SVG_MOON=`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const isDarkNow=()=>me.theme==="dark"||(me.theme==="auto"&&!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches));
function syncThemeBtn(){
  const b=document.getElementById("theme-quick"); if(!b) return;
  const dark=isDarkNow();
  b.innerHTML=dark?SVG_SUN:SVG_MOON;
  b.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
  b.setAttribute("title",dark?"Switch to light mode":"Switch to dark mode");
}
function syncThemeColor(){
  try{ const m=document.querySelector('meta[name="theme-color"]'); if(!m) return;
    const bg=getComputedStyle(document.documentElement).getPropertyValue("--ground").trim();
    if(bg) m.setAttribute("content",bg); }catch(e){}
  syncThemeBtn();
}
function applyLook(){
  const L=lookOf(me.look), root=document.documentElement;
  if(window.rbFont) window.rbFont(L.id);
  if(L.id==="classic") root.removeAttribute("data-look"); else root.setAttribute("data-look",L.id);
  if(me.theme==="light"||me.theme==="dark") root.setAttribute("data-theme",me.theme); else root.removeAttribute("data-theme");
  const t=document.querySelector("#top .tagline"); if(t) t.textContent=L.tag;
  document.querySelectorAll("#looks .lk").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.lookPick===L.id)));
  document.querySelectorAll("#looks [data-theme-pick]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.themePick===me.theme)));
  syncThemeColor();
}
try{ window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",syncThemeColor); }catch(e){}
function renderLooks(){
  const cur=lookOf(me.look).id, groups=[...new Set(LOOKS.map(l=>l.group))];
  const themes=[["auto","Auto"],["light","Light"],["dark","Dark"]];
  document.getElementById("looks").innerHTML=
    `<div class="looks-head"><h3>Appearance &amp; looks</h3><button class="linkbtn" id="look-done">Done</button></div>`+
    `<div class="theme-seg" role="group" aria-label="Color mode">${themes.map(([k,lbl])=>`<button class="tseg" data-theme-pick="${k}" aria-pressed="${me.theme===k}">${lbl}</button>`).join("")}</div>`+
    `<p class="footnote">Pick a look for this device. It changes the colors and lettering, never the recipes.</p>`+
    groups.map(g=>`<h4 class="sub">${esc(g)}</h4><div class="lk-grid">${LOOKS.filter(l=>l.group===g).map(l=>
      `<button class="lk" data-look-pick="${l.id}" aria-pressed="${l.id===cur}"><span class="lk-prev" data-look="${l.id}" aria-hidden="true"><span class="lk-card"><span class="lk-title">Aa</span></span><span class="lk-dots"><i></i><i></i></span>${l.sticker?`<span class="lk-stk">${l.sticker}</span>`:""}</span><span class="lk-name">${esc(l.name)}</span><span class="lk-sub">${esc(l.sub)}</span></button>`).join("")}</div>`).join("");
}
function showLooks(open){
  const p=document.getElementById("looks"), b=document.getElementById("look-open");
  if(open){ if(window.rbFontPreviews) window.rbFontPreviews(); renderLooks(); }
  p.hidden=!open; b.setAttribute("aria-expanded",String(open));
  if(open) p.scrollIntoView({block:"nearest",behavior:calm()?"auto":"smooth"});
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  if(b.id==="look-open") showLooks(document.getElementById("looks").hidden);
  else if(b.id==="theme-quick"){ me={...me,theme:isDarkNow()?"light":"dark"}; applyLook(); saveMe(); }
  else if(b.id==="look-done"){ showLooks(false); document.getElementById("look-open").focus(); }
  else if(b.dataset.por&&cur){ const v=Math.min(4,Math.max(.5,por(cur.id)+Number(b.dataset.por))), pm={...(me.por||{})}; if(v===1) delete pm[cur.id]; else pm[cur.id]=v; me={...me,por:pm}; saveMe(); renderNutri(); }
  else if(b.dataset.themePick){ me={...me,theme:b.dataset.themePick}; applyLook(); saveMe(); }
  else if(b.dataset.lookPick){ me={...me,look:lookOf(b.dataset.lookPick).id}; applyLook(); saveMe(); }
});
/* starting up */
let booted=false;
function boot(){
  if(booted) return; booted=true;
  load(); loadMe(); loadPhotos();
  if(typeof updateHomeEyebrow==="function") updateHomeEyebrow();
  show("recipes");
  // a reload (phones do this on their own to pages left in the background) comes back to the screen you were on
  let was=null; try{ was=history.state; }catch(e){} if(!was||!was.rb||!VIEWS[was.v]) was=null;
  if(was&&!(location.hash&&linkId()!==was.id)){ try{ goTo(was); }catch(e){ show("recipes"); } }
  else if(typeof location!=="undefined"&&location.hash.length>1) openLink();
  else if(window.RB_MIGRATED_EDITORIAL){ window.RB_MIGRATED_EDITORIAL=false; toast("New Editorial Cookbook look is on — switch back anytime","Looks",()=>showLooks(true)); }
  tick();
  settled=true;
  navStart(was);
  syncVersionUI();
  setTimeout(checkAppUpdate,250);
}
// open the recipe a link points at. A broken link or one to a recipe we don't have says so instead of just showing the home page
function openLink(){
  // a week, a list or a recipe sent from another phone (app/send.js). It leaves the address right away, so a reload doesn't ask again
  const sent=/^#s(?:=|%3D)(.*)$/i.exec(location.hash);
  if(sent){ try{ history.replaceState(history.state,"",location.pathname+location.search); }catch(e){} openSent("s="+sent[1]); return; }
  const id=linkId();
  if(okId(id)) open(id);
  else toast(id.startsWith("my-")?"That recipe was added on another phone, so it isn't in this box.":"That link doesn't match a recipe in this box.","OK",()=>{});
}
if(!RB_MISSING.length) boot();

// hold + or − on the servings stepper to keep counting
(()=>{ let t=0, iv=0, held=false; const stop=()=>{ clearTimeout(t); clearInterval(iv); t=iv=0; };
  document.addEventListener("pointerdown",e=>{ const b=e.target.closest&&e.target.closest("#plus,#minus"); if(!b) return;
    held=false; stop(); t=setTimeout(()=>{ iv=setInterval(()=>{ if(b.disabled) return stop(); held=true; b.click(); },90); },450); });
  document.addEventListener("pointerup",stop); document.addEventListener("pointercancel",stop);
  document.addEventListener("click",e=>{ if(held&&e.isTrusted&&e.target.closest&&e.target.closest("#plus,#minus")){ held=false; e.stopPropagation(); e.preventDefault(); } },true);
})();

/* celebratory confetti burst on finishing a cook (respects prefers-reduced-motion) */
function celebrateCook(){
  if(calm()) return;
  const host=document.getElementById("confetti-layer"); if(!host) return;
  const colors=["#22543D","#B54730","#D9A234","#7CC9A1","#E58873","#F5C242"];
  host.innerHTML="";
  for(let i=0;i<36;i++){
    const p=document.createElement("i");
    p.className="cf-piece";
    p.style.left=(8+Math.random()*84)+"%";
    p.style.background=colors[i%colors.length];
    p.style.setProperty("--dx",((Math.random()-.5)*140)+"px");
    p.style.setProperty("--rot",(Math.random()*540-270)+"deg");
    p.style.animationDelay=(Math.random()*.28)+"s";
    p.style.animationDuration=(1.05+Math.random()*.75)+"s";
    host.appendChild(p);
  }
  setTimeout(()=>{ if(host) host.innerHTML=""; },2200);
}

/* Chef's Cheat Sheet: instant unit & temperature converter, USDA/Chef safe internal temps, and allergy-safe swaps */
let chTab="conv", chVal="1", chUnit="cup", chIng="water";
const CH_DENS={
  water:["Water / Milk / Broth",236.6],
  flour:["All-purpose flour",120],
  sugar:["Granulated sugar",200],
  brown:["Brown sugar (packed)",215],
  butter:["Butter",227],
  rice:["Uncooked white rice",185],
  oats:["Rolled oats",90],
  cocoa:["Cocoa powder",85],
  honey:["Honey / Maple syrup",340]
};
const CH_TEMPS=[
  ["🍗 Poultry (chicken, turkey, duck USDA)",165,"Thickest part, away from bone"],
  ["🍔 Ground beef, pork, turkey & lamb",160,"Or 165°F for ground poultry"],
  ["🥩 Steak — Medium-Rare (bistro)",135,"Pull at 130°F, rest 8 min"],
  ["🥩 Steak & Lamb — Medium (USDA safe)",145,"Pull at 140°F, rest 3–5 min"],
  ["🐖 Pork chops, tenderloin & roast",145,"Pull at 140°F, rest 3 min"],
  ["🍷 Braised short ribs, brisket & pork butt",203,"Fork-tender collagen melt (195–205°F)"],
  ["🍞 Yeast bread water (blooming)",110,"Warm bathwater — 130°F+ kills yeast"],
  ["🍱 Reheating leftovers & meal prep",165,"Steaming hot throughout"]
];
// each swap lists its options best first; swapFor shows the first one with nothing the person avoids in it
const CH_SWAPS=[
  ["1 cup Buttermilk","1 cup milk + 1 tbsp lemon juice or white vinegar (rest 5 min)",
    "1 cup milk + 1 tbsp white vinegar (rest 5 min)",
    "1 cup unsweetened certified gluten-free oat milk + 1 tbsp white vinegar (rest 5 min)"],
  ["1 cup Brown sugar","1 cup granulated sugar + 1 tbsp molasses (or 2 tbsp for dark)"],
  ["1 cup Cake flour","1 cup minus 2 tbsp all-purpose flour + 2 tbsp cornstarch (sifted)",
    "1 cup minus 2 tbsp all-purpose flour + 2 tbsp arrowroot or potato starch (sifted)",
    "1 cup 1:1 gluten-free baking blend (read the label for everything you avoid)"],
  ["Egg binder (meatballs / loaf)","½ cup egg-free, sesame-free breadcrumbs soaked 5 min in ¼ cup milk per lb of meat",
    "½ cup dairy-free, egg-free, sesame-free breadcrumbs soaked 5 min in ¼ cup warm broth per lb of meat",
    "½ cup certified gluten-free rolled oats soaked 5 min in ¼ cup warm broth per lb of meat"],
  ["Egg wash (breading / crust)","Dip in flour → milk → egg-free, sesame-free crumbs (or brush pastry with milk + pinch of sugar)",
    "Dip in flour → broth → dairy-free, egg-free, sesame-free crumbs (or brush pastry with olive oil)",
    "Dip in rice flour → broth → rice flour again (or brush pastry with olive oil)"],
  ["1 tbsp Cornstarch thickener","2 tbsp all-purpose flour (cooked 1 min) or 1 tbsp arrowroot/potato starch",
    "1 tbsp arrowroot starch or potato starch mixed into cold water"],
  ["½ cup Dry wine (for deglazing)","½ cup chicken/beef broth + 1 tbsp cider vinegar, balsamic or lemon juice",
    "½ cup chicken/beef broth + 1 tbsp cider vinegar or balsamic"],
  ["1 tsp Baking powder","¼ tsp baking soda + ½ tsp cream of tartar (freshly mixed)"]
];
const swapFor=opts=>opts.find(t=>!allergenHitsInIngs([["",1,"",t]]).length)||"None of our swaps fit your allergy list.";
function chFmt(n){
  if(!Number.isFinite(n)) return "—";
  if(Math.abs(n)>=100) return String(Math.round(n));
  if(Math.abs(n)>=10) return String(Math.round(n*10)/10);
  return String(Math.round(n*100)/100);
}
function renderCheatConv(){
  const raw=parseFloat(chVal), v=Number.isFinite(raw)?raw:0;
  const [,gpc]=CH_DENS[chIng]||CH_DENS.water;
  const gPerMl=gpc/236.588;
  let rows=[];
  if(chUnit==="F"||chUnit==="C"){
    const f=chUnit==="F"?v:(v*9/5+32), c=chUnit==="C"?v:((v-32)*5/9);
    rows=[["Fahrenheit",Math.round(f)+" °F"],["Celsius",Math.round(c)+" °C"],["Gas Mark",f<263?"Low":f<288?"1":f<315?"2":f<340?"3":f<365?"4":f<390?"5":f<415?"6":f<440?"7":"8+"]];
  } else {
    let ml=0;
    if(chUnit==="cup") ml=v*236.588;
    else if(chUnit==="tbsp") ml=v*14.7868;
    else if(chUnit==="tsp") ml=v*4.9289;
    else if(chUnit==="floz") ml=v*29.5735;
    else if(chUnit==="ml") ml=v;
    else if(chUnit==="g") ml=v/gPerMl;
    else if(chUnit==="oz") ml=(v*28.3495)/gPerMl;
    else if(chUnit==="lb") ml=(v*453.592)/gPerMl;
    const g=ml*gPerMl;
    const cupsN=ml/236.588, sticksN=g/113.4, halfN=ml/118.294;
    rows=[
      ["Cups",chFmt(cupsN)+(Math.abs(cupsN-1)<.01?" cup":" cups")],
      ["Tablespoons",chFmt(ml/14.7868)+" tbsp"],
      ["Teaspoons",chFmt(ml/4.9289)+" tsp"],
      ["Milliliters",chFmt(ml)+" ml"],
      ["Grams ("+CH_DENS[chIng][0].split(" ")[0]+")",chFmt(g)+" g"],
      ["Ounces (wt)",chFmt(g/28.3495)+" oz"],
      ["Pounds",chFmt(g/453.592)+" lb"],
      ["Butter sticks",chIng==="butter"?chFmt(sticksN)+(Math.abs(sticksN-1)<.01?" stick":" sticks"):chFmt(halfN)+(Math.abs(halfN-1)<.01?" half-cup":" half-cups")]
    ];
  }
  const out=document.getElementById("ch-results");
  if(out) out.innerHTML=rows.map(([k,val])=>`<div class="ch-cell"><span>${esc(k)}</span><b>${esc(val)}</b></div>`).join("");
}
function renderCheat(){
  document.querySelectorAll("#ch-tabs [data-chtab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.chtab===chTab)));
  const body=document.getElementById("ch-body"); if(!body) return;
  if(chTab==="conv"){
    body.innerHTML=`<div class="ch-form">`+
      `<input class="search" id="ch-val" type="number" inputmode="decimal" step="any" value="${esc(chVal)}" aria-label="Amount to convert">`+
      `<select class="search" id="ch-unit" aria-label="Unit">`+
        `<option value="cup"${chUnit==="cup"?" selected":""}>Cups</option>`+
        `<option value="tbsp"${chUnit==="tbsp"?" selected":""}>Tablespoons (tbsp)</option>`+
        `<option value="tsp"${chUnit==="tsp"?" selected":""}>Teaspoons (tsp)</option>`+
        `<option value="ml"${chUnit==="ml"?" selected":""}>Milliliters (ml)</option>`+
        `<option value="floz"${chUnit==="floz"?" selected":""}>Fluid oz (fl oz)</option>`+
        `<option value="g"${chUnit==="g"?" selected":""}>Grams (g)</option>`+
        `<option value="oz"${chUnit==="oz"?" selected":""}>Ounces (oz)</option>`+
        `<option value="lb"${chUnit==="lb"?" selected":""}>Pounds (lb)</option>`+
        `<option value="F"${chUnit==="F"?" selected":""}>°F (Fahrenheit)</option>`+
        `<option value="C"${chUnit==="C"?" selected":""}>°C (Celsius)</option>`+
      `</select></div>`+
      `<label class="ch-dens-lbl"><span>Ingredient density (for weight ↔ cups)</span><select class="search" id="ch-ing">${Object.entries(CH_DENS).map(([k,[nm]])=>`<option value="${k}"${chIng===k?" selected":""}>${esc(nm)}</option>`).join("")}</select></label>`+
      `<div class="ch-grid" id="ch-results"></div>`+
      `<p class="footnote">Quick kitchen math: 3 tsp = 1 tbsp · 4 tbsp = ¼ cup · 16 tbsp = 1 cup · 1 stick butter = ½ cup = 113 g.</p>`;
    renderCheatConv();
  } else if(chTab==="temp"){
    const met=me.unit==="metric";
    const fmtT=f=>met?fToC(f)+"°C ("+f+"°F)":f+"°F ("+fToC(f)+"°C)";
    body.innerHTML=`<div class="ch-temphead"><p class="footnote">USDA &amp; Master Chef internal doneness targets</p><button class="pchip" type="button" id="ch-unit-tog">${met?"Metric °C":"US °F"}</button></div>`+
      `<ul class="ch-list">${CH_TEMPS.map(([nm,f,note])=>`<li><div><b>${esc(nm)}</b><small>${esc(met?convertTemps(note):note)}</small></div><span class="ch-tval">${esc(fmtT(f))}</span></li>`).join("")}</ul>`;
  } else {
    body.innerHTML=`<p class="footnote">100% egg-free, nut-free, coconut-free, sesame-free &amp; sunflower-free kitchen rescues — tailored to your active allergy profile.</p>`+
      `<ul class="ch-list ch-swaps">${CH_SWAPS.map(([need,...opts])=>`<li><div><b>${esc(need)}</b><small>${esc(swapFor(opts))}</small></div></li>`).join("")}</ul>`;
  }
}
function openCheat(tab){
  if(tab) chTab=tab;
  document.getElementById("cheat-bg").hidden=false;
  document.getElementById("cheat-sheet").hidden=false;
  renderCheat();
}
function closeCheat(){
  document.getElementById("cheat-bg").hidden=true;
  document.getElementById("cheat-sheet").hidden=true;
}
document.getElementById("cheat-bg")?.addEventListener("click",closeCheat);
document.getElementById("decide-bg")?.addEventListener("click",closeDecider);
document.getElementById("up-bg")?.addEventListener("click",closeUpdates);

/* App updates popup (first open after a new version) & full release history */
const SEEN_VER_STORE="recipebox.seen_v";
function getSeenVersion(){ try{ return (localStorage.getItem(SEEN_VER_STORE)||"").trim(); }catch(e){ return ""; } }
function markVersionSeen(){
  if(typeof APP_VERSION==="undefined") return;
  keepOn(()=>localStorage.setItem(SEEN_VER_STORE,APP_VERSION));
  syncVersionUI();
}
function syncVersionUI(){
  if(typeof APP_VERSION==="undefined") return;
  const unread=getSeenVersion()!==APP_VERSION;
  const pill=document.getElementById("home-ver");
  if(pill){
    pill.innerHTML=(unread?`<span class="ver-dot" aria-hidden="true"></span>`:"")+`v${esc(APP_VERSION)}`;
    pill.classList.toggle("unread",unread);
    pill.setAttribute("aria-label",unread?`Version ${APP_VERSION} — new updates available`:"Version "+APP_VERSION+" — see all updates");
  }
  const ttl=document.getElementById("updates-card-ttl");
  if(ttl) ttl.textContent=`What's new · v${APP_VERSION}`;
}
function updatesMissed(seen){
  if(typeof UPDATES==="undefined"||!UPDATES.length) return [];
  if(!seen) return [UPDATES[0]];
  const idx=UPDATES.findIndex(u=>u.v===seen);
  if(idx===0) return [];
  return idx>0?UPDATES.slice(0,idx):[UPDATES[0]];
}
function openUpdates(justNew){
  if(typeof UPDATES==="undefined"||!UPDATES.length) return;
  const seen=getSeenVersion(), missed=updatesMissed(seen);
  const showList=justNew&&missed.length?missed:UPDATES;
  const isPopup=!!justNew;
  document.getElementById("up-title").textContent=isPopup?`What's new in v${APP_VERSION}`:"Updates & release history";
  document.getElementById("up-sub").textContent=isPopup
    ?(showList.length>1?`${showList.length} updates since v${seen}`:showList[0].date)
    :`Current version: v${APP_VERSION} · ${UPDATES.length} releases`;
  document.getElementById("up-body").innerHTML=showList.map((u,i)=>
    `<article class="up-card${i===0&&u.v===APP_VERSION?" latest":""}">`+
      `<div class="up-head"><span class="up-ver">v${esc(u.v)}</span><span class="up-date">${esc(u.date)}</span></div>`+
      `<h3>${esc(u.title)}</h3>`+
      `<ul>${u.items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`+
    `</article>`
  ).join("");
  document.getElementById("up-foot").innerHTML=isPopup
    ?`<button class="act primary" id="up-ok" type="button">Got it</button><button class="act" id="up-all" type="button">See all updates</button>`
    :`<button class="act primary" id="up-ok" type="button">Done</button>`;
  document.getElementById("up-bg").hidden=false;
  document.getElementById("updates-sheet").hidden=false;
  document.getElementById("up-body").scrollTop=0;
}
function closeUpdates(){
  markVersionSeen();
  const bg=document.getElementById("up-bg"), s=document.getElementById("updates-sheet");
  if(bg) bg.hidden=true;
  if(s) s.hidden=true;
}
function checkAppUpdate(){
  if(typeof APP_VERSION==="undefined"||typeof UPDATES==="undefined"||!UPDATES.length) return;
  if(view!=="recipes"||openSheet()) return;
  if(getSeenVersion()===APP_VERSION) return;
  openUpdates(true);
}
document.addEventListener("input",e=>{
  if(e.target.id==="ch-val"){ chVal=e.target.value; renderCheatConv(); }
});
document.addEventListener("change",e=>{
  if(e.target.id==="ch-unit"){ chUnit=e.target.value; renderCheatConv(); }
  else if(e.target.id==="ch-ing"){ chIng=e.target.value; renderCheatConv(); }
});
