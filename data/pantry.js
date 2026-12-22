/* What's at home: one name per thing we keep, and what can stand in for what.
   What can I make? and the "Missing" notes on recipes read this file. Recipes word the same thing many ways
   ("kosher salt", "coarse salt", "salt"), so this says what counts as one item at home.
   The shopping list isn't changed by any of it: it still uses each recipe's own words, so it says exactly what to buy.

   SAME     a recipe's wording → the one item it is at home. Everything on the left shows as the single button on the right.
   EITHER   a recipe line that takes this or that ("corn or flour tortillas") → the items that each cover it.
            It gets no button of its own. The first item is the one that's ticked when someone says they have it.
   STANDIN  an item a recipe asks for → other items that work in its place. A recipe covered this way counts as
            ready and names the swap on its page. A list inside the list means all of those together.
            Stand-ins don't chain: only what's written on a line counts for that line.
   SWAPTIP  how to make a swap that isn't one for one: "item" for any stand-in, or "item>stand-in" for one of them.
   HOMENAME the name on the button, when the recipe wording reads badly there. HOMEMORE adds what it covers, in brackets.
   AISLE    items the category rules in data/shopping.js put in the wrong place.

   Before adding a pair, check it against the allergy rules in data/safety.js (ASK_RULES). Only pair things that are
   already ingredients in this box, and never pair across one of the household's allergens: Egg-Free Mayo is never store mayo.
   A stand-in's own label check is added to Before you cook on the recipe. */

const SAME={
 // whole things instead of recipe parts (lemons, not lemon juice)
 "lemon juice":"lemons","lemon zest":"lemons","lemon":"lemons",
 "lime juice":"limes","lime zest":"limes","lime":"limes","lime wedge":"limes",
 "orange juice":"oranges","orange zest":"oranges","orange":"oranges","navel oranges":"oranges","orange juice plus 1 tsp orange zest":"oranges",
 "garlic clove":"garlic","green onion":"green onions",
 "shredded green cabbage":"green cabbage","shredded red cabbage":"red cabbage","broccoli florets":"broccoli",
 "mint leaves":"fresh mint","mint sprigs":"fresh mint",
 // salt is salt
 "coarse salt":"salt","kosher salt":"salt","fine salt":"salt",
 // produce
 "white onion":"onion","yellow or sweet onions":"onion","yellow onions":"onion",
 "roma tomatoes":"tomato","roma tomato":"tomato",
 "English cucumber":"cucumber",
 "apple":"apples","Pink Lady apple":"apples",
 "ears corn":"ears of corn",
 "shredded carrots":"carrot",
 "parsley or cilantro":"parsley","parsley leaves":"parsley","flat-leaf parsley":"parsley", // no recipe uses cilantro now (it tastes like soap); an old tick on this line is parsley
 "sprigs thyme":"thyme sprigs","thyme leaves":"thyme sprigs",
 "frozen sweet corn kernels":"frozen corn kernels",
 // meat
 "beef stew meat":"beef chuck","boneless beef chuck roast":"beef chuck",
 "boneless rib-eye steak":"ribeye steak",
 "boneless sirloin steak":"sirloin steak",
 "bone-in pork shoulder":"pork shoulder","boneless pork shoulder":"pork shoulder",
 "plain lean ham":"ham","plain ham":"ham","deli ham":"ham",
 "bone-in chicken thighs and drumsticks":"bone-in chicken thighs","chicken drumsticks":"bone-in chicken thighs",
 "chicken tenderloins":"chicken breast", // our staples list already counts them as chicken breasts
 "shredded cooked chicken":"cooked chicken",
 // dairy
 "sliced cheddar":"shredded cheddar","block feta cheese":"crumbled feta",
 // bread and tortillas
 "8-inch flour tortillas":"flour tortillas",
 "thick slices of day-old bread":"slices sandwich bread", // the French toast line says Texas toast or sturdy white bread
 "pitas or flatbreads":"pita breads","plain flatbreads":"pita breads",
 "thick slices crusty bread or sourdough":"loaf Italian or French bread",
 // pantry
 "cans pink or red kidney beans":"canned red kidney beans",
 "canned cannellini or great northern beans":"canned white beans","canned navy beans":"canned white beans",
 "cayenne pepper hot sauce":"hot sauce",
 "coarse yellow cornmeal":"cornmeal","fine cornmeal":"cornmeal","yellow cornmeal":"cornmeal",
 "beef broth":"low-sodium beef broth","additional beef broth":"low-sodium beef broth","chicken broth":"low-sodium chicken broth",
 "aged balsamic vinegar":"balsamic vinegar","capers in brine":"capers","hot black tea":"black tea bags",
 "saved juice from the pineapple chunks":"pineapple chunks","saved juice from the pineapple rings":"canned pineapple rings",
 "dried ground rosemary":"dried rosemary",
 "mild curry powder":"curry powder",
 "sazón seasoning":"packet sazón with achiote",
 "Dutch-process cocoa powder":"unsweetened cocoa powder",
 "dried penne":"short pasta","dried ziti":"short pasta","dried ziti or penne":"short pasta","penne or rigatoni pasta":"short pasta","elbow macaroni":"short pasta",
 "fettuccine or wide dried pasta":"dried fettuccine",
 "drops red food coloring":"food coloring","green food coloring":"food coloring",
 // bar
 "dark rum":"aged rum","plain cognac or brandy":"brandy"
};

const EITHER={
 "corn or flour tortillas":["flour tortillas","corn tortillas"],
 "flour or corn tortillas":["flour tortillas","corn tortillas"],
 "tortillas or taco shells":["flour tortillas","corn tortillas","taco shells"],
 "chicken thighs or breasts":["chicken breast","chicken thighs"],
 "canned black or pinto beans":["canned black beans","canned pinto beans"],
 "shortbread cookies or graham crackers":["graham crackers","shortbread cookies"],
 "parsley or dill":["parsley","dill"],"parsley or basil":["parsley","basil leaves"],"basil or parsley":["basil leaves","parsley"],"chives or parsley":["parsley","chopped chives"],
 "shallot or ½ onion":["onion","shallot"],"frozen pearl onions or 1 yellow onion":["onion","frozen pearl onions"],
 "kabocha or butternut squash":["butternut squash","kabocha squash"],
 "chicken or beef broth":["low-sodium chicken broth","low-sodium beef broth"],"warm chicken or vegetable broth":["low-sodium chicken broth","vegetable broth"],
 "bourbon or dark rum":["bourbon","aged rum"],
 "dried pasta":["short pasta","spaghetti","dried fettuccine"],
 "red or white onion":["onion","red onion"],
 "sirloin or ribeye steak":["ribeye steak","sirloin steak"],
 "ribeye or sirloin steak":["ribeye steak","sirloin steak"],
 "beef chuck roast or flank steak":["beef chuck","flank steak"]
};

const STANDIN={
 // produce
 "onion":["red onion"], "red onion":["onion"],
 "tomato":["cherry tomatoes"], "cherry tomatoes":["tomato"],
 "zucchini":["yellow summer squash"], "yellow summer squash":["zucchini"],
 "frozen corn kernels":["ears of corn"],
 "frozen chopped spinach":["baby spinach"],
 "bag coleslaw mix":["green cabbage"],
 "blood orange juice":["oranges"],
 "dill":["dried dill"], "dried dill":["dill"],
 "thyme sprigs":["dried thyme"], "dried thyme":["thyme sprigs"],
 // chicken and turkey
 "chicken breast":["chicken thighs"],
 "chicken thighs":["chicken breast","bone-in chicken thighs"],
 "bone-in chicken thighs":["whole chicken","chicken thighs"],
 "whole chicken":["bone-in chicken thighs"],
 "cooked chicken":["chicken breast","chicken thighs","bone-in chicken thighs","whole chicken","leftover turkey"],
 "leftover turkey":["cooked chicken"],
 // ground meat
 "ground beef":["ground turkey"], "ground turkey":["ground beef"],
 "ground pork":["ground turkey","ground beef"],
 "ground lamb":["ground beef"],
 // steak, pork and ham
 "ribeye steak":["sirloin steak","t-bone steaks"],
 "sirloin steak":["ribeye steak","flank steak","t-bone steaks"],
 "t-bone steaks":["ribeye steak","sirloin steak"],
 "flank steak":["sirloin steak","ribeye steak"],
 "pork tenderloin":["pork chop"],
 "ham":["fully cooked spiral-cut ham"],
 // broth: bouillon cubes are fine for the household's allergies, and the recipes say how many
 "low-sodium chicken broth":["bouillon cube"], "low-sodium beef broth":["bouillon cube"],
 "vegetable broth":["bouillon cube","low-sodium chicken broth"],
 "turkey stock":["bouillon cube"],
 // dairy and fats
 "grated Parmigiano-Reggiano":["finely grated pecorino romano"],
 "finely grated pecorino romano":["grated Parmigiano-Reggiano"],
 "cheese slices":["shredded cheddar"], "fresh mozzarella":["shredded mozzarella"],
 "buttermilk":[["milk","lemons"],["milk","white vinegar"]],
 "vegetable shortening":["butter","lard"],
 "lard":["vegetable shortening"],
 // bread and tortillas
 "corn tortillas":["flour tortillas"], "flour tortillas":["corn tortillas"],
 "hamburger buns":["slider buns or dinner rolls","slices sandwich bread"],
 "slider buns or dinner rolls":["hamburger buns"],
 "hot dog buns":["hoagie rolls","slices sandwich bread"],
 "hoagie rolls":["hot dog buns","loaf Italian or French bread"],
 "slices sandwich bread":["loaf Italian or French bread"],
 // cans
 "canned black beans":["canned pinto beans"],
 "canned refried beans":["canned pinto beans","canned black beans"],
 "canned crushed tomatoes":["canned tomatoes","canned tomato sauce"],
 "canned tomatoes":["canned crushed tomatoes"],
 "canned tomato sauce":["canned crushed tomatoes","tomato paste"],
 "canned pineapple rings":["pineapple chunks"],
 "marinara sauce":["pizza sauce"], "pizza sauce":["marinara sauce"],
 // baking and spices
 "bread flour":["all-purpose flour"],
 "self-rising flour":[["all-purpose flour","baking powder","salt"]],
 "light brown sugar":[["granulated sugar","molasses"]],
 "paprika":["smoked paprika"], "smoked paprika":["paprika"],
 "cayenne pepper":["red pepper flakes"], "red pepper flakes":["cayenne pepper"],
 "dried basil":["dried oregano or Italian seasoning"],
 "dried marjoram":["dried oregano or Italian seasoning"],
 "ground allspice":[["ground cinnamon","ground nutmeg","ground cloves"]], // the swap the check-first note gives
 "graham crackers":["shortbread cookies"],
 "pure maple syrup":["honey"],
 // vinegar
 "apple cider vinegar":["white vinegar","red wine vinegar","rice vinegar"],
 "white vinegar":["apple cider vinegar","rice vinegar"],
 "red wine vinegar":["apple cider vinegar","white vinegar"],
 "rice vinegar":["apple cider vinegar","white vinegar"],
 // pasta: any shape will do
 "spaghetti":["dried fettuccine","short pasta"],
 "dried fettuccine":["spaghetti","short pasta"],
 "short pasta":["spaghetti","dried fettuccine"],
 // bar
 "white rum":["aged rum"], "aged rum":["white rum"]
};

const SWAPTIP={
 "buttermilk":"Stir 1 tbsp lemon juice or white vinegar into each cup of milk and let it sit 5 minutes.",
 "self-rising flour":"For each cup, mix 1 cup all-purpose flour, 1½ tsp baking powder and ¼ tsp salt.",
 "light brown sugar":"Stir 1 tbsp molasses into each cup of granulated sugar.",
 "ground allspice":"Use an equal mix of the three.",
 "canned tomato sauce>tomato paste":"Thin the paste with an equal amount of water.",
 "canned tomato sauce>canned crushed tomatoes":"It's chunkier, so blend it if you want it smooth.",
 "canned crushed tomatoes>canned tomatoes":"Crush them with a spoon as they cook.",
 "canned crushed tomatoes>canned tomato sauce":"The sauce is thinner, so simmer a little longer.",
 "low-sodium chicken broth":"Dissolve 1 bouillon cube in every 2 cups of hot water, and go easy on added salt.",
 "low-sodium beef broth":"Dissolve 1 bouillon cube in every 2 cups of hot water, and go easy on added salt.",
 "turkey stock":"Dissolve the bouillon cubes in hot water, as the recipe line says.",
 "dill":"Use a third as much dried.",
 "dried dill":"Use three times as much fresh.",
 "thyme sprigs":"The recipe line gives the dried amount.",
 "dried thyme":"Use three times as much fresh, leaves only.",
 "cooked chicken":"Cook it plain first, then chop or shred it.",
 "cooked chicken>leftover turkey":"",
 "frozen corn kernels":"Cut the kernels off the cob.",
 "frozen chopped spinach":"Wilt about 1 lb fresh for every 10 oz frozen, then cool it and squeeze it dry.",
 "bag coleslaw mix":"Shred it finely, and add a grated carrot if you have one.",
 "canned refried beans":"Drain them, then mash with a little oil and water over low heat.",
 "bone-in chicken thighs>chicken thighs":"Boneless cooks faster, so start checking early.",
 "bone-in chicken thighs>whole chicken":"Cut it into pieces first.",
 "chicken thighs>bone-in chicken thighs":"Cut the meat off the bone, or cook it longer.",
 "hoagie rolls>loaf Italian or French bread":"Cut the loaf into sandwich lengths.",
 "cayenne pepper":"Flakes are milder, so use a little more.",
 "red pepper flakes":"Cayenne is hotter, so use about half.",
 "pork tenderloin":"Use boneless chops, cut to the size the recipe asks for.",
 "sirloin steak>t-bone steaks":"Cut the meat off the bone first.",
 "rice vinegar":"Add a pinch of sugar.",
 "canned pineapple rings":"Drain them well, save the juice, and pack them in one tight layer.",
 "short pasta":"Break it into short pieces."
};

const HOMENAME={
 "onion":"onions","red onion":"red onions","tomato":"tomatoes","cucumber":"cucumbers","carrot":"carrots",
 "ears of corn":"corn on the cob","blood orange juice":"blood oranges","russet potatoes":"potatoes",
 "head cauliflower":"cauliflower","celery stalks":"celery","seedless watermelon":"watermelon",
 "dill":"fresh dill","parsley":"fresh parsley","thyme sprigs":"fresh thyme","bag coleslaw mix":"coleslaw mix",
 "bone-in beef rib roast":"beef rib roast","bone-in chicken thighs":"bone-in chicken","chicken breast":"chicken breasts",
 "deli turkey breast":"deli turkey","fully cooked spiral-cut ham":"spiral-cut ham","leftover turkey":"cooked turkey",
 "low-sodium chicken broth":"chicken broth","low-sodium beef broth":"beef broth","mild italian sausage":"mild Italian sausage","bulk breakfast sausage":"breakfast sausage",
 "pork chop":"pork chops","racks baby back pork ribs":"baby back ribs","slices bacon":"bacon","t-bone steaks":"T-bone steaks","boneless leg of lamb":"leg of lamb",
 "shredded cheddar":"cheddar","shredded mozzarella":"mozzarella","grated Parmigiano-Reggiano":"Parmigiano-Reggiano",
 "finely grated pecorino romano":"Pecorino Romano","crumbled feta":"feta","whole-milk ricotta":"ricotta",
 "loaf Italian or French bread":"Italian or French bread","slices sandwich bread":"sandwich bread",
 "pan of our buttermilk cornbread":"buttermilk cornbread","plain breadcrumbs":"breadcrumbs",
 "canned red kidney beans":"canned kidney beans","canned tomatoes":"canned diced tomatoes",
 "packet sazón with achiote":"sazón","unsweetened cocoa powder":"cocoa powder",
 "dried fettuccine":"fettuccine","dried orzo":"orzo","dried lasagna noodles":"lasagna noodles","dried pasta":"pasta (any shape)","canned pineapple rings":"pineapple rings",
 "long-grain white rice":"white rice","sheets frozen puff pastry":"frozen puff pastry","old-fashioned rolled oats":"rolled oats",
 "nonfat dry milk powder":"dry milk powder","bottle dry red or white wine":"dry red or white wine",
 "dash orange bitters":"orange bitters","dashes grapefruit bitters":"grapefruit bitters","angostura bitters":"Angostura bitters","london dry gin":"London dry gin"
};
const HOMEMORE={
 "salt":"any kind","onion":"yellow, white or sweet","russet potatoes":"russet or Yukon Gold",
 "beef chuck":"roast or stew meat","pork shoulder":"bone-in or boneless","bone-in chicken thighs":"thighs or drumsticks",
 "chicken breast":"boneless","chicken thighs":"boneless","shredded cheddar":"or Monterey Jack",
 "flour tortillas":"any size","slices sandwich bread":"or Texas toast","leftover turkey":"leftovers","pan of our buttermilk cornbread":"ours, a day old","plain breadcrumbs":"plain or panko",
 "canned red kidney beans":"red or pink","canned white beans":"cannellini, great northern or navy",
 "hot sauce":"cayenne pepper sauce","frying cheese":"queso de freír","cornmeal":"any grind","packet sazón with achiote":"with achiote",
 "unsweetened cocoa powder":"natural or Dutch-process","short pasta":"penne, rigatoni or elbows","aged rum":"or dark rum"
};

const AISLE={
 "asparagus":"Produce","beets":"Produce","brussels sprouts":"Produce","collard greens":"Produce","malanga":"Produce",
 "dill":"Produce","thyme sprigs":"Produce","bag coleslaw mix":"Produce",
 "sprigs thyme":"Produce","thyme leaves":"Produce","rosemary":"Produce","sage leaves":"Produce","shallot":"Produce",
 "boneless duck breasts":"Meat","pepperoni":"Meat",
 "beef broth":"Pantry","additional beef broth":"Pantry","chicken broth":"Pantry","chicken or beef broth":"Pantry","warm chicken or vegetable broth":"Pantry",
 "celery seed":"Pantry","dried corn husks":"Pantry","low-sodium chicken broth":"Pantry","low-sodium beef broth":"Pantry","vegetable broth":"Pantry","sun-dried tomatoes":"Pantry","turkey stock":"Pantry",
 "pan of our buttermilk cornbread":"Make first","pizza dough":"Bread & tortillas","taco shells":"Bread & tortillas",
 "potato gnocchi":"Pantry"
};

/* Estimated fridge/counter shelf life in days for perishable items (used by Pantry's "Use soon" tracker).
   Frozen items, canned/dry pantry staples, oils, spices, butter, hard cheeses, onions, garlic and winter squash are left out. */
const SHELF={
 // fast produce (3–6 days)
 "avocado":3,
 "asparagus":4,"baby spinach":4,"bag coleslaw mix":4,"banana":4,"basil leaves":4,"dill":4,"ears of corn":4,"fresh mint":4,
 "blood orange juice":5,"broccoli":5,"cherry tomatoes":5,"collard greens":5,"cucumber":5,"green beans":5,"lettuce":5,
 "parsley":5,"seedless watermelon":5,"thyme sprigs":5,"tomato":5,"yellow summer squash":5,"zucchini":5,
 "green onions":6,
 // medium produce (7–14 days)
 "bell pepper":7,"brussels sprouts":7,"green plantain":7,"habanero or Scotch bonnet pepper":7,"head cauliflower":7,"jalapeño":7,
 "celery stalks":10,
 "apples":14,"beets":14,"carrot":14,"fresh ginger":14,"green cabbage":14,"lemons":14,"limes":14,"malanga":14,"oranges":14,"russet potatoes":14,"sweet potatoes":14,
 // fresh poultry, ground meat & raw cuts (2–3 days in the fridge)
 "bone-in chicken thighs":2,"bulk breakfast sausage":2,"chicken breast":2,"chicken thighs":2,"chicken wings":2,
 "ground beef":2,"ground lamb":2,"ground pork":2,"ground turkey":2,"mild italian sausage":2,
 "turkey breast":2,"turkey wings":2,"whole chicken":2,"whole turkey":2,
 "beef chuck":3,"bone-in beef rib roast":3,"boneless leg of lamb":3,"flank steak":3,
 "pork chop":3,"pork shoulder":3,"pork tenderloin":3,"racks baby back pork ribs":3,
 "ribeye steak":3,"sirloin steak":3,"t-bone steaks":3,
 // cooked, deli & cured meats (4–7 days)
 "cooked chicken":4,"deli ham or genoa salami":4,"deli turkey breast":4,"leftover turkey":4,
 "fully cooked spiral-cut ham":7,"ham":7,"hot dogs":7,"slices bacon":7,"smoked andouille sausage":7,"smoked turkey wings or legs":7,
 // perishable dairy (7–14 days)
 "crumbled feta":7,"heavy cream":7,"milk":7,"shredded mozzarella":7,"fresh mozzarella":5,"whole-milk ricotta":7,
 "buttermilk":10,"plain yogurt":10,
 "cheese slices":14,"cream cheese":14,"frying cheese":14,"mozzarella string cheese sticks":14,"provolone cheese":14,"shredded cheddar":14,"sour cream":14,
 // fresh bread & tortillas (3–10 days)
 "crusty sub rolls":3,"loaf Italian or French bread":4,
 "hamburger buns":5,"hoagie rolls":5,"hot dog buns":5,"pita breads":5,"pizza dough":5,"slider buns or dinner rolls":5,
 "slices sandwich bread":6,"corn tortillas":10,"flour tortillas":10,
 // homemade & fresh drinks (3–14 days)
 "biscuits":3,"pan of our buttermilk cornbread":4,
 "Haitian epis":4,"nut-free basil pesto":4, // raw garlic in oil: 4 days, then freeze it
 "burger sauce":5,"caesar dressing":5,"egg-free mayo":5,
 "apple cider":7,"ranch-style dressing":7,
 "sweet & smoky bbq sauce":14
};
