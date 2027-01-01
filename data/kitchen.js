/* our staples: everything we keep on hand, grouped by where it lives in the kitchen.
   k is the ingredient name the recipes use (so recipe counts and the basics line up), ks are more names to count,
   sv counts recipes it's served with, al is how we might type it on the shopping list, lab names its label check
   in LABELS, ok is a note that it's generally safe (check labels for your profile), tip is how to keep it, and id is the recipe for one we make ourselves. */
const STAPLES=[
 {g:"Spice rack",ico:"🧂",items:[
  {n:"Salt",k:"salt"},
  {n:"Black pepper",k:"black pepper"},
  {n:"Garlic powder",k:"garlic powder"},
  {n:"Onion powder",k:"onion powder"},
  {n:"Smoked paprika",k:"smoked paprika",al:["paprika"]},
  {n:"Ground cinnamon",k:"ground cinnamon",al:["cinnamon"]},
  {n:"Dried oregano",k:"dried oregano or Italian seasoning",lab:"Italian seasoning",al:["oregano"]},
  {n:"Dried thyme",k:"dried thyme",al:["thyme"]}]},
 {g:"Pantry shelf",ico:"🥫",items:[
  {n:"Olive or canola oil",k:"olive or canola oil",lab:"oil",al:["olive oil","canola oil","oil"]},
  {n:"White rice",k:"long-grain white rice",al:["rice","long-grain rice"]},
  {n:"Bouillon cubes",k:"bouillon cube",ok:"Plain bouillon cubes work great (check labels for your allergies).",al:["bouillon"]},
  {n:"Cornstarch",k:"cornstarch"},
  {n:"Soy sauce",k:"soy sauce",lab:"soy sauce"},
  {n:"Honey",k:"honey"},
  {n:"White vinegar",k:"white vinegar",al:["vinegar"]},
  {n:"Ketchup",k:"ketchup",lab:"ketchup"},
  {n:"Dried pasta",k:"dried pasta",ks:["spaghetti","dried fettuccine","penne or rigatoni pasta"],lab:"pasta",al:["pasta","spaghetti","penne","rigatoni","fettuccine"]},
  {n:"Pure maple syrup",k:"pure maple syrup",sv:"maple syrup",lab:"maple syrup",al:["maple syrup"]},
  {n:"Tomato paste",k:"tomato paste"},
  {n:"Evaporated milk",k:"canned evaporated milk"}]},
 {g:"Baking shelf",ico:"🧁",items:[
  {n:"All-purpose flour",k:"all-purpose flour",al:["flour"]},
  {n:"Sugar",k:"granulated sugar",al:["white sugar"]},
  {n:"Light brown sugar",k:"light brown sugar",al:["brown sugar"]},
  {n:"Baking powder",k:"baking powder"},
  {n:"Baking soda",k:"baking soda"},
  {n:"Vanilla extract",k:"vanilla extract",al:["vanilla"]},
  {n:"Powdered sugar",k:"powdered sugar",lab:"powdered sugar"},
  {n:"Active dry yeast",k:"active dry yeast",al:["yeast"]},
  {n:"Cocoa powder",k:"unsweetened cocoa powder",ks:["Dutch-process cocoa powder"],lab:"cocoa",al:["cocoa"]}]},
 {g:"Produce that keeps",ico:"🧄",items:[
  {n:"Garlic",k:"garlic"},
  {n:"Onions",k:"onion",ks:["yellow or sweet onions"],al:["yellow onions"]},
  {n:"Russet potatoes",k:"russet potatoes",al:["potatoes"]},
  {n:"Lemons",k:"lemons"},
  {n:"Limes",k:"limes"}]},
 {g:"Fridge",ico:"🧊",items:[
  {n:"Butter",k:"butter",lab:"butter"},
  {n:"Milk",k:"milk"},
  {n:"Shredded cheddar",k:"shredded cheddar",al:["cheddar"]},
  {n:"Sour cream",k:"sour cream",lab:"sour cream"},
  {n:"Parmigiano-Reggiano",k:"grated Parmigiano-Reggiano",lab:"Parmesan",al:["parmesan","parmigiano"]}]},
 {g:"Freezer",ico:"❄️",note:"Freeze meat flat in recipe-sized bags, then thaw it overnight in the fridge.",items:[
  {n:"Chicken breasts",k:"chicken breast",ks:["chicken thighs or breasts","chicken tenderloins"]},
  {n:"Chicken thighs",k:"chicken thighs",ks:["chicken thighs or breasts","bone-in chicken thighs and drumsticks"]},
  {n:"Chicken wings",k:"chicken wings",ks:["whole chicken wings"],al:["wings"]},
  {n:"Ground beef",k:"ground beef"},
  {n:"Fresh ginger",k:"fresh ginger",tip:"Keeps for months frozen, and grates without thawing.",al:["ginger"]}]},
 {g:"Homemade",ico:"🫙",note:"We make these ourselves. Tap 🛒 Add to put what a batch needs on the shopping list.",items:[
  {n:"Haitian epis",k:"Haitian epis",id:"haitian-epis",why:"Store-bought blends can contain mustard.",al:["epis"]},
  {n:"Taco seasoning",k:"homemade taco seasoning",id:"taco-seasoning",why:"Store packets can hide fillers or mustard. Ours keeps every spice visible.",al:["taco seasoning"]}]}
];
/* tips and techniques */
const TIPS=[
 {g:"Keeping allergy-safe food safe",id:"crosscontact",t:"Avoid cross-contact",b:"Allergens travel on hands, boards, knives, pans and towels. Wash hands and tools with soap and water after touching any allergen; hand sanitizer and a quick wipe don't remove allergen proteins. Make allergy-safe food first, keep a dedicated cutting board for it, and don't reuse frying oil that cooked other foods."},
 {g:"Keeping allergy-safe food safe",id:"eggfree",t:"Egg-free swaps that work",b:"To bind meatballs or meatloaf, soak breadcrumbs in milk for 5 minutes first. To make crumbs stick, use flour, then milk, then crumbs. For fluffy pancakes and cakes, sour milk with a little lemon juice and pair it with baking soda. To thicken sauces and fillings, use flour, or half as much cornstarch. Skip boxed egg replacers, since many are made from pea protein.",m:/soak the breadcrumbs|sour the milk|soured milk|stands in for the egg|instead of egg|replaces the egg|without egg|neither uses egg|dipped in egg|no eggs needed|egg wash|never needed eggs|holds it together instead/i},
 {g:"Knife skills",id:"onion",t:"Dice an onion",b:"Cut off the top but leave the root end on, then halve the onion through the root and peel it. Lay a half flat, slice lengthwise toward the root without cutting through it, then slice across. Curl the fingertips of your holding hand under so your knuckles guide the knife.",m:/onion, (finely )?diced/i},
 {g:"Knife skills",id:"cubes",t:"Cut even cubes",b:"Slice a thin piece off one side so the potato sits flat. Cut it into slabs, stack the slabs and cut them into sticks, then cut across the sticks. Even pieces cook at the same speed, so nothing ends up burnt on the outside and raw inside.",m:/-inch (cubes|chunks|dice)/i},
 {g:"Knife skills",id:"garlic",t:"Mince garlic",b:"Press a clove under the flat side of your knife until it cracks, and the peel slips right off. Slice it thin, then rock the knife back and forth over the slices until it's fine. Garlic burns fast, so it usually cooks for only 30 seconds before liquid goes in.",m:/garlic cloves?, minced/i},
 {g:"Cooking meat",id:"temp",t:"Check doneness with a thermometer",b:"Push an instant-read thermometer into the thickest part, away from any bone. Chicken is done at 165°F, ground beef at 160°F, and pork chops and steak at 145°F. Let meat rest 3 to 5 minutes before cutting so the juices stay inside instead of running onto the board.",m:/165°F|160°F|145°F/},
 {g:"Cooking meat",id:"wings",t:"Crispy baked wings",b:"Pat the wings very dry. For the baked wings, a coating of baking powder (not baking soda) is what makes the skin crisp, and aluminum-free baking powder avoids a metallic taste. Bake low first to melt the fat under the skin, then hot until crisp and 165°F inside. Air fryer: 380°F for 20 minutes, flip, then 400°F for 5–8 minutes until crisp and 165°F inside. Serve with celery and carrot sticks.",m:/chicken wings/i},
 {g:"Cooking meat",id:"sear",t:"Get a good sear",b:"Pat the meat dry, heat the oil until it shimmers, and leave space between pieces. Don't move the meat until it lets go of the pan on its own, usually 3 to 5 minutes. A crowded or wet pan steams the meat instead of browning it.",m:/\bsear/i},
 {g:"Cooking meat",id:"pansauce",t:"Make a pan sauce",b:"The browned bits left in the pan after searing are pure flavor. Add a splash of liquid, like water, milk or a glaze, and scrape them up with a wooden spoon while it bubbles. That's how these recipes get rich sauces without broth.",m:/browned bits/i},
 {g:"Cooking meat",id:"gravy",t:"Make a smooth gravy",b:"Cook flour in butter or fat for about a minute to get rid of the raw taste. Then pour the liquid in slowly while stirring so it doesn't lump. It thickens as it simmers, and a splash of milk or water thins it if it goes too far.",m:/stir for 1 minute/i},
 {g:"Potatoes, rice and pasta",id:"parboil",t:"Par-boil for crispy potatoes",b:"Boil cut potatoes until just the edges soften, drain them gently, and let them steam dry for a few minutes. Those rough, dry edges turn extra crispy in the pan or oven.",m:/par-boil/i},
 {g:"Potatoes, rice and pasta",id:"rice",t:"Cook fluffy rice",b:"Rinse the rice until the water runs mostly clear. Use 2 cups of water per cup of long-grain white rice, bring it to a boil, then cover and cook on low for 18 minutes. Don't lift the lid, and let it rest 5 minutes before fluffing.",m:/white rice/i},
 {g:"Potatoes, rice and pasta",id:"pasta",t:"Salt and save pasta water",b:"Salt the boiling water well, about 1 tablespoon per pot, so the pasta itself is seasoned. Before draining, scoop out a cup of the starchy water. A splash helps butter and cheese turn into a smooth sauce that clings.",m:/dried pasta|dried spaghetti/i},
 {g:"Baking",id:"flour",t:"Measure flour the right way",b:"Spoon flour into the measuring cup and level it off with a knife. Scooping straight from the bag packs in extra flour and makes baked goods dry and dense. Brown sugar is the opposite: press it firmly into the cup.",m:(r,x)=>/all-purpose flour/.test(x)&&["dessert","breakfast","snack","celebrate","seasonal"].includes(r.kind)},
 {g:"Baking",id:"mixing",t:"Don't overmix",b:"Stir batter just until the dry streaks disappear. A few lumps are fine. Overmixing makes pancakes, cakes and cookies tough.",m:(r,x)=>/\blumps\b|just until|overmix/i.test(x)&&["dessert","breakfast","snack","celebrate","seasonal"].includes(r.kind)},
 {g:"Baking",id:"butter",t:"Cold, soft or melted butter",b:"Cold butter makes crumbly crusts and crisp toppings. Softened butter spreads and mixes smoothly. Melted butter makes chewy cookies and moist batters. The recipe asks for one on purpose.",m:(r,x)=>/cold unsalted butter|softened|melted/i.test(x)&&["dessert","breakfast","snack","celebrate","seasonal"].includes(r.kind)},
 {g:"Baking",id:"done",t:"Tell when baked goods are done",b:"A toothpick in the center should come out clean or with a few moist crumbs. Cakes spring back when pressed lightly. Cookies are done when the edges set, even if the centers look soft; they firm up as they cool.",m:/toothpick|spring back|centers still look/i},
 {g:"Baking",id:"yeast",t:"Work with yeast dough",b:"Warm the liquid until it feels like warm bathwater, about 110°F; hotter than that kills the yeast. If it doesn't foam within 10 minutes, the yeast is too old. Knead until the dough is smooth and springy, and let it rise somewhere warm until doubled. A floured fingertip pressed into risen dough leaves a dent that fills back slowly.",m:/yeast/i},
 {g:"Baking",id:"crust",t:"Make a flaky crust",b:"Keep the butter cold and work it in only until it's in small bits; those bits make the flaky layers. Add ice water a tablespoon at a time, just until the dough holds together when squeezed. Chill it before rolling so it doesn't shrink in the oven.",m:/ice water/i},
 {g:"Everyday habits",id:"prep",t:"Read through and set out everything first",b:"Read the whole recipe before you start, then measure and chop everything. Start the longest step first, like rice or boiling potatoes. Cooking is calmer when you aren't hunting for the paprika while the garlic burns."},
 {g:"Everyday habits",id:"mealprep",t:"Meal prep safely",b:"Cool cooked food within 2 hours and pack it in shallow containers so it chills fast. Eat leftovers within 3–4 days, or freeze them. Get cooked rice into the fridge within an hour. Reheat until steaming hot (165°F), and label allergy-safe containers clearly so nobody mixes them up."},
 {g:"Everyday habits",id:"season",t:"Season as you go, then taste",b:"Add salt a little at a time and taste near the end. If a dish tastes flat, it usually needs a pinch of salt or a squeeze of lemon, not more spice.",m:/\btaste and add/i}
];
/* kitchen tools: found from what each recipe's steps (and, for some tools, ingredient names) ask you to do,
   the same way label checks are found, so new recipes are covered automatically.
   s: "steps" (default: steps and ingredient names), "units" (the measuring units). k: only recipes of these kinds.
   x: skip a recipe when this also matches. Tools that only appear in a recipe's notes count as optional for it. */
const TOOLS=[
 // the everyday basics
 {id:"knife",g:"Everyday basics",ico:"🔪",n:"Chef's knife and cutting board",re:/\b(chop|chopped|dice|diced|slice|sliced|mince|minced|cut|halve|halved|quarter|wedges|cubes?)\b/,s:"ings",tip:"An 8-inch chef's knife does almost everything. Keep a separate board for raw meat, and wash boards well so no allergens carry over."},
 {id:"measure",g:"Everyday basics",ico:"🥄",n:"Measuring cups and spoons",re:/\b(cups?|tbsp|tsp)\b/,s:"units",tip:"Use dry cups for flour and sugar, and a glass cup with a spout for liquids."},
 {id:"bowls",g:"Everyday basics",ico:"🥣",n:"Mixing bowls",re:/\bbowls?\b/,tip:"A nesting set of three (small, medium, large) covers everything."},
 {id:"whisk",g:"Everyday basics",ico:"〰️",n:"Whisk",re:/\bwhisk/},
 {id:"spatula",g:"Everyday basics",ico:"🍳",n:"Spatula (turner)",re:/\bflip|spatula|turn (them|it|the \w+) over/,tip:"A thin metal or heat-safe silicone turner for pancakes, burgers and anything you flip."},
 {id:"spoon",g:"Everyday basics",ico:"🥄",n:"Wooden spoon",re:/wooden spoon|scrap(e|ing) up|\bstir\b/},
 {id:"tongs",g:"Everyday basics",ico:"🥢",n:"Tongs",re:/\btongs\b|\bturn (the |each )?(wings|chicken|pieces|thighs|breasts|steaks?|chops)|\bflip (the )?(wings|chicken|thighs|breasts|steaks?|chops|cutlets)/},
 {id:"thermo",g:"Everyday basics",ico:"🌡️",n:"Instant-read thermometer",re:/\b1[0-9]\d°f\b|instant-read|thermometer/,tip:"The surest way to know meat is safely cooked: chicken 165°F, ground meat 160°F, pork and steak 145°F."},
 // pots and pans
 {id:"skillet",g:"Pots and pans",ico:"🍳",n:"Large skillet (12-inch)",re:/skillet|frying pan|saut[eé] pan/,tip:"Stainless steel or cast iron browns best. Avoid nonstick pans with a scratched coating."},
 {id:"nonstick",g:"Pots and pans",ico:"🥞",n:"Nonstick skillet",re:/nonstick/,tip:"Great for pancakes, quesadillas and anything delicate. Use medium heat and no metal tools."},
 {id:"castiron",g:"Pots and pans",ico:"🖤",n:"Cast iron skillet",re:/cast[- ]iron/,tip:"Gets screaming hot for naan and steak. Wipe it clean and oil it lightly after each use."},
 {id:"pot",g:"Pots and pans",ico:"🍲",n:"Large pot (6–8 quart)",re:/\bpot\b|stockpot|boil(ing)? (salted )?water|bring .* water to a boil/,tip:"For pasta, soups, chili and boiling potatoes."},
 {id:"saucepan",g:"Pots and pans",ico:"🫕",n:"Saucepan with a lid (2–3 quart)",re:/saucepan|small pot|medium pot/,tip:"For rice, sauces, gravies and puddings."},
 {id:"dutch",g:"Pots and pans",ico:"🍲",n:"Dutch oven",re:/dutch oven/,tip:"A heavy enameled pot goes from stovetop to oven. A large heavy pot with a lid works too."},
 {id:"griddle",g:"Pots and pans",ico:"🥞",n:"Griddle",re:/griddle/,tip:"Optional: a large nonstick skillet does the same job, a few at a time."},
 {id:"roaster",g:"Pots and pans",ico:"🦃",n:"Roasting pan with a rack",re:/roasting pan/},
 // baking
 {id:"sheet",g:"Bakeware",ico:"⬜",n:"Rimmed sheet pans (2)",re:/sheet pans?|baking sheets?|rimmed .*sheet/,tip:"Half-sheet pans (18×13 inches) are the workhorse for roasting vegetables, wings and cookies."},
 {id:"rack",g:"Bakeware",ico:"🔲",n:"Wire rack",re:/wire rack|cooling rack|oven-safe rack|on a rack|set a rack|rack set/,tip:"For cooling baked goods, and set inside a sheet pan so wings and tenders crisp all over."},
 {id:"d913",g:"Bakeware",ico:"🟫",n:"9×13-inch baking dish",re:/9\s*[×x]\s*13/,tip:"Glass or ceramic for casseroles, lasagna, cobbler and cinnamon rolls."},
 {id:"d88",g:"Bakeware",ico:"🟫",n:"8×8 or 9×9-inch pan",re:/\b8\s*[×x]\s*8|\b9\s*[×x]\s*9/},
 {id:"dish",g:"Bakeware",ico:"🟫",n:"Baking dish (any size)",re:/baking dish|casserole dish|oven-safe dish/,x:/9\s*[×x]\s*13|\b8\s*[×x]\s*8|\b9\s*[×x]\s*9/},
 {id:"round",g:"Bakeware",ico:"🎂",n:"9-inch round cake pan",re:/9-inch round|round cake pans?/},
 {id:"loaf",g:"Bakeware",ico:"🍞",n:"Loaf pan (9×5-inch)",re:/loaf pan/},
 {id:"muffin",g:"Bakeware",ico:"🧁",n:"Muffin tin and liners",re:/muffin (tin|pan|cups?)|cupcake (tin|pan|liners?)|\bliners\b/},
 {id:"pieplate",g:"Bakeware",ico:"🥧",n:"9-inch pie plate",re:/pie (plate|dish|pan)/},
 {id:"pin",g:"Bakeware",ico:"🪵",n:"Rolling pin",re:/rolling pin|roll (the dough |it |each( piece| ball)? |them )?(out\b|into an? (rough )?(oval|circle|rectangle|round)|[¼⅛½\d]+ ?inch thick)|roll each into an? (rough )?(oval|circle|rectangle|round|\d+-inch (circle|round))/,tip:"A wine bottle works in a pinch."},
 {id:"cutter",g:"Bakeware",ico:"⭕",n:"Biscuit or cookie cutters",re:/cutters?\b|cookie cutter|biscuit cutter/},
 {id:"brush",g:"Bakeware",ico:"🖌️",n:"Pastry brush",re:/\bbrush\b/,tip:"Silicone brushes are easy to clean. A spoon works if you don't have one."},
 // small tools
 {id:"grater",g:"Small tools",ico:"🧀",n:"Box grater and zester",re:/\bgrate\b|\bgrater|zester|microplane|, (finely )?grated|\bzest\b/,tip:"A box grater for cheese and zucchini, and a fine rasp (Microplane) for lemon zest, ginger and garlic."},
 {id:"peeler",g:"Small tools",ico:"🥕",n:"Vegetable peeler",re:/peeler|\b(potato(es)?|carrots?|apples?|cucumbers?|squash|plantains?|peaches)\b[^|]{0,40}\bpeeled|\bpeel (and \w+ )?(the )?(potatoes|carrots?|apples?|sweet potato(es)?|cucumbers?|squash|plantains?)/},
 {id:"masher",g:"Small tools",ico:"🥔",n:"Potato masher",re:/\bmash/,tip:"A sturdy fork works for small batches."},
 {id:"colander",g:"Small tools",ico:"🫙",n:"Colander",re:/colander|\bdrain (the |them|it|well|and)/},
 {id:"strainer",g:"Small tools",ico:"🫙",n:"Fine-mesh strainer",re:/\bstrain|\bsieve|sift/},
 {id:"ladle",g:"Small tools",ico:"🥄",n:"Ladle",re:/\bladle/},
 {id:"slotted",g:"Small tools",ico:"🥄",n:"Slotted spoon or spider",re:/slotted spoon|spider|skimmer/},
 {id:"mallet",g:"Small tools",ico:"🔨",n:"Meat mallet",re:/\bpound (the |each |it |them |{)|meat mallet/,tip:"A heavy skillet or rolling pin works too. Put the meat between plastic wrap first."},
 {id:"shears",g:"Small tools",ico:"✂️",n:"Kitchen shears",re:/shears|scissors|snip/},
 {id:"fryth",g:"Small tools",ico:"🌡️",n:"Deep-fry thermometer",re:/for (deep[- ])?frying|deep[- ]fry/,tip:"Clips on the pot so you can hold the oil at the right heat. Never reuse oil that has fried an allergen."},
 // appliances
 {id:"blender",g:"Appliances",ico:"🌀",n:"Blender",re:/\bblend(er)?\b|blend until|puree/,x:/stick blender|immersion/,tip:"For smoothies, soups, sauces and horchata."},
 {id:"stick",g:"Appliances",ico:"🌀",n:"Stick (immersion) blender",re:/stick blender|immersion blender/,tip:"Optional: blends soup right in the pot. A regular blender works too, in batches."},
 {id:"mixer",g:"Appliances",ico:"🎛️",n:"Electric mixer (hand or stand)",re:/\bmixer\b|\bbeat\b/,tip:"A hand mixer makes cakes, frosting and whipped cream easy. You can beat by hand with a whisk or wooden spoon; it just takes longer."},
 {id:"processor",g:"Appliances",ico:"⚙️",n:"Food processor",re:/food processor|pulse/},
 {id:"slow",g:"Appliances",ico:"⏲️",n:"Slow cooker",re:/slow cooker|crock ?pot/,s:"steps"},
 {id:"pressure",g:"Appliances",ico:"♨️",n:"Pressure cooker (Instant Pot)",re:/pressure cooker|instant pot/,s:"steps"},
 {id:"airfryer",g:"Appliances",ico:"💨",n:"Air fryer",re:/air fryer/,s:"steps"},
 {id:"waffle",g:"Appliances",ico:"🧇",n:"Waffle iron",re:/waffle (iron|maker)/},
 {id:"micro",g:"Appliances",ico:"📡",n:"Microwave",re:/microwave/,s:"steps"},
 // for drinks
 {id:"shaker",g:"For drinks",ico:"🍸",n:"Cocktail shaker and jigger",re:/\bshake\b|shaker|jigger/,k:/cocktail|drink/},
 {id:"muddler",g:"For drinks",ico:"🌿",n:"Muddler",re:/muddle/,tip:"The handle of a wooden spoon works fine."},
 {id:"pitcher",g:"For drinks",ico:"🫗",n:"Pitcher",re:/pitcher/},
 // handy extras
 {id:"parchment",g:"Handy to keep",ico:"📜",n:"Parchment paper",re:/parchment/},
 {id:"foil",g:"Handy to keep",ico:"🪙",n:"Aluminum foil",re:/\bfoil\b/},
 {id:"wrap",g:"Handy to keep",ico:"🎞️",n:"Plastic wrap",re:/plastic wrap|wrap (it|the dough|them|each|tightly)\b/},
 {id:"bags",g:"Handy to keep",ico:"🛍️",n:"Zip-top freezer bags",re:/zip-?top|freezer bags?|ziploc/},
];
/* looks: 4 Signature aesthetics (Editorial, Scandinavian, Modern Bistro, Tactile Native), Index Card, seasons and playful themes. Saved per device. */
const LOOKS=[{"id": "editorial", "name": "Editorial Cookbook", "sub": "Warm linen, Fraunces serif & terracotta", "group": "Signature", "sticker": "", "tag": "All the flavor. None of the worry."}, {"id": "nordic", "name": "Scandinavian Kitchen", "sub": "Minimal oat, sage & geometric calm", "group": "Signature", "sticker": "", "tag": "Simple ingredients. Calm cooking."}, {"id": "bistro", "name": "Modern Bistro", "sub": "Cream paper, olive & wine menu serif", "group": "Signature", "sticker": "", "tag": "Table for home. Safe every plate."}, {"id": "tactile", "name": "Tactile Native", "sub": "Crisp layered cards & frosted glass", "group": "Signature", "sticker": "", "tag": "Cook effortlessly. Zero guesswork."}, {"id": "classic", "name": "Index Card", "sub": "Our original ruled recipe card", "group": "Signature", "sticker": "", "tag": "All the flavor. None of the worry."}, {"id": "art", "name": "Art Room", "sub": "Crayons, paint and tape", "group": "Everyday", "sticker": "🖍️", "tag": "Color outside the lines."}, {"id": "feather", "name": "Feather Light", "sub": "Fresh and airy", "group": "Everyday", "sticker": "🪶", "tag": "Light on calories. Big on flavor."}, {"id": "lavender", "name": "Lavender Honey", "sub": "Soft purple and honey", "group": "Everyday", "sticker": "🍯", "tag": "Slow down and savor."}, {"id": "chalk", "name": "Chalkboard", "sub": "Bistro menu board", "group": "Everyday", "sticker": "🍽️", "tag": "Today's special: dinner."}, {"id": "taptap", "name": "Tap-Tap", "sub": "Painted bus colors from Haiti", "group": "Everyday", "sticker": "🌺", "tag": "Bon apeti!"}, {"id": "spring", "name": "Spring", "sub": "Tulips and daffodils", "group": "Seasons", "sticker": "🌷", "tag": "Fresh starts. Safe plates."}, {"id": "summer", "name": "Summer", "sub": "Sand, sea and watermelon", "group": "Seasons", "sticker": "🍉", "tag": "Sun's out. Grill's on."}, {"id": "fall", "name": "Fall", "sub": "Pumpkin and cinnamon", "group": "Seasons", "sticker": "🍂", "tag": "Cozy food. Zero worry."}, {"id": "winter", "name": "Winter", "sub": "Frost and cranberry", "group": "Seasons", "sticker": "❄️", "tag": "Warm plates, cold nights."}, {"id": "hotdog", "name": "Hot Dog Stand", "sub": "Ketchup and mustard", "group": "Just for fun", "sticker": "🌭", "tag": "Relish every bite."}, {"id": "arcade", "name": "8-Bit Arcade", "sub": "Insert coin", "group": "Just for fun", "sticker": "👾", "tag": "Insert coin to cook."}, {"id": "comic", "name": "Comic Book", "sub": "Kapow!", "group": "Just for fun", "sticker": "💥", "tag": "Kapow! Dinner's ready."}, {"id": "lab", "name": "Food Lab", "sub": "Graph paper and science", "group": "Just for fun", "sticker": "🧪", "tag": "It's all chemistry."}, {"id": "kawaii", "name": "Kawaii Café", "sub": "Bubblegum pink and mint", "group": "Just for fun", "sticker": "🍡", "tag": "Cute food, happy days."}, {"id": "pastel", "name": "Pastel Party", "sub": "Soft rainbow pastels", "group": "Just for fun", "sticker": "🧁", "tag": "Every meal's a party."}];
