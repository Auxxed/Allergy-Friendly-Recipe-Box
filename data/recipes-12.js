/* Express 15-Minute Quick Dishes & Master Chef Table:
   10 ultra-fast weeknight winners (10–20 min, minimal dishes) + 10 restaurant-caliber Master Chef meals
   featuring classic culinary techniques (braising, butter-basting, mantecatura risotto, monté au beurre,
   gastrique, compound herb crust, gremolata & gelatin panna cotta).
   100% free of eggs, peas/pea protein, coconut, peanuts/tree nuts, sunflower, sesame, fish/anchovies,
   berries, shellfish, raw birch-pollen fruits, and fresh cilantro. */
RECIPES.push(
/* ==================== 10 EXPRESS QUICK & EASY DISHES ==================== */
{ id:"honey-butter-chicken-bites", kind:"dinner", also:["simple"], title:"15-Minute Honey Garlic Butter Chicken Bites", base:4,
  yield:"4 bowls", time:"15 min",
  desc:"Bite-size chicken breast seared golden in one skillet and glazed in garlicky brown butter, honey, sesame-free soy sauce and a bright squeeze of lemon — faster than takeout.",
  ings:[["0001",1.5,"lb","chicken breast, cut into 1-inch bite-size pieces"],["0002",1,"tbsp","cornstarch"],["0003",.75,"tsp","salt"],["0004",.5,"tsp","black pepper"],["0005",.5,"tsp","smoked paprika"],["0006",1,"tbsp","olive or canola oil"],["0007",3,"tbsp","butter"],["0008",4,"","garlic cloves, minced"],["0009",3,"tbsp","honey"],["0010",1,"tbsp","soy sauce, sesame-free"],["0011",1,"tbsp","fresh lemon juice"],["0012",2,"tbsp","fresh parsley, chopped (optional)"]],
  steps:[["Season and sear","Pat {0001} dry and toss in a bowl with {0002}, {0003}, {0004}, and {0005}. Heat {0006} in a large 12-inch skillet over medium-high heat until shimmering. Spread the chicken in a single layer and sear undisturbed 3 minutes until golden, then stir and cook 3–4 minutes more until cooked through to 165°F.",420],
  ["Glaze in honey garlic butter","Lower heat to medium. Push chicken to the edges, melt {0007} in the center, and cook {0008} 30 seconds until fragrant. Pour in {0009}, {0010}, and {0011} and toss briskly 1–2 minutes until glossy and clinging to every piece. Scatter with {0012} if using and serve right away over rice or with roasted broccoli.",120]],
  notes:["Cutting chicken into bite-size pieces cuts cooking time in half and gives every bite crispy caramelized edges.","A light dusting of cornstarch keeps the chicken juicy inside and thickens the honey-butter glaze naturally.","Add 3 cups of steamed broccoli florets right into the skillet during the final toss for a one-pan dinner."]},

{ id:"crispy-gnocchi-skillet", kind:"dinner", also:["simple","veggie"], title:"15-Minute Pan-Seared Cheesy Gnocchi & Spinach", base:4,
  yield:"4 bowls", time:"15 min",
  desc:"Skip boiling water — shelf-stable potato gnocchi pan-seared straight in butter and olive oil turns crispy outside and pillowy inside, tossed with blistered tomatoes, garlic, spinach and melted mozzarella.",
  ings:[["0001",16,"oz","shelf-stable potato gnocchi (egg-free, check label)"],["0002",1,"tbsp","olive oil"],["0003",2,"tbsp","butter"],["0004",1.5,"cup","cherry tomatoes, halved"],["0005",4,"","garlic cloves, minced"],["0006",.5,"tsp","dried oregano or Italian seasoning"],["0007",.5,"tsp","salt"],["0008",.25,"tsp","black pepper"],["0009",3,"cup","baby spinach"],["0010",1,"cup","shredded mozzarella"],["0011",.5,"cup","grated Parmigiano-Reggiano"]],
  steps:[["Crisp the gnocchi","Heat {0002} and {0003} in a large 12-inch skillet over medium-high heat. Add {0001} straight from the package (no boiling!) in an even layer. Cook undisturbed 3 minutes until golden brown on the bottom, then toss and crisp 3 minutes more.",360],
  ["Blister tomatoes and wilt spinach","Add {0004}, {0005}, {0006}, {0007}, and {0008} to the skillet and cook 2 minutes until tomatoes soften and burst slightly. Fold in {0009} and 2 tablespoons water, stirring 1 minute until wilted.",180],
  ["Melt the cheese","Turn off the heat, scatter {0010} and {0011} over the top, cover 2 minutes until gooey and melted, and serve hot straight from the skillet.",120]],
  notes:["Check gnocchi labels: many shelf-stable potato gnocchi brands (like DeLallo or De Cecco) are just potatoes, wheat flour and salt — zero eggs.","Never boil gnocchi before pan-searing; dry gnocchi hits the hot butter and develops a crisp golden crust.","Want extra protein? Fold in 1 drained can of white beans or diced cooked chicken with the tomatoes."]},

{ id:"garlic-steak-pepper-skillet", kind:"dinner", also:["simple"], title:"15-Minute Garlic Butter Steak & Pepper Skillet", base:4,
  yield:"4 plates", time:"15 min",
  desc:"Thin-sliced sirloin seared hot and fast with sweet bell peppers, onions and a savory garlic-butter sesame-free soy glaze — sizzling, colorful and ready before the rice finishes.",
  ings:[["0001",1.5,"lb","sirloin steak, thinly sliced against the grain"],["0002",1,"tsp","salt, divided"],["0003",.5,"tsp","black pepper"],["0004",1,"tbsp","canola or olive oil"],["0005",2,"","bell peppers (red and yellow), sliced into strips"],["0006",1,"","onion, thinly sliced"],["0007",3,"tbsp","butter"],["0008",4,"","garlic cloves, minced"],["0009",2,"tbsp","soy sauce, sesame-free"],["0010",1,"tbsp","apple cider vinegar or fresh lime juice"]],
  steps:[["Sear the steak fast","Pat {0001} very dry and season with half of {0002} and {0003}. Heat {0004} in a large cast-iron or stainless skillet over high heat until just smoking. Sear steak in a single layer 2 minutes without stirring, flip and sear 1 minute more (145°F for medium). Transfer to a plate.",180],
  ["Char peppers and onions","In the same hot skillet, toss {0005} and {0006} with the remaining {0002} for 4 minutes until crisp-tender with browned edges.",240],
  ["Toss in garlic butter glaze","Lower heat to medium. Melt {0007} into the peppers, stir in {0008} for 30 seconds, then pour in {0009} and {0010}. Return the steak and any juices to the skillet, toss 1 minute to coat, and serve immediately.",90]],
  lab:["bread & buns","tortillas"],
  notes:["Slicing sirloin thin against the grain guarantees tender bites in 3 minutes flat.","Pop the steak in the freezer for 15 minutes first if you want paper-thin effortless slices.","Amazing over warm white rice, tucked into toasted sub rolls, or wrapped in warm flour tortillas."]},

{ id:"skillet-caprese-chicken", kind:"dinner", also:["simple"], title:"15-Minute Skillet Caprese Chicken Melts", base:4,
  yield:"4 chicken melts", time:"18 min",
  desc:"Golden pan-seared chicken cutlets blanketed in bubbly melted mozzarella, jammy garlic cherry tomatoes and a quick balsamic glaze — all in one skillet with zero oven needed.",
  ings:[["0001",1.5,"lb","thin-sliced chicken breast cutlets (4 cutlets)"],["0002",1,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",1,"tsp","dried Italian seasoning"],["0005",1.5,"tbsp","olive oil"],["0006",1.5,"cup","cherry tomatoes, halved"],["0007",3,"","garlic cloves, minced"],["0008",3,"tbsp","balsamic vinegar"],["0009",1,"tbsp","honey or brown sugar"],["0010",4,"","slices fresh mozzarella (about 6 oz)"],["0011",.25,"cup","fresh basil leaves, torn (or fresh parsley)"]],
  steps:[["Sear the cutlets","Pat {0001} dry and season on both sides with {0002}, {0003}, and {0004}. Heat {0005} in a large skillet over medium-high heat and sear cutlets 3–4 minutes per side until golden and 165°F inside.",420],
  ["Make quick balsamic tomatoes","Push cutlets slightly aside and add {0006} and {0007} to the pan for 2 minutes until juicy. Stir in {0008} and {0009} and let bubble 1 minute into a syrupy glaze.",180],
  ["Melt mozzarella and serve","Top each cutlet with {0010}, cover the skillet 1–2 minutes until melted and gooey, spoon the warm balsamic tomatoes over top, finish with {0011}, and serve.",120]],
  notes:["Thin cutlets cook evenly in under 8 minutes without drying out. Slice thick breasts horizontally in half if needed.","Spoon extra pan glaze over Garlic Bread or Garlic Butter Rice alongside.","Check Italian seasoning labels for any spices outside your profile."]},

{ id:"creamy-garlic-butter-ramen", kind:"takeout", also:["dinner","simple"], cuisine:"Japanese-Inspired", title:"12-Minute Creamy Garlic Butter Ramen", base:2,
  optsLabel:"Add-in",
  opts:[
    { id:"classic", n:"Meatless classic" },
    { id:"chicken", n:"With shredded chicken", nutri:[665,36],
      desc:"Bouncy egg-free ramen noodles coated in velvety garlic-butter sesame-free soy sauce with sweet corn, scallions and warm shredded cooked chicken.",
      ings:[["0011",1.5,"cup","cooked chicken, shredded or diced (check label)"]],
      steps:{
        2:["Toss until glossy","Add the drained noodles, {0011}, and ¼ cup noodle water to the skillet. Toss steadily over medium heat 1–2 minutes until silky and coated. Top with {0009} and {0010} if using and serve steaming hot.",90]
      }
    }
  ],
  yield:"2 big bowls", time:"12 min",
  desc:"Chewy egg-free ramen noodles swirled into a luscious garlic-butter, sesame-free soy and splash-of-cream glaze studded with sweet corn and crisp green onions.",
  ings:[["0001",6,"oz","dried ramen noodles (egg-free, discard seasoning packets)"],["0002",3,"tbsp","butter"],["0003",4,"","garlic cloves, minced"],["0004",.5,"cup","frozen sweet corn kernels"],["0005",2,"tbsp","soy sauce, sesame-free"],["0006",1,"tbsp","packed light brown sugar"],["0007",.25,"cup","heavy cream or milk"],["0008",1,"tsp","rice vinegar"],["0009",3,"","green onions, thinly sliced"],["0010",.25,"tsp","red pepper flakes (optional)"]],
  steps:[["Boil the noodles","Cook {0001} in boiling water 3 minutes until just tender. Scoop out ½ cup of the starchy noodle water, then drain.",180],
  ["Sizzle garlic butter and corn","While noodles boil, melt {0002} in a skillet over medium heat. Sauté {0003} and {0004} for 2 minutes until fragrant and lightly golden. Stir in {0005}, {0006}, {0007}, and {0008} and simmer 1 minute.",180],
  ["Toss until glossy","Add the drained noodles and ¼ cup noodle water to the skillet. Toss steadily over medium heat 1–2 minutes until silky and coated. Top with {0009} and {0010} if using and serve steaming hot.",90]],
  notes:["Standard instant ramen bricks (plain wheat flour, oil, salt) are often egg-free — check the label for egg, sesame and sunflower oil, and toss the flavor packet (which hides allergens).","Adding a touch of cream or milk mimics the richness of tonkotsu broth in 60 seconds with zero pork bones or egg.","Tap With shredded chicken above to turn leftovers into a 36g-protein dinner."]},

{ id:"sausage-potato-green-bean-skillet", kind:"dinner", also:["simple","veggie"], title:"20-Minute Smoked Sausage, Potato & Green Bean Skillet", base:4,
  yield:"4 hearty plates", time:"20 min",
  desc:"Smoky browned sausage coins, crispy golden baby potatoes and tender-crisp green beans all cooked together in one big skillet with garlic butter and smoked paprika.",
  ings:[["0001",14,"oz","smoked sausage or turkey kielbasa, sliced ½-inch thick (check label)"],["0002",1,"lb","baby gold potatoes, quartered into bite-size pieces"],["0003",12,"oz","fresh green beans, trimmed and halved"],["0004",1.5,"tbsp","olive or canola oil"],["0005",2,"tbsp","butter"],["0006",4,"","garlic cloves, minced"],["0007",1,"tsp","smoked paprika"],["0008",.5,"tsp","dried thyme"],["0009",.75,"tsp","salt"],["0010",.5,"tsp","black pepper"],["0011",1,"tbsp","fresh lemon juice"]],
  steps:[["Crisp the potatoes","Heat {0004} in a large 12-inch skillet over medium-high heat. Add {0002} cut-side down with half of {0009}. Cover and cook 6 minutes, stirring once, until tender inside and golden on the edges.",360],
  ["Brown sausage and green beans","Uncover and add {0001} and {0003} to the skillet. Cook uncovered 6–7 minutes, stirring occasionally, until the sausage is deeply browned and the green beans are crisp-tender with blistered spots.",390],
  ["Finish with garlic butter","Lower heat to medium. Add {0005}, {0006}, {0007}, {0008}, the remaining {0009}, and {0010}. Toss 1–2 minutes until everything is coated and fragrant. Off the heat, squeeze {0011} over top and serve hot.",90]],
  notes:["Check smoked sausage labels carefully for mustard seed, milk powder or fillers — plain turkey or beef kielbasa with simple ingredients works best.","Cutting baby potatoes small (½- to ¾-inch pieces) lets them cook through right in the skillet without pre-boiling.","Delicious with a spoonful of shredded cheddar melted over top."]},

{ id:"whipped-ricotta-tomato-crostini", kind:"lunch", also:["simple","snack"], title:"10-Minute Whipped Ricotta, Tomato & Hot Honey Toast", base:2,
  yield:"4 loaded toasts (2 lunches)", time:"10 min",
  desc:"Warm crusty sourdough or baguette slices slathered with cloud-like lemon-zested ricotta, juicy garlic-dressed cherry tomatoes and a sweet-spicy drizzle of warm chili honey.",
  ings:[["0001",4,"","thick slices crusty bread or sourdough (egg-free, sesame-free, nut-free, check label)"],["0002",2,"tbsp","olive oil, divided"],["0003",1,"cup","whole-milk ricotta cheese"],["0004",1,"tsp","lemon zest"],["0005",.5,"tsp","salt, divided"],["0006",.25,"tsp","black pepper"],["0007",1.5,"cup","cherry tomatoes, quartered"],["0008",1,"","garlic clove, finely grated"],["0009",2,"tbsp","honey"],["0010",.25,"tsp","red pepper flakes (optional)"],["0011",2,"tbsp","fresh basil or parsley, chopped"]],
  steps:[["Toast the bread","Brush {0001} with half of {0002} and toast in a hot skillet (2 minutes per side) or under a 425°F broiler until golden and crisp.",240],
  ["Whip ricotta and dress tomatoes","In a small bowl, whisk {0003} briskly for 30 seconds with {0004}, half of {0005}, and {0006} until light and fluffy. In another bowl, toss {0007} with the remaining {0002}, {0008}, and the rest of {0005}.",60],
  ["Pile high and drizzle","Spread whipped ricotta thickly over the warm toasts, spoon the juicy tomatoes on top, drizzle with {0009} warmed with {0010} if using, scatter {0011}, and eat right away.",60]],
  notes:["Whole-milk ricotta whips up twice as creamy as part-skim.","Check bakery bread labels for egg wash, sesame seeds and shared nut lines — or toast slices of our Soft Burger Buns & Sandwich Bread.","Add sliced grilled chicken or white beans on the side for a bigger high-protein lunch."]},

{ id:"crispy-skillet-pizza-flatbread", kind:"lunch", also:["dinner","simple"], title:"15-Minute Crispy Oven Pizza Flatbread", base:2,
  optsLabel:"Topping",
  opts:[
    { id:"pepperoni", n:"Pepperoni & oregano" },
    { id:"meatless", n:"Meatless margherita", nutri:[510,23],
      desc:"Crisp garlic-brushed flatbread piled with bright pizza sauce, bubbling melted mozzarella, sweet blistered cherry tomatoes and fresh torn basil.",
      drop:["0006"],
      ings:[["0009",1,"cup","cherry tomatoes, halved"],["0010",.25,"cup","fresh basil leaves, torn"]],
      steps:{
        1:["Top and bake crispy","Brush {0001} with {0002} and {0003}. Spread {0004} evenly to the edges, scatter {0005}, {0009}, and {0007}, and bake directly on the hot sheet pan 8–10 minutes until the cheese bubbles and edges are deeply golden. Top with {0008} and {0010}, slice and serve.",540]
      }
    }
  ],
  yield:"2 crispy flatbread pizzas", time:"15 min",
  desc:"When you want real pizzeria crunch in 15 minutes flat: garlic-olive-oil brushed flatbread baked hot on a preheated pan with rich tomato sauce, bubbling mozzarella and crispy pepperoni.",
  ings:[["0001",2,"","large plain flatbreads, naan or pitas (egg-free, sesame-free, check label)"],["0002",1,"tbsp","olive oil"],["0003",1,"","garlic clove, minced (or ½ tsp garlic powder)"],["0004",.5,"cup","pizza sauce (check label or use our Simple Pizza Sauce)"],["0005",1.5,"cup","shredded low-moisture mozzarella"],["0006",2,"oz","sliced pepperoni (check label for mustard/fillers)"],["0007",.5,"tsp","dried oregano"],["0008",2,"tbsp","grated Parmigiano-Reggiano"]],
  steps:[["Preheat pan hot","Heat the oven to 450°F with a bare rimmed sheet pan inside so the bottom of the flatbread crisps like a pizza stone.",300],
  ["Top and bake crispy","Brush {0001} with {0002} and {0003}. Spread {0004} evenly to the edges, scatter {0005}, {0006}, and {0007}, and bake directly on the hot sheet pan 8–10 minutes until the cheese bubbles and edges are deeply golden. Dust with {0008}, slice into squares and serve.",540]],
  notes:["Preheating the sheet pan is the restaurant trick that turns soft store flatbread into a shatteringly crisp crust.","Use our homemade Garlic Naan from the freezer for an even better crust.","Tap Meatless margherita above for a bright fresh-tomato and basil version."]},

{ id:"crispy-potato-bacon-breakfast-tacos", kind:"breakfast", also:["simple"], title:"15-Minute Crispy Potato & Bacon Breakfast Tacos", base:4,
  yield:"8 breakfast tacos (4 servings)", time:"15 min",
  desc:"Totally egg-free and wildly satisfying: crispy golden hash-brown potatoes, smoky crumbled bacon, melted sharp cheddar and warm salsa tucked into charred tortillas.",
  ings:[["0001",6,"","strips plain bacon, chopped"],["0002",3,"cup","frozen shredded hash browns or diced potatoes (check oil-free/canola only)"],["0003",.5,"tsp","smoked paprika"],["0004",.5,"tsp","garlic powder"],["0005",.5,"tsp","salt"],["0006",.25,"tsp","black pepper"],["0007",1.5,"cup","shredded sharp cheddar"],["0008",8,"","small flour or corn tortillas (check label)"],["0009",.5,"cup","salsa (check label, optional)"],["0010",3,"","green onions, sliced"]],
  steps:[["Crisp the bacon","Cook {0001} in a large 12-inch skillet over medium heat 5–6 minutes until crisp. Scoop the bacon onto a paper-towel-lined plate, leaving about 2 tablespoons of drippings in the pan.",330],
  ["Crisp potatoes and melt cheese","Add {0002}, {0003}, {0004}, {0005}, and {0006} to the hot drippings. Press flat and cook 6–7 minutes, flipping halfway, until deeply golden and crisp. Scatter the bacon and {0007} over top and cover 1 minute to melt.",420],
  ["Warm tortillas and fill","Warm {0008} directly over a burner or in a dry pan 20 seconds per side. Scoop the cheesy bacon potatoes into the tortillas, top with {0009} if using and {0010}, and serve hot.",60]],
  notes:["Check frozen hash brown bags: pick plain potatoes (some brands coat them in sunflower or \"vegetable\" oil blends).","No bacon? Use 1½ tablespoons butter and ½ teaspoon extra smoked paprika for a fast meatless breakfast taco.","Check salsa labels for mustard or fresh cilantro."]},

{ id:"caramelized-cinnamon-apples", kind:"dessert", also:["simple","breakfast"], title:"12-Minute Skillet Caramelized Cinnamon Apples", base:4,
  yield:"4 warm bowls", time:"12 min",
  desc:"Peeled Honeycrisp apples simmered completely fork-tender in nutty browned butter, brown sugar, cinnamon and vanilla — birch-pollen safe and taste like warm apple pie filling in 12 minutes.",
  ings:[["0001",4,"","large apples (Honeycrisp or Granny Smith), peeled completely, cored and sliced ¼-inch thick"],["0002",3,"tbsp","butter"],["0003",.33,"cup","packed light brown sugar"],["0004",1.5,"tsp","ground cinnamon"],["0005",.25,"tsp","ground nutmeg"],["0006",.125,"tsp","salt"],["0007",1,"tbsp","fresh lemon juice"],["0008",2,"tbsp","water"],["0009",1,"tsp","cornstarch"],["0010",1,"tsp","vanilla extract"]],
  steps:[["Brown the butter","Melt {0002} in a large skillet over medium heat until foaming and smelling slightly nutty, about 1–2 minutes.",90],
  ["Cook apples completely tender","Add {0001}, {0003}, {0004}, {0005}, {0006}, and {0007}. Cook covered over medium heat 6 minutes, stirring halfway, until the apples are completely soft with zero raw crunch.",360],
  ["Glossy caramel glaze","Whisk {0008} and {0009} in a cup, pour into the skillet, and simmer uncovered 2 minutes until the juices turn into a thick, shiny caramel sauce. Off the heat, stir in {0010} and serve warm over our No-Churn Vanilla Ice Cream, pancakes or oatmeal.",120]],
  lab:["ice cream"],
  notes:["Birch-pollen safe: peel every apple completely and cook until totally tender all the way through (no crisp bite left).","Spoon over warm Southern Buttermilk Biscuits or vanilla ice cream for an instant 12-minute dessert.","Keeps 4 days in the fridge and reheats in 45 seconds."]},

/* ==================== 10 MASTER CHEF RESTAURANT-CALIBER MEALS ==================== */
{ id:"chef-braised-short-ribs", kind:"dinner", also:["chef"], cuisine:"French", title:"Red Wine Braised Beef Short Ribs", base:4,
  optsLabel:"Braising liquid",
  opts:[
    { id:"wine", n:"Classic dry red wine" },
    { id:"alcohol-free", n:"Alcohol-free (beef broth + balsamic)",
      desc:"Deeply seared bone-in beef short ribs slowly braised in rich beef broth, balsamic vinegar, caramelized mirepoix and fresh thyme until fork-tender with a velvety pan jus.",
      drop:["0008"],
      ings:[["0015",1.5,"cup","additional beef broth (clean label)"],["0016",2,"tbsp","balsamic vinegar"]],
      steps:{
        2:["Deglaze and braise low","Stir {0007} into the vegetables and cook 2 minutes until brick-red. Pour in {0015}, {0016}, and {0009}, scraping up every browned bit from the pot bottom. Return the short ribs and juices, nestle in {0011} and {0012}, cover tightly and braise in the 325°F oven 2½ hours until a fork slides in with zero resistance.",9000]
      }
    }
  ],
  yield:"4 restaurant plates", time:"3 hr",
  desc:"The ultimate Master Chef showstopper: bone-in beef short ribs seared to a deep mahogany crust and slow-braised in dry red wine, aromatic mirepoix and thyme, finished with a glossy reduced wine jus.",
  ings:[["0001",3.5,"lb","bone-in beef short ribs (about 6–8 meaty pieces)"],["0002",2,"tsp","salt"],["0003",1,"tsp","freshly cracked black pepper"],["0004",1,"tbsp","canola or olive oil"],["0005",1,"","large onion, roughly chopped"],["0006",2,"","carrots, chopped into 1-inch chunks"],["0007",2,"tbsp","tomato paste"],["0008",1.5,"cup","dry red wine (Cabernet or Pinot Noir, vegan-fined if desired)"],["0009",2,"cup","beef broth (clean label)"],["0010",6,"","garlic cloves, peeled and smashed"],["0011",4,"","sprigs fresh thyme (plus 1 sprig rosemary)"],["0012",2,"","bay leaves"],["0013",2,"tbsp","cold butter, cubed (for finishing the jus)"],["0014",2,"tbsp","fresh flat-leaf parsley, finely chopped"]],
  steps:[["Sear for deep mahogany crust","Heat the oven to 325°F. Pat {0001} bone-dry and season generously all over with {0002} and {0003}. Heat {0004} in a heavy Dutch oven over medium-high heat until shimmering. Sear ribs in 2 uncrowded batches, 3–4 minutes per side, until deeply browned on all meaty surfaces. Transfer to a plate.",720],
  ["Caramelize mirepoix","Pour off all but 2 tablespoons fat from the pot. Reduce heat to medium, add {0005} and {0006}, and cook 6 minutes until browned at the edges. Add {0010} for 1 minute.",420],
  ["Deglaze and braise low","Stir {0007} into the vegetables and cook 2 minutes until brick-red. Pour in {0008}, scraping up every browned bit from the bottom, and boil 3 minutes to cook off raw alcohol. Stir in {0009}, return ribs and juices, add {0011} and {0012}, cover tightly and braise in the oven 2½ hours until fork-tender (about 205°F inside).",9000],
  ["Strain and mount the glossy jus","Transfer ribs gently to a warm platter and tent with foil. Strain the braising liquid through a fine-mesh sieve into a clean saucepan, pressing on the vegetables, and skim excess fat off the top. Boil hard 8–10 minutes until reduced by half and syrupy. Off the heat, whisk in {0013} cube by cube (monté au beurre) until mirror-glossy. Spoon over the ribs, finish with {0014}, and serve over Garlic Mashed Potatoes.",600]],
  notes:["Chef secret: whisking ice-cold butter into reduced wine jus off the heat creates a Michelin-glossy sauce with zero flour or cream.","Even better made a day ahead — chill overnight, lift off the solidified fat cap effortlessly, and reheat gently covered at 325°F for 30 minutes.","Tap Alcohol-free above for a rich broth-and-balsamic braise with all the depth and none of the wine."]},

{ id:"chef-filet-au-poivre", kind:"dinner", also:["chef"], cuisine:"French", title:"Steak au Poivre with Brandy Cream Sauce", base:2,
  optsLabel:"Pan sauce",
  opts:[
    { id:"brandy", n:"Classic Cognac / Brandy" },
    { id:"alcohol-free", n:"Alcohol-free beef broth & cider vinegar",
      desc:"Peppercorn-crusted filet mignon seared in cast iron, butter-basted with thyme, and finished with a rich alcohol-free beef-broth, shallot and heavy cream peppercorn sauce.",
      drop:["0008","0010"],
      ings:[["0012",.5,"cup","beef broth (clean label)"],["0013",1,"tsp","apple cider vinegar"]],
      steps:{
        2:["Build the peppercorn cream sauce","Pour off excess fat leaving 1 tablespoon in the pan. Over medium heat, sauté {0007} 1 minute until translucent. Pour in {0012} and {0013}, scraping up every peppery browned bit, and simmer 2 minutes until reduced by half. Pour in {0009} and any steak resting juices, simmering 3–4 minutes until thick enough to coat the back of a spoon.",360]
      }
    }
  ],
  yield:"2 steakhouse plates", time:"25 min",
  desc:"French bistro perfection: thick filet mignon steaks pressed into coarsely cracked black peppercorns, seared in screaming-hot cast iron, butter-basted with thyme and crowned with velvety cognac-cream sauce.",
  ings:[["0001",2,"","filet mignon or thick New York strip steaks (8 oz each, 1½ inches thick)"],["0002",1.5,"tbsp","whole black peppercorns, coarsely cracked (with a skillet bottom or mortar)"],["0003",1.25,"tsp","kosher salt"],["0004",1,"tbsp","canola or high-heat olive oil"],["0005",2,"tbsp","butter"],["0006",2,"","sprigs fresh thyme (plus 2 smashed garlic cloves)"],["0007",1,"","shallot, finely minced"],["0008",.25,"cup","plain Cognac or brandy (unflavored, check label)"],["0009",.5,"cup","heavy cream"],["0010",.25,"cup","beef broth (clean label)"],["0011",1,"tbsp","fresh chives or parsley, finely chopped"]],
  steps:[["Crack pepper and press crust","Pat {0001} completely dry. Season all over with {0003}, then press both flat sides firmly into {0002} so the coarse cracked pepper adheres like a crust.",0],
  ["Sear and butter-baste","Heat {0004} in a heavy cast-iron or stainless skillet over medium-high heat until shimmering. Sear steaks 3–4 minutes without moving until a dark crust forms. Flip, drop in {0005} and {0006}, tilt the pan and spoon foaming butter over the steaks 3–4 minutes until an instant-read thermometer hits 130°F for medium-rare or 140°F for medium (rises to 135–145°F while resting). Move steaks to a warm board to rest 8 minutes.",480],
  ["Build the cognac cream sauce","Pour off excess fat leaving 1 tablespoon in the skillet. Over medium heat, sauté {0007} 1 minute until soft. Pull the pan OFF the burner (safety first!), pour in {0008}, return to medium heat and simmer 1–2 minutes until nearly evaporated. Stir in {0010}, {0009}, and resting juices, simmering 3 minutes until velvety and spoon-coating.",300],
  ["Plate like a chef","Spoon a pool of hot peppercorn cream onto warm plates, set each rested steak on top (or sliced thick), finish with {0011}, and serve right away.",60]],
  notes:["Coarsely cracked whole peppercorns (not pre-ground dust!) bloom in the hot fat with floral aroma instead of harsh heat.","Always remove the skillet from the flame before pouring in brandy or Cognac so it simmers cleanly without flare-ups.","Let the steaks rest the full 8 minutes; carryover heat brings them up 5°F and keeps every drop of juice inside.","The USDA's safe temperature for steak is 145°F with a 3-minute rest. Many cooks stop at 130°F for medium-rare."]},

{ id:"chef-mushroom-risotto", kind:"dinner", also:["chef","veggie"], cuisine:"Italian", title:"Wild Mushroom & Aged Parmigiano Risotto", base:4,
  yield:"4 restaurant bowls", time:"40 min",
  desc:"Northern Italian technique made effortless: deeply browned cremini and shiitake mushrooms folded into creamy Arborio rice simmered ladle by ladle in warm broth, finished with cold-butter mantecatura.",
  ings:[["0001",12,"oz","mixed cremini and shiitake mushrooms (stems removed from shiitakes), sliced"],["0002",3,"tbsp","butter, divided (keep 2 tbsp cold for the finish)"],["0003",2,"tbsp","olive oil"],["0004",1,"","shallot or ½ small onion, finely minced"],["0005",3,"","garlic cloves, minced"],["0006",1,"tsp","fresh thyme leaves"],["0007",1.5,"cup","Arborio or Carnaroli risotto rice (do not rinse)"],["0008",.5,"cup","dry white wine (or ½ cup extra broth + 1 tsp lemon juice)"],["0009",5,"cup","warm chicken or vegetable broth (clean label), kept gently simmering"],["0010",1,"cup","freshly grated Parmigiano-Reggiano"],["0011",1,"tsp","salt, plus more to taste"],["0012",.5,"tsp","black pepper"],["0013",2,"tbsp","fresh flat-leaf parsley, chopped"]],
  steps:[["Brown the mushrooms deeply","Heat {0003} and 1 tablespoon of {0002} in a wide Dutch oven or deep skillet over medium-high heat. Add {0001} in a single layer with a pinch of {0011} and sear undisturbed 4 minutes until deeply golden brown, then toss 2 minutes more with half of {0006}. Transfer mushrooms to a bowl (reserve for garnish and folding).",360],
  ["Toast the rice (tostatura)","Lower heat to medium. In the same pot, cook {0004} 2 minutes until soft, then add {0005}, remaining {0006}, and {0007}. Stir constantly 2 minutes until the rice grains look translucent around the edges with a white dot in the center and smell toasty.",240],
  ["Simmer ladle by ladle","Pour in {0008} and stir until completely absorbed. Add warm {0009} one ladleful (about ¾ cup) at a time, stirring often and waiting until each addition is mostly absorbed before adding the next, about 18–20 minutes total, until rice is tender with a tiny pleasant al-dente bite and surrounded by creamy starch.",1140],
  ["Mantecatura (the chef finish)","Remove the pot from the heat completely! Fold in three-quarters of the browned mushrooms, the cold remaining {0002}, {0010}, remaining {0011}, and {0012}. Beat briskly with a wooden spoon for 45 seconds until the risotto turns wave-like (all'onda) and glossy. Spoon into warm shallow bowls, crown with remaining crispy mushrooms and {0013}, and serve immediately.",90]],
  notes:["Never rinse Arborio rice — that powdery surface starch is what builds the velvety creaminess with zero heavy cream.","Always keep the broth hot in a separate saucepan; cold broth shocks the rice and breaks the creamy rhythm.","Check Parmigiano-Reggiano (true Italian DOP is egg-free; avoid Grana Padano which uses egg lysozyme)."]},

{ id:"chef-coq-au-vin", kind:"dinner", also:["chef"], cuisine:"French", title:"Classic Coq au Vin (Red Wine Braised Chicken)", base:4,
  yield:"4 French bistro plates", time:"1 hr 15 min",
  desc:"Crisp-skinned chicken thighs braised low in Burgundy-style red wine with smoky bacon lardons, sweet caramelized mushrooms, pearl onions and a velvety beurre manié finish.",
  ings:[["0001",2.5,"lb","bone-in, skin-on chicken thighs (about 6–8 thighs)"],["0002",1.5,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",4,"oz","thick-cut plain bacon, cut into ¼-inch strips (lardons)"],["0005",8,"oz","cremini mushrooms, halved"],["0006",1,"cup","frozen pearl onions (thawed) or 1 yellow onion, diced"],["0007",2,"","carrots, sliced ½-inch thick"],["0008",4,"","garlic cloves, minced"],["0009",1,"tbsp","tomato paste"],["0010",1.5,"cup","dry red wine (Pinot Noir or Burgundy)"],["0011",1.5,"cup","chicken broth (clean label)"],["0012",3,"","sprigs fresh thyme (plus 1 bay leaf)"],["0013",2,"tbsp","softened butter (for beurre manié)"],["0014",2,"tbsp","all-purpose flour (for beurre manié)"],["0015",2,"tbsp","fresh flat-leaf parsley, chopped"]],
  steps:[["Render bacon and crisp chicken","In a heavy Dutch oven over medium heat, cook {0004} 6 minutes until crisp and golden. Scoop out with a slotted spoon, leaving the fat. Pat {0001} dry, season with {0002} and {0003}, and sear skin-side down 6–7 minutes until deeply golden and crisp; flip 2 minutes and move to a plate.",900],
  ["Brown mushrooms and aromatics","Pour off all but 2 tablespoons fat. Sear {0005}, {0006}, and {0007} over medium-high heat 6 minutes until browned. Stir in {0008} and {0009} for 1 minute.",420],
  ["Braise in red wine","Pour in {0010}, scraping up browned bits, and boil 3 minutes. Add {0011} and {0012}, nestle the chicken thighs back in skin-side UP (keep skin above liquid so it stays crisp), cover partially and simmer gently 30–35 minutes until chicken hits 175°F and is fall-apart tender.",2100],
  ["Thicken with beurre manié","Transfer chicken to a warm platter. Mash {0013} and {0014} together into a smooth paste (beurre manié) with a fork. Whisk bits of the paste into the simmering wine sauce and cook 3 minutes until glossy and coat-the-spoon thick. Discard bay leaf and thyme stems, return chicken and crisp bacon, top with {0015}, and serve with mashed potatoes or crusty bread.",240]],
  lab:["bread & buns"],
  notes:["Beurre manié (equal parts mashed soft butter and flour) thickens a braised sauce at the very end with zero lumps and adds a rich sheen.","Keeping the seared chicken skin peeking just above the simmering wine gives you tender braised meat AND crisp skin.","Alcohol-free swap: replace the red wine with 1¼ cups extra chicken broth + 2 tablespoons balsamic vinegar + 1 tablespoon tomato paste."]},

{ id:"chef-herb-rack-of-lamb", kind:"dinner", also:["chef"], cuisine:"French", title:"Garlic-Herb Crusted Rack of Lamb with Pan Jus", base:4,
  yield:"4 plates (2–3 chops each)", time:"45 min",
  desc:"A showstopping fine-dining centerpiece: frenched rack of lamb seared golden, painted with garlic-herb butter, pressed into toasted rosemary-parsley breadcrumbs and roasted to rosy medium-rare.",
  ings:[["0001",2,"","frenched racks of lamb (about 1.25–1.5 lb each, 8 ribs per rack)"],["0002",2,"tsp","kosher salt"],["0003",1,"tsp","black pepper"],["0004",1.5,"tbsp","olive oil"],["0005",1,"cup","plain fine breadcrumbs (egg-free, sesame-free)"],["0006",.33,"cup","fresh flat-leaf parsley, finely chopped"],["0007",1.5,"tbsp","fresh rosemary, finely minced"],["0008",1,"tbsp","fresh thyme leaves, minced"],["0009",4,"","garlic cloves, finely minced"],["0010",1,"tsp","lemon zest"],["0011",3,"tbsp","softened butter (plus 1 tbsp cold butter for the jus)"],["0012",1,"","shallot, finely minced"],["0013",.5,"cup","dry red wine (or extra beef broth + 1 tsp balsamic)"],["0014",1,"cup","beef broth (clean label)"]],
  steps:[["Sear the racks","Heat the oven to 400°F. Pat {0001} dry, score the fat cap lightly in a crosshatch, and season all over with {0002} and {0003}. Heat {0004} in a large ovenproof skillet over medium-high heat and sear the lamb fat-side down 4 minutes until deeply golden brown, then 1 minute on the underside. Transfer to a sheet pan.",360],
  ["Press on the herb crust","Mix {0005}, {0006}, {0007}, {0008}, {0009}, {0010}, and 3 tablespoons of {0011} into a vibrant, damp green paste. Press firmly over the seared fat cap of both racks (this garlic-butter paste glues the crust on cleanly with zero Dijon mustard needed!).",120],
  ["Roast to rosy perfection","Roast 18–22 minutes until an instant-read thermometer in the thickest center reads 130–135°F for medium-rare or 140°F for medium (USDA safe 145°F after resting). Transfer to a cutting board and rest 10 minutes before carving between the ribs.",1200],
  ["Simmer the pan jus","While the lamb rests, pour off excess fat from the searing skillet, sauté {0012} 1 minute, deglaze with {0013} and boil 2 minutes, then add {0014} and reduce by half (about 5 minutes). Whisk in the cold 1 tablespoon of {0011} off the heat until silky. Carve the lamb into double-cut chops and drizzle with jus.",420]],
  notes:["Traditional rack of lamb uses Dijon mustard as glue — our garlic-herb butter paste binds the breadcrumb crust even crisper and stays 100% mustard-free.","Wrap the exposed rib tips loosely with foil if you want pristine presentation without darkening.","Resting 10 full minutes lets the juices lock in so every cut chop stays rosy and succulent."]},

{ id:"chef-chicken-piccata-veloute", kind:"dinner", also:["chef"], cuisine:"Italian", title:"Master Chef Chicken Piccata & Lemon-Caper Velouté", base:4,
  yield:"4 plates", time:"30 min",
  desc:"Paper-thin pounded chicken cutlets seared to a whisper-light golden crust and bathed in a restaurant-grade lemon, white wine, briny caper and cold-butter emulsified sauce.",
  ings:[["0001",1.5,"lb","chicken breasts, halved horizontally and pounded to ¼-inch even cutlets"],["0002",1,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",.5,"cup","all-purpose flour (for light dredging)"],["0005",2,"tbsp","olive oil"],["0006",4,"tbsp","cold butter, cut into 4 pieces (divided)"],["0007",1,"","shallot, finely minced"],["0008",3,"","garlic cloves, minced"],["0009",.5,"cup","dry white wine (or extra chicken broth + 1 tbsp lemon juice)"],["0010",1,"cup","chicken broth (clean label)"],["0011",3,"tbsp","fresh lemon juice (plus 4 thin lemon slices for the pan)"],["0012",2,"tbsp","capers in brine, drained and rinsed"],["0013",3,"tbsp","fresh flat-leaf parsley, finely chopped"]],
  steps:[["Dredge and sear golden","Pat {0001} completely dry and season with {0002} and {0003}. Dredge lightly in {0004}, shaking off every bit of excess. Heat {0005} and 1 tablespoon of {0006} in a large 12-inch skillet over medium-high heat. Sear cutlets in 2 uncrowded batches 2½–3 minutes per side until golden and 165°F inside. Move to a warm platter.",540],
  ["Reduce the wine and broth","Lower heat to medium. Sauté {0007} 1 minute and {0008} 30 seconds in the pan drippings. Pour in {0009}, scraping up all browned bits, and boil 2 minutes until reduced by half. Add {0010}, {0011}, and {0012} and simmer 3–4 minutes until slightly syrupy.",390],
  ["Emulsify cold butter (monté au beurre)","Take the skillet OFF the heat and swirl in the remaining cold {0006} one piece at a time until the sauce transforms into a glossy, velvety lemon-caper emulsion. Stir in {0013}, nestle the cutlets back in for 30 seconds to glaze, and serve immediately.",90]],
  notes:["Pounding the chicken to an even ¼ inch is the #1 chef secret: cutlets cook in 5 minutes flat and stay impossibly tender.","Swirling cold butter off the heat emulsifies the sharp lemon and wine into a restaurant-smooth velvet sauce that never separates.","Fantastic over angel hair pasta, mashed potatoes, or alongside Garlic Spinach."]},

{ id:"chef-pork-osso-buco", kind:"dinner", also:["chef"], cuisine:"Italian", title:"Braised Pork Osso Buco with Lemon-Parsley Gremolata", base:4,
  yield:"4 plates", time:"2 hr 30 min",
  desc:"Lombardy's famous braised shanks made approachable: meaty pork shanks slow-simmered in white wine, tomatoes, aromatics and orange peel until melting off the bone, woken up with bright fresh gremolata.",
  ings:[["0001",4,"","bone-in pork shanks (about 3–3.5 lb total, or beef shanks)"],["0002",1.5,"tsp","salt"],["0003",.75,"tsp","black pepper"],["0004",.33,"cup","all-purpose flour (for dusting)"],["0005",2,"tbsp","olive oil"],["0006",1,"","onion, finely diced"],["0007",2,"","carrots, finely diced"],["0008",2,"","celery stalks, finely diced"],["0009",4,"","garlic cloves, minced (plus 1 raw clove finely grated for gremolata)"],["0010",2,"tbsp","tomato paste"],["0011",.75,"cup","dry white wine (or extra broth + 1 tbsp lemon juice)"],["0012",14.5,"oz","canned crushed tomatoes (plain)"],["0013",1.5,"cup","chicken or beef broth (clean label)"],["0014",3,"","sprigs fresh thyme (plus 2 wide strips orange peel)"],["0015",.5,"cup","fresh flat-leaf parsley, finely chopped (for gremolata)"],["0016",1,"tbsp","fresh lemon zest (for gremolata)"]],
  steps:[["Sear the shanks","Heat the oven to 325°F. Pat {0001} dry, season with {0002} and {0003}, and dust lightly with {0004}. Heat {0005} in a large Dutch oven over medium-high heat and brown the shanks deeply on all sides, about 8 minutes total. Move to a plate.",480],
  ["Sweat the soffritto","Lower heat to medium and cook {0006}, {0007}, and {0008} for 6 minutes until soft and lightly golden. Stir in the minced {0009} and {0010} for 2 minutes until deeply fragrant.",480],
  ["Slow-braise until falling off the bone","Pour in {0011}, scraping up browned bits, and simmer 2 minutes. Stir in {0012}, {0013}, and {0014}. Nestle the shanks upright into the sauce, cover tightly and braise in the oven 2 hours until meltingly tender (200°F+ inside).",7200],
  ["Crown with bright gremolata","While the shanks rest 10 minutes, finely toss {0015}, {0016}, and the 1 grated garlic clove of {0009} in a small bowl — that's classic Italian gremolata. Remove orange peel and thyme stems from the sauce, plate shanks with rich sauce over risotto or mashed potatoes, and scatter generously with gremolata right before serving.",120]],
  notes:["Gremolata (raw lemon zest, parsley and a whisper of garlic) is the chef's final lightning bolt that cuts straight through 2 hours of rich braise.","Pork shanks (or beef shanks) deliver the exact same gelatin-rich silkiness as traditional veal osso buco at half the price.","Make a day ahead and reheat gently — the sauce becomes even more velvety overnight."]},

{ id:"chef-brown-butter-squash-gnocchi", kind:"dinner", also:["chef","veggie"], cuisine:"Italian", title:"Roasted Butternut Squash & Crispy Sage Brown-Butter Gnocchi", base:4,
  yield:"4 autumn bistro bowls", time:"40 min",
  desc:"Caramelized roasted butternut squash, shatteringly crisp fried sage leaves and golden pan-seared egg-free gnocchi tossed in deeply nutty hazelnut-scented brown butter (100% nut-free!) and aged Parmigiano.",
  ings:[["0001",1.5,"lb","butternut squash, peeled and cut into ½-inch cubes"],["0002",2,"tbsp","olive oil, divided"],["0003",1,"tsp","salt, divided"],["0004",.5,"tsp","black pepper"],["0005",.25,"tsp","ground nutmeg"],["0006",16,"oz","shelf-stable potato gnocchi (egg-free, check label)"],["0007",5,"tbsp","butter"],["0008",14,"","fresh sage leaves"],["0009",3,"","garlic cloves, thinly sliced"],["0010",1,"tbsp","aged balsamic vinegar (or fresh lemon juice)"],["0011",.75,"cup","freshly grated Parmigiano-Reggiano"]],
  steps:[["Roast squash until caramelized","Heat the oven to 425°F. Toss {0001} on a rimmed sheet pan with 1 tablespoon of {0002}, half of {0003}, {0004}, and {0005}. Roast 22–25 minutes, tossing halfway, until tender with deep caramelized edges.",1440],
  ["Pan-sear gnocchi golden","Heat the remaining 1 tablespoon of {0002} in a large 12-inch skillet over medium-high heat. Add {0006} straight from the package and sear undisturbed 3 minutes, then toss 3 minutes more until golden-crisp outside. Move to a bowl.",360],
  ["Brown the butter and fry sage","Lower heat to medium. Melt {0007} in the skillet. Once foaming, drop in {0008} and {0009} and swirl constantly 2–3 minutes until the milk solids turn golden-amber, smell intensely nutty, and the sage leaves turn crispy and dark green.",180],
  ["Toss and plate","Remove skillet from heat. Return the crisp gnocchi and roasted squash to the brown butter, add the remaining {0003}, {0010}, and {0011}, and toss gently with 2 tablespoons warm water until glossy. Divide into warm bowls with crispy sage leaves perched on top.",60]],
  notes:["Browning real butter (beurre noisette) creates a deep toasted-hazelnut aroma with ZERO tree nuts!","Watch the butter closely once it foams — it goes from amber perfection to burnt in 20 seconds, so pull it off the burner the moment it smells toasty.","Use plain egg-free potato gnocchi and real Parmigiano-Reggiano."]},

{ id:"chef-duck-citrus-gastrique", kind:"dinner", also:["chef"], cuisine:"French", title:"Crispy Duck Breast (or Chicken) with Orange Gastrique", base:2,
  optsLabel:"Main protein",
  opts:[
    { id:"duck", n:"Duck breast (bistro classic)" },
    { id:"chicken", n:"Crispy skin-on chicken thighs", nutri:[590,42],
      desc:"Cold-pan rendered, shatteringly crisp skin-on chicken thighs glazed with a restaurant-style caramelized honey-orange and sherry vinegar gastrique.",
      ings:[["0001",4,"","bone-in, skin-on chicken thighs (about 1.75 lb)"]],
      steps:{
        0:["Cold-pan render skin crispy","Pat {0001} completely dry and season with {0002} and {0003}. Place skin-side down into a COLD heavy skillet, then turn heat to medium. Render slowly 10–12 minutes until the skin is shatteringly crisp and deeply golden. Flip and cook 8–10 minutes more until 175°F inside. Move to a warm board to rest.",1200],
        3:["Plate","Spoon a pool of warm orange gastrique onto each plate, set the chicken on top skin-side up, scatter {0011}, and serve with Roasted Asparagus or Garlic Mashed Potatoes.",60]
      }
    }
  ],
  yield:"2 fine-dining plates", time:"35 min",
  desc:"A classic French culinary exam dish made foolproof: cold-pan rendered duck breast with glass-crisp scored skin, sliced rosy pink and glazed in a bright sweet-tangy caramelized orange gastrique.",
  ings:[["0001",2,"","boneless duck breasts (about 8 oz each, skin scored in a fine diamond pattern)"],["0002",1.25,"tsp","kosher salt"],["0003",.5,"tsp","black pepper"],["0004",2,"tbsp","honey"],["0005",3,"tbsp","apple cider vinegar or sherry vinegar"],["0006",.75,"cup","fresh orange juice (from 2 oranges) plus 1 tsp orange zest"],["0007",.5,"cup","chicken broth (clean label)"],["0008",2,"","sprigs fresh thyme"],["0009",1,"","shallot, finely minced"],["0010",1,"tbsp","cold butter"],["0011",1,"tbsp","fresh flat-leaf parsley, finely chopped"]],
  steps:[["Cold-pan render skin crispy","Pat {0001} completely dry (score skin carefully without cutting into the meat) and season all over with {0002} and {0003}. Lay skin-side down in a COLD heavy skillet, then turn heat to medium-low. Render slowly 9–11 minutes, spooning off melted duck fat as it pools, until skin is mahogany and crisp like glass. Flip and sear flesh-side 3–4 minutes until 135°F for rosy bistro medium-rare (or 165°F for USDA fully cooked). Rest skin-side UP on a board 8 minutes.",840],
  ["Caramelize the gastrique","Pour off all but 1 teaspoon fat from the skillet. Sauté {0009} 1 minute, then stir in {0004} and cook 1 minute until bubbling and lightly caramelized. Carefully pour in {0005} (step back from steam!) and simmer 1 minute until reduced by half.",180],
  ["Reduce orange glaze and mount butter","Pour in {0006}, {0007}, and {0008} and boil briskly 5–6 minutes until syrupy and reduced to about ⅓ cup. Strain or remove thyme sprigs, take off the heat, and whisk in {0010} until mirror-glossy.",360],
  ["Slice and plate","Slice duck breasts diagonally into ½-inch medallions showing rosy centers and crisp skin. Fan over a pool of warm orange gastrique, scatter {0011}, and serve with Roasted Asparagus or Garlic Mashed Potatoes.",60]],
  notes:["Starting duck (or chicken skin) in a COLD skillet gently melts the fat layer underneath before the skin burns, guaranteeing restaurant crunch.","Save the rendered duck fat in a clean jar in the fridge — it makes the best roasted potatoes on earth.","Not a duck fan? Tap Crispy skin-on chicken thighs above for the exact same golden-skin and orange-gastrique magic."]},

{ id:"chef-vanilla-panna-cotta", kind:"dessert", also:["chef"], cuisine:"Italian", title:"Silky Vanilla Bean Panna Cotta with Caramelized Citrus", base:4,
  yield:"4 chilled ramekins", time:"15 min + 4 hr chill",
  desc:"Michelin-style Italian cream custard that is naturally 100% egg-free, nut-free and berry-free: velvety vanilla-steeped cream set to a delicate wobble, topped with warm honey-caramelized orange.",
  ings:[["0001",2,"tsp","unflavored powdered gelatin (about 1 standard ¼-oz packet minus ¼ tsp)"],["0002",3,"tbsp","cold whole milk (for blooming gelatin)"],["0003",2,"cup","heavy cream"],["0004",.5,"cup","whole milk"],["0005",.33,"cup","granulated sugar"],["0006",1,"","whole vanilla bean, split and scraped (or 2 tsp pure vanilla bean paste)"],["0007",1,"pinch","salt"],["0008",2,"","navel oranges, peeled with pith removed and sliced into rounds"],["0009",2,"tbsp","honey"],["0010",1,"tbsp","butter"],["0011",1,"tsp","fresh lemon juice"]],
  steps:[["Bloom the gelatin","Sprinkle {0001} evenly over {0002} in a small bowl and let stand untouched 5 minutes until spongy and swollen.",300],
  ["Steep warm vanilla cream","In a saucepan over medium heat, warm {0003}, {0004}, {0005}, {0006} (both seeds and pod), and {0007} until steaming and tiny bubbles ring the edge — do not boil! Remove from heat, fish out the vanilla pod, and whisk in the bloomed gelatin until completely dissolved and smooth.",360],
  ["Chill to a gentle wobble","Strain through a fine-mesh sieve into a spouted measuring cup and pour into 4 ramekins or dessert glasses. Cool 15 minutes at room temperature, then cover and chill at least 4 hours (or overnight) until barely set with a delicate jiggle.",14400],
  ["Top with caramelized citrus","Just before serving, melt {0010} with {0009} in a skillet over medium heat until bubbling. Lay in {0008} for 1 minute per side until glistening and lightly caramelized, add {0011}, cool 2 minutes, and spoon warm over the chilled panna cotta.",180]],
  notes:["Chef texture rule: slightly under-measure gelatin (2 tsp for 2½ cups dairy) so the custard quivers softly on the spoon instead of turning rubbery.","Since panna cotta relies on gelatin instead of egg yolks, it is naturally egg-free, gluten-free, nut-free and berry-free!","Make up to 3 days ahead for effortless dinner-party hosting."]}
);
