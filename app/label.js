/* Label checker: read a pasted ingredient list and say what clashes with the allergy profile on this device.
   labelCheck() does the reading and never touches the page. It leans one way on purpose: when the text is unclear it warns.
   The scanner in data/safety.js was written for recipe lines, so the text is cut into single ingredients first, and words
   like "contains no" and "free from" are worked out here, because on a label they can cover a whole list. */
const LB_MAX=12000; // more letters than any real label; what's past it isn't read, and the result says so
const LB_SKIP=/[\u00AD\u200B-\u200F\u2060\uFEFF\u0300-\u036F]/, LB_SEP=/[•·▪●◦‣⁃¶§—]/, LB_MARK=/[*_†‡™®©℠\u00B2\u00B3\u00B9\u2070-\u208E~^]/;
const LB_LIG={"œ":"oe","æ":"ae","ß":"ss","ø":"o","ł":"l","ı":"i"};
// plain lowercase text, and for each letter the place in the pasted text it came from, so matches can be shown there
function labelPlain(raw){
  const s=[], at=[];
  for(let i=0;i<raw.length;i++){
    let c=raw[i];
    if(c==="\u00AD"&&/^ *[\r\n]/.test(raw.slice(i+1,i+9))) c="-"; // a soft hyphen that shows, at the end of a line
    if(LB_SKIP.test(c)||c==="\r"&&raw[i+1]==="\n") continue;
    if(c==="\r"||c==="\u2028"||c==="\u2029") c="\n";
    else if(LB_SEP.test(c)) c=";";
    else if(LB_MARK.test(c)) c=" ";
    else if(/[‘’`´]/.test(c)) c="'";
    else if(/[“”"]/.test(c)) c=" ";
    else if(/[‐‑‒–−]/.test(c)) c="-";
    else if(/[、，]/.test(c)) c=",";
    else if(c!=="\n"&&/\s/.test(c)) c=" ";
    c=c.toLowerCase(); c=LB_LIG[c]||c.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    for(const x of c){ if(s.length&&(x===" "||x==="\n")&&s[s.length-1]===" ") { if(x==="\n") s[s.length-1]="\n"; continue; } s.push(x); at.push(i); }
  }
  return {t:s.join(""),at};
}
// swap every match for something else and keep the places lined up
function labelSub(o,re,fn){
  let t="", last=0; const at=[];
  for(const m of o.t.matchAll(re)){ t+=o.t.slice(last,m.index); for(let i=last;i<m.index;i++) at.push(o.at[i]);
    const r=fn(m), end=m.index+m[0].length; let same=0; while(same<r.length&&r[same]===m[0][same]) same++;
    t+=r; for(let i=0;i<r.length;i++) at.push(o.at[i<same?m.index+i:Math.max(m.index,end-r.length+i)]);
    last=m.index+m[0].length; }
  t+=o.t.slice(last); for(let i=last;i<o.at.length;i++) at.push(o.at[i]);
  return {t,at};
}
const LB_KEEPHYPHEN=/^(?:non|half|free|all)$/;
const LB_ONEWORD=/^(?:butternut|doughnut|eggplants?|nutmeg|buckwheat|coconuts?|peppercorns?|chestnuts?|walnuts?|peanuts?|hazelnuts?|butterscotch|buttercup|cornish|soften\w*)$/;
// A new line usually just wraps. It starts something new after a blank line, before a heading or a claim, and after a claim.
const LB_HEAD=/^\s*(?:[il1]ngr[a-z]*|contains?\b|may (?:also )?contain|allerg|free (?:from|of)\b|no\b|not\b|without\b|made\b|manufactured\b|produced\b|processed\b|packe?d?\b|distributed\b|nutrition\b|serving\b|store\b|keep\b|best\b|net w|warning\b|cannot\b|vegan\b|(?:[a-z]+[ -]){1,2}free\b)/;
const LB_CLAIMEND=/(?:[- ]free|\bvegan|\bplant[- ]based|[.!:])\s*$/;
/* mode "join": a word split over two lines with a hyphen is one word ("leci-/thin").
   mode "split": it's two ("wheat-/germ"). mode "lines": every line is its own ingredient. The answers are added up. */
function labelText(raw,mode){
  let o=labelSub(labelPlain(raw),/ - *\n */g,()=>" ");
  o=labelSub(o,/([a-z]+)- *\n\s*([a-z]+)/g,m=>{
    const a=m[1], b=m[2];
    if(b==="free"||LB_KEEPHYPHEN.test(a)) return a+"-"+b;
    return mode==="split"&&!LB_ONEWORD.test(a+b)?a+" "+b:a+b; });
  const t=o.t;
  o=labelSub(o,/\n[\s]*/g,m=>{
    if(mode==="lines"||(m[0].match(/\n/g)||[]).length>1) return "\n";
    const prev=t.slice(t.lastIndexOf("\n",m.index-1)+1,m.index), next=t.slice(m.index+m[0].length).split("\n",1)[0];
    // "milk and" or "may" at the end of a line carries on, whatever comes next
    if(/(?:[,(&/]|\b(?:and|or|may|may also|does not|that|which|also|from|with|the|a|in|on))\s*$/.test(prev)) return " ";
    return LB_HEAD.test(next)||LB_CLAIMEND.test(prev)?"\n":" "; });
  // "Red No. 40" and "Red #40" are both red 40, and that dot isn't the end of a sentence
  return labelSub(labelSub(o,/\bno\. ?(?=\d)/g,()=>""),/(red|yellow|blue|green) (?:no |# ?)(?=\d)/g,m=>m[1]+" ");
}

// foods a claim like "free from milk, egg and nuts" can name
const LB_NOUNS="milk|dairy|lactose|casein|whey|butter|cheese|cream|eggs?|tree[- ]?nuts?|peanuts?|ground ?nuts?|nuts?|almonds?|cashews?|walnuts?|pecans?|hazelnuts?|pistachios?|macadamias?|brazil nuts?|pine nuts?|wheat|gluten|barley|rye|oats?|soya?|soya? ?beans?|fish|crustaceans?(?: shellfish)?|shellfish|molluscs?|mollusks?|seafood|shrimps?|prawns?|crab|lobster|sesame(?: seeds?)?|mustard|celery|lupine?|sul(?:f|ph)ites|sul(?:f|ph)ur dioxide|peas?|legumes?|coconuts?|sunflower(?: seeds?)?|berries|strawberries|high fructose corn syrup|corn syrup|corn|maize|garlic|onions?|nightshades?|citrus|pork|beef|lamb|meat|gelatin|lard|cilantro|tomato(?:es)?|potato(?:es)?|peppers?|kiwis?|citrus fruits?|lemons?|oranges?";
const LB_NOT="\\b(?:not|never|cannot|can'?t|can not|isn'?t|aren'?t|unable|nor|no longer|no guarantee|guaranteed?)\\b[^.,;:!\\n]{0,60}$";
const LB_CLAIM=/\b(contains? (?:absolutely )?no|containing no|(?:has|have|with) no|(?:does|do|did|will) not (?:knowingly |intentionally )?(?:contain|use|process|handle|include|have)|(?:doesn'?t|don'?t) (?:contain|use|process|handle|include|have)|never contains?|contains? none of|none of the following|free (?:of|from)|made without|without|no)\b/g;
const LB_FILL=/^(?:\s|:|\(|any\b|added\b|the\b|following\b|top\b|big\b|major\b|common\b|main\b|all\b|of\b|these\b|[0-9]+\b|eight\b|nine\b|fourteen\b|us\b|fda\b|food\b|allergens?\b|known\b|traces? of\b)*/;
const LB_MAY=new RegExp([
  "\\b(?:may|might|could|can) ?(?:also |still |possibly |occasionally |sometimes )?(?:c[o0]ntains?|have|include|be present)",
  "\\btraces?(?: amounts?)?(?: of)?\\b(?! (?:minerals?|elements?))",
  "\\b(?:made|manufactured|produced|processed|packe?d|packaged|prepared|baked|roasted|bottled|handled|stored|blended|cooked|run)\\b[^.;:()\\n]{0,70}?\\b(?:facilit\\w+|factory|plant(?![- ]based)|bakery|kitchen|premises|equipment|machine\\w*|lines?|site|environment)\\b",
  "\\b(?:shared|same|common) (?:production |manufacturing |processing )?(?:equipment|lines?|facilit\\w+|machine\\w*|fryers?|premises)\\b","\\b(?:this|our|the) (?:facility|factory|plant|bakery|kitchen)\\b",
  "\\b(?:not|un) ?-?suitable\\b","\\bnot (?:safe|recommended|appropriate|intended) for\\b","\\bdo not (?:eat|consume|use)\\b","\\b(?:cannot|can'?t|can not|unable to|no|not) guarantee\\w*\\b",
  "\\bcross[- ]?(?:contact|contamin\\w+)","\\b(?:puede|pueden) contener\\b","\\bpeut contenir\\b","\\btrazas\\b"].join("|"),"g");
const LB_CUSTOMFORM=x=>escapeRe(plain(x)).replace(/ /g,"[- ]")+"(?:s|es)?";
const lbMemo=new Map();
function lbNouns(cust){
  const k=cust.join("\n"); if(!lbMemo.has(k)){ if(lbMemo.size>8) lbMemo.clear();
    const n="(?:"+cust.filter(x=>plain(x).length>1).map(LB_CUSTOMFORM).concat(LB_NOUNS).join("|")+")", noun=n+"(?: (?:products?|ingredients?|proteins?|allergens?|derivatives?|oils?|lecithin|whites?|yolks?|solids))?(?![a-z0-9])", sep="\\s*(?:[,\\/](?:\\s*(?:and\\/or|(?:and|or|nor)\\b|&))?|and\\/or|\\b(?:and|or|nor)\\b|&)\\s*(?:any |added )?";
    lbMemo.set(k,{run:new RegExp("^"+noun+"(?:"+sep+noun+")*"), one:new RegExp("^"+noun), joined:new RegExp("(?:\\b(?:and|or|nor)\\b|&)\\s*(?:any |added )?"+noun+"$"),
      free:new RegExp("\\b("+n+")([- ]?)free\\b(?![- ](?:from|of|range|run|roam))","g"), before:new RegExp("(^|[.!;\\n])\\s*((?:"+n+"-?"+sep+")+)$"), hyph:new RegExp("((?:"+n+"- *(?:, *(?:and |or )?|and |or |& ?))+)$"),
      present:new RegExp("\\b"+noun+"(?:"+sep+noun+")* (?:is|are|may be|might be) (?:also |sometimes )?(?:present|processed|handled|used|made|produced|packe?d|packaged|stored)\\b","g")}); }
  return lbMemo.get(k);
}
/* Works out what the sentences say. Returns the text with the "it isn't in here" words blanked out (same length),
   and which stretches are "may contain" or shared-line warnings. */
function labelClaims(t,cust){
  const N=lbNouns(cust), a=[...t], may=[], cleared=[];
  const blank=(i,j,c)=>{ for(let k=i;k<j;k++) a[k]=c; };
  const clear=(i,j)=>{ blank(i,j,";"); cleared.push([i,j]); };
  const not=i=>new RegExp(LB_NOT).test(t.slice(Math.max(0,i-90),i));
  const stop=i=>{ let depth=0; // where a warning that starts at i stops
    for(let k=i;k<t.length;k++){ const c=t[k];
      if(c==="("||c==="[") depth++; else if(c===")"||c==="]"){ if(--depth<0) return k; }
      else if(c==="\n"||c==="!"||(c==="."&&!/\d/.test(t[k+1]||""))) return k;
      else if((c==="i"||c==="c")&&!/[a-z]/.test(t[k-1]||" ")&&(/^ingredients?\b/.test(t.slice(k,k+12))||(/^contains?\b/.test(t.slice(k,k+9))&&!/\b(?:that|which|also|and|may|equipment|facility|lines?)\s*$/.test(t.slice(Math.max(0,k-12),k))))) return k; }
    return t.length; };
  for(const m of t.matchAll(LB_MAY)) if(!may.some(r=>m.index>=r[0]&&m.index<r[1])) may.push([m.index,stop(m.index+m[0].length)]);
  for(const m of t.matchAll(N.present)) may.push([m.index,m.index+m[0].length]); // "peanuts are also processed here"
  // "contains no milk, egg or nuts"
  for(const m of t.matchAll(LB_CLAIM)){
    const from=m.index, weak=m[1]==="no"||m[1]==="without";
    if(/\bor\s*$/.test(t.slice(0,from))){ blank(from,from+m[0].length,";"); continue; } // "with or without nuts"
    if(/^free/.test(m[1])&&not(from)){ blank(from,from+m[0].length,";"); may.push([from,stop(from+m[0].length)]); continue; }
    let i=from+m[0].length; i+=t.slice(i).match(LB_FILL)[0].length;
    const rest=t.slice(i), run=rest.match(N.run);
    if(!run){ blank(from,from+m[0].length,";"); continue; }
    const after=rest.slice(run[0].length), joined=N.joined.test(run[0]);
    const ends=/^\s*(?:$|[.!;)\]\n]|(?:ingredients?|contains?|may|made|but|however)\b)/.test(after)||(joined&&/^\s*,/.test(after));
    // the whole list is cleared only when it's plainly a list of allergens and nothing else; otherwise just the first word is
    clear(from,i+(ends&&(joined||!weak)?run[0]:rest.match(N.one)[0]).length);
  }
  // "egg-free", "dairy, egg & nut free"
  for(const m of t.matchAll(N.free)){
    const i=m.index, j=i+m[0].length, word=m[1], key=word.replace(/[ -]/g,"-");
    if(not(i)){ blank(i+word.length,j,";"); may.push([i,i+word.length]); continue; }
    const head=t.slice(Math.max(0,i-200),i), hy=head.match(N.hyph), b=head.match(N.before);
    if(hy) clear(i-hy[1].length,i);
    else if(b&&(b[1]||i<=200)&&/^\s*(?:$|[.!;)\n])/.test(t.slice(j))) clear(i-b[2].length,i);
    // words the main scanner knows stay, so it can clear the food named next ("egg-free mayonnaise"). It can't read the rest
    if(!m[2]||!(Object.prototype.hasOwnProperty.call(FREE_CLEARS,key)||/^tree-nuts?$/.test(key))) clear(i,j);
    else cleared.push([i,j]);
  }
  let out=a.join("");
  // whatever is left of these must not clear anything in the main scanner, which would take the next word at face value
  out=out.replace(/\b(?:no|without|free (?:of|from))\b|\b(?:not|non|isn'?t)[- ](?:vegan|plant[- ]based|eggless)\b/g,x=>";".repeat(x.length));
  return {t:out,may,cleared};
}

// one ingredient at a time, with where it starts
function labelChunks(t){
  const out=[]; const add=(s,i)=>{ if(/[a-z0-9]/.test(s)) out.push([s,i]); };
  let from=0;
  const cut=/[,;:()\[\]{}\n!?<>=]|\.(?!\d)| - /g; let m;
  const piece=(s,i)=>{ // no punctuation for a long way: read it in overlapping stretches
    if(s.length<=300) return add(s,i);
    const w=[...s.matchAll(/\S+/g)]; for(let k=0;k<w.length;k+=32){ const z=w[Math.min(w.length-1,k+39)]; add(s.slice(w[k].index,z.index+z[0].length).slice(0,1500),i+w[k].index); if(k+40>=w.length) break; } };
  while((m=cut.exec(t))){ piece(t.slice(from,m.index),from); from=m.index+m[0].length; }
  piece(t.slice(from),from);
  return out;
}
const lbG=new Map(); // each test once, able to find every match
const lbAll=(re,s)=>{ let g=lbG.get(re); if(!g){ g=new RegExp(re.source,"gi"); lbG.set(re,g); } return [...s.matchAll(g)].filter(m=>m[0].length); };
const lbGap=(re,s)=>re?s.replace(re,x=>" ".repeat(x.length)):s;
const LB_FREEWORD=/\b[a-z]+(?:[- ]nuts?)?-free\b|\b(?:vegan|plant[- ]based|eggless)\b/g;

/* Text read from a photo: M1LK, S0Y, "S E S A M E", SOYLECITHIN, and typing slips like "peanutts" */
const lbFold=s=>s.replace(/[1|!l]/g,"i").replace(/0/g,"o").replace(/5|\$/g,"s").replace(/8/g,"b").replace(/9/g,"g").replace(/3/g,"e").replace(/rn/g,"m").replace(/vv/g,"w");
const LB_REALWORD=/^(?:com|custard|bustard|barely|parley|lactase|unions?|range|grange|salon|scrimp|gaelic|mobster|glutes|batter|better|bitter|buttery|gutter|cream|cheesy|chess|cheers|citrous|potatoe|crab|scallop\w*|carrots?|minions?|opinions?|shallow|shallots?|pistache|yoghurt\w*|bacons?|macadam|whole|white|wheel|cocoa|prawns?|lemur|melons?|demons?|chorus|orangey|avocados?|fallots?)$/;
function lbNear(a,b){ // one letter wrong, missing, extra or swapped
  if(Math.abs(a.length-b.length)>1) return false;
  let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++;
  if(i===a.length&&i===b.length) return false;
  const x=a.slice(i), y=b.slice(i);
  return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2));
}
const lbSpaced=new Map();
function labelMisread(t,ids,put){
  const text=t.replace(LB_FREEWORD,x=>" ".repeat(x.length)), toks=[...text.matchAll(/[a-z0-9|$]+(?:!(?=[a-z])[a-z0-9|$]+)*/g)].filter(m=>m[0].length>2);
  for(const id of ids){
    const L=LABEL_WORDS[id]; if(!L) continue;
    const stems=L.stems?L.stems.split(" "):[], folded=stems.map(lbFold);
    for(const m of toks){
      const w=m[0], base=w.replace(/\d+$/,"");
      if(L.glue&&L.glue.test(w)&&!stems.includes(w)&&!(L.glueOk&&L.glueOk.test(w))){ put(id,m.index,w.length); continue; }
      if(stems.some(s=>base===s)){ if(base!==w) put(id,m.index,base.length); continue; }
      const f=lbFold(w), k=folded.findIndex((s,i)=>s===f&&w!==stems[i]);
      if(k>=0&&!LB_REALWORD.test(w)&&(/[\d|!$]/.test(w)||/rn|vv/.test(w)||stems[k].length>3)){ put(id,m.index,w.length,stems[k]); continue; }
      if(w.length>4&&!LB_REALWORD.test(w)){ const s=stems.find(s=>s.length>5&&!w.includes(s)&&w[0]===s[0]&&lbNear(w,s)&&s!=="butter"&&s!=="cheese"); if(s) put(id,m.index,w.length,s); }
    }
    for(const s of stems){
      let re=lbSpaced.get(s); if(!re){ re=new RegExp("(?:^|[^a-z0-9])("+[...s].join(" ?")+")(?![a-z0-9])","g"); lbSpaced.set(s,re); }
      for(const m of text.matchAll(re)) if(m[1].includes(" ")) put(id,m.index+m[0].length-m[1].length,m[1].length,s);
    }
  }
}

const lbCap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const lbIs=(w,why)=>lbCap(w)+(/[^s]s$/.test(w)&&!/^(?:couscous|molasses|citrus)$/.test(w)?" are ":" is ")+why+".";
// why a word counts. Names that say it themselves need no reason
function labelWhy(id,word){
  const L=LABEL_WORDS[id]; if(!L) return "";
  if(L.plain&&L.plain.test(word)&&!/^(?:butter ?fat|butter ?oil|nut ?meats?)$/.test(word)) return "";
  for(const [re,why] of L.words) if(re.test(word)) return lbIs(word,why);
  return L.gen?lbCap(L.gen)+".":"";
}
const LB_JUSTROLE=/^\s*(?:an? |to |for |as |used |added |non-?(?:gmo|hydrogenated)|organic|vegan|kosher|partially|fully|hydrogenated|refined|expeller|natural|artificial|gluten)|\b(?:emulsifiers?|thickener|stabili[sz]er|preservatives?|antioxidants?|flavou?r|colou?r|gmo|freshness)\s*$/;
const LB_NOTALL=/\binclud|\bsuch as\b|\bother\b|\betc\b|\bmay\b|\bcontain|\bfrom\b|\bwith\b|\band\/or\b/;
// does the label itself say what's in the vague word?
function labelNamed(entry,chunk,t,end){
  const src=entry[4], open=t.slice(end).match(/^\s*[(\[{:]([^()\[\]{}]*)/), inside=open?open[1]:"";
  if(src){ if(src!==LB_OILS&&src.test(chunk)) return true; return src.test(inside)&&!/\bother\b|\betc\b/.test(inside); }
  return !!open&&/[a-z]{3}/.test(inside)&&!LB_JUSTROLE.test(inside)&&!LB_NOTALL.test(inside)&&entry[2]!==null;
}

function labelRead(o,act,cust,hits,asks,skip){
  const {t,may,cleared}=labelClaims(o.t,cust);
  const rawAt=(i,n)=>[o.at[i],o.at[i+n-1]+1];
  const inMay=i=>may.some(r=>i>=r[0]&&i<r[1]);
  const put=(id,name,i,n,why)=>{
    while(i>0&&/[a-z0-9]/.test(t[i])&&/[a-z0-9]/.test(t[i-1])){ i--; n++; } while(i+n<t.length&&/[a-z0-9]/.test(t[i+n-1])&&/[a-z0-9]/.test(t[i+n])) n++;
    while(n>1&&/[\s;]/.test(t[i])){ i++; n--; } while(n>1&&/[\s;]/.test(t[i+n-1])) n--;
    if(t.slice(i,i+3)==="nut"&&/tree[- ]$/.test(t.slice(Math.max(0,i-5),i))){ i-=5; n+=5; }
    const [a,b]=rawAt(i,n), g=inMay(i)?"may":"has";
    if(skip&&skip.some(r=>a<r[1]&&b>r[0])) return;
    if(hits.some(h=>h.id===id&&a<h.b&&b>h.a)) return;
    const word=t.slice(i,i+n).replace(/\s+/g," ");
    hits.push({id,name,a,b,g,word,why:why===undefined?labelWhy(id,word):why});
  };
  for(const [chunk,at] of labelChunks(t)){
    const shown=s=>s.replace(LB_FREEWORD,x=>" ".repeat(x.length));
    for(const al of act){
      const L=LABEL_WORDS[al.id]||{words:[]}, c=lbGap(L.ok,chunk);
      // the same scanner the recipes use. Its "soy sauce might have sesame" rule belongs under Ask the maker here
      if(ingredientAllergenHits(c,[al]).some(h=>h.reason===al.name)){
        const okd=lbGap(al.okRe&&new RegExp(al.okRe.source,"gi"),shown(tidyFree(c).length===c.length?tidyFree(c):c)), ms=lbAll(al.re,okd);
        if(ms.length) for(const m of ms) put(al.id,al.name,at+m.index,m[0].length);
        else put(al.id,al.name,at,chunk.length,"");
      }
      for(const [re] of L.words) if(re.test(c)&&ingredientAllergenHits(c,[{id:al.id,name:al.name,re}]).length) for(const m of lbAll(re,shown(c))) put(al.id,al.name,at+m.index,m[0].length);
      // "gluten-free wheat starch" is still wheat
      if(al.id==="gluten") for(const m of lbAll(/\b(?:wheat|barley|rye|spelt|malt)\b(?!-free| free)/i,shown(c))) if(/gluten[- ]?free/.test(c)) put(al.id,al.name,at+m.index,m[0].length,"“Gluten-free” doesn't mean it has no "+m[0]+" in it.");
    }
    const flat=chunk.replace(LB_FREEWORD,x=>" ".repeat(x.length)).replace(/-/g," ");
    for(const term of cust){
      const p=plain(term), other=[p,p.replace(/ies$/,"y"),p.replace(/es$/,""),p.replace(/s$/,"")].map(k=>Object.prototype.hasOwnProperty.call(LABEL_ALIAS,k)&&LABEL_ALIAS[k]).find(Boolean);
      for(const re of [avoidRe(term),other]) if(re) for(const m of lbAll(re,flat)){
        const lead=m[0].match(/^[^a-z0-9]*/)[0].length, w=m[0].slice(lead);
        put("custom:"+term.toLowerCase(),term,at+m.index+lead,w.length,re===other&&!avoidRe(term).test(w)?"Another name for "+term+", or made with it.":""); }
    }
    for(const v of LABEL_VAGUE){
      const ids=v[2]?act.filter(x=>v[2].includes(x.id)):act; if(!ids.length&&!(v[2]===null&&cust.length)) continue;
      for(const m of lbAll(v[0],chunk)){
        const i=at+m.index; if(inMay(i)||labelNamed(v,chunk,t,at+m.index+m[0].length)) continue;
        if(/\b(?:no|without|free (?:of|from))(?: (?:any|added|artificial|and|or|flavou?rs?|colou?rs?|,))*\s*$/.test(o.t.slice(Math.max(0,i-40),i))) continue;
        if(/^\s*(?:[- ]free)\b/.test(t.slice(i+m[0].length))) continue;
        if(v[1]==="oats"&&/gluten[- ]free/.test(chunk)) continue;
        const [a,b]=rawAt(i,m[0].length);
        if(skip&&skip.some(r=>a<r[1]&&b>r[0])) continue;
        asks.push({term:v[1],word:m[0].trim(),a,b,why:v[3],ids:ids.map(x=>x.id),names:v[2]?ids.map(x=>x.name):[]});
      }
    }
  }
  // foods the allergy guide says to double-check: lentils for peas, raisins and allspice for berries.
  // Mustard is one too for the box's own list, even though it isn't switched on there (the recipes do the same: checksFor in app/pantry.js)
  const ours=!act.some(x=>x.id==="mustard")&&DEFAULT_ALLERGY_IDS.every(id=>act.some(x=>x.id===id)), mus=ours&&ALLERGEN_CATALOG.find(x=>x.id==="mustard");
  const check=(term,re,why,id)=>{ for(const m of lbAll(re,t)){ const [a,b]=rawAt(m.index,m[0].length); if(!(skip&&skip.some(r=>a<r[1]&&b>r[0]))) asks.push({term,word:m[0].trim(),a,b,why,ids:[id],names:[],chk:true}); } };
  for(const [n,re,why,aid] of CHECKS) if(aid!=="mustard"&&act.some(x=>x.id===aid)) check(n,re,why,aid);
  if(mus) for(const re of [mus.re,...LABEL_WORDS.mustard.words.map(w=>w[0])]) check("mustard",re,"Mustard is a common hidden allergen. Double-check that it's OK first.","mustard");
  labelMisread(t,act.map(x=>x.id),(id,i,n,s)=>{ const al=act.find(x=>x.id===id); put(id,al.name,i,n,s&&t.slice(i,i+n)!==s?"This looks like “"+s+"”.":undefined); });
  if(act.some(x=>x.id==="dairy")) for(const m of o.t.matchAll(/\blactose[- ]free\b/g)){ const [a,b]=rawAt(m.index,m[0].length); asks.push({term:"lactose-free",word:m[0],a,b,why:"Lactose-free isn't milk-free. Most lactose-free food is still made with milk.",ids:["dairy"],names:["Milk / Dairy"]}); }
  return cleared.map(r=>rawAt(r[0],r[1]-r[0]));
}

/* How much of a label is this? Finding nothing only means something when there was a whole ingredient list to look at. */
function labelShape(raw,o,cut){
  const t=o.t, letters=(raw.match(/\p{L}/gu)||[]).length, latin=(t.match(/[a-z]/g)||[]).length;
  if(!letters) return "empty";
  if(cut) return "long";
  if(letters-latin>letters*.15) return "foreign";
  const head=lbFold(t).match(/\bingredients?\b/), other=/\b(?:ingredientes|ingredienti|zutaten|ingredienten|ingrediencias|skladniki)\b/.test(t);
  if(!head&&other) return "foreign";
  const body=head?t.slice(head.index+head[0].length):t, warn=labelClaims(body,[]).may;
  const says=body.search(/\bcontains?\b(?! (?:\d|less|one or more|2%))/), main=[...body].map((c,i)=>warn.some(r=>i>=r[0]&&i<r[1])||(says>=0&&i>=says&&!/[(\[][^)\]]*$/.test(body.slice(0,says)))?";":c).join("");
  const items=main.split(/[,;:()\[\]\n]|\.(?!\d)| and /).filter(x=>/[a-z]{3}/.test(x)).length;
  if(!head&&says>=0&&items<3) return "contains";
  if(head?items<1:items<3) return "nolist";
  const end=t.trim(), opens=(end.match(/[(\[]/g)||[]).length-(end.match(/[)\]]/g)||[]).length;
  if(/[,(\[&\-:/]$|\b(?:and|or|of|with|contains?|from|less|may|the)$/.test(end)||(opens>0&&!/[.)\]]$/.test(end))) return "cut";
  return head?(items<2?"one":"list"):"nohead";
}
function labelCheck(raw,act,cust){
  raw=String(raw==null?"":raw); act=act||[]; cust=(cust||[]).filter(x=>plain(x));
  const cut=raw.length>LB_MAX, src=raw.slice(0,LB_MAX), o=labelText(src,"join"), hits=[], asks=[];
  // hardly any commas: it may be one ingredient on each line, so "cocoa" above "butter" is two things
  const lines=src.split(/\r\n?|\n/).filter(x=>x.trim()).length, byLine=lines>2&&(src.match(/[,;]/g)||[]).length<lines/2&&labelText(src,"lines");
  const shape=labelShape(src,byLine||o,cut);
  if(shape!=="empty"&&(act.length||cust.length)){
    const cleared=labelRead(o,act,cust,hits,asks);
    if(/[a-z]- *\n\s*[a-z]/.test(labelPlain(src).t)) labelRead(labelText(src,"split"),act,cust,hits,asks,cleared);
    if(byLine) labelRead(byLine,act,cust,hits,asks,cleared);
  }
  // "wheat" and "flour" side by side are one thing: wheat flour
  hits.sort((x,y)=>x.a-y.a);
  for(let i=0;i<hits.length;i++) for(let j=i+1;j<hits.length&&hits[j].a<=hits[i].b+3;j++){ const x=hits[i], y=hits[j];
    if(x.id===y.id&&x.g===y.g&&/^\s+$/.test(src.slice(x.b,y.a))){ const word=x.word+" "+y.word; hits[i]={...x,b:y.b,word,why:labelWhy(x.id,word)}; hits.splice(j,1); j=i; } }
  // the same name found twice is one line in the answer
  const group=g=>{ const by=new Map(); for(const h of hits.filter(h=>h.g===g).sort((x,y)=>x.a-y.a)){ let e=by.get(h.word); if(!e) by.set(h.word,e={word:h.word,ids:[],names:[],why:[]}); if(!e.ids.includes(h.id)){ e.ids.push(h.id); e.names.push(h.name); if(h.why&&!e.why.includes(h.why)) e.why.push(h.why); } } return [...by.values()]; };
  const has=group("has"), mayb=group("may"), ask=new Map();
  for(const k of asks) if(!hits.some(h=>k.ids.length&&k.ids.every(id=>id===h.id)&&k.a<h.b&&k.b>h.a)){ const e=ask.get(k.term); if(e){ if(!e.words.includes(k.word)) e.words.push(k.word); } else ask.set(k.term,{term:k.term,words:[k.word],why:k.why,ids:k.ids,names:k.names,chk:!!k.chk}); }
  const live=asks.filter(k=>ask.has(k.term)), whole=shape==="list"||shape==="one"||shape==="nohead";
  // where to put the highlights: the stronger warning wins when two overlap
  const marks=[]; for(const [list,g] of [[hits.filter(h=>h.g==="has"),"has"],[hits.filter(h=>h.g==="may"),"may"],[live,"ask"]]) for(const h of list) if(!marks.some(m=>h.a<m.b&&h.b>m.a)) marks.push({a:h.a,b:h.b,g});
  marks.sort((x,y)=>x.a-y.a);
  return {has,may:mayb,ask:[...ask.values()],marks,shape,whole,clear:whole&&!has.length&&!mayb.length&&!ask.size,text:src};
}

/* ---------- the sheet ---------- */
const lbEl=id=>document.getElementById(id);
const LB_PART={
  nolist:"This doesn't look like an ingredient list yet. Copy everything from the word Ingredients to the end, with any Contains and May contain lines.",
  contains:"This is only the Contains line, or part of the list. That line doesn't have to name foods like coconut, peas, sunflower, berries, corn or mustard. Add the full ingredient list too.",
  cut:"The end looks cut off. Paste the rest, or read it on the package.",
  foreign:"We can only read labels in English well. Look for the English list on the package.",
  long:"This is very long, so we only read the first part. Paste just the ingredient list."};
function labelHTML(r){
  const al=e=>e.names.map(n=>`<span class="lb-al">${esc(n)}</span>`).join(" "), n=r.has.length+r.may.length;
  const row=e=>`<li><span class="lb-w"><b>${esc(e.word)}</b> ${al(e)}</span>${e.why.map(w=>`<small>${esc(w)}</small>`).join("")}</li>`;
  const box=(g,ico,h,p,rows)=>`<section class="lb-box ${g}"><h3><span aria-hidden="true">${ico}</span> ${h}</h3>${p?`<p class="footnote">${p}</p>`:""}${rows?`<ul>${rows}</ul>`:""}</section>`;
  let out="";
  if(r.has.length) out+=box("has","⛔","Has something you avoid","",r.has.map(row).join(""));
  if(r.may.length) out+=box("may","⚠️","May contain / shared line","The label warns about these.",r.may.map(row).join(""));
  if(!r.whole) out+=box("part","✋",n?"Check the rest too":"Not enough to check",LB_PART[r.shape]||LB_PART.nolist,"");
  const ask=r.ask.filter(e=>!e.chk), chk=r.ask.filter(e=>e.chk);
  if(chk.length) out+=box("ask","✋","Double-check first","",chk.map(e=>`<li><span class="lb-w"><b>${esc(e.words.join(", "))}</b></span><small>${esc(e.why)}</small></li>`).join(""));
  if(ask.length) out+=box("ask","❓","Ask the maker","These words don't say what's in them.",ask.map(e=>`<li><span class="lb-w"><b>${esc(e.words.join(", "))}</b></span><small>${esc(e.why)}${e.names.length?" Could be: "+esc(e.names.join(", "))+".":""}</small></li>`).join(""));
  if(r.clear) out+=box("none","🔎","Nothing we recognize as a problem","Nothing on your list was found in what you pasted. That's not a promise. Read the whole label yourself every time, because makers change recipes, and they don't have to print a shared-line warning.","");
  if(!n&&r.whole&&r.shape==="nohead") out+=`<p class="footnote">We didn't see the word Ingredients, so make sure you copied the start of the list.</p>`;
  if(!n&&r.shape==="one") out+=`<p class="footnote">That's a very short list. Make sure you copied all of it.</p>`;
  let at=0, txt=""; for(const m of r.marks){ txt+=esc(r.text.slice(at,m.a))+`<mark class="lb-${m.g}">${esc(r.text.slice(m.a,m.b))}</mark>`; at=m.b; }
  return out+`<section class="lb-textbox"><h3>What you pasted</h3><div class="lb-text">${txt+esc(r.text.slice(at))}</div></section>`;
}
function labelSays(r){
  const c=(n,w)=>n+" "+w+(n===1?"":"s");
  if(r.has.length) return "Has something you avoid: "+r.has.slice(0,4).map(e=>e.word).join(", ")+".";
  if(r.may.length) return "Shared-line warning: "+r.may.slice(0,4).map(e=>e.word).join(", ")+".";
  if(!r.whole) return "Not enough to check yet.";
  const ask=r.ask.filter(e=>!e.chk).length, chk=r.ask.length-ask;
  return r.ask.length?[chk&&c(chk,"thing")+" to double-check.",ask&&c(ask,"thing")+" to ask the maker about."].filter(Boolean).join(" "):"Nothing we recognize as a problem in what you pasted.";
}
let lbT=0;
function renderLabel(){
  clearTimeout(lbT);
  const raw=lbEl("lb-in").value, act=activeAllergens(), cust=customAllergens(), res=lbEl("lb-res"), say=lbEl("lb-say"), save=lbEl("lb-save");
  lbEl("lb-for").innerHTML=act.length||cust.length?`Checking for: ${esc([...act.map(a=>a.name),...cust].join(", "))}. <button class="linkbtn" type="button" data-lb="profile">Change</button>`
    :`<b>Your allergy profile is empty, so there's nothing to check for.</b> <button class="linkbtn" type="button" data-lb="profile">Set up my allergy profile</button>`;
  const on=!!raw.trim()&&(act.length||cust.length), r=on?labelCheck(raw,act,cust):null;
  lbEl("lb-again").hidden=!on; lbEl("lb-tip").hidden=!!raw.trim(); // the answer goes right under the box
  res.innerHTML=r&&r.shape!=="empty"?labelHTML(r):"";
  const line=r&&r.shape!=="empty"?labelSays(r):""; if(say.textContent!==line) say.textContent=line;
  save.hidden=!(r&&r.clear);
}
function openLabel(){
  lbEl("lb-bg").hidden=false; const s=lbEl("label-sheet"); s.hidden=false; renderLabel();
  // with a mouse and keyboard, start in the box; on a phone, don't cover the tip with the keyboard.
  // A moment later, so syncSheet (app/main.js) has noted which button to go back to
  const fine=window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if(fine) setTimeout(()=>{ if(!s.hidden) try{ lbEl("lb-in").focus({preventScroll:true}); }catch(e){} },0);
}
function closeLabel(){ clearTimeout(lbT); lbEl("lb-bg").hidden=true; lbEl("label-sheet").hidden=true; }
function clearLabel(){ for(const id of ["lb-in","lb-item","lb-brand"]) lbEl(id).value=""; renderLabel(); lbEl("lb-body").scrollTop=0; lbEl("lb-in").focus(); }
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-lb]"); if(!b) return; const k=b.dataset.lb;
  if(k==="open") openLabel();
  else if(k==="close") closeLabel();
  else if(k==="again") clearLabel();
  else if(k==="profile"){ closeLabel(); show("guide"); const p=lbEl("allergy-profile"); if(p) p.scrollIntoView({block:"start"}); }
});
lbEl("lb-in").addEventListener("input",()=>{ clearTimeout(lbT);
  // an old answer must not sit next to new text
  lbEl("lb-save").hidden=true; lbT=setTimeout(renderLabel,120); });
lbEl("lb-save").addEventListener("submit",e=>{
  e.preventDefault(); renderLabel(); if(lbEl("lb-save").hidden) return; // the box or the profile may have changed since
  const i=lbEl("lb-item").value.trim().slice(0,60), b=lbEl("lb-brand").value.trim().slice(0,60); if(!i||!b) return;
  const old=brands.find(x=>x.i.toLowerCase()===i.toLowerCase()&&x.b.toLowerCase()===b.toLowerCase());
  if(old) old.t=Date.now(); else addBrand(i,b);
  save(); if(view==="guide") renderBrands();
  lbEl("lb-item").value=""; lbEl("lb-brand").value=""; toast(old?"Marked "+i+" as rechecked today":"Saved "+i+" to Our safe brands");
});
