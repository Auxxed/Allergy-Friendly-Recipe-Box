/* Send to another phone: a link that holds this week's plan and the shopping list (or one recipe of your own). The data sits
   after the # so it never reaches a server. Opening it shows what is inside, and nothing changes until you tap Add.
   The link is #s=1.<base64url of JSON>:  w: [[day, id, id…]…]  l: [[id, servings]…]  x: [typed item…]  r: [own recipe…]
   An own recipe travels as the text of the add-recipe form, so the other phone reads it with the same code as that form:
   [id, title, section, emoji, time, servings, calories, protein, description, ingredients, steps, notes] */
const SEND_V=1, SEND_MAX=7000; // characters: longer links get cut off or left as plain text by some message apps
const MY_ID=/^my-[a-z0-9-]{1,56}$/, OWN_KINDS=["dinner","lunch","breakfast","side","snack","dessert","drink","cocktail","sauce","basic","takeout","world"];
const OWN_MAX={title:90,ico:16,time:30,desc:220,ings:6000,steps:12000,notes:4000};
const b64=s=>btoa(encodeURIComponent(s).replace(/%([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64=s=>decodeURIComponent([...atob(s.replace(/-/g,"+").replace(/_/g,"/"))].map(c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")).join(""));
const sendURL=o=>location.href.split("#")[0]+"#s="+SEND_V+"."+b64(JSON.stringify(o));

/* making the link */
const packOwn=c=>[c.id,c.title,c.kind||"dinner",c.icon||"🍽️",c.time||"30 min",+c.base||4,+c.calories||0,+c.protein||0,c.desc||"",ingsToLines(c.ings),stepsToLines(c.steps,c.ings).replace(/[{}]/g,""),(c.notes||[]).join("\n")];
const ownOf=id=>customRecipes.find(c=>c.id===id&&MY_ID.test(id));
// what this phone would send: {o, left: own recipes that didn't fit, cut: typed items that didn't fit}
function sendPack(){
  const o={}, w=weekDays().map(dkey).filter(k=>(week[k]||[]).length).map(k=>[k,...week[k]]), x=extras.filter(e=>!got["x:"+e.id]).map(e=>e.txt.slice(0,80));
  if(w.length) o.w=w; if(plan.length) o.l=plan.map(p=>[p.id,p.serv]); if(x.length) o.x=x.slice(0,100);
  if(!w.length&&!plan.length&&!x.length) return null;
  let cut=x.length-(o.x||[]).length;
  while(o.x&&sendURL(o).length>SEND_MAX){ o.x.pop(); cut++; if(!o.x.length) delete o.x; }
  // your own recipes go along in full, the short ones first, while there's room
  const own=[...new Set([...w.flatMap(d=>d.slice(1)),...plan.map(p=>p.id)])].map(ownOf).filter(Boolean).map(packOwn).sort((a,b)=>JSON.stringify(a).length-JSON.stringify(b).length), left=[];
  for(const r of own){ const t={...o,r:[...(o.r||[]),r]}; if(sendURL(t).length<=SEND_MAX) o.r=t.r; else left.push(r[1]); }
  return {o,left,cut};
}
function sendOut(){
  const p=sendPack(); if(!p){ toast("Nothing is planned and the list is empty, so there's nothing to send yet"); return; }
  const left=p.left.length?`${p.left.length===1?`“${p.left[0]}” is`:p.left.length+" of your own recipes are"} too long for a link, so ${p.left.length===1?"it was":"they were"} left out.`:p.cut?`The list is very long, so ${p.cut} of your typed items ${p.cut===1?"was":"were"} left out.`:"";
  sendLink(sendURL(p.o),"Our week and shopping list",left);
}
// the share sheet, or a copy, or the link itself to copy by hand
function sendLink(url,title,left){
  const done=t=>toast(t+(left?" "+left:""),...(left?["OK",()=>{}]:[]));
  const copy=()=>{ try{ navigator.clipboard.writeText(url).then(()=>done("Link copied. Send it to the other phone and open it there."),()=>sendByHand(url,left)); }catch(e){ sendByHand(url,left); } };
  if(navigator.share) navigator.share({title,url}).then(()=>{ if(left) done("Sent."); },e=>{ if(e&&e.name!=="AbortError") copy(); });
  else copy();
}

// copying isn't allowed here: show the link, selected
function sendByHand(url,left){
  sendShow(`<p>Copying isn't allowed here. The link is below and selected, so you can copy it yourself.</p>${left?`<p class="ct-note">${esc(left)}</p>`:""}<textarea class="mynote" id="sd-link" rows="4" readonly aria-label="Link to copy"></textarea><div class="actions"><button class="act" id="sd-no">Done</button></div>`,"Send to another phone");
  const t=document.getElementById("sd-link"); t.value=url; t.focus(); t.select();
}

/* pasting one. On an iPhone a tapped link opens in Safari, which keeps its own saves apart from the Home Screen app,
   so the app needs a way to take a link in, and Safari says so */
const linkIn=t=>{ const m=/#s(?:=|%3D)(\d{1,4}\.[A-Za-z0-9_-]+)/i.exec(String(t).slice(0,SEND_MAX*3)); return m?"s="+m[1]:""; };
function openPaste(){
  sendShow(`<p>Copy the link the other phone sent, then paste it here. You'll see what's in it before anything is added.</p><textarea class="mynote" id="sd-paste" rows="4" aria-label="Link from the other phone" placeholder="Paste the link here" autocapitalize="off" spellcheck="false"></textarea><p class="status" id="sd-msg" role="status"></p><div class="actions"><button class="act primary" id="sd-open">See what's in it</button><button class="act" id="sd-no">Cancel</button></div>`,"Paste a link");
  try{ document.getElementById("sd-paste").focus(); }catch(e){}
}
function openPasted(){
  const l=linkIn(document.getElementById("sd-paste").value);
  if(!l){ document.getElementById("sd-msg").textContent="That doesn't look like a link from another phone. Copy the whole message and try again."; return; }
  const d=sendRead(l); if(d.err){ document.getElementById("sd-msg").textContent=d.err==="new"?"That link was made by a newer version of the recipe box. Close the app, open it again, then try once more.":"That link is damaged or cut off. Ask for it to be sent again."; return; }
  closeSend(); openSent(l,true);
}
const inSafari=()=>{ const n=navigator; return (/iPhone|iPad|iPod/.test(n.userAgent)||(n.platform==="MacIntel"&&n.maxTouchPoints>1))&&n.standalone===false; };

/* reading one. Anyone can write a link, so every field is checked and anything odd is dropped */
const str=(v,max)=>typeof v==="string"?v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g," ").slice(0,max):"";
const num=(v,lo,hi)=>typeof v==="number"&&Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):0;
// the same recipe the add-recipe form would make from this text, or null
function unpackOwn(a){
  if(!Array.isArray(a)||typeof a[0]!=="string"||!MY_ID.test(a[0])) return null;
  const line=(v,m)=>str(v,m).replace(/\n/g," ").trim(), title=line(a[1],OWN_MAX.title), text=str(a[9],OWN_MAX.ings), ings=parseIngLines(text).slice(0,120), base=num(a[5],1,24)||4;
  // no braces: a {0009} that points at no ingredient would break the page
  const steps=linkSteps(parseStepLines(str(a[10],OWN_MAX.steps).replace(/[{}]/g,"")).slice(0,80),ingLines(text),ings);
  if(!title||!ings.length||!steps.length) return null;
  return {id:a[0],kind:OWN_KINDS.includes(a[2])?a[2]:"dinner",title,icon:oneEmoji(line(a[3],OWN_MAX.ico))||"🍽️",time:line(a[4],OWN_MAX.time)||"30 min",base,yield:`${base} serving${base===1?"":"s"}`,
    calories:num(a[6],0,3000),protein:num(a[7],0,300),servNote:"1 serving",desc:line(a[8],OWN_MAX.desc),ings,steps,notes:str(a[11],OWN_MAX.notes).split(/\n/).map(x=>x.trim()).filter(Boolean).slice(0,40)};
}
// what a recipe says, however it was typed, so the same one is recognized on both phones
const ownSig=c=>JSON.stringify(packOwn(unpackOwn(packOwn(c))||c).slice(1));
const sigHash=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36); };
// "s=1.…" -> {w,l,x,r,past,gone} with only what checks out, or {err}
function sendRead(txt){
  const m=/^s=(\d{1,4})\.([A-Za-z0-9_-]*)/.exec(txt); if(!m) return {err:"bad"};
  if(+m[1]>SEND_V) return {err:"new"};
  let o; try{ if(txt.length>SEND_MAX*3) throw 0; o=JSON.parse(unb64(m[2])); }catch(e){ return {err:"bad"}; }
  if(!isObj(o)) return {err:"bad"};
  const list=(v,n)=>Array.isArray(v)?v.slice(0,n):[], today=dkey(new Date()), far=new Date(); far.setDate(far.getDate()+14); const end=dkey(far);
  const r=[], as={}, out={w:[],l:[],x:[],r,past:0,gone:0}, lost=new Set();
  for(const a of list(o.r,30)){
    const c=unpackOwn(a); if(!c||as[c.id]) continue;
    // the same recipe already here (from this link, or because it started here) is used as it is. A different one that happens to
    // have the same id is never replaced: this one gets an id of its own, the same each time the link is opened
    const id=c.id, sig=ownSig(c), same=customRecipes.find(x=>ownSig(x)===sig); let use=same?same.id:id;
    if(!same&&okId(id)) use=id.slice(0,48)+"-"+sigHash(sig);
    as[id]=use; if(!okId(use)&&!r.some(x=>x.id===use)) r.push({...c,id:use});
  }
  // our own recipes, the ones already here, and the ones in the link. Recipes taken out of this box stay out
  const real=id=>{ const u=typeof id!=="string"?"":Object.prototype.hasOwnProperty.call(as,id)?as[id]:id; if((okId(u)&&!hidden.includes(u))||r.some(x=>x.id===u)) return u; if(u) lost.add(u); return ""; };
  for(const d of list(o.w,14)){
    if(!Array.isArray(d)||typeof d[0]!=="string"||!/^\d{4}-\d\d-\d\d$/.test(d[0])||out.w.some(x=>x[0]===d[0])) continue;
    const [y,mo,da]=d[0].split("-"); if(dkey(new Date(+y,mo-1,+da,12))!==d[0]||d[0]>end) continue;
    if(d[0]<today){ if(d.length>1) out.past++; continue; }
    const ids=[...new Set(d.slice(1,13).map(real).filter(Boolean))]; if(ids.length) out.w.push([d[0],ids]);
  }
  for(const p of list(o.l,60)){ if(!Array.isArray(p)) continue; const id=real(p[0]), n=id&&num(p[1],1,planMax(sendRec(out,id))); if(n&&!out.l.some(x=>x[0]===id)) out.l.push([id,n]); }
  for(const t of list(o.x,100)){ const s=str(t,80).replace(/\s+/g," ").trim(); if(s&&!out.x.some(y=>y.toLowerCase()===s.toLowerCase())) out.x.push(s); }
  out.gone=lost.size; return out;
}
// what of it this phone doesn't have yet. skip: ids to leave out
function sendNew(d,skip){
  const ok=id=>!(skip&&skip.has(id)), has=new Set(extras.map(x=>x.txt.trim().toLowerCase()));
  return {r:d.r.filter(c=>ok(c.id)&&!okId(c.id)), w:d.w.map(([k,ids])=>[k,ids.filter(id=>ok(id)&&!(week[k]||[]).includes(id))]).filter(([k,ids])=>ids.length&&k>=dkey(new Date())),
    l:d.l.filter(([id])=>ok(id)&&!inPlan(id)), x:d.x.filter(t=>!has.has(t.toLowerCase()))};
}
/* the preview */
// the open preview: {d: what the link holds, bad: Map of id -> foods this phone avoids, any: add those too,
//   no: the flagged ones that are new here. The add-recipe form won't save those, so a link can't either}
let sd=null;
const sendSkip=()=>sd.any?sd.no:new Set(sd.bad.keys());
const sendRec=(d,id)=>d.r.find(c=>c.id===id)||RECIPES.find(r=>r.id===id);
const sendCount=(n,one,many)=>n?[n+" "+(n===1?one:many)]:[];
const sendSays=n=>[...sendCount(n.w.reduce((a,[,ids])=>a+ids.length,0),"meal","meals"),...sendCount(n.l.length,"recipe on the list","recipes on the list"),...sendCount(n.x.length,"extra item","extra items")];
function sendShow(html,title){ document.getElementById("sd-title").textContent=title; document.getElementById("sd-body").innerHTML=html; document.getElementById("sd-bg").hidden=false; const s=document.getElementById("sendsheet"); s.hidden=false; s.scrollTop=0; }
function closeSend(){ sd=null; document.getElementById("sd-bg").hidden=true; document.getElementById("sendsheet").hidden=true; document.getElementById("sd-body").innerHTML=""; }
function openSent(txt,pasted){
  const d=sendRead(txt);
  if(d.err){ toast(d.err==="new"?"That link was made by a newer version of the recipe box. Close this page, open it again, then try the link once more.":"That link is damaged or cut off. Ask for it to be sent again.","OK",()=>{}); return; }
  const bad=new Map(), ids=new Set([...d.r.map(c=>c.id),...d.w.flatMap(x=>x[1]),...d.l.map(x=>x[0])]);
  for(const id of ids){ const c=d.r.find(x=>x.id===id), hits=c?allergenHitsInIngs(c.ings):allergenHits(RECIPES.find(r=>r.id===id)); if(hits.length) bad.set(id,[...new Set(hits.map(h=>h.name))]); }
  if(!ids.size&&!d.x.length){ toast(d.past?"Those days are over, so there's nothing to add":"There's nothing in that link this box can use","OK",()=>{}); return; }
  sd={txt,safari:!pasted&&inSafari(),d,bad,any:false,no:new Set(d.r.filter(c=>bad.has(c.id)).map(c=>c.id))}; renderSent();
}
function renderSent(){
  if(!sd) return;
  const {d,bad,any,no}=sd, days=weekDays(), n=sendNew(d,sendSkip()), all=sendNew(d), can=sendNew(d,no), only=!d.w.length&&!d.l.length&&!d.x.length;
  const name=id=>{ const c=sendRec(d,id), b=bad.get(id); return `${c.custom||!c.icon?ICONS[id]||"🍽️":esc(c.icon)} ${esc(c.title)}${b?` <small class="ap-flag">⚠️ Has ${esc(listNames(b))}</small>`:""}`; };
  const day=k=>{ const i=days.findIndex(x=>dkey(x)===k); return i<0?hpDayName(new Date(...k.split("-").map((x,j)=>j===1?x-1:+x)),0):dayLabel(days[i],i); };
  // a recipe that only names a food in its title or steps gets a softer line, like on the add-recipe form
  const asks=d.r.filter(c=>!bad.has(c.id)).map(c=>[c,[...new Set(allergenHitsInIngs([["",1,"",c.title],...c.steps.map(s=>["",1,"",s[0]+". "+s[1]]),...c.notes.map(x=>["",1,"",x])]).map(h=>h.name))]]).filter(x=>x[1].length);
  const sec=(h,rows)=>rows.length?`<section class="sd-sec"><h3 class="sub">${esc(h)}</h3><ul class="sd-list">${rows.map(x=>`<li>${x}</li>`).join("")}</ul></section>`:"";
  const some=q=>q.r.length||q.w.length||q.l.length||q.x.length, news=some(n), more=some(can);
  const says=only?[d.r.length===1?"1 recipe":d.r.length+" recipes"]:sendSays(d), same=!some(all)?"You already have all of this.":sendSays(all).join()!==sendSays(d).join()?"What you already have stays as it is.":"";
  const ask=[...bad.keys()].filter(id=>can.w.some(x=>x[1].includes(id))||can.l.some(x=>x[0]===id));
  sendShow(`<p class="sd-sum"><b>${esc(says.join(", "))}</b></p>`+
    (sd.safari?`<p class="ct-note">Do you use the recipe box from your Home Screen? It keeps its own lists, so add this there: copy the link, open the app, and tap <b>Paste a link</b> on the Week or Shopping tab. <button class="linkbtn" id="sd-copy">Copy the link</button></p>`:"")+
    (same?`<p class="footnote">${same}</p>`:"")+
    (bad.size?`<div class="ap-warn"><p class="ap-warn-h">⚠️ ${bad.size===1?"One recipe has":bad.size+" recipes have"} something this phone avoids</p><ul>${[...bad].map(([id,b])=>`<li><b>${esc(sendRec(d,id).title)}:</b> ${esc(b.join(", "))}</li>`).join("")}</ul>${no.size?`<p>${esc(listNames([...no].map(id=>sendRec(d,id).title)))} won't be added. This box doesn't save new recipes with a food it avoids.</p>`:""}${ask.length?`<label class="g-check"><input type="checkbox" id="sd-any" ${any?"checked":""}>Add ${no.size?esc(listNames(ask.map(id=>sendRec(d,id).title))):ask.length===1?"it":"them"} anyway</label>`:""}</div>`:"")+
    asks.map(([c,b])=>`<p class="ct-note">Check the title, steps and notes of <b>${esc(c.title)}</b>: ${esc(b.join(", "))} ${b.length===1?"comes":"come"} up there.</p>`).join("")+
    d.w.map(([k,ids])=>sec(day(k),ids.map(name))).join("")+
    sec("Shopping list",d.l.map(([id,s])=>`${name(id)} <small>${s} serving${s===1?"":"s"}</small>`))+
    sec("Extra items",d.x.map(esc))+
    sec(only?(d.r.length===1?"Recipe":"Recipes"):"New recipes that come with it",d.r.map(c=>`${name(c.id)}<small>${esc(c.time)} · ${c.ings.length} ingredient${c.ings.length===1?"":"s"}</small>`))+
    [d.past?`${d.past} day${d.past===1?" is":"s are"} already over, so ${d.past===1?"it's":"they're"} skipped.`:"",d.gone?`${d.gone} recipe${d.gone===1?" isn't":"s aren't"} in this box, so ${d.gone===1?"it's":"they're"} skipped.`:""].filter(Boolean).map(t=>`<p class="footnote">${t}</p>`).join("")+
    `<div class="actions">${more?`<button class="act primary" id="sd-add"${news?"":" disabled"}>Add to mine</button><button class="act" id="sd-no">Not now</button>`:`<button class="act primary" id="sd-no">Done</button>`}</div>`,
    only?(d.r.length===1?"A recipe for you":"Recipes for you"):"From another phone");
}
const forgetOwn=c=>{ const i=RECIPES.findIndex(r=>r.id===c.id); if(i>=0) RECIPES.splice(i,1); for(const m of [NEEDS,ALL_KEYS,ICONS,NUTRI,SERV,HAY]) delete m[c.id]; for(const k in timers) if(timers[k].rid===c.id) delete timers[k]; forgetPairs(); clearAllergenCache(); VOCAB=null; };
function addSent(){
  if(!sd) return;
  const {d}=sd, n=sendNew(d,sendSkip()), before=customRecipes.slice(), one=!d.w.length&&!d.l.length&&!d.x.length&&n.r.length===1?n.r[0].id:"";
  // recipes first, since the plan and the list name them. Saved the way the add-recipe form saves
  if(n.r.length){
    customRecipes=[...n.r,...customRecipes];
    if(!saveCustomRecipes()){ customRecipes=before; toast("There's no room left to save this on your phone. Remove a photo from a recipe, then try again.","OK",()=>{}); return; }
    n.r.forEach(registerCustom); updateHomeEyebrow();
  }
  for(const [k,ids] of n.w) (week[k]=week[k]||[]).push(...ids);
  const now=Date.now(), ls=n.l.map(([id,s],i)=>({id,serv:s,at:now+i})), xs=n.x.map((txt,i)=>({id:now.toString(36)+i.toString(36)+Math.random().toString(36).slice(2,5),txt}));
  plan.push(...ls); extras.push(...xs); save(); badge();
  closeSend();
  if(one) open(one); else if(n.w.length) show("plan"); else if(n.l.length||n.x.length) show("list"); else redrawHere();
  const what=[...sendSays(n),...(sendSays(n).length?[]:sendCount(n.r.length,"recipe","recipes"))];
  toast("Added "+what.join(", "),"Undo",()=>{ // takes back only what this added
    for(const [k,ids] of n.w) if(week[k]){ week[k]=week[k].filter(id=>!ids.includes(id)); if(!week[k].length) delete week[k]; }
    plan=plan.filter(p=>!ls.includes(p)&&!ls.some(q=>q.id===p.id&&q.at===p.at)); extras=extras.filter(x=>!xs.some(y=>y.id===x.id)); for(const x of xs) delete got["x:"+x.id];
    if(n.r.length){
      const gone=id=>n.r.some(c=>c.id===id); customRecipes=customRecipes.filter(c=>!gone(c.id)); saveCustomRecipes(); n.r.forEach(forgetOwn);
      fav=fav.filter(id=>!gone(id)); plan=plan.filter(p=>!gone(p.id)); for(const k in week){ week[k]=week[k].filter(id=>!gone(id)); if(!week[k].length) delete week[k]; }
      updateHomeEyebrow(); if(cur&&gone(cur.id)){ cur=null; if(view==="detail"||view==="cook") show("recipes"); }
    }
    save(); badge(); redrawHere();
  });
}
const redrawHere=()=>{ if(view==="plan") renderWeek(); else if(view==="list") renderShop(); else if(view==="recipes") renderList(); else if(view==="detail"&&cur) renderDetail(); };
document.addEventListener("click",e=>{
  if(e.target.id==="sd-bg"){ closeSend(); return; }
  const b=e.target.closest&&e.target.closest("button"); if(!b) return;
  if(b.dataset.send!==undefined) sendOut();
  else if(b.dataset.sendpaste!==undefined) openPaste();
  else if(b.id==="sd-open") openPasted();
  else if(b.id==="sd-copy"&&sd){ const u=location.href.split("#")[0]+"#"+sd.txt; try{ navigator.clipboard.writeText(u).then(()=>{ b.textContent="Copied"; },()=>sendByHand(u)); }catch(err){ sendByHand(u); } }
  else if(b.id==="sd-add") addSent();
  else if(b.id==="sd-no"||b.id==="sd-x") closeSend();
});
document.addEventListener("change",e=>{ if(e.target.id==="sd-any"&&sd){ sd.any=e.target.checked; renderSent(); const x=document.getElementById("sd-any"); if(x) try{ x.focus({preventScroll:true}); }catch(err){} } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!document.getElementById("sendsheet").hidden){ e.stopPropagation(); closeSend(); } },true);
