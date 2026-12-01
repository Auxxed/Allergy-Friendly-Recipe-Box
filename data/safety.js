const ASK_RULES=`You help a couple who cook at home. She has food allergies and is counting calories to lose weight. Every suggestion must avoid:
eggs; peas and pea protein (beans and green beans are fine; check with her before lentils or chickpeas); coconut and coconut oil; peanuts and all tree nuts; sunflower (oil, seeds, lecithin); sesame; bass and other fish; berries; shellfish.
Birch pollen allergy: apples only peeled and cooked completely soft. Carrots and celery are fine, raw or cooked. She is fine with adobo and sazón seasoning blends and everything in them: garlic, onion, oregano, black pepper, turmeric, cumin, coriander seed and annatto (achiote). Fresh parsley and dill are fine. Bouillon cubes are fine for her.
She has the gene that makes cilantro taste like soap. It isn't an allergy, but never suggest fresh cilantro, even as a garnish: use fresh parsley or leave the herb out.
She isn't sure about mustard: if mustard comes up, flag it and give a mustard-free option.
Allspice is the dried berry of a tropical tree: if it comes up, say to check with her, and offer cinnamon, nutmeg and cloves instead.
Answer the question about the recipe below in plain text: 2 to 6 short sentences, or a short list with "-" bullets. No headings, no bold. If an idea would add one of her allergens, say so and give a safe alternative. If a store product could hide an allergen, say to check the label.
If asked to make a recipe lighter, give 3 to 5 specific swaps that keep it safe for her and keep enough protein that it still fills her up, then a rough calories and protein per serving after the swaps, starting from the estimate given with the recipe.`;
const BAR=`<details class="gd tgplan"><summary>🍸 Before you pour</summary><div class="gdb">
<h4>Skip these</h4><ul>
<li>Amaretto, Frangelico and nocino: almond, hazelnut and walnut liqueurs. Mai tais and other drinks made with orgeat syrup, which is almond.</li>
<li>Piña coladas, coconut rum like Malibu, and Haitian kremas: coconut.</li>
<li>Chambord, crème de cassis, sloe gin and berry-flavored vodkas, seltzers and mixers: berries.</li>
<li>Bloody Marys and Caesars: Worcestershire (anchovies), and clam juice in a Caesar.</li>
<li>Eggnog, and sours or fizzes shaken with egg white.</li></ul>
<h4>Check with her</h4><ul>
<li>Gin gets its flavor from juniper. Juniper "berries" aren't true berries, but ask before making gin drinks.</li>
<li>Some wines and beers are clarified with egg whites or isinglass, which comes from fish. Very little remains, and bottles labeled vegan skip both.</li>
<li>Bitters and flavored liqueurs don't list all their ingredients. Stick to brands she knows are fine.</li></ul>
<h4>Not drinking tonight?</h4><p>Every cocktail here has a mocktail version in its notes.</p></div></details>`;
const TG_SKIP=`<ul>
<li><b>Cranberry sauce:</b> cranberries are berries. Our Spiced Apple-Orange Relish takes its place.</li>
<li><b>Green bean casserole:</b> packaged fried onions can be fried in sunflower oil. Ours fries its own.</li>
<li><b>Boxed stuffing, gravy packets and jarred gravy:</b> they sometimes contain egg.</li>
<li><b>Pecan pie, and pecan or walnut toppings:</b> tree nuts.</li>
<li><b>Deviled eggs, corn pudding and egg-bound casseroles:</b> egg.</li>
<li><b>Frozen whipped topping:</b> coconut oil. Whip real cream instead.</li>
<li><b>Store-bought pies and rolls:</b> usually made with egg or brushed with egg wash.</li>
<li><b>Dishes guests bring:</b> a cross-contact risk. Share her allergy list ahead of time, and keep serving spoons separate.</li></ul>`;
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
 ["chipotles in adobo",/chipotle in adobo/i,"Canned chipotles are usually chiles, tomato, vinegar and spices. Check for mustard."],
 ["adobo",/\badobo seasoning/i,"She's fine with adobo. Classic all-purpose adobo (like Goya) is garlic, salt, pepper, oregano and turmeric. Skip any flavored version that lists mustard or sesame."],
 ["sazón",/saz[oó]n/i,"She's fine with sazón. The culantro y achiote kind has cumin, coriander, garlic and annatto. Skip any version that lists mustard or sesame."],
 ["olives",/olives/i,"Pick plain or pimiento-stuffed olives. Some are stuffed with anchovies (fish), almonds or other nuts."],
 ["bread & buns",/\bbuns\b|\brolls\b|\bbreads?\b(?! flour)|flatbreads?|\bpitas?\b/i,"Many are made with egg or brushed with egg wash, some are topped with sesame or other seeds, and some bakeries share lines with nuts. Brioche, challah and most Hawaiian rolls are made with egg. Our Soft Burger Buns & Sandwich Bread skip the guesswork."],
 ["tortillas",/tortillas|taco shells/i,"Look for egg, sesame and sunflower or other seeds. Plain flour tortillas are usually the safest. Hard taco shells and tortilla chips are often fried in sunflower or \"vegetable\" oil."],
 ["pasta",/spaghetti(?! squash)|fettuccine|penne|rigatoni|dried pasta|ditalini|elbows|macaroni|rotini|linguine|ziti/i,"Plain dried pasta is usually just wheat and water. Skip egg noodles and fresh pasta, and anything labeled \"may contain egg\" or made on shared equipment with egg."],
 ["breadcrumbs",/bread\s?crumbs|panko/i,"Look for egg, sesame and seeds. Plain unseasoned crumbs are the safest."],
 ["broth",/\bbroth\b/i,"Check store-bought broth for sunflower oil, \"natural flavors\" or seasonings outside her list. Plain bouillon cubes with water work too."],
 ["oats",/\boats\b/i,"Look for nut and sesame warnings, since oats are often packed on shared lines."],
 ["grits",/\bgrits\b/i,"Plain grits are just ground corn. Skip flavored packets."],
 ["masa harina",/masa harina/i,"Most are just corn and a little lime (calcium hydroxide). Some brands are packed on lines shared with nuts or seeds, so check the may contain line."],
 ["buttermilk powder",/buttermilk powder/i,"Usually just dried buttermilk, but look for nut warnings and sunflower lecithin, the same as dry milk."],
 ["cereal",/cereal/i,"Look for nut warnings."],
 ["cookies",/shortbread|graham crackers|vanilla wafers/i,"Vanilla wafers usually contain egg. Plain butter shortbread and graham crackers often don't, but check for egg and nut warnings."],
 ["bacon",/bacon/i,"Choose plain bacon. Flavored kinds, like maple or pepper, can hide other seasonings."],
 ["ham",/\bham\b/i,"Choose a plain ham. Glazed and flavored hams can hide mustard or other seasonings."],
 ["sausage",/sausage/i,"Sausage seasoning can include mustard."],
 ["hot dogs",/hot dogs/i,"Look for mustard in the ingredients."],
 ["ground turkey",/ground turkey/i,"Plain ground turkey is just turkey. Skip seasoned kinds."],
 ["turkey breast",/turkey breast/i,"Many are injected with a seasoned solution. Choose one with no added solution, or check what's in it."],
 ["soy sauce",/soy sauce/i,"Some brands contain sesame. Pick one without it."],
 ["ketchup",/ketchup/i,"Some brands hide mustard under \"spices\" or \"natural flavors.\""],
 ["chili powder",/chili powder/i,"Most are just chiles and spices, but some blends add other seasonings. Check for mustard."],
 ["tater tots",/tater tots/i,"Look for canola or soybean oil, not sunflower or \"vegetable\" oil blends."],
 ["provolone",/provolone/i,"Some provolone and other aged cheeses are made with egg lysozyme. Check the label, or use American or Monterey Jack."],
 ["cooked chicken",/cooked chicken/i,"Rotisserie and precooked chicken can be injected with broth and seasonings. Check the label, or cook plain chicken yourself."],
 ["rum, liqueur & brandy",/\brum\b|liqueur|brandy/i,"Flavored rums and liqueurs can hide coconut, nut or berry flavors. Stick to plain, unflavored bottles and check the label."],
 ["gin",/\bgin\b/i,"Gin gets its flavor from juniper, which is a berry, and some brands add almond or other berries. Check with her and pick a brand she knows is fine."],
 ["hot sauce",/hot sauce/i,"Classic cayenne pepper sauces are usually just peppers, vinegar, salt and garlic, but brands vary."],
 ["salsa",/\bsalsa\b/i,"Some salsas have mustard. Look for one without it."],
 ["marinara",/marinara/i,"Some contain sunflower oil."],
 ["pizza sauce",/pizza sauce/i,"Some jarred pizza sauces contain \"vegetable\" oil blends with sunflower. Look for one with just tomatoes, olive oil, salt and herbs, or make our Simple Pizza Sauce."],
 ["canned biscuits",/biscuits/i,"Canned biscuit dough can contain egg or oil blends with sunflower. Check the label, or make our Southern Buttermilk Biscuits."],
 ["canned tomatoes",/canned (crushed tomatoes|tomato sauce)/i,"Plain ones with just salt or citric acid are fine. Skip seasoned or Italian-style kinds, which add other ingredients."],
 ["refried beans",/refried beans/i,"Some are made with \"vegetable\" oil blends that can include sunflower. Check for canola, lard or soybean oil."],
 ["tomatoes & green chiles",/tomatoes with green chiles/i,"Pick the original kind. Flavored versions can add other seasonings."],
 ["Italian seasoning",/italian seasoning/i,"Most blends are just dried herbs. Check for anything outside her list."],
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
 ["wine",/\bwine\b(?! vinegar)/i,"Some wines are clarified with egg whites or isinglass, which comes from fish. Very little stays in the wine, but bottles labeled vegan skip both if she wants to be extra careful."],
 ["vermouth",/vermouth/i,"Vermouth doesn't always list every botanical, so stick to a brand she knows is fine."],
 ["ginger beer",/ginger beer/i,"Most are just ginger, sugar and water, but some flavored ones add berry juice."],
 ["grapefruit soda",/grapefruit soda/i,"Look for added flavors, like berry."],
 ["grenadine",/grenadine/i,"Most are corn syrup and coloring, but some are made with berry juice."],
 ["bitters",/bitters/i,"Bitters don't always list every ingredient, so stick to a brand she knows is fine."],
 ["ice cream",/ice cream/i,"Many contain egg yolks or are made on lines with nuts, and fruit flavors can hide berries. Our No-Churn Vanilla Ice Cream skips the guesswork."],
 ["tortilla chips",/tortilla chips/i,"Often fried in sunflower or \"vegetable\" oil. Look for chips fried in canola or corn oil, or bake your own like our Loaded Nachos."],
 ["butter",/\bbutter\b/i,"Use real butter. Margarine, spreads and vegan butter often contain sunflower or coconut oil."],
 ["oil",/\boil\b/i,"Use olive or canola oil. \"Vegetable oil\" blends may contain sunflower oil."]
];
/* ingredients that aren't a label question but need her okay first */
const CHECKS=[
 ["mustard",/\bmustard\b(?!-free)/i,"She isn't confirmed on mustard yet. Check with her first, or use the mustard-free option noted in the recipe."],
 ["lentils",/\blentils?\b/i,"Lentils are a close relative of peas. Check with her before using them."],
 ["chickpeas",/\b(chickpeas?|garbanzo)\b/i,"Chickpeas are a close relative of peas. Check with her before using them."],
 ["raisins",/raisin/i,"Raisins are dried grapes, which aren't usually counted as berries, but check with her before adding them."],
 ["peaches",/peach/i,"Raw peaches can bother her birch pollen allergy. Canned and baked peaches are cooked, which usually helps, but check with her first if she's never had them."],
 ["allspice",/allspice/i,"Allspice is the dried berry of a tropical tree. It's a spice, not a fruit berry, but check with her before using it. To leave it out, use an equal mix of cinnamon, nutmeg and cloves instead."]
];
/* allergy guide */
const GUIDE=[
 {n:"Eggs",h:"Fresh pasta and egg noodles. Breads, buns, tortillas and baked goods. Mayonnaise, ranch, Caesar and other creamy dressings. Meatballs, meatloaf and breaded or battered foods. Custard-style ice cream and some marshmallows. Grana Padano and some other aged cheeses (made with egg lysozyme).",s:"Milk and flour for crumb coatings. Soured milk (milk plus lemon juice) for fluffy pancakes and cakes. Milk-soaked breadcrumbs to hold meatballs and meatloaf together. Flour or cornstarch to thicken sauces and fillings. Ripe banana in banana bread. Skip boxed egg replacers, since many are made from pea protein."},
 {n:"Peas",h:"Pea protein in egg replacers, plant-based milks and meat alternatives, protein bars, and some pastas and snacks. Split peas, snap peas and snow peas, and frozen mixed vegetables. Beans and green beans are fine for her. Lentils and chickpeas are close relatives of peas, so check with her before using them.",s:"Broccoli, corn, potatoes, bell peppers and the other vegetables in this recipe box."},
 {n:"Coconut",h:"Coconut oil, coconut milk and cream, shredded coconut, and MCT oil. Some margarines, vegan butters, baked goods, granola, popcorn, chocolates and curries.",s:"Real butter, olive or canola oil, and dairy milk."},
 {n:"Peanuts and tree nuts",h:"Chocolate chips and bars (look for \"may contain\" and shared-equipment warnings). Granola and oat products. Bakery items. Pesto (pine nuts). Chocolate-hazelnut spreads. Almond flour and almond milk. Some sauces and ice creams.",s:"Plain unseasoned breadcrumbs, plain oats, chocolate labeled nut-free, and dairy or oat milk. Leave the walnuts out of banana bread."},
 {n:"Sunflower",h:"Sunflower oil, including in \"vegetable oil\" blends, chips and taco shells. Sunflower lecithin, an emulsifier in chocolate, chocolate chips and some breads. Sunflower seeds and butter in multigrain bread, granola and bars. Some margarines and fried foods.",s:"Butter, olive oil or canola oil. Read chocolate labels for sunflower lecithin."},
 {n:"Sesame",h:"Sesame oil, tahini and hummus. Seeded buns, bagels and flatbreads. Stir-fry sauces, marinades and some soy sauces. Crackers, spice blends and some breads.",s:"Olive oil, plain buns and tortillas, and soy sauce with a clean label."},
 {n:"Bass",h:"Fish sauce and Worcestershire sauce (anchovies). Caesar dressing. Seafood stock. Restaurant fryers and grills shared with fish.",s:"Chicken, pork and beef. Allergy to one fish often means others are risky too, so check with her doctor before adding any fish."},
 {n:"Berries",h:"Cranberry sauce. Jams and jellies, fruit snacks, yogurts, cereals, granola bars, muffins, smoothies, and berry-flavored syrups and drinks. Allspice is a dried berry used as a spice, so recipes with it are flagged to check with her first.",s:"Banana, lemon, and peeled, fully cooked apple."},
 {n:"Shellfish",h:"Shrimp, crab, lobster and imitation crab. Clams, oysters, scallops and squid, which US labels don't have to call out. Oyster sauce, shrimp paste and some stir-fry sauces. Seafood stock. Fryers and grills shared with shellfish.",s:"Plain meats and vegetables, with sauces checked."},
 {n:"Birch pollen",h:"Raw apples, pears, cherries, peaches, plums and kiwi, and hazelnuts and almonds, can make the mouth itch or tingle. Carrots and celery are fine for her, raw or cooked.",s:"Cooking usually breaks down the trigger, so the apple recipes use apples that are peeled and cooked completely soft. If a cooked apple ever bothers her, drop those recipes. Bouillon cubes are fine for her."},
 {n:"Dogs, cats and fur",h:"Not a food allergen, so nothing in these recipes is affected.",s:"Nothing to swap."},
 {n:"Mustard (not confirmed)",h:"Dijon and yellow mustard, many salad dressings and mayonnaise, barbecue sauce, marinades, spice blends and curry powder, and some sloppy joe and ketchup-based sauces.",s:"Recipes with mustard have a flagged mustard-free option, or the mustard is optional."}
];
const OK="", CHK="Check with her: ";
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
