/* Holiday planners: the recipes that were missing for them, and one plan per holiday.
   app/holidays.js turns a plan into a countdown of make-ahead jobs and a clock-time schedule for the day.
   Every ingredient here was checked against ASK_RULES in data/safety.js. */

RECIPES.push(
{ id:"prime-rib-roast", kind:"seasonal", grp:"Christmas", title:"Garlic-Herb Prime Rib", base:8,
  yield:"One 4-rib roast (8–9 lb), serves 8", time:"5 hr 30 min + 1–2 days dry-brining",
  desc:"The holiday showpiece: a bone-in rib roast dry-brined, rubbed with garlic-herb butter, roasted low and slow so it's evenly pink edge to edge, then seared hot right before dinner. Served with a simple pan jus.",
  ings:[["0001",1,"","bone-in beef rib roast, 4 ribs (8–9 lb)"],["0002",2.5,"tbsp","kosher salt (Diamond Crystal, or 1½ tbsp Morton)"],["0003",1,"tbsp","black pepper"],["0004",4,"tbsp","butter, softened"],["0005",6,"","garlic cloves, minced"],["0006",2,"tsp","dried thyme"],["0007",2,"tsp","dried rosemary, crumbled"],["0008",1,"","onion, finely chopped (for the jus)"],["0009",1,"tbsp","all-purpose flour"],["0010",2,"cup","water (for the jus)"],["0011",1,"","beef bouillon cube, crumbled"]],
  steps:[["Dry-brine","1 to 2 days ahead, pat {0001} dry and season it all over with {0002} and {0003}. Set it on a rack in a pan and refrigerate uncovered.",0],
  ["Warm up","Take the roast out of the fridge 1 hour before roasting. Set a rack in the lower middle and heat the oven to 225°F.",3600],
  ["Herb butter","Stir {0004} with {0005}, {0006} and {0007} until smooth, and spread it over the top and sides of the roast.",0],
  ["Roast low","Set the roast bone side down on a rack in a roasting pan. Roast until the center reads 135°F for medium, about 4–5 hours. Start checking at 3 hours.",10800],
  ["Rest","Move the roast to a board and tent it with foil. It can rest 30 minutes to 1½ hours, which is when the side dishes get the oven.",1800],
  ["Make the jus","Pour off all but 1 tablespoon of fat from the pan. Set the pan over medium heat and cook {0008} until soft, about 3 minutes. Stir in {0009} for 1 minute, then add {0010} and {0011} and scrape up the browned bits. Simmer 5 minutes and strain.",300],
  ["Sear","Heat the oven to 500°F. About 15 minutes before dinner, put the roast back in until the outside is deep brown and sizzling, about 6–10 minutes.",480],
  ["Carve","Cut the bones away in one piece, then slice the roast ½ inch thick across the grain. Serve with the jus.",0]],
  notes:["Buy 1 rib for every 2 people. Ask the butcher to cut the bones off and tie them back on: it roasts the same and carving takes seconds.","Roasting low and searing at the end (a \"reverse sear\") cooks it evenly pink with no gray band, and the roast can wait while the sides bake.","The USDA's safe temperature for beef roasts is 145°F with a 3-minute rest. Many cooks stop at 125–130°F for medium-rare. Always go by the thermometer.","Gravy packets and jarred jus can contain egg or other hidden ingredients, so the jus is made from the pan.","Leftovers make great steak sandwiches and hash. Slice them thin and warm them briefly so they don't overcook."]},

{ id:"egg-free-eggnog", kind:"seasonal", grp:"Christmas", also:["drink"], title:"Egg-Free Holiday Nog", base:6,
  yield:"About 5 cups (6 servings)", time:"20 min + 4 hr chilling",
  desc:"Thick, creamy, nutmeg-spiced holiday nog set with cornstarch instead of egg yolks. Rum or bourbon optional.",
  ings:[["0001",.5,"cup","granulated sugar"],["0002",3,"tbsp","cornstarch"],["0003",1,"pinch","salt"],["0004",1,"tsp","ground nutmeg, plus more for the top"],["0005",.5,"tsp","ground cinnamon"],["0006",4,"cup","whole milk"],["0007",1,"cup","heavy cream"],["0008",2,"tsp","vanilla extract"],["0009",.5,"cup","bourbon or dark rum (optional)"]],
  steps:[["Mix the dry ingredients","Whisk {0001}, {0002}, {0003}, {0004} and {0005} in a saucepan so there are no lumps.",0],
  ["Cook","Slowly whisk in {0006}. Cook over medium heat, whisking constantly, until it thickens slightly and just starts to bubble, about 8–10 minutes.",540],
  ["Finish","Take it off the heat and stir in {0007} and {0008}.",0],
  ["Chill","Cool, then refrigerate at least 4 hours. It thickens as it chills.",14400],
  ["Serve","Whisk it well, stir in {0009} if using, and pour into glasses with a little more nutmeg on top.",0]],
  notes:["Classic eggnog is made with egg yolks, and store-bought eggnog contains egg. Dairy-free \"nogs\" are often made with almond or coconut milk, so they're out too.","Nutmeg is a seed spice, not a tree nut.","Keeps 3 days in the fridge. Whisk again before serving.","Without the alcohol it's a kid-friendly treat."]},

{ id:"classic-potato-salad", kind:"side", title:"Classic Potato Salad", base:8,
  yield:"About 8 cups, 8 servings", time:"35 min + 1 hr chilling",
  desc:"Creamy, tangy cookout potato salad with celery, onion and fresh dill. No hard-boiled eggs and no mustard.",
  ings:[["0001",3,"lb","Yukon Gold potatoes, cut in ¾-inch cubes"],["0002",1,"tbsp","salt (for the water)"],["0003",2,"tbsp","apple cider vinegar"],["0004",.75,"cup","egg-free mayo"],["0005",.25,"cup","sour cream"],["0006",2,"tbsp","fresh dill, chopped"],["0007",.75,"tsp","salt (for the dressing)"],["0008",.5,"tsp","black pepper"],["0009",.5,"tsp","garlic powder"],["0010",2,"","celery stalks, diced"],["0011",.25,"","red onion, finely diced"],["0012",3,"","green onions, sliced"],["0013",1,"pinch","paprika (for the top)"]],
  steps:[["Boil","Put {0001} in a pot, cover with cold water and add {0002}. Bring to a boil and simmer until a fork slides in easily but they still hold their shape, about 10–12 minutes.",660],
  ["Season warm","Drain well, spread on a sheet pan and sprinkle with {0003} while hot. Let cool 20 minutes.",1200],
  ["Make the dressing","Stir {0004}, {0005}, {0006}, {0007}, {0008} and {0009} together in a big bowl.",0],
  ["Fold","Fold in the potatoes, {0010}, {0011} and {0012}.",0],
  ["Chill","Cover and refrigerate at least 1 hour. Dust with {0013} before serving.",3600]],
  notes:["Most potato salads have hard-boiled eggs and mustard. This one skips both and gets its tang from vinegar and dill.","Use our Egg-Free Mayo. Store-bought egg-free and vegan mayos can contain pea protein, sunflower oil or aquafaba (chickpea water), so check the label.","Keep it cold: back in the fridge or cooler within 2 hours, or 1 hour on days above 90°F.","It's even better the next day, and keeps 3–4 days in the fridge."]},

{ id:"grilled-corn", kind:"side", also:["veggie"], title:"Grilled Corn with Garlic Butter", base:6,
  yield:"6 ears", time:"25 min",
  desc:"Sweet summer corn charred on the grill and brushed with garlic butter, with a squeeze of lime.",
  ings:[["0001",6,"","ears corn, husked"],["0002",4,"tbsp","butter, melted"],["0003",1,"","garlic clove, minced"],["0004",.5,"tsp","salt"],["0005",.25,"tsp","black pepper"],["0006",1,"tbsp","fresh parsley, chopped (optional)"],["0007",1,"","lime, cut in wedges (optional)"]],
  steps:[["Heat the grill","Heat a grill to medium-high, about 450°F, and scrub the grates clean.",600],
  ["Garlic butter","Stir {0002} with {0003}, {0004} and {0005}.",0],
  ["Grill","Brush {0001} lightly with some of the garlic butter and grill, turning every couple of minutes, until tender and charred in spots, about 10–12 minutes.",660],
  ["Serve","Brush with the rest of the butter, sprinkle with {0006} and serve with {0007} if using.",0]],
  notes:["No grill? Broil the corn on a sheet pan about 4 inches from the heat, turning, for 10–12 minutes.","At other people's cookouts, ask for allergy-safe corn to go on a clean part of the grill, away from seafood and anything in a sesame or peanut marinade."]}
);
NUTRI["prime-rib-roast"]=[610,38]; SERV["prime-rib-roast"]="about 6 oz sliced roast with jus";
NUTRI["egg-free-eggnog"]=[315,6]; SERV["egg-free-eggnog"]="a scant 1 cup, without alcohol";
NUTRI["classic-potato-salad"]=[275,4]; SERV["classic-potato-salad"]="1 cup";
NUTRI["grilled-corn"]=[160,3]; SERV["grilled-corn"]="1 ear";
Object.assign(ICONS,{"prime-rib-roast":"🥩","egg-free-eggnog":"🥛","classic-potato-salad":"🥔","grilled-corn":"🌽"});
Object.assign(COURSE_ID,{"prime-rib-roast":"main","egg-free-eggnog":"drink"});
PREP["prime-rib-roast"]=[true,P3,"2–3 months (sliced)","Slice leftovers thin and warm them briefly in the jus, or eat them cold in sandwiches."];
PREP["egg-free-eggnog"]=[false,"3 days",null,"Whisk it well before serving; it thickens in the fridge."];
PREP["classic-potato-salad"]=[true,P3,null,"Keep it cold. It doesn't freeze well."];
PREP["grilled-corn"]=[false,P3,null,"Cut leftover kernels off the cob for salads, tacos or fried rice."];

/* ---------- dates ---------- */
const nthDow=(y,m,dow,n)=>{ const d=new Date(y,m,1,12); d.setDate(1+(dow-d.getDay()+7)%7+7*(n-1)); return d; };
const lastDow=(y,m,dow)=>{ const d=new Date(y,m+1,0,12); d.setDate(d.getDate()-(d.getDay()-dow+7)%7); return d; };
// Easter Sunday (the Gregorian computus)
function easterDate(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da,12); }

/* ---------- shared pieces ---------- */
const tgd=id=>TG_DISHES.find(d=>d[0]===id)[3];
const SHOP=(o,what)=>[o,`Do the big shop${what?" "+what:""}. Tap “Add the menu to the shopping list” above first.`,"shop"];
const HAM={id:"glazed-ham",chip:"🍖 Glazed ham",noun:"ham",roast:110,restMin:15,restMax:60,ovenUp:" Leave the oven at 400°F for the side dishes.",
  size:g=>g>12?`For ${g}, get a 12–14 lb ham and allow about 30 minutes more.`:`An 8 lb spiral-cut ham feeds ${g} with leftovers.`,
  ahead:[[-3,"If the ham is frozen, move it to the fridge today. Allow about a day for every 4–5 lb."]],
  day:[["in",-20,"Heat the oven to 325°F and set the ham up in its pan (step 1)."],["in",0,"Ham goes in, covered with foil, at 325°F."],["in",75,"Make the glaze (step 3)."],["in",85,"Raise the oven to 400°F. Uncover the ham and brush on the glaze (step 4)."],["in",97,"Brush the ham with glaze again."],["out",0,"Ham out to rest under foil.{OVEN}"],["meal",-20,"Slice the ham and spoon the pan juices over it."]]};
const SIDE=(id,on)=>[id,"side",on,tgd(id)];
const SCALLOPED=["scalloped-potatoes","side",false,{ahead:[[-1,"Bake the scalloped potatoes all the way (steps 1–4), cool and refrigerate."]],oven:{min:35,name:"scalloped potatoes",in:"Scalloped potatoes in to reheat, covered with foil"}}];
const ROLLS=["dinner-rolls","bread",true,tgd("dinner-rolls")];
const MORNING_ROLLS=on=>["cinnamon-rolls","morning",on,{serv:"batch",ahead:[[-1,"Make the cinnamon roll dough and shape the rolls (steps 1–5). Cover the pan and refrigerate overnight."]],ovenUse:[7*60+50,8*60+25],stove:[[7*60,"Take the cinnamon rolls out of the fridge to rise somewhere warm, about 1 hour.",1],[7*60+50,"Heat the oven to 350°F.",1],[8*60,"Cinnamon rolls in (step 7). Glaze them while they're warm.",1]]}];
const LEFTOVERS=[90,"Within 2 hours of eating: refrigerate leftovers in shallow containers.","leftovers"];
const SAFE_BASICS=`<li><b>Leftovers:</b> in the fridge within 2 hours, in shallow containers. Most keep 3–4 days. Reheat to 165°F.</li><li><b>Guests bringing food:</b> share your Chef Card ahead of time, and keep safe dishes and serving spoons separate.</li>`;
const CARD=`<li><b>Eating out or at someone else's?</b> Bring the chef card from the Allergies tab, and eat something safe before you go.</li>`;

const HOLIDAY_PLANS=[
{ id:"thanksgiving", name:"Thanksgiving", ico:"🦃", date:y=>nthDow(y,10,4,4), event:"Dinner", time:18*60+15, times:[11*60,19*60], guests:6, oven:400,
  main:"whole", mains:{
    whole:{id:"classic-roast-turkey",chip:"🦃 Whole turkey",noun:"turkey",roast:195,restMin:30,restMax:80,
      size:g=>g>12?`For ${g}, get a 16–18 lb turkey and allow about 45 minutes more in the oven.`:`A 12–14 lb turkey feeds ${g} with leftovers (about 1 lb per person).`,
      ahead:[[st=>st.guests>12?-6:-5,st=>st.guests>12?"If your turkey is frozen, move it to the fridge today on a tray. A 16–18 lb turkey needs 4–5 days to thaw.":"If your turkey is frozen, move it to the fridge today on a tray. A 12–14 lb turkey needs 3–4 days to thaw."],[-1,"Dry-brine the turkey (step 1) first thing in the morning and leave it uncovered in the fridge."]],
      day:[["in",-60,"Take the turkey out of the fridge."],["in",-30,"Heat the oven to 425°F with a rack in the lowest position."],["in",-15,"Herb butter under the skin, and set up the pan (steps 3–4)."],["in",0,"Turkey goes in at 425°F."],["in",30,"Lower the oven to 325°F."],["in",150,"Start checking the turkey: 165°F in the breast, 170–175°F in the thigh."],["out",0,"Turkey out to rest under foil.{OVEN}"],["meal",-20,"Carve the turkey. Pour any juices from the board into the gravy."]]},
    breast:{id:"roast-turkey-breast",chip:"🦃 Turkey breast",noun:"turkey",roast:120,restMin:20,restMax:50,serv:g=>Math.max(6,g),
      size:g=>g>6?`A 6 lb breast feeds about 6. For ${g}, roast two side by side and add about 15 minutes.`:`A 6 lb bone-in breast feeds ${g} with some leftovers.`,
      ahead:[[-3,"If the turkey breast is frozen, move it to the fridge today. A 6 lb breast needs about 1½ days."]],
      day:[["in",-30,"Take the turkey breast out of the fridge and pat it dry."],["in",-20,"Heat the oven to 425°F. Make the herb butter and set up the pan (steps 2–3)."],["in",0,"Turkey breast goes in at 425°F."],["in",20,"Lower the oven to 350°F."],["in",80,"Start checking the turkey: 165°F in the thickest part."],["out",0,"Turkey out to rest under foil.{OVEN}"],["out",5,"Make the pan gravy from the drippings (step 7)."],["meal",-20,"Carve the turkey. Pour any juices from the board into the gravy."]]},
    none:{chip:"No turkey"}},
  onMain:(k,st)=>{ if(k==="whole"&&!st.menu.includes("make-ahead-turkey-gravy")) st.menu.push("make-ahead-turkey-gravy"); if(k==="breast") st.menu=st.menu.filter(x=>x!=="make-ahead-turkey-gravy"); },
  groups:[["main","Turkey & gravy"],["side","Sides"],["bread","Bread"],["dessert","Desserts"],["after","The day after"]],
  dishes:TG_DISHES,
  short:{"make-ahead-turkey-gravy":"Gravy","celery-free-stuffing":"Stuffing","garlic-mashed-potatoes":"Mashed potatoes","green-bean-casserole":"Green bean casserole","sweet-potato-casserole":"Sweet potato casserole","brown-sugar-sweet-potatoes":"Roasted sweet potatoes","baked-mac-and-cheese":"Mac and cheese","brown-butter-glazed-carrots":"Glazed carrots","apple-orange-relish":"Apple-orange relish","dinner-rolls":"Dinner rolls","egg-free-pumpkin-pie":"Pumpkin pie","holiday-apple-pie":"Apple pie","pumpkin-bread":"Pumpkin bread","leftover-turkey-soup":"Turkey soup","cornbread-dressing":"Cornbread dressing","candied-yams":"Candied yams","roasted-brussels-sprouts":"Brussels sprouts"},
  ahead:[SHOP(-5),[-5,"Check for the gear: a roasting pan with a rack, an instant-read thermometer, foil, and a 9×13-inch dish for each casserole.","gear"]],
  aheadLast:[[-1,"Pick up anything you forgot, and clear space in the fridge.","lastshop"]],
  after:[[4,"Last day for leftovers in the fridge. Freeze anything you won't eat today.","use-by"]],
  day:[[0,"Dinner! 🦃","dinner"],[90,"Within 2 hours of dinner: slice the leftover turkey off the bone and refrigerate everything in shallow containers.","leftovers"]],
  notes:()=>TG_SKIP,
  safety:`<ul><li><b>How big:</b> about 1 lb of whole turkey per person, a little more for leftovers. A bone-in breast is about ¾ lb per person.</li><li><b>Thawing:</b> in the fridge, allow 1 day for every 4–5 lb. A thawed turkey keeps 1–2 more days in the fridge. Never thaw it on the counter.</li><li><b>Done:</b> 165°F in the thickest part of the breast, checked with a thermometer. Cook the stuffing in its own dish.</li>${SAFE_BASICS}</ul>`},

{ id:"christmas", name:"Christmas", ico:"🎄", date:y=>new Date(y,11,25,12), event:"Dinner", time:15*60, times:[12*60,19*60], guests:6, oven:400,
  main:"ham", mains:{
    ham:HAM,
    primerib:{id:"prime-rib-roast",chip:"🥩 Prime rib",noun:"roast",roast:285,restMin:30,restMax:90,end:-35,
      ovenUp:" Turn the oven up to 400°F for the side dishes.",
      size:g=>g>8?`A 4-rib roast feeds about 8. For ${g}, get a 6-rib roast (12–13 lb) and allow about an hour more.`:`A 4-rib roast (8–9 lb) feeds ${g} with leftovers.`,
      ahead:[[-7,"Order the rib roast from the butcher: 1 rib for every 2 people. Ask them to cut the bones off and tie them back on."],[-2,"Dry-brine the roast (step 1) and leave it uncovered in the fridge."]],
      day:[["in",-60,"Take the roast out of the fridge."],["in",-30,"Heat the oven to 225°F. Spread on the garlic-herb butter (step 3)."],["in",0,"Roast goes in at 225°F."],["in",180,"Start checking the roast: 135°F in the center for medium."],["out",0,"Roast out to rest under foil. Make the jus (step 6).{OVEN}"],["meal",-35,"Side dishes out and covered. Turn the oven up to 500°F."],["meal",-20,"Roast back in to sear, 6–10 minutes (step 7)."],["meal",-10,"Carve the roast (step 8)."]]},
    none:{chip:"No roast"}},
  groups:[["eve","Christmas Eve"],["morning","Christmas morning"],["side","Sides"],["bread","Bread"],["dessert","Cookies & desserts"],["drink","Drinks"]],
  dishes:[
    ["pork-tamales","eve",false,{serv:"batch",ahead:[[-3,"Cook and shred the pork and make the red chile filling (steps 1–3). Refrigerate."],[-1,"Tamalada: soak the husks, make the masa, fill and steam the tamales (steps 4–8)."]]}],
    MORNING_ROLLS(true),
    ["hot-chocolate","morning",false,{stove:[[8*60+40,"Make hot chocolate to go with breakfast.",1]]}],
    SIDE("garlic-mashed-potatoes",true), SIDE("green-bean-casserole",true), SIDE("baked-mac-and-cheese",true), SIDE("brown-butter-glazed-carrots",true), SIDE("sweet-potato-casserole",false), SCALLOPED, SIDE("roasted-brussels-sprouts",false),
    ROLLS,
    ["gingerbread-cookies","dessert",true,{serv:"batch",ahead:[[-8,"Make the gingerbread dough, chill it, then roll, cut and bake (steps 1–4). Keep the cookies airtight."]]}],
    ["sugar-cookies","dessert",true,{serv:"batch",ahead:[[-6,"Bake the sugar cookies (steps 1–4)."],[-5,"Ice and decorate the sugar cookies. Store them airtight once the icing is dry."]]}],
    ["holiday-apple-pie","dessert",true,{serv:"batch",ahead:[[-3,"Make the apple pie dough (step 1)."],[-1,"Cook the filling, then assemble and bake the apple pie."]]}],
    ["egg-free-pumpkin-pie","dessert",false,{serv:"batch",ahead:[[-3,"Make the pumpkin pie dough (step 1)."],[-1,"Bake the pumpkin pie and chill it overnight."]]}],
    ["shortbread-cookies","dessert",false,{serv:"batch",ahead:[[-7,"Make and bake the shortbread. It keeps 2 weeks airtight."]]}],
    ["peppermint-bark","dessert",false,{serv:"batch",ahead:[[-4,"Make the peppermint bark and keep it somewhere cool."]]}],
    ["egg-free-eggnog","drink",true,{ahead:[[-1,"Make the holiday nog and chill it overnight."]]}],
    ["apple-cider","drink",false,{stove:[[-30,"Simmer the spiced cider and keep it warm."]]}]],
  short:{"cinnamon-rolls":"Cinnamon rolls","hot-chocolate":"Hot chocolate","garlic-mashed-potatoes":"Mashed potatoes","green-bean-casserole":"Green bean casserole","baked-mac-and-cheese":"Mac and cheese","brown-butter-glazed-carrots":"Glazed carrots","sweet-potato-casserole":"Sweet potato casserole","dinner-rolls":"Dinner rolls","gingerbread-cookies":"Gingerbread cookies","sugar-cookies":"Sugar cookies","holiday-apple-pie":"Apple pie","egg-free-pumpkin-pie":"Pumpkin pie","egg-free-eggnog":"Holiday nog","apple-cider":"Spiced cider","pork-tamales":"Tamales","scalloped-potatoes":"Scalloped potatoes","roasted-brussels-sprouts":"Brussels sprouts","shortbread-cookies":"Shortbread","peppermint-bark":"Peppermint bark"},
  ahead:[SHOP(-7,"for dinner and the cookies"),[-7,"Check for the gear: a roasting pan with a rack, an instant-read thermometer, foil, cookie cutters and sheet pans.","gear"]],
  aheadLast:[[-1,"Pick up anything you forgot, and clear space in the fridge.","lastshop"]],
  day:[[0,"Dinner! 🎄","dinner"],LEFTOVERS],
  notes:()=>`<ul><li><b>Eggnog:</b> classic and store-bought eggnog contain egg, and dairy-free \"nogs\" are often almond or coconut milk. Our Egg-Free Holiday Nog is safe.</li><li><b>Cookie trays, fudge, fruitcake and holiday candy:</b> nuts, coconut, egg and sesame (like halva) are everywhere. Stick to treats you made or have read the label on.</li><li><b>Panettone, stollen and other holiday breads:</b> usually egg, often nuts.</li><li><b>Cranberry sauce and berry desserts:</b> berries.</li><li><b>Ham glazes and glaze packets:</b> many are honey-mustard. Our glaze is brown sugar, honey and orange.</li><li><b>Pecan pie, nut crusts and pesto:</b> tree nuts.</li>${CARD}</ul>`,
  safety:`<ul><li><b>Ham:</b> a fully cooked ham is reheated to 140°F. Whole leftover ham keeps about a week in the fridge; slices keep 3–4 days.</li><li><b>Prime rib:</b> check with a thermometer in the center, away from the bone.</li>${SAFE_BASICS}</ul>`},

{ id:"reveyon", name:"Réveyon (Haitian Christmas Eve)", ico:"🇭🇹", date:y=>new Date(y,11,24,12), lead:7, event:"Feast", time:22*60, times:[18*60,23*60+30], guests:8,
  hint:"Many families eat the réveyon late, after midnight Mass. Pick the time you'll sit down.",
  groups:[["main","Meats"],["side","Rice, salad & sauces"],["fritay","Fritay"],["dessert","Desserts"],["drink","Drinks"]],
  dishes:[
    ["griot","main",true,{ahead:[[-1,"Marinate the griot overnight (step 1)."]],stove:[[-150,"Simmer the griot (step 2), then cook off the liquid (step 3)."],[-20,"Fry the griot until crisp (step 4)."]]}],
    ["tasso","main",false,{ahead:[[-1,"Marinate the tasso overnight (step 1)."]],stove:[[-180,"Simmer the tasso, then cook off the liquid (steps 2–3)."],[-25,"Fry the tasso (step 4)."]]}],
    ["poul-nan-sos","main",false,{ahead:[[-1,"Marinate the chicken overnight (step 1)."]],stove:[[-90,"Brown the chicken and simmer it in the sauce (steps 2–5)."]]}],
    ["diri-ak-pwa","side",true,{stove:[[-50,"Make the diri ak pwa."]]}],
    ["salade-russe","side",true,{ahead:[[-1,"Make the salade russe and chill it overnight."]]}],
    ["pikliz","side",true,{ahead:[[-4,"Make the pikliz. It needs at least a day, and gets better over a few."]]}],
    ["ti-malice","side",false,{stove:[[-30,"Make the Sòs Ti Malice."]]}],
    ["akra","fritay",true,{stove:[[-90,"Grate the malanga and season the akra (steps 1–2)."],[-60,"Fry the akra in batches (step 3)."]]}],
    ["bannann-peze","fritay",true,{stove:[[-45,"Make the garlic-lime soak for the bannann peze (step 1)."],[-35,"Peel, fry, smash and fry the plantains again (steps 2–5)."]]}],
    ["marinad","fritay",false,{stove:[[-100,"Make the marinad batter and let it rest (steps 1–3)."],[-75,"Fry the marinad (steps 4–5)."]]}],
    ["haitian-beef-pate","fritay",false,{ahead:[[-1,"Make the pate filling (step 1) and refrigerate it."]],stove:[[-70,"Heat the oven to 400°F. Cut, fill and seal the pate (steps 2–3)."],[-45,"Pate in, 20–25 minutes."]]}],
    ["pate-kode","fritay",false,{ahead:[[-1,"Make the pate kode filling (steps 2–3) and refrigerate it."]],stove:[[-110,"Make the pate kode dough, fill and seal (steps 1 and 4)."],[-85,"Fry the pate kode."]]}],
    ["haitian-cake","dessert",true,{ahead:[[-1,"Bake the gato ayisyen."]]}],
    ["pen-patat","dessert",false,{ahead:[[-1,"Bake the pen patat and let it cool overnight."]]}],
    ["dous-makos","dessert",false,{ahead:[[-2,"Make the dous makos."]]}],
    ["rum-punch","drink",true,{stove:[[-120,"Make the rum punch and chill it."]]}]],
  short:{"griot":"Griot","tasso":"Tasso","poul-nan-sos":"Poul nan sos","diri-ak-pwa":"Diri ak pwa","salade-russe":"Salade russe","pikliz":"Pikliz","ti-malice":"Sòs ti malice","akra":"Akra","bannann-peze":"Bannann peze","marinad":"Marinad","haitian-beef-pate":"Pate","pate-kode":"Pate kode","haitian-cake":"Gato ayisyen","pen-patat":"Pen patat","dous-makos":"Dous makos","rum-punch":"Rum punch"},
  ahead:[SHOP(-5,"for the réveyon. Haitian and Caribbean markets have malanga, plantains and Scotch bonnets"),[-2,"Make a batch of epis if you're low. Most of these dishes start with it.","epis"]],
  day:[[0,"Réveyon! Jwaye Nwèl 🎄","feast"],LEFTOVERS],
  notes:()=>`<ul><li><b>Kremas:</b> the holiday drink is made with coconut milk or cream of coconut, so it's out. Our Haitian rum punch or egg-free holiday nog can fill its spot.</li><li><b>Pen mayi and some holiday cakes:</b> often coconut milk, raisins or nuts.</li><li><b>Tablèt pistach and poul ak nwa:</b> peanut brittle, and chicken with cashews.</li><li><b>Aransò (smoked herring), lambi (conch) and fish:</b> in pate, salads and stews. Fish and shellfish are out.</li><li><b>Salade russe:</b> most families add hard-boiled eggs and often green peas. Ours has neither.</li><li><b>Store-bought epis and bouillon cubes:</b> check the labels.</li><li><b>Plates from family and friends:</b> share your Chef Card ahead of time, and keep safe serving spoons separate.</li></ul>`,
  safety:`<ul><li><b>Frying:</b> keep kids back from the hot oil, and never leave a pot of oil on the heat.</li><li><b>Pork:</b> griot is simmered until tender and then fried, so it's well done.</li>${SAFE_BASICS}</ul>`},

{ id:"newyear", name:"New Year's Eve", ico:"🥂", date:y=>new Date(y,11,31,12), event:"Party starts", time:21*60, times:[17*60,22*60], guests:8,
  groups:[["snack","Party food"],["drink","Drinks"],["after","New Year's Day"]],
  dishes:[
    ["seven-layer-dip","snack",true,{stove:[[-90,"Make the seven-layer dip and chill it."]]}],
    ["queso-dip","snack",true,{stove:[[-15,"Make the queso. Keep it warm on low, stirring now and then."]]}],
    ["beef-empanadas","snack",true,{ahead:[[-1,"Make the empanada dough and filling (steps 1–2) and refrigerate them."]],stove:[[-60,"Heat the oven to 400°F. Roll, fill and shape the empanadas (step 3)."],[-30,"Empanadas in, 20–25 minutes."]]}],
    ["pigs-in-a-blanket","snack",true,{stove:[[40,"Turn the oven up to 425°F, and wrap the pigs in a blanket (steps 2–4)."],[55,"Pigs in a blanket in, 14–16 minutes."]]}],
    ["pate-kode","snack",false,{ahead:[[-1,"Make the pate kode filling (steps 2–3) and refrigerate it."]],stove:[[-80,"Make the pate kode dough, then fill and seal the patties (steps 1 and 4)."],[-30,"Fry the pate kode in batches."]]}],
    ["beef-sliders","snack",false,{stove:[[110,"Set the oven to 400°F and bake the beef for the sliders (step 1)."],[127,"Build the sliders and bake 5–7 minutes."]]}],
    ["akra","snack",false,{stove:[[-75,"Grate the malanga and season the akra (steps 1–2)."],[-25,"Fry the akra in batches (step 3)."]]}],
    ["haitian-beef-pate","snack",false,{ahead:[[-1,"Make the pate filling (step 1) and refrigerate it."]],stove:[[-55,"Cut, fill and seal the pate (steps 2–3)."],[-30,"Pate in at 400°F on the other rack, 20–25 minutes."]]}],
    ["citrus-sangria","drink",true,{stove:[[-180,"Make the sangria and chill it at least 2 hours."]]}],
    ["rum-punch","drink",false,{stove:[[-90,"Make the rum punch and chill it."]]}],
    ["ginger-lemonade","drink",true,{stove:[[-45,"Make the sparkling ginger lemonade for anyone not drinking."]]}],
    ["soup-joumou","after",true,{stove:[[-300,"Marinate the beef for tomorrow's Soup Joumou (step 1) and refrigerate it overnight."]],after:[[1,"Make Soup Joumou (steps 2–6). Haitian families eat it on January 1 to celebrate Haiti's independence."]]}],
    ["collard-greens","after",false,{after:[[1,"Make the collard greens. Greens on New Year's Day are for money in the new year."]]}]],
  short:{"seven-layer-dip":"Seven-layer dip","queso-dip":"Queso","beef-empanadas":"Empanadas","pigs-in-a-blanket":"Pigs in a blanket","pate-kode":"Pate kode","beef-sliders":"Sliders","citrus-sangria":"Citrus sangria","rum-punch":"Rum punch","ginger-lemonade":"Ginger lemonade","soup-joumou":"Soup Joumou","akra":"Akra","haitian-beef-pate":"Haitian pate","collard-greens":"Collard greens"},
  ahead:[SHOP(-3,"for the party"),[-1,"Chill the bubbly, and set out glasses and napkins.","chill"]],
  day:[[0,"Party time! 🎉","party"],[24*60,"Midnight! Happy New Year 🥂","midnight",1]],
  notes:()=>`<ul><li><b>Champagne and wine:</b> some are clarified with egg whites or isinglass, which comes from fish. Very little remains, and bottles labeled vegan skip both.</li><li><b>Party mixes, nut bowls and cheese boards:</b> nuts, and crackers with sesame seeds.</li><li><b>Store-bought dips:</b> spinach and artichoke dips often have mayo (egg), and hummus has tahini (sesame).</li><li><b>Black-eyed peas and lentils for luck:</b> black-eyed peas are a bean, but double-check before using lentils or peas if avoiding peas.</li>${CARD}</ul>`,
  safety:`<ul><li><b>Party food:</b> put out small amounts and refill from the fridge or oven. Nothing perishable should sit out more than 2 hours.</li><li><b>Fried pate kode:</b> keep kids back from the oil, and never leave it on the heat.</li><li>Plan rides home for anyone who's been drinking.</li></ul>`},

{ id:"superbowl", name:"Super Bowl", ico:"🏈", date:y=>nthDow(y,1,0,2), event:"Kickoff", time:18*60+30, times:[15*60,20*60], guests:8,
  hint:"Kickoff is usually around 6:30 PM Eastern.",
  groups:[["wings","Wings"],["snack","Snacks"],["dip","Dips & dressing"],["drink","Drinks"]],
  dayIf:[{k:"wings",ids:["buffalo-wings","garlic-parmesan-wings","bbq-wings","honey-garlic-wings","lemon-pepper-wings"],items:[[-105,"Heat the oven to 250°F with racks in the upper and lower middle. One pan of wings fits on each rack."],[-60,"Raise the oven to 425°F for the wings."]]}],
  dishes:[
    ["buffalo-wings","wings",true,{serv:"base",stove:[[-95,"Buffalo wings: pat dry, coat and put them in at 250°F (steps 1–3)."],[-15,"Buffalo wings out. Toss them in the sauce (steps 6–7)."]]}],
    ["garlic-parmesan-wings","wings",true,{serv:"base",stove:[[-95,"Garlic Parmesan wings: pat dry, coat and put them in at 250°F (steps 1–3)."],[-15,"Garlic Parmesan wings out. Toss them in the garlic butter and cheese (steps 5–6)."]]}],
    ["bbq-wings","wings",false,{serv:"base",stove:[[-95,"BBQ wings: pat dry, coat and put them in at 250°F (steps 1–3)."],[-20,"BBQ wings: toss in sauce and bake 5 minutes more (step 6)."]]}],
    ["honey-garlic-wings","wings",false,{serv:"base",stove:[[-95,"Honey garlic wings: pat dry, coat and put them in at 250°F."],[-15,"Honey garlic wings out. Toss them in the sauce."]]}],
    ["lemon-pepper-wings","wings",false,{serv:"base",stove:[[-95,"Lemon pepper wings: pat dry, coat and put them in at 250°F."],[-15,"Lemon pepper wings out. Toss them in the lemon pepper butter."]]}],
    ["pigs-in-a-blanket","snack",true,{stove:[[-35,"Make the dough and wrap the pigs in a blanket (steps 2–4)."],[-12,"Pigs in a blanket in at 425°F, 14–16 minutes."]]}],
    ["loaded-tater-tots","snack",false,{stove:[[10,"Turn the oven up to 450°F."],[20,"Tater tots in (step 1). Cook the bacon while they bake."],[47,"Load the tots and melt the cheese (step 3)."]]}],
    ["loaded-nachos","snack",false,{stove:[[52,"Set the oven to 400°F for the nachos, and brown the beef (step 2)."],[57,"Chips in to crisp (step 1)."],[70,"Pile on the toppings and melt (steps 3–4)."]]}],
    ["beef-sliders","snack",true,{stove:[[80,"Halftime is coming: set the oven to 400°F and bake the beef for the sliders (step 1)."],[97,"Build the sliders and bake 5–7 minutes (steps 2–4)."]]}],
    ["pretzel-bites","snack",false,{stove:[[25,"Make the pretzel dough and let it rise (steps 1–3)."],[107,"Oven up to 425°F. Shape and boil the pretzel bites (steps 4–6)."],[118,"Pretzel bites in, 12–15 minutes."]]}],
    ["jalapeno-poppers","snack",false,{stove:[[-40,"Fill and top the jalapeño poppers (steps 1–2)."],[-12,"Jalapeño poppers in at 425°F on the other rack, about 15–18 minutes."]]}],
    ["queso-dip","dip",true,{stove:[[-10,"Make the queso. Keep it warm on low."]]}],
    ["buffalo-chicken-dip","dip",true,{stove:[[-30,"Cook and shred the chicken for the buffalo dip, if it isn't ready."],[-15,"Make the buffalo chicken dip on the stove and keep it warm on low."]]}],
    ["spinach-artichoke-dip","dip",false,{stove:[[60,"Mix the spinach artichoke dip (step 1)."],[80,"Spinach artichoke dip in at 400°F next to the slider beef, 20–25 minutes."]]}],
    ["seven-layer-dip","dip",true,{stove:[[-120,"Make the seven-layer dip and chill it."]]}],
    ["ranch-dressing","dip",true,{stove:[[-150,"Make the ranch for the wings and chill it."]]}],
    ["sweet-tea","drink",false,{stove:[[-180,"Brew the sweet tea and chill it."]]}],
    ["ginger-lemonade","drink",false,{stove:[[-30,"Make the sparkling ginger lemonade."]]}]],
  short:{"buffalo-wings":"Buffalo","garlic-parmesan-wings":"Garlic Parmesan","bbq-wings":"BBQ","honey-garlic-wings":"Honey garlic","lemon-pepper-wings":"Lemon pepper","pigs-in-a-blanket":"Pigs in a blanket","loaded-tater-tots":"Loaded tots","loaded-nachos":"Nachos","beef-sliders":"Sliders","pretzel-bites":"Pretzel bites","queso-dip":"Queso","seven-layer-dip":"Seven-layer dip","ranch-dressing":"Ranch","sweet-tea":"Sweet tea","ginger-lemonade":"Ginger lemonade","jalapeno-poppers":"Jalapeño poppers","buffalo-chicken-dip":"Buffalo chicken dip","spinach-artichoke-dip":"Spinach artichoke dip"},
  servNote:"Each wing flavor is one pan (about 3 lb, feeds 4). Two pans fit in the oven at once.",
  ahead:[SHOP(-3,"for the party"),[-1,"Make sure you have foil, sheet pans with wire racks, and paper towels.","gear"]],
  day:[[0,"Kickoff! 🏈","kick"],[100,"Halftime.","half"]],
  notes:()=>`<ul><li><b>Takeout wings:</b> shared fryers, and some sauces have fish sauce, sesame or peanuts. Ours are oven-baked.</li><li><b>Store-bought ranch and blue cheese dressing:</b> usually egg, sometimes mustard. Make our ranch.</li><li><b>Chips:</b> many are fried in sunflower oil. Check the bag.</li><li><b>Party mix and hummus:</b> nuts, and tahini (sesame).</li>${CARD}</ul>`,
  safety:`<ul><li><b>Wings:</b> 165°F in the thickest piece.</li><li><b>Game-day food sits out:</b> put out one round at a time. Nothing perishable out more than 2 hours.</li></ul>`},

{ id:"valentines", name:"Valentine's Day", ico:"❤️", date:y=>new Date(y,1,14,12), event:"Dinner", time:19*60+30, times:[17*60,21*60+30], guests:2,
  groups:[["main","Dinner"],["side","Sides"],["dessert","Dessert"],["drink","Drinks"]],
  dishes:[
    ["alton-rib-eye","main",true,{stove:[[-45,"Take the steak out to warm up. Put the skillet in the oven and heat it to 500°F (step 1)."],[-12,"Sear the steak and finish it in the oven (steps 2–4)."],[-6,"Rest the steak, then slice it (step 5)."]]}],
    ["garlic-mashed-potatoes","side",true,{stove:[[-45,"Start the potatoes boiling."],[-15,"Drain and mash the potatoes. Cover to keep warm."]]}],
    ["garlic-green-beans","side",true,{stove:[[-15,"Cook the garlic butter green beans."]]}],
    ["cucumber-tomato-salad","side",false,{stove:[[-30,"Make the cucumber tomato salad and chill it."]]}],
    ["mug-lava-cake","dessert",true,{stove:[[45,"Dessert: make the lava cakes in their mugs, about a minute each in the microwave."]]}],
    ["lemon-cheesecake-cups","dessert",false,{stove:[[-180,"Make the lemon cheesecake cups and chill them at least 2 hours."]]}],
    ["chocolate-cupcakes","dessert",false,{ahead:[[-1,"Bake and frost the chocolate cupcakes."]]}],
    ["alton-martini","drink",false,{stove:[[-5,"Mix the martinis."]]}],
    ["brazilian-lemonade","drink",true,{stove:[[-10,"Make the Brazilian lemonade."]]}]],
  short:{"alton-rib-eye":"Rib-eye","garlic-mashed-potatoes":"Mashed potatoes","garlic-green-beans":"Green beans","cucumber-tomato-salad":"Cucumber salad","mug-lava-cake":"Lava cakes","lemon-cheesecake-cups":"Cheesecake cups","chocolate-cupcakes":"Cupcakes","alton-martini":"Martinis","brazilian-lemonade":"Brazilian lemonade"},
  ahead:[SHOP(-3),[-7,"Going out instead? Call the restaurant ahead about your allergies, and bring the chef card from the Allergies tab.","out"]],
  day:[[0,"Dinner! ❤️","dinner"]],
  notes:()=>`<ul><li><b>Boxed chocolates:</b> nut, coconut and berry fillings, and \"may contain\" warnings. Read every label, or pick a plain bar you trust.</li><li><b>Chocolate-covered strawberries and berry desserts:</b> berries.</li><li><b>Restaurant desserts:</b> often egg, nuts or berries. Ask before ordering.</li><li><b>Sparkling wine:</b> some is clarified with egg whites or fish-based isinglass. Bottles labeled vegan skip both.</li>${CARD}</ul>`,
  safety:`<ul><li><b>Steak:</b> the USDA's safe temperature is 145°F with a 3-minute rest. Many cooks stop at 130°F for medium-rare.</li></ul>`},

{ id:"easter", name:"Easter", ico:"🐣", date:easterDate, event:"Dinner", time:14*60, times:[11*60,18*60], guests:6, oven:400,
  main:"ham", mains:{ham:HAM,
    lamb:{id:"roast-leg-of-lamb",chip:"🍖 Leg of lamb",noun:"lamb",roast:95,restMin:20,restMax:45,
      size:g=>g>8?`A 4–5 lb boneless leg feeds about 8. For ${g}, roast two side by side and add about 15 minutes.`:`A 4–5 lb boneless leg feeds ${g} with some leftovers.`,
      ahead:[[-1,"Rub the lamb with the garlic-rosemary paste (step 1) and refrigerate it overnight."]],
      day:[["in",-60,"Take the lamb out of the fridge."],["in",-20,"Heat the oven to 425°F."],["in",0,"Lamb goes in at 425°F."],["in",20,"Lower the oven to 350°F."],["in",60,"Start checking the lamb: 135°F in the center for medium."],["out",0,"Lamb out to rest under foil.{OVEN}"],["out",10,"Make the mint sauce (step 6)."],["meal",-15,"Slice the lamb."]]},
    none:{chip:"No roast"}},
  groups:[["morning","Easter morning"],["side","Sides"],["bread","Bread"],["dessert","Desserts"]],
  dishes:[
    MORNING_ROLLS(false),
    ["cheesy-grits","morning",false,{stove:[[8*60+30,"Make the cheesy grits for breakfast.",1]]}],
    SIDE("garlic-mashed-potatoes",true), SIDE("baked-mac-and-cheese",true), SIDE("brown-butter-glazed-carrots",true),
    ["garlic-green-beans","side",false,{stove:[[-15,"Cook the garlic butter green beans."]]}],
    ["roasted-asparagus","side",true,{oven:{min:14,last:true,name:"asparagus",in:"Asparagus in to roast, spread on a sheet pan"}}],
    SIDE("green-bean-casserole",false), SIDE("sweet-potato-casserole",false), SCALLOPED,
    ROLLS,
    ["egg-free-carrot-cake","dessert",true,{ahead:[[-1,"Bake the carrot cake, and frost it once it's completely cool (steps 1–5). Keep it in the fridge."]]}],
    ["key-lime-bars","dessert",false,{serv:"batch",ahead:[[-1,"Bake the key lime bars and chill them overnight."]]}],
    ["banana-pudding","dessert",false,{ahead:[[-1,"Make the banana pudding and chill it overnight."]]}],
    ["lemon-cheesecake-cups","dessert",false,{stove:[[-180,"Make the lemon cheesecake cups and chill them."]]}]],
  short:{"cinnamon-rolls":"Cinnamon rolls","cheesy-grits":"Cheesy grits","garlic-mashed-potatoes":"Mashed potatoes","baked-mac-and-cheese":"Mac and cheese","brown-butter-glazed-carrots":"Glazed carrots","garlic-green-beans":"Green beans","green-bean-casserole":"Green bean casserole","sweet-potato-casserole":"Sweet potato casserole","dinner-rolls":"Dinner rolls","key-lime-bars":"Key lime bars","banana-pudding":"Banana pudding","lemon-cheesecake-cups":"Cheesecake cups","roasted-asparagus":"Roasted asparagus","scalloped-potatoes":"Scalloped potatoes","egg-free-carrot-cake":"Carrot cake"},
  ahead:[SHOP(-4),[-7,"Planning an egg hunt? Use plastic eggs filled with allergy-safe treats.","hunt"]],
  aheadLast:[[-1,"Pick up anything you forgot, and clear space in the fridge.","lastshop"]],
  day:[[0,"Dinner! 🐣","dinner"],LEFTOVERS],
  notes:()=>`<ul><li><b>Egg dyeing, egg hunts and deviled eggs:</b> a lot of egg handling. Use plastic eggs, and wash hands and surfaces after anyone handles real ones.</li><li><b>Hot cross buns and Easter breads:</b> egg, and usually an egg wash.</li><li><b>Carrot cake, coconut cake and macaroons:</b> egg, often walnuts or pecans, and coconut.</li><li><b>Easter candy:</b> nuts, coconut and \"may contain\" warnings. Seasonal shapes can be made differently from the regular version, so read every label.</li><li><b>Ham glazes:</b> many are honey-mustard. Ours is brown sugar, honey and orange.</li><li><b>Quiche and frittatas at brunch:</b> egg.</li>${CARD}</ul>`,
  safety:`<ul><li><b>Ham:</b> a fully cooked ham is reheated to 140°F. Whole leftover ham keeps about a week; slices 3–4 days.</li><li><b>Real hunt eggs:</b> not safe to eat after more than 2 hours out of the fridge.</li>${SAFE_BASICS}</ul>`},

{ id:"cookout", name:"Summer cookout", ico:"🍔", date:y=>[lastDow(y,4,1),new Date(y,6,4,12),nthDow(y,8,1,1)], title:d=>({4:"Memorial Day cookout",6:"Fourth of July cookout",8:"Labor Day cookout"})[d.getMonth()]||"Summer cookout", lead:21,
  event:"Eat", time:15*60, times:[11*60,19*60], guests:8,
  groups:[["main","Off the grill"],["side","Sides"],["dessert","Desserts"],["drink","Drinks"]],
  dayIf:[{k:"grill",ids:["smash-burgers","turkey-burgers","grilled-corn","huli-huli-chicken","bbq-ribs","grilled-hot-dogs"],items:[[-45,"Heat the grill or griddle and scrub the grates clean."]]}],
  dishes:[
    ["smash-burgers","main",true,{stove:[[-20,"Toast the buns, then cook the smash burgers in batches."]]}],
    ["turkey-burgers","main",false,{stove:[[-40,"Mix and shape the turkey burgers (steps 1–3)."],[-20,"Cook the turkey burgers (steps 4–6)."]]}],
    ["huli-huli-chicken","main",false,{ahead:[[-1,"Make the huli huli sauce and marinate the chicken overnight (steps 1–2)."]],stove:[[-35,"Start the rice."],[-20,"Grill or broil the chicken, basting at the end (steps 4–5)."]]}],
    ["bbq-ribs","main",false,{ahead:[[-1,"Rub and bake the ribs in foil (steps 1–3). Cool and refrigerate them in the foil."]],stove:[[-25,"Sauce the ribs and grill them, about 15 minutes from the fridge."]]}],
    ["grilled-hot-dogs","main",true,{stove:[[-15,"Grill the hot dogs and toast the buns."]]}],
    ["soft-buns","main",true,{serv:"batch",ahead:[[-1,"Bake the burger buns. Store-bought buns often have sesame seeds or egg."]]}],
    ["classic-potato-salad","side",true,{ahead:[[-1,"Make the potato salad. It's better after a night in the fridge."]],stove:[[-5,"Potato salad out of the fridge, onto ice or into the shade."]]}],
    ["grilled-corn","side",true,{stove:[[-30,"Grill the corn, turning, about 10–12 minutes."]]}],
    ["baked-beans","side",true,{ahead:[[-1,"Make the baked beans. They're better the next day."]],stove:[[-30,"Reheat the baked beans on the stove."]]}],
    ["creamy-coleslaw","side",true,{stove:[[-75,"Make the coleslaw and chill it."]]}],
    ["macaroni-salad","side",false,{ahead:[[-1,"Make the macaroni salad and chill it overnight."]]}],
    ["cucumber-tomato-salad","side",false,{stove:[[-30,"Make the cucumber tomato salad and chill it."]]}],
    ["apple-coleslaw","side",false,{stove:[[-75,"Make the caramelized apple coleslaw and chill it."]]}],
    ["watermelon-lime-granita","dessert",true,{ahead:[[-1,"Make the watermelon granita. It needs about 3 hours of freezing and scraping."]]}],
    ["key-lime-bars","dessert",false,{serv:"batch",ahead:[[-1,"Bake the key lime bars and chill them overnight."]]}],
    ["banana-pudding","dessert",false,{ahead:[[-1,"Make the banana pudding and chill it overnight."]]}],
    ["no-churn-ice-cream","dessert",false,{ahead:[[-1,"Make the no-churn ice cream. It needs 6 hours in the freezer."]]}],
    ["lemonade","drink",true,{stove:[[-90,"Make the lemonade and chill it."]]}],
    ["sweet-tea","drink",false,{stove:[[-150,"Brew the sweet tea and chill it at least an hour."]]}]],
  short:{"smash-burgers":"Smash burgers","bbq-ribs":"BBQ ribs","grilled-hot-dogs":"Hot dogs","baked-beans":"Baked beans","creamy-coleslaw":"Coleslaw","macaroni-salad":"Macaroni salad","turkey-burgers":"Turkey burgers","huli-huli-chicken":"Huli huli chicken","soft-buns":"Homemade buns","classic-potato-salad":"Potato salad","grilled-corn":"Grilled corn","cucumber-tomato-salad":"Cucumber salad","apple-coleslaw":"Apple coleslaw","watermelon-lime-granita":"Watermelon granita","key-lime-bars":"Key lime bars","banana-pudding":"Banana pudding","no-churn-ice-cream":"Ice cream","lemonade":"Lemonade","sweet-tea":"Sweet tea"},
  ahead:[SHOP(-3),[-1,"Fill coolers with ice packs, and freeze a few jugs of water.","ice"],[-1,"Check the grill: fuel, a clean grate and a meat thermometer.","grill"]],
  day:[[0,"Eat! 🍔","eat"],[60,"Hot out (above 90°F)? Cold dishes go back on ice or in the fridge within 1 hour.","hot"],[120,"Within 2 hours: everything back in the fridge or cooler.","leftovers"]],
  notes:()=>`<ul><li><b>Buns:</b> many have sesame seeds or egg wash. Our homemade buns skip both.</li><li><b>Mustard:</b> it's in yellow mustard, many relishes, BBQ sauces, dressings and store-bought potato and macaroni salads. Ours are mustard-free.</li><li><b>Store-bought potato, macaroni and egg salads and coleslaw:</b> egg mayo, and often mustard.</li><li><b>Hot dogs and sausages:</b> check the seasoning for mustard.</li><li><b>Shared grills:</b> fish, shrimp and sesame or peanut marinades. Grill allergy-safe food first on clean grates, or on foil.</li><li><b>Red, white and blue desserts:</b> strawberry shortcake, blueberry pie and flag cakes are berries.</li><li><b>S'mores:</b> check the marshmallows and chocolate for egg and nut warnings.</li><li><b>Chips and tropical drinks:</b> chips fried in sunflower oil, and coconut in piña coladas.</li></ul>`,
  safety:`<ul><li><b>Heat:</b> perishable food can sit out 2 hours, or just 1 hour when it's above 90°F. Keep coolers in the shade.</li><li><b>Done:</b> burgers 160°F, turkey and chicken 165°F.</li><li><b>Raw and cooked:</b> use a clean plate for cooked meat, never the one that carried it out raw.</li></ul>`},

{ id:"halloween", name:"Halloween", ico:"🎃", date:y=>new Date(y,9,31,12), event:"Dinner", time:17*60, times:[16*60,19*60], guests:4,
  groups:[["main","Dinner"],["dessert","Treats"],["drink","Drinks"]],
  dishes:[
    ["turkey-veggie-chili","main",true,{stove:[[-75,"Start the chili. It simmers about 45 minutes."]]}],
    ["egg-free-cornbread","main",true,{stove:[[-40,"Heat the oven to 400°F with the buttered pan inside (step 1)."],[-25,"Cornbread batter into the hot pan and into the oven (steps 2–4)."]]}],
    ["monster-treats","dessert",true,{serv:"batch",ahead:[[-1,"Make the monster treats, and decorate them once they set."]]}],
    ["pumpkin-cookies","dessert",true,{serv:"batch",ahead:[[-1,"Bake the pumpkin spice cookies and keep them airtight."]]}],
    ["popcorn-balls","dessert",false,{serv:"batch",ahead:[[-1,"Make the popcorn balls and wrap them."]]}],
    ["stovetop-popcorn","dessert",false,{stove:[[150,"Make popcorn for a scary movie."]]}],
    ["apple-cider","drink",true,{stove:[[-30,"Simmer the spiced cider and keep it warm."]]}],
    ["hot-chocolate","drink",false,{stove:[[140,"Make hot chocolate for when everyone's back inside."]]}]],
  short:{"turkey-veggie-chili":"Turkey chili","egg-free-cornbread":"Cornbread","monster-treats":"Monster treats","pumpkin-cookies":"Pumpkin cookies","popcorn-balls":"Popcorn balls","stovetop-popcorn":"Popcorn","apple-cider":"Spiced cider","hot-chocolate":"Hot chocolate"},
  ahead:[[-7,"Buy treats to hand out. Non-food treats like stickers and glow sticks are safe for every kid, and a teal pumpkin on the porch tells allergy families you have them.","treats"],SHOP(-3,"for dinner")],
  day:[[0,"Dinner! 🎃","dinner"],[60,"Trick-or-treat time!","tot"],[130,"Sort the candy before anyone digs in. Anything containing an allergen goes in its own bag.","sort"]],
  notes:()=>`<p>Candy guide for common allergies. Read every wrapper, in good light.</p><ul><li><b>Peanuts and tree nuts:</b> peanut butter cups and candy bars with peanuts, almonds or hazelnuts. Plain chocolate often says \"may contain peanuts or tree nuts.\"</li><li><b>Coconut:</b> coconut-filled bars, and anything with toasted coconut.</li><li><b>Egg:</b> nougat, the chewy center of many candy bars, and marshmallow-creme fillings can contain egg whites.</li><li><b>Sunflower and sesame:</b> sunflower lecithin in some chocolate, and sesame candies like halva and sesame snaps.</li><li><b>Berries:</b> strawberry, raspberry and berry candies and fruit snacks can contain real fruit.</li><li><b>Fun-size and holiday shapes</b> can have different ingredients or factory lines than the full-size version.</li><li><b>Homemade treats, caramel apples and popcorn balls:</b> skip them. You can't see what's inside, and raw apple bothers a birch pollen allergy.</li></ul>`,
  safety:`<ul><li>Skip anything unwrapped, opened or homemade by strangers.</li><li>Chili leftovers keep 3–4 days, or freeze them for up to 3 months.</li></ul>`}
];
// the planners' leftover soup uses the turkey you already have, so it doesn't go on the shopping list
tgd("leftover-turkey-soup").noshop=true;
