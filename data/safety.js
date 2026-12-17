const ASK_RULES=`You help home cooks make safe, delicious meals tailored to their allergy profile. Every suggestion must avoid the active allergens in their profile (by default: eggs; peas and pea protein; coconut and coconut oil; peanuts and all tree nuts; sunflower oil/seeds/lecithin; sesame; all fish; berries; shellfish; raw apples/pears/peaches/cherries for birch pollen; and fresh cilantro).
Regular beans and green beans are fine even with a pea allergy (double-check lentils and chickpeas). Adobo and sazón seasoning blends (garlic, onion, oregano, black pepper, turmeric, cumin, coriander seed, annatto), fresh parsley, dill, and bouillon cubes are generally fine unless excluded in the user's profile.
Answer the question about the recipe below in plain text: 2 to 6 short sentences, or a short list with "-" bullets. No headings, no bold. If an idea would add an active allergen, say so and give a safe alternative. If a store product could hide an allergen, say to check the label.
If asked to make a recipe lighter, give 3 to 5 specific swaps that keep it safe for their allergies and keep enough protein to stay filling, then a rough calories and protein per serving after the swaps, starting from the estimate given with the recipe.`;

/* Universal customizable allergen catalog:
   - def: true  -> enabled in the box's default starter profile (matches all 307 built-in recipes)
   - def: false -> one-tap extra allergens/avoids anyone can turn on (Milk/Dairy, Wheat/Gluten, Soy, Corn, Mustard, etc.)
   - re / okRe  -> ingredient scanner for filtering recipes, recipe warnings, and custom/imported recipe audits
   - chef       -> English, Español & Kreyòl Chef Card lines
   - h / s      -> Allergy Guide ("Where it hides" / "What to use instead")
   - aiRule     -> dynamic rule sent to Kitchen AI & URL Recipe Auto-Adapter */
const ALLERGEN_CATALOG=[
  {
    id:"eggs",name:"Eggs",group:"top",def:true,
    re:/\beggs?\b|\byolks?\b|egg whites?|mayo(nnaise)?|meringue|aioli/i,
    okRe:/eggplant|egg-free/i,
    chef:{en:"Eggs",es:"Huevos",ht:"Ze"},
    h:"Fresh pasta and egg noodles. Breads, buns, tortillas and baked goods. Mayonnaise, ranch, Caesar and other creamy dressings. Meatballs, meatloaf and breaded or battered foods. Custard-style ice cream and some marshmallows. Grana Padano and some other aged cheeses (made with egg lysozyme).",
    s:"Milk and flour for crumb coatings. Soured milk (milk plus lemon juice) for fluffy pancakes and cakes. Milk-soaked breadcrumbs to hold meatballs and meatloaf together. Flour or cornstarch to thicken sauces and fillings. Ripe banana in banana bread. Skip boxed egg replacers if avoiding pea protein.",
    aiRule:"EGGS (no whole eggs, egg whites, yolks, mayonnaise, aioli, meringue, egg wash, egg noodles, brioche/challah). Safe swaps: egg-free mayo, buttermilk/yogurt, cooked applesauce, cornstarch/baking powder, milk wash."
  },
  {
    id:"dairy",name:"Milk / Dairy",group:"top",def:false,
    re:/\b(milk|butter|buttermilk|cream|cheese|cheddar|mozzarella|parmesan|parmigiano|pecorino|provolone|ricotta|feta|gouda|gruy[eè]re|brie|swiss cheese|monterey jack|american cheese|cotija|queso|yogurt|sour cream|cream cheese|half[- ]and[- ]half|heavy cream|whipping cream|condensed milk|evaporated milk|ghee|whey|casein|mascarpone|paneer|ice cream)\b/i,
    okRe:/dairy-free|milk-free|butter-free|butternut|peanut butter|almond butter|sunflower butter|apple butter|cocoa butter|oat milk|soy milk|almond milk|coconut milk|coconut cream|cream of tartar/i,
    chef:{en:"Milk and all dairy (butter, cheese, cream, yogurt, whey, casein)",es:"Leche y todos los lácteos (mantequilla, queso, crema, yogur, suero de leche)",ht:"Lèt ak tout pwodui lèt (bè, fwomaj, krèm, yogout)"},
    h:"Butter, ghee, cheese, cream, yogurt, sour cream, buttermilk, whey and casein. Baked goods, mashed potatoes, cream soups, sauces, chocolate, caramel, and many restaurant rolls or steaks finished with butter.",
    s:"Olive or canola oil, dairy-free butter/spreads (check label for coconut/sunflower if avoiding those), oat or soy milk (if safe for your profile), broth, and nutritional yeast for cheesy flavor.",
    aiRule:"MILK / DAIRY (no milk, butter, cream, cheese, yogurt, sour cream, buttermilk, ghee, whey, casein, condensed/evaporated milk). Swap with olive/canola oil, dairy-free milk/butter safe for the rest of their profile, or savory broth."
  },
  {
    id:"gluten",name:"Wheat / Gluten",group:"top",def:false,
    re:/\b(wheat|flour|bread|buns?|rolls?|pasta|spaghetti(?! squash)|fettuccine|penne|rigatoni|macaroni|elbows|rotini|linguine|ziti|ditalini|orzo|lasagna|noodles?|ramen|udon|breadcrumbs?|panko|crackers?|graham crackers?|pretzels?|tortillas?|pitas?|flatbreads?|naan|biscuits?|croutons?|couscous|barley|rye|semolina|seitan|soy sauce|teriyaki|cake mix|pie crust|pizza dough|puff pastry|wonton|dumpling wrapper|shortbread|oreos?)\b/i,
    okRe:/gluten-free|wheat-free|rice flour|corn flour|almond flour|rice noodles?|glass noodles?|corn tortillas?|tamari|pasta water/i,
    chef:{en:"Wheat and gluten (flour, bread, pasta, soy sauce, barley, rye)",es:"Trigo y gluten (harina, pan, pasta, salsa de soya, cebada, centeno)",ht:"Ble ak gluten (farin, pen, pasta, sòs soya)"},
    h:"All-purpose flour, bread, buns, pasta, breadcrumbs, panko, crackers, flour tortillas, standard soy sauce, beer, malt vinegar, gravies thickened with flour, and many spice packets or bouillons.",
    s:"Rice, potatoes, corn tortillas, rice noodles, certified gluten-free oats, cornstarch for thickening, gluten-free tamari instead of regular soy sauce, and 1:1 gluten-free flour blends.",
    aiRule:"WHEAT / GLUTEN (no wheat flour, bread, pasta, breadcrumbs, panko, flour tortillas, regular soy sauce, barley, rye, couscous). Swap with rice, potatoes, corn tortillas, rice noodles, cornstarch, gluten-free flour, or gluten-free tamari."
  },
  {
    id:"peanuts",name:"Peanuts",group:"top",def:true,
    re:/peanut|groundnut/i,
    okRe:/peanut-free/i,
    chef:{en:"Peanuts, including peanut oil and peanut butter",es:"Cacahuates / maní (incluido aceite y mantequilla de maní)",ht:"Pistach (enkli lwil pistach ak manba)"},
    h:"Peanut butter, peanut oil (common in restaurant fryers), Thai and Vietnamese sauces, African stews, chili, mole, baked goods, granola bars, candy, and shared factory lines.",
    s:"Olive or canola oil for frying and cooking, safe seed/bean dips if tolerated, and homemade sauces so every ingredient is verified.",
    aiRule:"PEANUTS (no peanuts, peanut butter, peanut oil, peanut flour). Use olive or canola oil and nut-free flavorings."
  },
  {
    id:"treenuts",name:"Tree nuts",group:"top",def:true,
    re:/almond|walnut|pecan|cashew|pistachio|hazelnut|macadamia|pine nut|brazil nut|praline|nutella|marzipan|frangelico|amaretto/i,
    okRe:/nut-free|tree-nut-free|butternut|nutmeg|doughnut|donut/i,
    chef:{en:"All tree nuts (almonds, walnuts, pecans, cashews, pistachios, hazelnuts, pine nuts)",es:"Todos los frutos secos / nueces de árbol (almendras, nueces, pacanas, anacardos, pistachos, avellanas, piñones)",ht:"Tout kalite nwa (zanmann, nwa, kajou, pistache vèt, nwazèt)"},
    h:"Pesto (pine nuts), almond milk and almond flour, chocolate-hazelnut spreads, bakery items, granola, chocolate bars and chips (shared lines), mole, curries thickened with cashews, and nut liqueurs.",
    s:"Plain unseasoned breadcrumbs, nut-free chocolate, dairy or oat milk, cream or pureed vegetables to thicken curries, and nut-free herb sauces.",
    aiRule:"ALL TREE NUTS (no almonds, walnuts, pecans, cashews, pistachios, hazelnuts, macadamia, pine nuts, pesto with pine nuts, almond milk/flour, Nutella)."
  },
  {
    id:"soy",name:"Soy",group:"top",def:false,
    re:/\b(soy|tofu|edamame|miso|tempeh|tamari|teriyaki|soybean)\b/i,
    okRe:/soy-free/i,
    chef:{en:"Soy, including soy sauce, tofu, edamame, miso and soybean oil",es:"Soya / soja (incluida salsa de soya, tofu, edamame, miso y aceite de soya)",ht:"Soya (enkli sòs soya, tofou, miso ak lwil soya)"},
    h:"Soy sauce, tamari, teriyaki, tofu, edamame, miso, tempeh, vegetable/soybean oil, soy lecithin in chocolate and baked goods, canned tuna, and many packaged snacks or marinades.",
    s:"Olive or canola oil, salt/broth/vinegar or safe aminos (check for coconut if avoiding coconut), and homemade marinades.",
    aiRule:"SOY (no soy sauce, tamari, teriyaki, tofu, edamame, miso, tempeh, soybean oil, soy lecithin). Use salt, vinegar, broth, and savory herbs/spices instead."
  },
  {
    id:"fish",name:"Fish",group:"top",def:true,
    re:/\bfish\b|anchov|bass\b|salmon|tuna|cod\b|tilapia|halibut|snapper|herring|sardine|mackerel|trout|catfish|worcestershire/i,
    okRe:/fish-free|anchovy-free/i,
    chef:{en:"All fish, including fish sauce, anchovies and Worcestershire",es:"Todo tipo de pescado, incluida salsa de pescado, anchoas y salsa inglesa",ht:"Tout kalite pwason, enkli sòs pwason ak anchwa"},
    h:"Fish sauce and traditional Worcestershire sauce (anchovies). Caesar dressing. Seafood stock. Restaurant fryers and grills shared with fish.",
    s:"Chicken, pork, beef or plant proteins. Use anchovy-free/vegan Worcestershire or savory soy sauce + vinegar for umami.",
    aiRule:"ALL FISH (no salmon, tuna, cod, bass, anchovies, fish sauce, traditional Worcestershire with anchovies). Use anchovy-free Worcestershire or safe umami swaps."
  },
  {
    id:"shellfish",name:"Shellfish",group:"top",def:true,
    re:/shrimp|prawn|crab|lobster|clam|oyster|scallop|squid|mussel|crawfish|crayfish|conch|calamari/i,
    okRe:/shellfish-free|oyster mushroom/i,
    chef:{en:"All shellfish (shrimp, crab, lobster, clams, mussels, oysters, scallops, squid)",es:"Mariscos y moluscos (camarones, cangrejo, langosta, almejas, mejillones, ostras, vieiras, calamar)",ht:"Tout fwidmè ak krustase (kribich, krab, woma, lanbi, moule, kalma)"},
    h:"Shrimp, crab, lobster and imitation crab. Clams, oysters, scallops and squid (which US labels don't always have to bold). Oyster sauce, shrimp paste, seafood stock, and shared restaurant fryers or grills.",
    s:"Plain meats, poultry and vegetables, with mushroom-based or clean-label sauces instead of oyster sauce.",
    aiRule:"SHELLFISH (no shrimp, crab, lobster, clams, mussels, oysters, scallops, squid, oyster sauce, shrimp paste)."
  },
  {
    id:"sesame",name:"Sesame",group:"top",def:true,
    re:/sesame|tahini|halva|furikake|hummus/i,
    okRe:/sesame-free/i,
    chef:{en:"Sesame: oil, seeds, tahini and hummus",es:"Sésamo / ajonjolí: aceite, semillas, tahini y hummus",ht:"Sezam: lwil, grenn, tahini ak hummus"},
    h:"Sesame oil, tahini and hummus. Seeded buns, bagels and flatbreads. Stir-fry sauces, marinades and some soy sauces. Crackers, spice blends and some breads.",
    s:"Olive or canola oil, plain unseeded buns and tortillas, and soy sauce with a clean sesame-free label.",
    aiRule:"SESAME (no sesame oil, sesame seeds, tahini, halva, furikake, hummus). Always specify 'soy sauce, sesame-free' if using soy sauce."
  },
  {
    id:"peas",name:"Peas & pea protein",group:"more",def:true,
    re:/\bpeas?\b|pea protein|split pea|snow pea|snap pea/i,
    okRe:/pea-free|black-eyed peas?|chickpeas?/i,
    chef:{en:"Peas, including green peas, split peas and pea protein",es:"Guisantes / chícharos (incluida proteína de guisante)",ht:"Pwa vèt / pwa frans (green peas), enkli pwoteyin pwa vèt"},
    h:"Pea protein in boxed egg replacers, plant-based milks and meat alternatives, protein bars, and some pastas and snacks. Split peas, snap peas, snow peas, and frozen mixed vegetables. (Note: regular beans and green beans are different; double-check lentils and chickpeas.)",
    s:"Broccoli, corn, green beans, potatoes, bell peppers and regular beans if tolerated.",
    aiRule:"PEAS & PEA PROTEIN (no green peas, split peas, snow/snap peas, pea protein, pea starch). Regular beans (black, kidney, pinto) are fine unless avoided; double-check lentils/chickpeas."
  },
  {
    id:"coconut",name:"Coconut",group:"more",def:true,
    re:/coconut|\bmct\b/i,
    okRe:/coconut-free/i,
    chef:{en:"Coconut, including coconut oil, milk, cream and aminos",es:"Coco, incluido aceite, leche, crema y aminos de coco",ht:"Kokoye, enkli lwil kokoye ak lèt kokoye"},
    h:"Coconut oil, coconut milk and cream, coconut aminos, shredded coconut, and MCT oil. Some margarines, vegan butters, whipped toppings, baked goods, granola, popcorn, chocolates and curries.",
    s:"Real butter, olive or canola oil, heavy cream, evaporated milk, or dairy/oat milk (if tolerated).",
    aiRule:"COCONUT (no coconut oil, coconut milk/cream, coconut aminos, shredded coconut, MCT oil). Use butter, olive/canola oil, heavy cream, or evaporated milk instead."
  },
  {
    id:"sunflower",name:"Sunflower",group:"more",def:true,
    re:/sunflower/i,
    okRe:/sunflower-free/i,
    chef:{en:"Sunflower: oil, seeds, butter and lecithin",es:"Girasol: aceite, semillas, mantequilla y lecitina",ht:"Tounèsòl (sunflower): lwil, grenn ak lesitin"},
    h:"Sunflower oil, including in \"vegetable oil\" blends, chips and taco shells. Sunflower lecithin (an emulsifier in chocolate, chocolate chips and some breads). Sunflower seeds and butter in multigrain bread, granola and bars.",
    s:"Real butter, olive oil or canola oil. Read chocolate and chip labels for sunflower oil or lecithin.",
    aiRule:"SUNFLOWER (no sunflower oil, sunflower seeds, sunflower butter, sunflower lecithin). Use olive oil, canola oil, or real butter."
  },
  {
    id:"berries",name:"Berries",group:"more",def:true,
    re:/strawberr|blueberr|raspberr|blackberr|cranberr|boysenberr|elderberr|acai|açaí|\bberr(y|ies)\b/i,
    okRe:/berry-free/i,
    chef:{en:"Berries of any kind (strawberries, blueberries, raspberries, blackberries, cranberries)",es:"Bayas / frutos rojos (fresas, arándanos, frambuesas, moras)",ht:"Tout kalite bè (frèz, mirtiy, franbwaz, bè)"},
    h:"Cranberry sauce. Jams and jellies, fruit snacks, yogurts, cereals, granola bars, muffins, smoothies, and berry-flavored syrups, liqueurs and drinks. Allspice is a dried berry spice — double-check first.",
    s:"Banana, citrus, mango, pineapple, and cooked peeled apple.",
    aiRule:"BERRIES OF ANY KIND (no strawberries, blueberries, raspberries, blackberries, cranberries, acai). Use citrus, mango, pineapple, banana, or cooked peeled apple instead."
  },
  {
    id:"birch",name:"Raw apples/stone fruit (birch)",group:"more",def:true,
    re:/\braw\s+(apples?|pears?|peaches?|cherries|plums?)|\bkiwi\b/i,
    okRe:/birch-safe/i,
    chef:{en:"Raw apples, pears, peaches, cherries, plums and kiwi (peeled & cooked is fine)",es:"Manzanas, peras, duraznos, cerezas, ciruelas y kiwi crudos (pelados y cocidos están bien)",ht:"Pòm, pwa (pears), pèch, seriz ak kiwi ki kri (lè yo kwit, yo pa gen pwoblèm)"},
    h:"Oral allergy cross-reaction with birch pollen: raw apples, pears, cherries, peaches, plums and kiwi (as well as raw hazelnuts and almonds) can make the mouth itch or tingle.",
    s:"Heat usually breaks down the trigger, so peel and cook apples, pears or peaches completely soft — or choose citrus, banana, mango or pineapple.",
    aiRule:"RAW APPLES, PEARS, PEACHES, CHERRIES & KIWI (birch pollen cross-reaction): ONLY use peeled and thoroughly cooked/baked/canned; NEVER raw."
  },
  {
    id:"mustard",name:"Mustard",group:"more",def:false,
    re:/\bmustard\b|\bdijon\b/i,
    okRe:/mustard-free/i,
    chef:{en:"Mustard (yellow, Dijon, whole grain, mustard seed/powder)",es:"Mostaza (amarilla, Dijon, en grano o en polvo)",ht:"Moutad (tout kalite moutad ak grenn moutad)"},
    h:"Yellow and Dijon mustard, salad dressings, mayonnaise, barbecue sauce, marinades, pickles, curry powder, chili powder, sausages, hot dogs, and ketchup under \"spices\" or \"natural flavors.\"",
    s:"Vinegar, lemon juice, horseradish (check label), turmeric for color, and homemade dressings or BBQ sauces.",
    aiRule:"MUSTARD (no yellow/Dijon mustard, mustard seed, mustard powder, or sauces containing mustard). Use cider vinegar, lemon juice, or garlic-herb swaps instead."
  },
  {
    id:"corn",name:"Corn",group:"more",def:false,
    re:/\b(corn|cornmeal|cornstarch|masa harina|grits|polenta|popcorn|hominy|tortilla chips)\b/i,
    okRe:/corn-free|peppercorn|corned beef/i,
    chef:{en:"Corn, including cornstarch, cornmeal, masa, grits and corn syrup",es:"Maíz, incluidos maicena (fécula de maíz), harina de maíz, masa y jarabe de maíz",ht:"Mayi (enkli farin mayi, lanmidon mayi ak siwo mayi)"},
    h:"Cornstarch, cornmeal, masa harina, grits, polenta, corn tortillas and chips, corn oil, baking powder (often uses cornstarch), powdered sugar, and high-fructose corn syrup.",
    s:"Arrowroot or potato starch for thickening, flour tortillas (if wheat is fine), rice, potatoes, and pure cane sugar or maple syrup.",
    aiRule:"CORN (no corn, cornmeal, cornstarch, masa harina, grits, polenta, popcorn, corn tortillas, corn syrup). Use arrowroot/potato starch or flour for thickening."
  },
  {
    id:"allium",name:"Garlic & Onion",group:"more",def:false,
    re:/\b(garlic|onions?|shallots?|scallions?|green onions?|chives?|leeks?)\b/i,
    okRe:/garlic-free|onion-free/i,
    chef:{en:"Garlic, onions, shallots, scallions, chives and leeks",es:"Ajo, cebolla, chalote, cebollín y puerro",ht:"Lay, zonyon, echalòt, siv ak pwaro"},
    h:"Fresh, powdered or granulated garlic and onion; spice blends (adobo, sazón, Italian, Cajun, chili powder); store-bought broths, marinara, salsa, ketchup, BBQ sauce, and marinades.",
    s:"Fresh herbs (parsley, thyme, rosemary, oregano, basil), ginger, fennel, celery, smoked paprika, cumin, and homemade broths.",
    aiRule:"GARLIC & ONION / ALLIUMS (no garlic, onion, garlic/onion powder, shallots, scallions, chives, leeks, or seasoning blends containing them). Use herbs, ginger, celery, and pure single spices."
  },
  {
    id:"nightshade",name:"Nightshades",group:"more",def:false,
    re:/\b(tomato(es)?|marinara|ketchup|salsa|potato(es)?|bell peppers?|jalape[ñn]o|serrano|habanero|poblano|chipotle|chili|chile|paprika|cayenne|red pepper flakes|eggplant|gochugaru|gochujang)\b/i,
    okRe:/sweet potato(es)?|black pepper|white pepper|peppercorn|nightshade-free/i,
    chef:{en:"Nightshades (tomatoes, white potatoes, bell/chile peppers, paprika, cayenne, eggplant)",es:"Solanáceas (tomate, papa blanca, pimientos, chiles, pimentón/paprika, cayena, berenjena)",ht:"Tomat, pòmdetè, piman dous/pike, paprika ak berejèn"},
    h:"Tomatoes, tomato paste, marinara, ketchup, salsa, white potatoes, bell peppers, hot peppers, paprika, cayenne, chili powder, hot sauce, and eggplant.",
    s:"Sweet potatoes, cauliflower, rice, pasta, black pepper, ginger, turmeric, herbs, garlic, and cream/herb or citrus sauces.",
    aiRule:"NIGHTSHADES (no tomatoes, marinara, ketchup, salsa, white potatoes, bell/chile peppers, paprika, cayenne, chili powder, eggplant). Sweet potatoes and black pepper ARE fine."
  },
  {
    id:"citrus",name:"Citrus",group:"more",def:false,
    re:/\b(lemons?|limes?|oranges?|grapefruits?|tangerines?|clementines?|yuzu|citric acid)\b/i,
    okRe:/citrus-free/i,
    chef:{en:"Citrus fruits (lemon, lime, orange, grapefruit, tangerine)",es:"Cítricos (limón, lima, naranja, toronja, mandarina)",ht:"Sitwon, zoranj, chadèk ak tout fwi sitris"},
    h:"Fresh juice and zest, marinades, salad dressings, cocktails, lemon-pepper seasoning, and citric acid in canned goods and drinks.",
    s:"Apple cider vinegar, white wine vinegar, rice vinegar, or sumac/tamarind (if otherwise safe) for bright acidity.",
    aiRule:"CITRUS (no lemon, lime, orange, grapefruit, zest, or juice). Use apple cider vinegar, white wine vinegar, or rice vinegar for brightness."
  },
  {
    id:"pork",name:"Pork",group:"more",def:false,
    re:/\b(pork|bacon|ham\b|sausage|pepperoni|salami|pancetta|prosciutto|lard|andouille|carnitas|pernil|griot|chorizo|guanciale)\b/i,
    okRe:/turkey bacon|turkey sausage|chicken sausage|beef sausage|pork-free/i,
    chef:{en:"Pork and pork products (bacon, ham, pork sausage, lard)",es:"Cerdo / puerco (tocino, jamón, salchicha de cerdo, manteca)",ht:"Vyann kochon (bekonn, janbon, sosis kochon)"},
    h:"Bacon, ham, pork chops/shoulder/tenderloin, pepperoni, salami, andouille, traditional sausages, lard in some tortillas or refried beans, and gelatin in some marshmallows.",
    s:"Chicken, turkey, beef, turkey bacon, chicken/beef sausage, and olive or canola oil.",
    aiRule:"NO PORK (no pork, bacon, ham, pork sausage, pepperoni, salami, andouille, lard). Swap with chicken, turkey, or beef."
  },
  {
    id:"beef",name:"Beef & Lamb",group:"more",def:false,
    re:/\b(beef|steak|sirloin|rib[- ]?eye|brisket|chuck|flank|skirt steak|t-bone|porterhouse|filet mignon|oxtail|veal|lamb|short ribs?)\b/i,
    okRe:/beef-free/i,
    chef:{en:"Beef, veal and lamb (including beef broth)",es:"Carne de res, ternera y cordero (incluido caldo de res)",ht:"Vyann bèf ak mouton (enkli bouyon bèf)"},
    h:"Ground beef, steaks, roasts, beef broth/bouillon, lamb, and beef-based sausages or gravies.",
    s:"Chicken, ground turkey, pork (if eaten), beans, mushrooms, and chicken or vegetable broth.",
    aiRule:"NO BEEF OR LAMB (no beef, steak, ground beef, beef broth, veal, lamb). Swap with chicken, ground turkey, or vegetable broth."
  },
  {
    id:"cilantro",name:"Fresh cilantro",group:"more",def:true,
    re:/\bcilantro\b/i,
    okRe:/cilantro-free/i,
    chef:{en:"Fresh cilantro (avoid — please leave off even as garnish)",es:"Cilantro fresco (por favor omitir, incluso como adorno)",ht:"Silantro fre (tanpri pa mete l menm kòm dekorasyon)"},
    h:"Salsas, guacamole, tacos, curries, pho, banh mi, chimichurri, and garnishes on Mexican, Thai, Vietnamese and Indian dishes.",
    s:"Fresh flat-leaf parsley, green onions, basil, or simply leave it out. Ground coriander seed does not taste like fresh cilantro.",
    aiRule:"NO FRESH CILANTRO EVER (not even as garnish). Use fresh parsley, green onions, or omit."
  }
];
const DEFAULT_ALLERGY_IDS=ALLERGEN_CATALOG.filter(a=>a.def).map(a=>a.id);

/* A "___-free" word only clears the allergen it names.
   "egg-free mayo" is safe for eggs. "dairy-free coconut milk" is still coconut.
   "egg-free peanut butter" is still peanuts. The product has to be written
   immediately after the qualifier ("egg-free mayo"); a later ingredient on the
   same line is never cleared. */
const FREE_CLEARS={
  egg:["eggs"],eggs:["eggs"],
  dairy:["dairy"],milk:["dairy"],butter:["dairy"],
  gluten:["gluten"],wheat:["gluten"],
  peanut:["peanuts"],peanuts:["peanuts"],nut:["peanuts","treenuts"],nuts:["peanuts","treenuts"],"tree-nut":["treenuts"],"tree-nuts":["treenuts"],treenut:["treenuts"],
  soy:["soy"],
  fish:["fish"],anchovy:["fish"],
  shellfish:["shellfish"],
  sesame:["sesame"],
  pea:["peas"],peas:["peas"],
  coconut:["coconut"],
  sunflower:["sunflower"],
  berry:["berries"],berries:["berries"],
  cilantro:["cilantro"],
  mustard:["mustard"],
  corn:["corn"],
  garlic:["allium"],onion:["allium"],allium:["allium"],
  nightshade:["nightshade"],
  citrus:["citrus"],
  pork:["pork"],
  beef:["beef"]
};
const FREE_STOP=/^(?:and|or|with|plus|in|on|over|for|of|from|topped|served|without|w\/)$/i;
function escAllergenRe(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
function clearedText(name,allergen){
  const src=String(name||"");
  let out="", last=0;
  for(const m of src.matchAll(/\b([a-z]+(?:-[a-z]+)?)-free\b/gi)){
    if(m.index<last) continue;
    out+=src.slice(last,m.index);
    const ids=FREE_CLEARS[m[1].toLowerCase()]||[];
    if(!allergen||!ids.includes(allergen.id)){ out+=m[0]; last=m.index+m[0].length; continue; }
    const rest=src.slice(m.index+m[0].length);
    // Sibling qualifiers right after this one ("gluten-free, dairy-free bread") still modify the same product.
    const chain=rest.match(/^(?:(?:\s*,\s*|\s+and\s+|\s+)[a-z]+(?:-[a-z]+)?-free\b)*/i);
    const chainLen=chain?chain[0].length:0, after=rest.slice(chainLen);
    const lead=after.match(/^\s*[a-z0-9][a-z0-9'’:-]*(?:\s+[a-z0-9][a-z0-9'’:-]*){0,3}/i);
    let skip=0;
    if(lead){
      const raw=lead[0].trim().split(/\s+/), words=[];
      for(const w of raw){ if(FREE_STOP.test(w)) break; words.push(w); }
      let end=0;
      for(let n=1;n<=words.length;n++) if(allergen.re.test(words.slice(end,n).join(" "))) end=n;
      if(end){
        const eaten=after.match(new RegExp("^\\s*"+words.slice(0,end).map(escAllergenRe).join("\\s+"),"i"));
        if(eaten) skip=chainLen+eaten[0].length;
      }
    }
    last=m.index+m[0].length+skip;
  }
  out+=src.slice(last);
  if(allergen&&allergen.okRe){
    const re=allergen.okRe.global?allergen.okRe:new RegExp(allergen.okRe.source,allergen.okRe.flags+"g");
    out=out.replace(re," ");
  }
  return out;
}
function ingredientAllergenHits(name,allergens){
  const list=Array.isArray(allergens)?allergens:[];
  const label=String(name||""), hits=[];
  if(list.some(a=>a.id==="sesame")&&/\bsoy sauce\b/i.test(label)&&!/sesame-free/i.test(label)){
    const ses=list.find(a=>a.id==="sesame");
    hits.push({id:"sesame",name:ses.name||"Sesame",ing:label,reason:"must specify sesame-free soy sauce"});
  }
  for(const a of list) if(a&&a.re&&a.re.test(clearedText(label,a))) hits.push({id:a.id,name:a.name,ing:label,reason:a.name});
  return hits;
}

/* Cross-allergen-safe instant ingredient swaps (zero AI key needed).
   Each option is [swapText, forbiddenAllergenIds] so we never suggest coconut milk to someone avoiding coconut
   or almond milk to someone avoiding tree nuts. */
const ALLERGY_SWAPS=[
  // Milk / Dairy
  {aid:"dairy",re:/\b(heavy cream|whipping cream|evaporated milk|half[- ]and[- ]half|condensed milk)\b/i,options:[
    ["full-fat coconut milk (or dairy-free heavy cream)",["coconut"]],
    ["oat-based cooking cream or unsweetened soy milk + 1 tbsp olive oil per cup",["soy","gluten"]],
    ["unsweetened oat milk + 1 tbsp olive oil per cup (or dairy-free cream)",[]]
  ]},
  {aid:"dairy",re:/\bbuttermilk\b/i,options:[
    ["unsweetened oat milk + 1 tbsp lemon juice or white vinegar per cup",["citrus"]],
    ["unsweetened oat milk + 1 tbsp white vinegar per cup (check GF if needed)",[]]
  ]},
  {aid:"dairy",re:/\b(butter|ghee)\b/i,options:[
    ["olive or canola oil (use ¾ the amount) or dairy-free butter (check label)",[]]
  ]},
  {aid:"dairy",re:/\b(parmesan|parmigiano|pecorino)\b/i,options:[
    ["nutritional yeast (1–2 tbsp) + pinch of salt, or dairy-free parmesan",[]]
  ]},
  {aid:"dairy",re:/\b(yogurt|sour cream)\b/i,options:[
    ["plain dairy-free yogurt or dairy-free sour cream (check label for nuts/coconut/peas)",[]]
  ]},
  {aid:"dairy",re:/\b(cream cheese|ricotta|mascarpone|paneer)\b/i,options:[
    ["dairy-free cream cheese or blended silken tofu (check label)",["soy"]],
    ["dairy-free cream cheese (oat-based or check label for nuts/coconut)",[]]
  ]},
  {aid:"dairy",re:/\b(cheese|cheddar|mozzarella|provolone|feta|gouda|gruy[eè]re|brie|swiss|monterey jack|american cheese|cotija|queso)\b/i,options:[
    ["dairy-free shredded cheese (check label) or nutritional yeast / omit",[]]
  ]},
  {aid:"dairy",re:/\bice cream\b/i,options:[
    ["dairy-free oat or coconut ice cream (check label)",["coconut"]],
    ["dairy-free oat ice cream or fruit sorbet (check label)",[]]
  ]},
  {aid:"dairy",re:/\bmilk\b/i,options:[
    ["unsweetened oat milk (certified GF if avoiding gluten)",["gluten"]],
    ["unsweetened soy milk",["soy"]],
    ["unsweetened almond milk",["treenuts"]],
    ["unsweetened carton coconut milk",["coconut"]],
    ["unsweetened certified gluten-free oat milk (or broth in savory dishes)",[]]
  ]},
  // Wheat / Gluten
  {aid:"gluten",re:/\b(soy sauce|teriyaki)\b/i,options:[
    ["gluten-free tamari (check sesame-free if avoiding sesame)",["soy"]],
    ["coconut aminos + pinch of salt",["coconut"]],
    ["savory broth + extra salt + splash of cider vinegar",[]]
  ]},
  {aid:"gluten",re:/\b(breadcrumbs?|panko|croutons?)\b/i,options:[
    ["gluten-free breadcrumbs or crushed cornflakes",["corn"]],
    ["gluten-free breadcrumbs or crushed plain rice cereal",[]]
  ]},
  {aid:"gluten",re:/\b(pasta|spaghetti|fettuccine|penne|rigatoni|macaroni|elbows|rotini|linguine|ziti|ditalini|orzo|lasagna|noodles?|ramen|udon|couscous)\b/i,options:[
    ["rice noodles or certified gluten-free pasta (check pea-free if avoiding peas)",[]]
  ]},
  {aid:"gluten",re:/\btortillas?\b/i,options:[
    ["100% corn tortillas (or crisp lettuce wraps)",["corn"]],
    ["cassava or gluten-free tortillas (or crisp lettuce wraps)",[]]
  ]},
  {aid:"gluten",re:/\b(bread|buns?|rolls?|pitas?|flatbreads?|naan|biscuits?|crackers?|graham crackers?|pretzels?|pie crust|pizza dough|puff pastry|shortbread|oreos?)\b/i,options:[
    ["certified gluten-free version (check label for egg/sesame/nuts)",[]]
  ]},
  {aid:"gluten",re:/\b(flour|wheat|semolina|barley|rye|cake mix)\b/i,options:[
    ["1:1 gluten-free baking flour (or cornstarch for thickening sauces)",["corn"]],
    ["1:1 gluten-free baking flour (or arrowroot/potato starch for thickening)",[]]
  ]},
  // Soy
  {aid:"soy",re:/\b(soy sauce|tamari|teriyaki)\b/i,options:[
    ["coconut aminos + a pinch of salt",["coconut"]],
    ["broth + extra salt + splash of cider vinegar & ½ tsp molasses",[]]
  ]},
  {aid:"soy",re:/\b(soy|tofu|edamame|miso|tempeh|soybean)\b/i,options:[
    ["chicken, white beans, or mushrooms (use olive/canola oil instead of soybean oil)",[]]
  ]},
  // Corn
  {aid:"corn",re:/\bcornstarch\b/i,options:[
    ["arrowroot starch or potato starch (1:1 swap)",[]]
  ]},
  {aid:"corn",re:/\b(cornmeal|masa harina|grits|polenta)\b/i,options:[
    ["fine rice flour, oat flour, or mashed potatoes/rice depending on the dish",[]]
  ]},
  {aid:"corn",re:/\b(corn|popcorn|hominy|tortilla chips)\b/i,options:[
    ["omit corn or swap with diced zucchini/bell pepper (use potato or cassava chips)",[]]
  ]},
  // Mustard
  {aid:"mustard",re:/\b(mustard|dijon)\b/i,options:[
    ["apple cider vinegar or lemon juice (½ the amount) + pinch of turmeric",["citrus"]],
    ["apple cider vinegar (½ the amount) + pinch of garlic powder & turmeric",[]]
  ]},
  // Citrus
  {aid:"citrus",re:/\b(lemons?|limes?|oranges?|grapefruits?|tangerines?|clementines?|yuzu|citric acid)\b/i,options:[
    ["apple cider vinegar, white wine vinegar, or rice vinegar (use half the amount)",[]]
  ]},
  // Pork
  {aid:"pork",re:/\b(bacon|pancetta|prosciutto|guanciale)\b/i,options:[
    ["turkey bacon or smoked beef bacon (check label)",["beef"]],
    ["turkey bacon (check label for spices)",[]]
  ]},
  {aid:"pork",re:/\b(sausage|andouille|chorizo|pepperoni|salami)\b/i,options:[
    ["chicken or turkey sausage (check label for allergens/spices)",[]]
  ]},
  {aid:"pork",re:/\b(pork|ham|lard|carnitas|pernil|griot)\b/i,options:[
    ["boneless chicken thighs, turkey tenderloin, or olive oil (instead of lard)",[]]
  ]},
  // Beef & Lamb
  {aid:"beef",re:/\bbeef broth\b/i,options:[
    ["chicken broth or rich mushroom/vegetable broth",[]]
  ]},
  {aid:"beef",re:/\b(beef|steak|sirloin|rib[- ]?eye|brisket|chuck|flank|skirt steak|t-bone|porterhouse|filet mignon|oxtail|veal|lamb|short ribs?)\b/i,options:[
    ["boneless chicken thighs, ground turkey, or seared portobello mushrooms",[]]
  ]},
  // Garlic & Onion
  {aid:"allium",re:/\b(garlic|onions?|shallots?|scallions?|green onions?|chives?|leeks?)\b/i,options:[
    ["finely diced celery, fennel, fresh ginger & herbs (parsley, thyme, oregano)",[]]
  ]},
  // Nightshades
  {aid:"nightshade",re:/\b(potato(es)?)\b/i,options:[
    ["sweet potatoes, cauliflower, or rice",[]]
  ]},
  {aid:"nightshade",re:/\b(tomato(es)?|marinara|ketchup|salsa)\b/i,options:[
    ["roasted squash/pumpkin puree + splash of vinegar, or olive oil & herb sauce",[]]
  ]},
  {aid:"nightshade",re:/\b(bell peppers?|jalape[ñn]o|serrano|habanero|poblano|chipotle|chili|chile|paprika|cayenne|red pepper flakes|eggplant|gochugaru|gochujang)\b/i,options:[
    ["diced zucchini or celery + black pepper, ginger & cumin (omit nightshade peppers)",[]]
  ]}
];

const BAR=`<details class="gd tgplan"><summary>🍸 Before you pour</summary><div class="gdb">
<h4>Common allergens to skip</h4><ul>
<li>Amaretto, Frangelico and nocino: almond, hazelnut and walnut liqueurs. Mai tais and other drinks made with orgeat syrup, which is almond.</li>
<li>Piña coladas, coconut rum like Malibu, and Haitian kremas: coconut.</li>
<li>Chambord, crème de cassis, sloe gin and berry-flavored vodkas, seltzers and mixers: berries.</li>
<li>Bloody Marys and Caesars: Worcestershire (anchovies), and clam juice in a Caesar.</li>
<li>Eggnog, and sours or fizzes shaken with egg white.</li></ul>
<h4>Double-check first</h4><ul>
<li>Gin gets its flavor from juniper. Juniper "berries" aren't true berries, so double-check before making gin drinks if avoiding berries.</li>
<li>Some wines and beers are clarified with egg whites or isinglass, which comes from fish. Very little remains, and bottles labeled vegan skip both.</li>
<li>Bitters and flavored liqueurs don't list all their ingredients. Stick to brands you know are safe for your allergies.</li></ul>
<h4>Not drinking tonight?</h4><p>Every cocktail here has a mocktail version in its notes.</p></div></details>`;
const TG_SKIP=`<ul>
<li><b>Cranberry sauce:</b> cranberries are berries. Our Spiced Apple-Orange Relish takes its place.</li>
<li><b>Green bean casserole:</b> packaged fried onions can be fried in sunflower oil. Ours fries its own.</li>
<li><b>Boxed stuffing, gravy packets and jarred gravy:</b> they sometimes contain egg or hidden allergens.</li>
<li><b>Pecan pie, and pecan or walnut toppings:</b> tree nuts.</li>
<li><b>Deviled eggs, corn pudding and egg-bound casseroles:</b> egg.</li>
<li><b>Frozen whipped topping:</b> coconut oil. Whip real cream (or a safe alternative) instead.</li>
<li><b>Store-bought pies and rolls:</b> usually made with egg or brushed with egg wash.</li>
<li><b>Dishes guests bring:</b> a cross-contact risk. Share your Chef Card ahead of time, and keep serving spoons separate.</li></ul>`;
const THANKS=`<details class="gd tgplan"><summary>🦃 Our safe Thanksgiving plan</summary><div class="gdb">
<button class="cando" data-v="holiday" data-hp="thanksgiving"><span class="cando-ico" aria-hidden="true">🗓️</span><span><b>Open the Thanksgiving planner</b><span>Pick the menu and dinner time, and get a day-by-day plan with oven times</span></span></button>
<h4>Skip or swap</h4>${TG_SKIP}</div></details>`;
/* label checks: store-bought items that need a look at the label, shown once per recipe instead of repeated notes.
   A recipe gets an item when its ingredients match, or when it lists the item in lab (things served alongside). */
const LABELS=[
 ["popcorn kernels",/popcorn kernels/i,"Plain kernels are just corn. Skip flavored or kit kernels that come with an oil or seasoning packet."],
 ["orzo",/\borzo\b/i,"Most orzo is just semolina, but some brands add egg. Check the label."],
 ["Pecorino",/pecorino/i,"Real Pecorino Romano is sheep's milk, salt and rennet. Skip \"Romano\" blends with added ingredients."],
 ["vodka",/vodka/i,"Plain vodka is fine. Skip flavored vodkas, which can hide berry or nut flavors."],
 ["garam masala",/garam masala/i,"Most blends are just warm spices, but some add mustard seed, nuts or fenugreek. Look for one without them."],
 ["lasagna noodles",/lasagna noodles/i,"Many dried lasagna noodles are egg-free, but some brands, and all fresh sheets, use egg."],
 ["chipotles in adobo",/chipotle in adobo/i,"Canned chipotles are usually chiles, tomato, vinegar and spices. Check for mustard or added oils."],
 ["adobo",/\badobo seasoning/i,"Classic all-purpose adobo (like Goya) is garlic, salt, pepper, oregano and turmeric. Skip any flavored version that lists mustard or sesame."],
 ["sazón",/saz[oó]n/i,"The culantro y achiote kind has cumin, coriander, garlic and annatto. Skip any version that lists mustard or sesame."],
 ["olives",/olives/i,"Pick plain or pimiento-stuffed olives. Some are stuffed with anchovies (fish), almonds or other nuts."],
 ["bread & buns",/\bbuns\b|\brolls\b|\bbreads?\b(?! flour)|flatbreads?|\bpitas?\b/i,"Many are made with egg or brushed with egg wash, some are topped with sesame or other seeds, and some bakeries share lines with nuts. Brioche, challah and most Hawaiian rolls are made with egg. Our Soft Burger Buns & Sandwich Bread skip the guesswork."],
 ["tortillas",/tortillas|taco shells/i,"Look for egg, sesame and sunflower or other seeds. Plain flour or corn tortillas are usually the safest. Hard taco shells and tortilla chips are often fried in sunflower or \"vegetable\" oil."],
 ["pasta",/spaghetti(?! squash)|fettuccine|penne|rigatoni|dried pasta|ditalini|elbows|macaroni|rotini|linguine|ziti/i,"Plain dried pasta is usually just wheat and water. Skip egg noodles and fresh pasta, and anything labeled \"may contain egg\" or made on shared equipment with egg."],
 ["breadcrumbs",/bread\s?crumbs|panko/i,"Look for egg, sesame and seeds. Plain unseasoned crumbs are the safest."],
 ["broth",/\bbroth\b/i,"Check store-bought broth for sunflower oil, \"natural flavors\" or seasonings outside your safe list. Plain bouillon cubes with water work too."],
 ["oats",/\boats\b/i,"Look for nut, gluten and sesame warnings, since oats are often packed on shared lines."],
 ["grits",/\bgrits\b/i,"Plain grits are just ground corn. Skip flavored packets."],
 ["masa harina",/masa harina/i,"Most are just corn and a little lime (calcium hydroxide). Some brands are packed on lines shared with nuts or seeds, so check the may contain line."],
 ["buttermilk powder",/buttermilk powder/i,"Usually just dried buttermilk, but look for nut warnings and sunflower lecithin, the same as dry milk."],
 ["cereal",/cereal/i,"Look for nut and shared-line warnings."],
 ["cookies",/shortbread|graham crackers|vanilla wafers/i,"Vanilla wafers usually contain egg. Plain butter shortbread and graham crackers often don't, but check for egg and nut warnings."],
 ["bacon",/bacon/i,"Choose plain bacon. Flavored kinds, like maple or pepper, can hide other seasonings."],
 ["ham",/\bham\b/i,"Choose a plain ham. Glazed and flavored hams can hide mustard or other seasonings."],
 ["sausage",/sausage/i,"Sausage seasoning can include mustard or hidden fillers — check the label."],
 ["hot dogs",/hot dogs/i,"Look for mustard or hidden fillers in the ingredients."],
 ["ground turkey",/ground turkey/i,"Plain ground turkey is just turkey. Skip seasoned kinds."],
 ["turkey breast",/turkey breast/i,"Many are injected with a seasoned solution. Choose one with no added solution, or check what's in it."],
 ["soy sauce",/soy sauce/i,"Some brands contain sesame (and standard soy sauce contains wheat). Pick a clean label that fits your allergies."],
 ["ketchup",/ketchup/i,"Some brands hide mustard under \"spices\" or \"natural flavors.\""],
 ["chili powder",/chili powder/i,"Most are just chiles and spices, but some blends add other seasonings. Check for mustard."],
 ["tater tots",/tater tots/i,"Look for canola or soybean oil, not sunflower or \"vegetable\" oil blends."],
 ["provolone",/provolone/i,"Some provolone and other aged cheeses are made with egg lysozyme. Check the label, or use American or Monterey Jack."],
 ["cooked chicken",/cooked chicken/i,"Rotisserie and precooked chicken can be injected with broth and seasonings. Check the label, or cook plain chicken yourself."],
 ["rum, liqueur & brandy",/\brum\b|liqueur|brandy/i,"Flavored rums and liqueurs can hide coconut, nut or berry flavors. Stick to plain, unflavored bottles and check the label."],
 ["gin",/\bgin\b/i,"Gin gets its flavor from juniper, which is a berry, and some brands add almond or other berries. Pick a brand you know is safe for your allergies."],
 ["hot sauce",/hot sauce/i,"Classic cayenne pepper sauces are usually just peppers, vinegar, salt and garlic, but brands vary."],
 ["salsa",/\bsalsa\b/i,"Some salsas have mustard or cilantro. Look for a clean label that fits your profile."],
 ["marinara",/marinara/i,"Some contain sunflower oil or hidden allergens."],
 ["pizza sauce",/pizza sauce/i,"Some jarred pizza sauces contain \"vegetable\" oil blends with sunflower. Look for one with just tomatoes, olive oil, salt and herbs, or make our Simple Pizza Sauce."],
 ["pizza dough",/pizza dough/i,"Check store-bought pizza dough for egg, sesame, seeds and sunflower or \"vegetable\" oil blends. Plain bakery or refrigerated dough is usually just flour, water, yeast, salt and olive oil, or use our Pizza Night dough."],
 ["canned biscuits",/biscuits/i,"Canned biscuit dough can contain egg or oil blends with sunflower. Check the label, or make our Southern Buttermilk Biscuits."],
 ["canned tomatoes",/canned (crushed tomatoes|tomato sauce)/i,"Plain ones with just salt or citric acid are fine. Skip seasoned or Italian-style kinds, which add other ingredients."],
 ["sun-dried tomatoes",/sun-dried tomatoes/i,"Pick dry-packed sun-dried tomatoes or ones packed in 100% olive oil — skip jars packed in sunflower or \"vegetable\" oil blends."],
 ["refried beans",/refried beans/i,"Some are made with \"vegetable\" oil blends that can include sunflower. Check for canola, lard or soybean oil."],
 ["tomatoes & green chiles",/tomatoes with green chiles/i,"Pick the original kind. Flavored versions can add other seasonings."],
 ["Italian seasoning",/italian seasoning/i,"Most blends are just dried herbs. Check for any extra spices outside your safe list."],
 ["maple syrup",/maple syrup/i,"Make sure it's pure maple syrup. \"Pancake syrup\" is flavored corn syrup, and some kinds are berry-flavored."],
 ["Parmesan",/parmesan|parmigiano/i,"Buy real Parmigiano-Reggiano. Grana Padano and some other aged cheeses and \"parmesan\" blends are made with egg lysozyme."],
 ["sour cream",/sour cream/i,"Pick plain sour cream. Flavored kinds and dips can add mustard or other seasonings."],
 ["sweetened condensed milk",/condensed milk/i,"Get the regular kind made from milk and sugar. Coconut condensed milk often sits right next to it on the shelf."],
 ["yogurt",/yogurt/i,"Pick plain or vanilla with no fruit pieces or added protein, which can bring in berries or pea protein."],
 ["dry milk",/dry milk/i,"Look for nut warnings and sunflower lecithin."],
 ["chocolate chips",/chocolate chips/i,"Look for nut warnings and sunflower lecithin. Enjoy Life chips are free of the top allergens, but sunflower isn't one of them, so still read the label."],
 ["cocoa",/cocoa powder/i,"Look for nut warnings, since some cocoa is packed on lines shared with nuts."],
 ["powdered sugar",/powdered sugar/i,"Usually just sugar and cornstarch, but look for nut warnings."],
 ["marshmallows",/marshmallow/i,"Most are egg-free, but some brands use egg whites. Look for nut warnings too."],
 ["sprinkles",/sprinkles/i,"Look for nut warnings. Many sprinkles, colored sugars and candy decorations are made on shared lines."],
 ["food coloring",/food coloring/i,"Regular food coloring is fine. \"Natural\" colorings can be made from fruit juice that includes berries. Look for nut warnings too."],
 ["shortening",/shortening/i,"Most are soybean and palm oil, but some contain coconut or sunflower oil."],
 ["wine",/\bwine\b(?! vinegar)/i,"Some wines are clarified with egg whites or isinglass, which comes from fish. Very little stays in the wine, and bottles labeled vegan skip both if you want to be extra careful."],
 ["vermouth",/vermouth/i,"Vermouth doesn't always list every botanical, so stick to a brand you know is safe."],
 ["ginger beer",/ginger beer/i,"Most are just ginger, sugar and water, but some flavored ones add berry juice."],
 ["grapefruit soda",/grapefruit soda/i,"Look for added flavors, like berry."],
 ["grenadine",/grenadine/i,"Most are corn syrup and coloring, but some are made with berry juice."],
 ["bitters",/bitters/i,"Bitters don't always list every ingredient, so stick to a brand you know is safe."],
 ["ice cream",/ice cream/i,"Many contain egg yolks or are made on lines with nuts, and fruit flavors can hide berries. Our No-Churn Vanilla Ice Cream skips the guesswork."],
 ["tortilla chips",/tortilla chips/i,"Often fried in sunflower or \"vegetable\" oil. Look for chips fried in canola or corn oil, or bake your own like our Loaded Nachos."],
 ["butter",/\bbutter\b/i,"Use real butter (or a safe dairy-free swap). Margarine and spreads often contain sunflower or coconut oil."],
 ["oil",/\boil\b/i,"Use olive or canola oil. \"Vegetable oil\" blends may contain sunflower or soybean oil."]
];
/* ingredients that may cross-react with specific allergens (4th item = allergen id that triggers showing this check) */
const CHECKS=[
 ["mustard",/\bmustard\b(?!-free)/i,"Mustard is a common hidden allergen. Double-check tolerance first, or use the mustard-free option noted in the recipe.","mustard"],
 ["lentils",/\blentils?\b/i,"Lentils are a close relative of peas and can cross-react with a pea allergy. Double-check before using them.","peas"],
 ["chickpeas",/\b(chickpeas?|garbanzo)\b/i,"Chickpeas are a close relative of peas and can cross-react with a pea allergy. Double-check before using them.","peas"],
 ["raisins",/raisin/i,"Raisins are dried grapes, which aren't usually counted as berries, but double-check if avoiding berries.","berries"],
 ["peaches",/peach/i,"Raw peaches can trigger a birch pollen allergy. Canned and baked peaches are cooked, which usually helps, but double-check first if unsure.","birch"],
 ["allspice",/allspice/i,"Allspice is the dried berry of a tropical tree. It's a spice, not a fruit berry, so double-check if avoiding berries — or swap with an equal mix of cinnamon, nutmeg and cloves.","berries"]
];
/* allergy guide derived from ALLERGEN_CATALOG so every toggleable allergen has full guidance */
const GUIDE=ALLERGEN_CATALOG.map(a=>({id:a.id,n:a.name,h:a.h,s:a.s}));
const OK="", CHK="Check first: ";
const SUGGEST=[
 ["Store snacks",[
  ["Oreo Original cookies","Nabisco (Mondelēz)",OK],
  ["Chips Ahoy! Original","Nabisco (Mondelēz)",OK],
  ["Honey Maid Honey Graham Crackers","Nabisco (Mondelēz)",OK],
  ["Teddy Grahams Honey","Nabisco (Mondelēz)",OK],
  ["Barnum's Animal Crackers","Nabisco (Mondelēz)",OK],
  ["Lorna Doone Shortbread","Nabisco (Mondelēz)",OK],
  ["belVita Cinnamon Brown Sugar biscuits","belVita (Mondelēz)","Plain biscuits only. A belVita Breakfast Sandwich was recalled in 2023 for peanut cross-contact."],
  ["Triscuit Original","Nabisco (Mondelēz)","Original only. Other flavors can differ."],
  ["Wheat Thins Original","Nabisco (Mondelēz)",OK],
  ["Ritz Original crackers","Nabisco (Mondelēz)",OK],
  ["Premium Original Saltines","Nabisco (Mondelēz)",OK],
  ["Semi-Sweet Mini Chips","Enjoy Life (Mondelēz)","Free of the top 14 allergens. Made in a nut-free facility."],
  ["Dark Chocolate Morsels","Enjoy Life (Mondelēz)","Free of the top 14 allergens. Made in a nut-free facility."],
  ["Butter Lovers microwave popcorn","ACT II",OK],
  ["Frosted Brown Sugar Cinnamon Pop-Tarts","Pop-Tarts",OK],
  ["Cheese Puffs","Brim's","Store listings for Brim's looked unreliable, so read the bag. It has no nut or sesame warning online."],
  ["Gushers Tropical","Gushers",CHK+"Tropical only. Strawberry Splash is a berry flavor, so skip the variety pack. Both flavors have grape juice."],
  ["No Sugar Added Applesauce pouches","Mott's",CHK+"Applesauce is cooked soft, but Mott's doesn't say whether the apples are peeled."]]],
 ["Wegmans cereals",[
  ["Toasted Oats","Wegmans",OK],["Crispy Rice","Wegmans",OK],["Corn Flakes","Wegmans",OK],
  ["Frosted Flakes","Wegmans",OK],["Bran Flakes","Wegmans",OK],["Corn Squares","Wegmans",OK],
  ["Oat Crisps","Wegmans",OK],
  ["Cinnamon Oat Crisps","Wegmans",CHK+"has an unnamed \"natural flavor\"."],
  ["Raisin Bran","Wegmans",CHK+"raisins."],["Crunchy Raisin Bran","Wegmans",CHK+"raisins."]]]
];
