/* Pan sizes for desserts: the 8×11, 9×6 and 9×4.5-inch pans we own, next to the pan each recipe was written for.
   panFit(recipe id, original pan, wording for the original pan or null, sizes): adds `pans` buttons to the recipe page.
   Each size is keyed by pan and holds:
     s      servings, which sets the ingredient amounts (s ÷ base). Chosen so the batter sits about as deep as in the original pan
     y      the yield line
     bake   {step number: "28–33"}: new "about X–Y minutes" for that step; the timer becomes the middle of it
     swap   [[step number, old words, new words]]
     time   total time, when it changes
     fixed / names   amounts and ingredient names that shouldn't follow the scaling
   Steps are built from the recipe's own words, so fixing a recipe fixes every pan. tests/pan_sizes.test.mjs checks the matches. */
const PAN_BAD=[];
function panFit(id,own,ownText,sizes){
  const r=RECIPES.find(x=>x.id===id); if(!r){ PAN_BAD.push(id+": no such recipe"); return; }
  const at=ownText||/\ban? \d+[x×]\d+-inch(?: loaf)?(?= )/g;
  const list=r.pans?r.pans.slice():[{n:own,k:1}];
  for(const [n,z] of Object.entries(sizes)){
    const steps={}, size=(n[0]==="8"?"an ":"a ")+n+"-inch";
    r.steps.forEach(([,text,sec],i)=>{
      let t=text.replace(at,size), s=sec;
      for(const [j,from,to] of z.swap||[]) if(j===i){ if(!t.includes(from)) PAN_BAD.push(`${id} ${n}: step ${i} has no "${from}"`); t=t.replace(from,to); }
      const b=z.bake&&z.bake[i];
      if(b){
        const m=b.split("–").map(Number), re=/about \d+–\d+ minutes/;
        if(!re.test(t)) PAN_BAD.push(`${id} ${n}: step ${i} has no baking time`);
        t=t.replace(re,`about ${b} minutes`); s=(m[0]+m[1])*30;
      }
      if(t!==text||s!==sec) steps[i]=[t,s];
    });
    // a pinch stays a pinch in a smaller batch
    const fixed={...z.fixed}; if(z.s<r.base) for(const g of r.ings) if(g[2]==="pinch"&&fixed[g[0]]==null) fixed[g[0]]=g[1];
    list.push({n,k:z.s/r.base,mine:true,yield:z.y,...(z.time?{time:z.time}:{}),fixed,names:z.names||{},steps});
  }
  r.pans=list;
}

/* ---------- bars and squares ---------- */
{ const cut=n=>[7,"about 8 squares",`about ${n} squares`], juice=n=>({"0010":`fresh lemon juice (about ${n} lemons)`});
  panFit("lemon-squares","8×4",null,{
    "8×11":{s:8,y:"About 20 squares in an 8×11-inch pan",time:"1 hr 10 min + 3 hr chill",bake:{2:"18–22"},names:juice("5"),
      swap:[cut(20),[4,"about 5 minutes","about 8 minutes"]]},
    "9×6":{s:5,y:"About 12 squares in a 9×6-inch pan",bake:{2:"16–20"},names:juice("3"),swap:[cut(12)]},
    "9×4.5":{s:4,y:"About 10 squares in a 9×4.5-inch pan",names:juice("3"),swap:[cut(10)]}}); }
{ const cut=n=>[[6,"16 squares",n+" squares"]];
  panFit("fudge-brownies","8×8",null,{
    "8×11":{s:24,y:"One 8×11-inch pan, 24 brownies",bake:{5:"28–33"},swap:cut(24)},
    "9×6":{s:12,y:"One 9×6-inch pan, 12 brownies",bake:{5:"22–27"},swap:cut(12)},
    "9×4.5":{s:10,y:"One 9×4.5-inch pan, 10 brownies",bake:{5:"22–27"},swap:cut(10)}}); }
{ const cut=n=>[[5,"32 small squares",n+" small squares"]];
  panFit("rocky-road-fudge","8×8",null,{
    "8×11":{s:24,y:"One 8×11-inch pan, about 48 pieces",swap:cut(48)},
    "9×6":{s:12,y:"One 9×6-inch pan, about 24 pieces",swap:cut(24)},
    "9×4.5":{s:10,y:"One 9×4.5-inch pan, about 20 pieces",swap:cut(20)}}); }
{ const cut=n=>[[6,"16 bars",n+" bars"]];
  panFit("key-lime-bars","8×8",null,{
    "8×11":{s:24,y:"One 8×11-inch pan, 24 bars",bake:{2:"20–22",4:"17–20"},swap:cut(24)},
    "9×6":{s:12,y:"One 9×6-inch pan, 12 bars",bake:{4:"14–17"},swap:cut(12)},
    "9×4.5":{s:10,y:"One 9×4.5-inch pan, 10 bars",bake:{4:"14–17"},swap:cut(10)}}); }
{ const one={"0004":1,"0005":1};
  panFit("dous-makos","8×8",null,{
    "8×11":{s:16,y:"One 8×11-inch pan, about 32 pieces",time:"1 hr 30 min + 2 hr setting",bake:{2:"60–75"},fixed:{...one,"0009":3}},
    "9×6":{s:10,y:"One 9×6-inch pan, about 20 pieces",time:"1 hr 5 min + 2 hr setting",bake:{2:"40–50"},fixed:{...one,"0009":2}},
    "9×4.5":{s:8,y:"One 9×4.5-inch pan, about 16 pieces",time:"1 hr + 2 hr setting",bake:{2:"35–45"},fixed:{...one,"0009":1},names:{"0009":"drop red food coloring"}}}); }
panFit("monster-treats","9×13",null,{
  "8×11":{s:9,y:"12 squares (8×11-inch pan)",swap:[[2,"9×13","8×11"]]},
  "9×6":{s:6,y:"8 squares (9×6-inch pan)",swap:[[2,"9×13","9×6"]]},
  "9×4.5":{s:4,y:"5 or 6 squares (9×4.5-inch pan)",swap:[[2,"9×13","9×4.5"]]}});

/* ---------- cakes ---------- */
panFit("wacky-cake","8×8",null,{
  "8×11":{s:12,y:"One 8×11-inch cake, 12 squares"},
  "9×6":{s:8,y:"One 9×6-inch cake, 8 squares",bake:{3:"28–33"}},
  "9×4.5":{s:6,y:"One 9×4.5-inch cake, 6 squares",bake:{3:"28–33"}}});
{ const cut=n=>[[7,"9 squares",n+" squares"]];
  panFit("cinnamon-coffee-cake","8×8",null,{
    "8×11":{s:12,y:"One 8×11-inch cake, 12 squares",swap:cut(12)},
    "9×6":{s:8,y:"One 9×6-inch cake, 8 squares",bake:{6:"32–38"},swap:cut(8)},
    "9×4.5":{s:6,y:"One 9×4.5-inch cake, 6 squares",bake:{6:"32–38"},swap:cut(6)}}); }
{ const cut=n=>[[5,"12 squares",n+" squares"]];
  panFit("tres-leches-cake","9×13",null,{
    "8×11":{s:9,y:"One 8×11-inch cake, 9 squares",swap:cut(9)},
    "9×6":{s:6,y:"One 9×6-inch cake, 6 squares",bake:{2:"22–26"},swap:cut(6)},
    "9×4.5":{s:4,y:"One 9×4.5-inch cake, 4 squares",bake:{2:"22–26"},swap:cut(4)}}); }
{ const shred=n=>({"0014":`carrots, finely grated (about ${n})`});
  panFit("egg-free-carrot-cake","9×13",null,{
    "8×11":{s:12,y:"One 8×11-inch cake, 12 pieces",names:shred("4")},
    "9×6":{s:7,y:"One 9×6-inch cake, about 7 pieces",bake:{2:"32–37"},names:shred("2–3")},
    "9×4.5":{s:5,y:"One 9×4.5-inch cake, 5 pieces",bake:{2:"32–37"},names:shred("2")}}); }
panFit("birthday-cake","9×13",null,{
  "8×11":{s:9,y:"One 8×11-inch cake, 9–12 pieces"},
  "9×6":{s:6,y:"One 9×6-inch cake, 6–8 pieces",bake:{3:"28–33"}},
  "9×4.5":{s:4,y:"One 9×4.5-inch cake, 4–5 pieces",bake:{3:"28–33"}}});
{ const prep=[0,"very well, getting into every groove, then dust","well, then dust"], test=[5,"a skewer in the thickest part","a toothpick in the center"];
  panFit("haitian-cake","Bundt",/a 10-cup Bundt(?= )/g,{
    "8×11":{s:9,y:"One 8×11-inch cake, about 9 pieces",time:"1 hr + cooling",bake:{5:"35–40"},swap:[prep,test]},
    "9×6":{s:6,y:"One 9×6-inch cake, about 6 pieces",time:"1 hr + cooling",bake:{5:"32–37"},swap:[prep,test]},
    "9×4.5":{s:4,y:"One 9×4.5-inch cake, about 4 pieces",time:"1 hr + cooling",bake:{5:"32–37"},swap:[prep,test]}}); }
// one 20 oz can has 10 rings, enough for any of these pans
{ const rings=t=>[0,"fit as many rings as you can in one layer, usually 7. Snack on the rest.",t], can={"0003":20};
  panFit("pineapple-upside-down-cake","9-inch round",/a 9-inch round cake(?= pan)/g,{
    "8×11":{s:11,y:"One 8×11-inch cake, about 11 pieces",fixed:can,swap:[rings("lay 6 rings in one layer, then cut the rest in half to fill the gaps.")]},
    "9×6":{s:7,y:"One 9×6-inch cake, about 7 pieces",bake:{3:"38–43"},fixed:can,swap:[rings("fit as many rings as you can in one layer, cutting some in half to fill the gaps. Snack on the rest.")]},
    "9×4.5":{s:5,y:"One 9×4.5-inch cake, about 5 pieces",bake:{3:"38–43"},fixed:can,swap:[rings("lay 2 or 3 whole rings down the middle, cutting others in half to fill the sides. Snack on the rest.")]}}); }
{ const line=n=>[0,"into the bottom and slightly up the sides of a 9-inch springform pan or deep pie dish",`into the bottom of ${n}-inch pan lined with parchment, leaving some hanging over two sides`],
    bars=n=>[4,"Slice cold with a warm knife.",`Lift it out by the parchment and cut into ${n} bars with a warm knife.`];
  panFit("oreo-cheesecake","9-inch round",/(?!)/g,{
    "8×11":{s:16,y:"One 8×11-inch pan, 16 cheesecake bars",swap:[line("an 8×11"),bars(16)]},
    "9×6":{s:10,y:"One 9×6-inch pan, 10 cheesecake bars",swap:[line("a 9×6"),bars(10)]},
    "9×4.5":{s:8,y:"One 9×4.5-inch pan, 8 cheesecake bars",swap:[line("a 9×4.5"),bars(8)]}}); }

/* ---------- loaves: these fill the pan, so amounts follow how much each pan holds ---------- */
{ const thick="The loaf comes out flatter in this pan, so it bakes faster. ";
  panFit("banana-bread","9×5",null,{
    "8×11":{s:12,y:"One 8×11-inch pan, 12 squares",time:"1 hr 5 min",bake:{5:"40–45"},swap:[[5,"If the top",thick+"If the top"]]},
    "9×6":{s:8,y:"1 loaf, 8 slices (9×6-inch pan)",time:"1 hr 10 min",bake:{5:"45–55"},swap:[[5,"If the top",thick+"If the top"]]},
    "9×4.5":{s:7,y:"1 loaf, 7 slices (9×4.5-inch pan)",bake:{5:"50–60"}}});
  panFit("pumpkin-bread","9×5",null,{
    "8×11":{s:12,y:"One 8×11-inch pan, 12 squares",time:"1 hr 5 min",bake:{4:"40–45"},swap:[[4,"Loosely cover",thick+"Loosely cover"]]},
    "9×6":{s:8,y:"1 loaf, 8 slices (9×6-inch pan)",time:"1 hr 10 min",bake:{4:"45–55"},swap:[[4,"Loosely cover",thick+"Loosely cover"]]},
    "9×4.5":{s:7,y:"1 loaf, 7 slices (9×4.5-inch pan)",bake:{4:"50–60"}}}); }
{ const cut=n=>[4,"(about 30)",`(about ${n})`], rise=[5,"level with the rim","nearly level with the rim"];
  panFit("dollywood-cinnamon-bread","9×5",null,{
    "8×11":{s:12,y:"1 pull-apart bread, 12 servings (8×11-inch pan)",bake:{6:"30–35"},swap:[cut(45),rise]},
    "9×6":{s:8,y:"1 pull-apart loaf, 8 servings (9×6-inch pan)",bake:{6:"30–35"}},
    "9×4.5":{s:7,y:"1 pull-apart loaf, 7 servings (9×4.5-inch pan)",bake:{6:"33–38"},swap:[cut(26)]}}); }

/* ---------- fruit desserts, puddings and frozen ---------- */
panFit("apple-crisp","8×4",null,{
  "8×11":{s:8,y:"Fills an 8×11-inch pan",time:"1 hr",bake:{3:"40–45"}},
  "9×6":{s:5,y:"Fills a 9×6-inch pan"},
  "9×4.5":{s:4,y:"Fills a 9×4.5-inch pan"}});
{ const peaches={"0008":"canned sliced peaches in juice, drained"};
  panFit("peach-cobbler","9×13",null,{
    "8×11":{s:6,y:"One 8×11-inch pan, about 6 servings",names:peaches},
    "9×6":{s:4,y:"One 9×6-inch pan, about 4 servings",bake:{4:"35–40"},names:peaches},
    "9×4.5":{s:3,y:"One 9×4.5-inch pan, about 3 servings",bake:{4:"35–40"},names:peaches}}); }
{ const quick=[3,"about 1½–1¾ hours","about 1¼–1½ hours"];
  panFit("pen-patat","9×9",null,{
    "8×11":{s:11,y:"One 8×11-inch pan, about 11 slices"},
    "9×6":{s:7,y:"One 9×6-inch pan, about 7 slices",time:"1 hr 45 min + cooling",swap:[quick]},
    "9×4.5":{s:5,y:"One 9×4.5-inch pan, about 5 slices",time:"1 hr 45 min + cooling",swap:[quick]}});
  for(const p of RECIPES.find(r=>r.id==="pen-patat").pans) if(p.time) p.steps[3][1]=4950; }
{ const dish=n=>[[3,"In the dish",`In ${n}-inch pan`]];
  panFit("banana-pudding","9×13",null,{
    "8×11":{s:8,y:"One 8×11-inch pan, about 8 servings",swap:dish("an 8×11")},
    "9×6":{s:5,y:"One 9×6-inch pan, about 5 servings",swap:dish("a 9×6")},
    "9×4.5":{s:4,y:"One 9×4.5-inch pan, about 4 servings",swap:dish("a 9×4.5")}}); }
panFit("no-churn-ice-cream","9×5",null,{
  "8×11":{s:20,y:"About 10 cups (fills an 8×11-inch pan)"},
  "9×6":{s:10,y:"About 5 cups (fits a 9×6-inch pan)"},
  "9×4.5":{s:10,y:"About 5 cups (fits a 9×4.5-inch pan)"}});
panFit("watermelon-lime-granita","9×13",null,{
  "8×11":{s:5,y:"About 5 cups"},
  "9×6":{s:3,y:"About 3 cups"},
  "9×4.5":{s:2,y:"About 2 cups"}});
