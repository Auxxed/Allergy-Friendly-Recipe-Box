/* Allergy-Safe Favorites pack: egg- & anchovy-free Caesar, nut-free basil pesto, takeout classics
   without sesame/oyster sauce/egg batter, store-bought pizza dough meals, weeknight dinners, and egg-free desserts.
   Every recipe is 100% free of eggs, peas/pea protein, coconut, peanuts/tree nuts, sunflower, sesame,
   fish/anchovies/fish sauce, berries, shellfish, raw birch-pollen fruits, and fresh cilantro. */
RECIPES.push(
{ id:"caesar-dressing", kind:"sauce", title:"Egg- & Anchovy-Free Caesar Dressing", base:8,
  yield:"About 1 cup", time:"10 min",
  desc:"Creamy, garlicky, Parmigiano-packed Caesar dressing with briny capers and bright lemon juice — all the classic restaurant punch with zero raw egg or anchovies.",
  ings:[["0001",.5,"cup","egg-free mayo"],["0002",.25,"cup","sour cream"],["0003",.33,"cup","grated Parmigiano-Reggiano"],["0004",2,"tbsp","fresh lemon juice"],["0005",2,"","garlic cloves, finely minced"],["0006",1,"tbsp","capers, drained and finely minced"],["0007",1,"tsp","soy sauce, sesame-free"],["0008",.5,"tsp","black pepper"],["0009",2,"tbsp","milk (or water, to thin)"]],
  steps:[["Whisk the base","Whisk {0001}, {0002}, {0003}, {0004}, {0005}, {0006}, {0007}, and {0008} together in a bowl until completely smooth.",0],
  ["Thin to taste","Whisk in {0009} a tablespoon at a time until it's pourable enough to coat crisp romaine. Chill at least 15 minutes if you have time so the garlic mellows.",900]],
  notes:["Restaurant Caesar dressing nearly always contains raw egg yolk, anchovies (fish) and Worcestershire sauce. Minced capers + sesame-free soy sauce deliver the exact savory-briny depth completely fish- and egg-free.","Use real Parmigiano-Reggiano (Grana Padano and some blends use egg lysozyme) and our Egg-Free Mayo from Sauces & basics.","No capers on hand? Use 1 tablespoon of finely chopped green olives (plain, not anchovy- or almond-stuffed) or an extra ½ teaspoon of sesame-free soy sauce.","Keeps up to 5 days in a sealed jar in the fridge, the same as our Egg-Free Mayo."]},

{ id:"chicken-caesar-wraps", kind:"lunch", also:["simple"], title:"Chicken Caesar Wraps", base:4,
  optsLabel:"Style",
  opts:[
    { id:"wraps", n:"Wraps" },
    { id:"salad", n:"Salad bowls", yield:"4 big salads", nutri:[445,45],
      desc:"Crisp chopped romaine tossed with warm golden seared chicken, Parmigiano-Reggiano and our egg- & anchovy-free Caesar dressing.",
      drop:["0009"],
      steps:{
        2:["Add the chicken and serve","Add the warm sliced chicken to the salad and toss again until every leaf is coated. Divide into 4 bowls and serve right away.",0]
      }
    }
  ],
  yield:"4 wraps", time:"25 min",
  desc:"Golden skillet-seared chicken, crisp romaine, Parmigiano-Reggiano and our egg- & anchovy-free Caesar dressing rolled up in warm flour tortillas.",
  ings:[["0001",1.25,"lb","boneless skinless chicken breasts"],["0002",.75,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",.5,"tsp","garlic powder"],["0005",1,"tbsp","olive oil"],["0006",5,"cup","romaine lettuce, chopped"],["0007",.5,"cup","caesar dressing (our egg-free, anchovy-free recipe)"],["0008",.33,"cup","grated Parmigiano-Reggiano"],["0009",4,"","large flour tortillas (10-inch)"]],
  steps:[["Season and sear chicken","Pat {0001} dry and season with {0002}, {0003}, and {0004}. Heat {0005} in a large skillet over medium-high heat and cook until golden and 165°F inside, about 5–6 minutes per side. Let rest 5 minutes, then slice into strips.",660],
  ["Toss the salad","In a large bowl, toss {0006}, {0007}, and {0008} together until evenly coated.",0],
  ["Wrap and serve","Warm {0009} briefly so they fold easily. Divide the Caesar salad and warm sliced chicken down the center of each tortilla, fold in the sides, roll up tightly and slice in half.",0]],
  notes:["Make a batch of our Egg- & Anchovy-Free Caesar Dressing ahead — it takes 5 minutes and keeps 5 days in the fridge.","Already have cooked chicken? Skip searing and toss about 2½ cups of chopped cooked chicken straight into the salad.","For an extra-crispy toasted wrap, set the rolled wraps seam-side down in a dry skillet over medium heat for 1–2 minutes per side."]},

{ id:"nut-free-pesto", kind:"sauce", title:"Nut-Free Basil Pesto", base:8,
  yield:"About 1 cup", time:"10 min",
  desc:"Bright, fragrant fresh basil blended with garlic, rich olive oil, lemon juice and Parmigiano-Reggiano — completely free of pine nuts, walnuts and sunflower seeds.",
  ings:[["0001",3,"cup","fresh basil leaves, packed"],["0002",2,"","garlic cloves, peeled"],["0003",.5,"cup","grated Parmigiano-Reggiano"],["0004",.5,"cup","olive oil"],["0005",1,"tbsp","fresh lemon juice"],["0006",.5,"tsp","salt"],["0007",.25,"tsp","black pepper"]],
  steps:[["Pulse the herbs","Add {0001}, {0002}, {0003}, {0005}, {0006}, and {0007} to a food processor or blender. Pulse until finely chopped, scraping down the sides.",0],
  ["Stream in the oil","With the motor running, slowly pour in {0004} until thick, glossy and bright green. Taste and adjust salt or lemon.",60]],
  notes:["Traditional pesto is packed with pine nuts or walnuts, and many nut-free swaps use sunflower seeds or pumpkin seeds. Extra fresh basil, good olive oil and real Parmigiano-Reggiano make a silky, bold pesto with zero nuts or seeds.","Toss with hot pasta and a splash of pasta water, spread on grilled cheese or pizza dough, or spoon over seared chicken.","Store in a jar with a thin drizzle of olive oil on top to keep it bright green for up to 4 days in the fridge, or freeze in ice cube trays for 3 months."]},

{ id:"chicken-lo-mein", kind:"takeout", also:["world"], cuisine:"Chinese-American", title:"Takeout Chicken Lo Mein", base:4,
  optsLabel:"Protein",
  opts:[
    { id:"chicken", n:"Chicken" },
    { id:"beef", n:"Beef", nutri:[610,41],
      desc:"Slippery takeout-style lo mein noodles tossed over high heat with seared flank steak, crisp cabbage, carrots and a glossy savory soy glaze — zero egg noodles, sesame oil or oyster sauce.",
      ings:[["0002",1,"lb","flank steak, thinly sliced against the grain"]],
      steps:{
        2:["Sear the beef","Heat half of {0008} in a large skillet or wok over high heat. Sear {0002} in a single layer until browned and 145°F, about 3 minutes. Move to a plate.",180]
      }
    }
  ],
  yield:"4 big bowls", time:"25 min",
  desc:"Slippery takeout-style lo mein noodles tossed over high heat with seared chicken, crisp cabbage, carrots and a glossy savory soy glaze — zero egg noodles, sesame oil or oyster sauce.",
  ings:[["0001",12,"oz","spaghetti or spaghettini (egg-free)"],["0002",1,"lb","boneless skinless chicken breasts, thinly sliced"],["0003",.25,"cup","soy sauce, sesame-free"],["0004",2,"tbsp","packed light brown sugar"],["0005",1,"tbsp","molasses (for dark-soy richness)"],["0006",2,"tsp","rice vinegar"],["0007",2,"tsp","cornstarch"],["0008",2,"tbsp","canola oil, divided"],["0009",3,"cup","shredded green cabbage (or coleslaw mix)"],["0010",1,"cup","carrots, shredded or matchstick-cut"],["0011",3,"","garlic cloves, minced"],["0012",1,"tbsp","fresh ginger, grated"],["0013",4,"","green onions, cut into 2-inch pieces"]],
  steps:[["Boil the noodles","Cook {0001} in boiling water 1 minute shy of package directions so they stay bouncy. Reserve ½ cup pasta water, then drain.",540],
  ["Whisk the lo mein sauce","Whisk {0003}, {0004}, {0005}, {0006}, {0007}, and ¼ cup of the pasta water together until smooth.",0],
  ["Sear the chicken","Heat half of {0008} in a large skillet or wok over high heat. Sear {0002} until browned and 165°F inside, about 4–5 minutes. Move to a plate.",270],
  ["Stir-fry the vegetables","Add the rest of {0008} to the pan and toss {0009} and {0010} over high heat for 2 minutes until crisp-tender. Stir in {0011} and {0012} for 30 seconds.",150],
  ["Toss with noodles","Add the drained noodles, cooked meat, {0013}, and the whisked sauce. Toss over high heat 2 minutes until glossy and coated, adding a splash of pasta water if needed.",120]],
  notes:["Restaurant lo mein uses egg noodles, toasted sesame oil and oyster sauce (shellfish). Plain dried spaghetti (just wheat and water), sesame-free soy sauce and a spoonful of molasses nail the exact chewy, glossy takeout flavor safely.","Check dried pasta boxes to make sure there is no egg or shared-line egg warning.","Add ½ teaspoon of baking soda to the boiling pasta water for an extra-bouncy, authentic lo mein chew."]},

{ id:"general-tsos-chicken", kind:"takeout", also:["world"], cuisine:"Chinese-American", title:"General Tso's Chicken", base:4,
  optsLabel:"Method",
  opts:[
    { id:"fried", n:"Pan-fried" },
    { id:"air-fryer", n:"Air fryer", time:"30 min", nutri:[715,41],
      ings:[["0007",2,"tbsp","canola oil (for brushing)"]],
      steps:{
        3:["Air fry until crispy","Heat the air fryer to 400°F. Arrange the coated chicken in a single layer in the basket (work in 2 batches if needed) and brush or drizzle lightly with {0007}. Air fry 10–12 minutes, shaking halfway, until deeply crisp and 165°F inside.",660]
      }
    }
  ],
  yield:"4 plates with rice", time:"35 min",
  desc:"Extra-crispy buttermilk-coated chicken bites tossed in a glossy sweet, tangy and garlicky chili-soy glaze over steamed rice — zero egg batter, sesame or shared fryers.",
  ings:[["0001",1.5,"lb","boneless skinless chicken thighs, cut into 1-inch pieces"],["0002",.5,"cup","buttermilk"],["0003",.5,"tsp","salt"],["0004",.5,"cup","cornstarch (for coating)"],["0005",.25,"cup","all-purpose flour"],["0006",.5,"tsp","baking powder"],["0007",1.5,"cup","canola oil (for frying)"],["0008",.33,"cup","soy sauce, sesame-free"],["0009",.33,"cup","packed light brown sugar"],["0010",3,"tbsp","rice vinegar"],["0011",.5,"cup","water"],["0012",1,"tbsp","tomato paste"],["0013",1,"tbsp","cornstarch (for the sauce)"],["0014",3,"","garlic cloves, minced"],["0015",1,"tbsp","fresh ginger, grated"],["0016",.5,"tsp","red pepper flakes (use less for milder)"],["0017",3,"","green onions, sliced"],["0018",1.5,"cup","long-grain white rice (for serving)"]],
  steps:[["Start the rice and sauce","Cook {0018} according to package directions. In a bowl, whisk {0008}, {0009}, {0010}, {0011}, {0012}, and {0013} until smooth.",0],
  ["Soak and coat","Toss {0001} with {0002} and {0003}. In a shallow bowl, whisk {0004}, {0005}, and {0006}. Lift the chicken from the buttermilk a few pieces at a time and press into the flour-cornstarch mix until shaggy and well coated.",0],
  ["Simmer the glaze","Heat 1 teaspoon of oil in a skillet over medium heat. Cook {0014}, {0015}, and {0016} for 30 seconds, then stir the sauce again and pour it in. Simmer 2 minutes until thick and glossy. Turn off the heat.",150],
  ["Fry until crispy","Heat {0007} in a deep heavy skillet to 360°F. Fry the chicken in 2–3 batches without crowding, turning once, until golden brown, shattering-crisp and 165°F inside, about 4–5 minutes per batch. Drain on a rack.",300],
  ["Toss and serve","Rewarm the glaze briefly if needed, toss in the crispy chicken just until coated, scatter {0017} on top, and serve right away over warm rice.",0]],
  notes:["Restaurant General Tso's is usually dipped in egg batter, fried in shared oil and topped with sesame seeds. Buttermilk + cornstarch + baking powder gives an even crunchier crust completely egg- and sesame-free.","Great with Crispy Roasted Broccoli alongside.","Use a thermometer for frying oil, and never leave hot oil alone."]},

{ id:"mozzarella-sticks", kind:"gameday", also:["snack"], title:"Crispy Mozzarella Sticks", base:4,
  optsLabel:"Method",
  opts:[
    { id:"fried", n:"Pan-fried" },
    { id:"air-fryer", n:"Air fryer", time:"25 min + 30 min freezing", nutri:[425,21],
      ings:[["0007",2,"tbsp","olive or canola oil (for brushing)"]],
      steps:{
        3:["Air fry until golden","Heat the air fryer to 390°F. Arrange the frozen sticks in a single layer with space between them and brush lightly with {0007}. Air fry 6–7 minutes, flipping halfway, until crisp, golden and just starting to peek through.",390]
      }
    }
  ],
  yield:"12 mozzarella sticks", time:"25 min + 30 min freezing",
  desc:"Golden, crunchy panko-crusted cheese sticks with a huge cheese pull, coated using milk instead of egg and served hot with marinara.",
  ings:[["0001",12,"","mozzarella string cheese sticks, unwrapped"],["0002",.5,"cup","all-purpose flour"],["0003",.75,"cup","milk"],["0004",1.5,"cup","panko breadcrumbs (egg-free, sesame-free, check label)"],["0005",1,"tsp","dried oregano or Italian seasoning"],["0006",.5,"tsp","garlic powder"],["0007",2,"cup","canola oil (for frying)"],["0008",1,"cup","marinara sauce, warmed (sunflower-free, for dipping)"]],
  steps:[["Double-coat without egg","Set up three bowls: {0002}, {0003}, and {0004} mixed with {0005} and {0006}. Roll each piece of {0001} in flour, dip in milk, press into panko, then dip once more in milk and panko so the cheese is completely sealed.",0],
  ["Freeze solid","Place the coated sticks on a parchment-lined plate or small sheet pan and freeze for at least 30 minutes (up to overnight). Don't skip freezing — it keeps the cheese from leaking out before the crust browns.",1800],
  ["Warm the marinara","Warm {0008} in a small saucepan or microwave right before cooking the sticks.",60],
  ["Fry until golden","Heat {0007} in a heavy skillet or pot to 365°F. Fry 4 sticks at a time until deep golden brown, about 1½–2 minutes, pulling them the second you spot any cheese peeking through. Drain on a rack.",120],
  ["Serve hot","Let sit 1 minute so you don't burn your tongue, then serve right away with the warm marinara.",60]],
  notes:["Restaurant mozzarella sticks are almost always egg-washed and fried in shared fryers. A double dip in milk and plain panko seals them just as tightly with zero egg.","Freeze extra coated sticks in a zip-top bag — they cook straight from frozen anytime.","Check marinara sauce labels for sunflower oil, or use our Simple Pizza Sauce."]},

{ id:"bbq-chicken-pizza", kind:"dinner", also:["gameday"], title:"BBQ Chicken Pizza", base:4,
  optsLabel:"Dough",
  opts:[
    { id:"store", n:"Store-bought dough" },
    { id:"homemade", n:"Homemade dough", time:"1 hr 35 min",
      drop:["0001"],
      ings:[
        ["0012",1.25,"tsp","active dry yeast"],
        ["0013",.5,"tsp","granulated sugar"],
        ["0014",.5,"cup","warm water (about 110°F)"],
        ["0015",1.5,"cup","all-purpose flour (for the dough)"],
        ["0016",.5,"tsp","salt (for the dough)"],
        ["0017",1,"tbsp","olive oil (for the dough)"]
      ],
      steps:[
        ["Make the dough","Stir {0012} and {0013} into {0014} and let sit 5 minutes until foamy. Mix with {0015}, {0016}, and {0017}, knead 5 minutes until smooth, cover in an oiled bowl, and let rise 1 hour until doubled.",3900],
        ["Heat the oven","Put a sheet pan or pizza stone in the oven and heat it to 475°F so the bottom gets crisp.",900],
        ["Cook and glaze chicken","Pat {0002} dry and toss with {0003}, {0004}, and {0005}. Heat 1 tablespoon of {0006} in a large skillet over medium-high heat and sear until browned and 165°F inside, about 5–6 minutes. Turn off heat and toss with 2 tablespoons of {0007}.",330],
        ["Shape the dough","Dust a sheet of parchment paper with {0011}. Stretch or press the risen dough into a 12-to-14-inch round, leaving a slightly thicker rim, and brush the outer edge with the remaining {0006}.",0],
        ["Build the pizza","Spread the rest of {0007} evenly over the dough inside the rim. Scatter half of {0008}, pile on the BBQ chicken and {0010} if using, and top with the rest of {0008} and all of {0009}.",0],
        ["Bake and rest","Slide the pizza on its parchment onto the hot sheet pan or stone and bake until deeply golden and bubbling, about 12–14 minutes. Rest 2 minutes, slice into 8 pieces and serve.",840]
      ]
    }
  ],
  yield:"1 twelve-to-fourteen-inch pizza, 8 slices", time:"30 min",
  desc:"Store-bought pizza dough baked crisp with our mustard- & fish-free Sweet & Smoky BBQ Sauce, tender seared chicken, thinly sliced red onion, melty mozzarella and sharp cheddar.",
  ings:[["0001",1,"lb","pizza dough, store-bought (egg-free, sesame-free), at room temperature"],["0002",1,"lb","boneless skinless chicken breasts, cut into ½-inch pieces"],["0003",.5,"tsp","salt"],["0004",.25,"tsp","black pepper"],["0005",.5,"tsp","smoked paprika"],["0006",1.5,"tbsp","olive oil, divided"],["0007",.67,"cup","Sweet & Smoky BBQ Sauce"],["0008",1.5,"cup","shredded mozzarella"],["0009",.5,"cup","shredded cheddar"],["0010",.5,"","small red onion, thinly sliced (optional)"],["0011",2,"tbsp","all-purpose flour (for dusting)"]],
  steps:[["Heat the oven","Put a sheet pan or pizza stone in the oven and heat it to 475°F so the bottom gets crisp. If {0001} is cold from the fridge, let it sit on the counter 20–30 minutes so it stretches easily.",900],
  ["Cook and glaze chicken","Pat {0002} dry and toss with {0003}, {0004}, and {0005}. Heat 1 tablespoon of {0006} in a large skillet over medium-high heat and sear until browned and 165°F inside, about 5–6 minutes. Turn off the heat and toss with 2 tablespoons of {0007}.",330],
  ["Shape the dough","Dust a sheet of parchment paper with {0011}. Stretch or press the dough into a 12-to-14-inch round (or a rectangle to fit your sheet pan), leaving a slightly thicker rim, and brush the outer edge with the remaining {0006}.",0],
  ["Build the pizza","Spread the rest of {0007} evenly over the dough inside the rim. Scatter half of {0008}, pile on the BBQ chicken and {0010} if using, and top with the rest of {0008} and all of {0009}.",0],
  ["Bake and rest","Slide the pizza on its parchment onto the hot sheet pan or stone and bake until the crust is deeply golden and the cheese is bubbling, about 12–14 minutes. Let rest 2 minutes, slice into 8 pieces and serve.",840]],
  notes:["Restaurant BBQ chicken pizza is almost always topped with fresh cilantro and bottled BBQ sauce (which often hides mustard or Worcestershire). Our Sweet & Smoky BBQ Sauce keeps it safe, and sliced green onions or fresh parsley are great toppings instead of cilantro.","Already have cooked shredded chicken? Skip searing — just toss 2 cups of cooked chicken with 2 tablespoons of BBQ sauce."]},

{ id:"chicken-bacon-ranch-pizza", kind:"dinner", also:["gameday"], title:"Chicken Bacon Ranch Pizza", base:4,
  optsLabel:"Base sauce",
  opts:[
    { id:"ranch", n:"Ranch" },
    { id:"garlic-butter", n:"Garlic butter", nutri:[815,52],
      desc:"Store-bought pizza dough baked crisp with a warm garlic butter base, seared garlicky chicken, smoky crisp bacon and bubbly mozzarella and cheddar.",
      ings:[
        ["0006",1,"tbsp","olive oil (for the chicken)"],
        ["0008",3,"tbsp","butter, melted (for the garlic butter base)"],
        ["0014",2,"","garlic cloves, minced (for the base)"]
      ],
      steps:{
        2:["Cook the chicken","Pat {0002} dry and toss with {0003}, {0004}, and {0005}. Heat {0006} in a large skillet over medium-high heat and sear until browned and 165°F inside, about 5–6 minutes.",330],
        3:["Shape and brush the dough","Dust a sheet of parchment paper with {0013}. Stretch or press the dough into a 12-to-14-inch round, leaving a thicker rim. Stir {0008} and {0014} together and brush two-thirds over the dough and rim.",0],
        4:["Build the pizza","Scatter half of {0009} over the garlic butter base, pile on the seared chicken and crumbled bacon, and finish with the rest of {0009} and all of {0010}.",0],
        6:["Rest and finish","Let rest 2 minutes, brush the hot crust edge with the remaining garlic butter, scatter {0011} and {0012} if using over the top, slice into 8 pieces and serve.",120]
      }
    }
  ],
  yield:"1 twelve-to-fourteen-inch pizza, 8 slices", time:"30 min",
  desc:"Store-bought pizza dough baked crisp with our egg-free ranch base, seared garlicky chicken, smoky crisp bacon and bubbly mozzarella and cheddar.",
  ings:[["0001",1,"lb","pizza dough, store-bought (egg-free, sesame-free), at room temperature"],["0002",1,"lb","boneless skinless chicken breasts, cut into ½-inch pieces"],["0003",.5,"tsp","salt"],["0004",.25,"tsp","black pepper"],["0005",.5,"tsp","garlic powder"],["0006",1.5,"tbsp","olive oil, divided"],["0007",6,"","slices bacon, chopped"],["0008",.5,"cup","ranch-style dressing, divided"],["0009",1.5,"cup","shredded mozzarella"],["0010",.5,"cup","shredded cheddar"],["0011",2,"","green onions, sliced"],["0012",1,"","roma tomato, diced (optional)"],["0013",2,"tbsp","all-purpose flour (for dusting)"]],
  steps:[["Heat the oven","Put a sheet pan or pizza stone in the oven and heat it to 475°F. If {0001} is cold from the fridge, let it sit on the counter 20–30 minutes.",900],
  ["Crisp the bacon","Cook {0007} in a large skillet over medium heat until crisp, about 6–7 minutes. Move to a paper-towel-lined plate and pour off all but a thin sheen of drippings.",400],
  ["Cook the chicken","Pat {0002} dry and toss with {0003}, {0004}, and {0005}. Add 1 tablespoon of {0006} to the skillet over medium-high heat and sear the chicken until golden and 165°F inside, about 5–6 minutes.",330],
  ["Shape the dough","Dust a sheet of parchment paper with {0013}. Stretch or press the dough into a 12-to-14-inch round, leaving a thicker rim, and brush the outer edge with the remaining {0006}.",0],
  ["Build the pizza","Spread half of {0008} thinly over the dough inside the rim. Scatter half of {0009}, pile on the chicken and crisp bacon, and top with the rest of {0009} and all of {0010}.",0],
  ["Bake","Slide the pizza on its parchment onto the hot sheet pan or stone and bake until the crust is deeply golden and cheese is bubbling, about 12–14 minutes.",780],
  ["Rest and drizzle","Let rest 2 minutes, drizzle with the remaining {0008}, scatter {0011} and {0012} if using on top, slice into 8 pieces and serve.",120]],
  notes:["Use the Base sauce buttons above to switch between our egg-free Ranch base and a Garlic butter base.","Choose plain bacon — flavored kinds like maple or pepper can hide extra seasonings."]},

{ id:"garlic-knots", kind:"side", also:["gameday"], title:"Pizzeria Garlic Knots", base:6,
  yield:"12 garlic knots", time:"25 min",
  desc:"Soft, golden pizzeria-style knots tied from store-bought pizza dough and tossed hot in melted garlic-parsley butter and Parmigiano-Reggiano.",
  ings:[["0001",1,"lb","pizza dough, store-bought (egg-free, sesame-free), at room temperature"],["0002",2,"tbsp","all-purpose flour (for dusting)"],["0003",4,"tbsp","butter, melted"],["0004",3,"","garlic cloves, minced"],["0005",2,"tbsp","fresh parsley, finely chopped"],["0006",.5,"tsp","dried oregano"],["0007",.25,"tsp","salt"],["0008",3,"tbsp","grated Parmigiano-Reggiano"]],
  steps:[["Heat the oven","Heat the oven to 400°F and line a sheet pan with parchment paper.",0],
  ["Shape the knots","Dust the counter with {0002}. Divide {0001} into 12 even pieces, roll each piece into an 8-inch rope, tie it in a loose single knot, and tuck the ends underneath. Arrange on the sheet pan.",0],
  ["Mix the garlic butter","Stir {0003}, {0004}, {0005}, {0006}, and {0007} together in a small bowl. Brush about a third of it over the raw knots.",0],
  ["Bake","Bake until puffed and deeply golden brown, about 14–16 minutes.",900],
  ["Toss hot and serve","Brush or toss the hot knots right out of the oven with the remaining garlic butter and {0008}. Serve warm with marinara sauce if you like.",0]],
  lab:["marinara"],
  notes:["Let store-bought pizza dough sit on the counter 20–30 minutes first so the ropes don't spring back when you tie them.","Pairs with Pasta Night, Pizza Night, or warm marinara for game day."]},

{ id:"tuscan-chicken", kind:"dinner", title:"Creamy Tuscan (\"Marry Me\") Chicken", base:4,
  yield:"4 plates", time:"30 min",
  desc:"Golden seared chicken breasts simmered in a velvety garlic, Parmigiano-Reggiano and cream sauce studded with tangy sun-dried tomatoes and baby spinach.",
  ings:[["0001",1.5,"lb","boneless skinless chicken breasts, sliced horizontally into 4 thin cutlets"],["0002",.75,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",1,"tsp","dried oregano or Italian seasoning"],["0005",2,"tbsp","all-purpose flour"],["0006",1.5,"tbsp","olive oil"],["0007",2,"tbsp","butter"],["0008",4,"","garlic cloves, minced"],["0009",.5,"cup","sun-dried tomatoes (dry-packed or in olive oil, chopped)"],["0010",.75,"cup","low-sodium chicken broth"],["0011",.75,"cup","heavy cream"],["0012",.5,"cup","grated Parmigiano-Reggiano"],["0013",.25,"tsp","red pepper flakes (optional)"],["0014",3,"cup","baby spinach"]],
  steps:[["Season and sear chicken","Pat {0001} dry, season with {0002}, {0003}, and {0004}, then dust lightly with {0005}. Heat {0006} in a large skillet over medium-high heat and sear the cutlets 4 minutes per side until golden and 165°F inside. Move to a plate.",480],
  ["Cook garlic and tomatoes","Lower heat to medium. Melt {0007} in the same skillet, then stir in {0008}, {0009}, and {0013} if using for 1 minute until fragrant.",60],
  ["Make the cream sauce","Pour in {0010}, scraping up all the browned bits, and simmer 2 minutes. Lower heat to medium-low, stir in {0011} and {0012}, and simmer gently 3 minutes until velvety.",300],
  ["Wilt spinach and finish","Stir in {0014} until just wilted, about 1 minute. Nestle the chicken and its juices back into the skillet, spoon sauce over the top, and warm through 2 minutes before serving.",180]],
  notes:["Check sun-dried tomato jars carefully: pick dry-packed or ones packed in 100% olive oil, never sunflower or \"vegetable\" oil blends.","Serve over egg-free pasta, Garlic Butter Rice, or Garlic Mashed Potatoes with Garlic Bread to soak up the sauce."]},

{ id:"baked-ziti", kind:"dinner", title:"Cheesy Baked Ziti", base:8,
  optsLabel:"Protein",
  opts:[
    { id:"beef", n:"Ground beef" },
    { id:"sausage", n:"Italian sausage", nutri:[630,31],
      desc:"Tender ziti baked bubbling in hearty Italian sausage marinara with creamy egg-free ricotta and a golden melted mozzarella crust — all the joy of lasagna with zero layering.",
      ings:[["0003",1,"lb","mild Italian sausage, casings removed (check label)"]],
      steps:{
        1:["Brown the sausage","Heat {0004} in a large skillet over medium-high heat. Cook {0003} and {0005}, breaking up the meat, until browned and 160°F, about 6–7 minutes. Spoon off extra fat, then stir in {0006} and {0007} for 1 minute.",420]
      }
    },
    { id:"meatless", n:"Meatless", time:"45 min", nutri:[495,23],
      desc:"Tender ziti baked bubbling in garlicky marinara with creamy egg-free ricotta and a golden melted mozzarella crust — quick, cozy and meatless.",
      drop:["0003"],
      steps:{
        1:["Cook the aromatics","Heat {0004} in a large skillet over medium heat. Cook {0005} until soft, about 5 minutes, then stir in {0006} and {0007} for 1 minute.",360]
      }
    }
  ],
  yield:"One 9×13-inch dish, 8 servings", time:"50 min",
  desc:"Tender ziti baked bubbling in hearty beef marinara with creamy egg-free ricotta and a golden melted mozzarella crust — all the joy of lasagna with zero layering.",
  ings:[["0001",1,"lb","dried ziti or penne (egg-free)"],["0002",1,"tbsp","salt (for the pasta water)"],["0003",1,"lb","ground beef (85% lean)"],["0004",1,"tbsp","olive oil"],["0005",1,"","onion, diced"],["0006",3,"","garlic cloves, minced"],["0007",1,"tsp","dried oregano or Italian seasoning"],["0008",32,"oz","marinara sauce (or two 15-oz jars, sunflower-free)"],["0009",15,"oz","whole-milk ricotta"],["0010",.5,"cup","grated Parmigiano-Reggiano"],["0011",.5,"tsp","salt (for the ricotta)"],["0012",.25,"tsp","black pepper"],["0013",3,"cup","shredded mozzarella"],["0014",2,"tbsp","fresh parsley, chopped (optional)"]],
  steps:[["Boil the pasta","Heat the oven to 375°F. Boil {0001} in water with {0002} for 2 minutes less than package directions so it stays firm in the oven. Drain.",480],
  ["Brown the beef","Heat {0004} in a large skillet over medium-high heat. Cook {0003} and {0005}, breaking up the meat, until browned with no pink left (160°F), about 6–7 minutes. Spoon off extra fat, then stir in {0006} and {0007} for 1 minute.",420],
  ["Mix sauce and ricotta","Stir {0008} into the skillet and warm 2 minutes. In a bowl, stir {0009}, {0010}, {0011}, and {0012} together.",120],
  ["Combine and top","Toss the pasta with the meat sauce, then fold in half of the ricotta and half of {0013}. Spread into a 9×13-inch baking dish, dollop the remaining ricotta on top, and blanket with the rest of {0013}.",0],
  ["Bake and rest","Cover loosely with foil and bake 20 minutes, then uncover and bake 10–15 minutes more until bubbling and browned in spots. Rest 10 minutes, sprinkle with {0014} if using and serve.",2100]],
  notes:["Traditional baked ziti beats an egg into the ricotta. Leaving it out keeps the ricotta creamier and naturally egg-free.","Check marinara labels for sunflower oil, or use our Hidden-Veggie Pasta Sauce or Simple Pizza Sauce."]},

{ id:"chicken-enchiladas", kind:"dinner", also:["world"], cuisine:"Mexican", title:"Cheesy Chicken Enchiladas", base:4,
  optsLabel:"Filling",
  opts:[
    { id:"chicken", n:"Shredded chicken" },
    { id:"beef", n:"Seasoned ground beef", nutri:[930,52],
      desc:"Warm tortillas rolled around seasoned taco beef and cheddar, smothered in a rich scratch red enchilada sauce and baked bubbling — zero mustard, hidden chili blends or cilantro.",
      ings:[["0001",1.25,"lb","ground beef (85% lean)"]],
      steps:{
        1:["Brown the beef","Brown {0001} with {0004} in a large skillet over medium-high heat, breaking up the meat, until no pink remains (160°F), about 6 minutes. Drain extra fat, take the pan off the heat, and stir in 1 cup of {0014} and ½ cup of the warm red sauce.",360]
      }
    }
  ],
  yield:"8 enchiladas (one 9×13-inch dish)", time:"45 min",
  desc:"Warm tortillas rolled around saucy shredded chicken and cheddar, smothered in a rich scratch red enchilada sauce and baked bubbling — zero mustard, hidden chili blends or cilantro.",
  ings:[["0001",3,"cup","cooked chicken, shredded (about 1 lb)"],["0002",2,"tbsp","canola oil"],["0003",2,"tbsp","all-purpose flour"],["0004",1,"","small onion, finely diced"],["0005",3,"","garlic cloves, minced"],["0006",3,"tbsp","tomato paste"],["0007",2,"tbsp","smoked paprika"],["0008",2,"tsp","ground cumin"],["0009",1,"tsp","dried oregano"],["0010",.25,"tsp","cayenne pepper (use more for heat)"],["0011",2,"cup","low-sodium chicken broth"],["0012",.75,"tsp","salt"],["0013",8,"","8-inch flour tortillas (or warm corn tortillas)"],["0014",2.5,"cup","shredded cheddar or Monterey Jack"],["0015",.5,"cup","sour cream (for serving, optional)"],["0016",3,"","green onions, sliced"]],
  steps:[["Make the scratch red sauce","Heat the oven to 375°F. Heat {0002} in a saucepan over medium heat, whisk in {0003}, and cook 1 minute. Stir in {0005}, {0006}, {0007}, {0008}, {0009}, and {0010} for 30 seconds, then slowly whisk in {0011} and {0012}. Simmer 6 minutes until velvety.",450],
  ["Mix the filling","In a bowl, toss {0001}, {0004}, 1 cup of {0014}, and ½ cup of the warm red sauce until coated.",0],
  ["Roll the enchiladas","Spread ½ cup of red sauce over the bottom of a 9×13-inch baking dish. Divide the filling among {0013}, roll tightly, and line them up seam-side down in the dish.",0],
  ["Sauce and bake","Pour the remaining red sauce evenly over the enchiladas and scatter the rest of {0014} on top. Bake uncovered until bubbling and melted, about 20–25 minutes.",1350],
  ["Top and serve","Let rest 5 minutes, top with {0016} and dollops of {0015} if using, and serve hot.",300]],
  notes:["Canned enchilada sauces and commercial chili powder blends can hide mustard or sunflower oil. Building the sauce with pure smoked paprika, cumin, oregano, cayenne and tomato paste takes 7 minutes and tastes fresher.","Warm corn tortillas in a damp paper towel for 30 seconds before rolling if you use corn instead of flour so they don't crack."]},

{ id:"french-dip-sandwiches", kind:"lunch", also:["dinner"], title:"French Dip Sandwiches", base:4,
  yield:"4 sandwiches with au jus", time:"35 min",
  desc:"Thin-sliced seared steak and sweet caramelized onions piled into toasted hoagie rolls under melted provolone, served hot with rich homemade onion au jus — zero Worcestershire.",
  ings:[["0001",1.5,"lb","sirloin or ribeye steak, partially frozen and sliced thin"],["0002",1,"tsp","salt"],["0003",.5,"tsp","black pepper"],["0004",2,"tbsp","butter, divided"],["0005",1,"tbsp","olive or canola oil"],["0006",1,"","large onion, thinly sliced"],["0007",3,"","garlic cloves, minced"],["0008",1,"tsp","dried thyme"],["0009",3,"cup","low-sodium beef broth"],["0010",2,"tbsp","soy sauce, sesame-free"],["0011",1,"tsp","apple cider vinegar"],["0012",4,"","hoagie rolls, split (egg-free, sesame-free)"],["0013",8,"","provolone cheese slices"]],
  steps:[["Caramelize the onions","Melt 1 tablespoon of {0004} with {0005} in a large skillet over medium heat. Cook {0006} with a pinch of {0002}, stirring often, until soft and golden, about 10 minutes. Stir in {0007} and {0008} for 1 minute, then move onions to a plate.",660],
  ["Sear the steak","Turn heat to high. Season {0001} with the rest of {0002} and {0003}. Sear in a single layer in 2 batches until browned and 145°F, about 2 minutes per batch. Move to the plate with the onions.",240],
  ["Simmer the au jus","Pour {0009}, {0010}, and {0011} into the hot skillet, scraping up every browned bit. Simmer briskly for 8 minutes until deeply savory and slightly reduced. Swirl in a pinch of black pepper and keep warm.",480],
  ["Toast and melt","Heat the oven broiler to high (or oven to 425°F). Brush the insides of {0012} with the remaining {0004} and toast 2 minutes. Pile on the steak and onions, lay {0013} over each, and broil 2 minutes until bubbly and melted.",240],
  ["Dip and serve","Slice each sandwich in half and serve right away with small bowls of hot au jus for dipping.",0]],
  notes:["Restaurant au jus and store au jus packets almost always contain Worcestershire sauce (anchovies) or hidden seasonings. Sesame-free soy sauce + a splash of cider vinegar + browned steak drippings give deep, rich au jus completely fish-free.","Check provolone labels for egg lysozyme, or swap in Monterey Jack or American cheese."]},

{ id:"chopped-cheese", kind:"lunch", also:["takeout","simple"], title:"NYC Chopped Cheese", base:4,
  optsLabel:"Protein",
  opts:[
    { id:"beef", n:"Ground beef" },
    { id:"turkey", n:"Ground turkey", nutri:[585,37],
      desc:"New York bodega favorite with a lighter twist: seasoned ground turkey and onions chopped together on a hot griddle with melted American cheese, piled into toasted rolls with crisp lettuce, tomato and egg-free mayo.",
      ings:[["0001",1.25,"lb","ground turkey"]],
      steps:{
        0:["Cook and chop the turkey","Heat {0002} in a large skillet or griddle over medium-high heat. Add {0001} and {0003}, season with {0004}, {0005}, and {0006}, and cook, chopping finely with your spatula, until browned and 165°F, about 7 minutes.",420]
      }
    }
  ],
  yield:"4 sandwiches", time:"20 min",
  desc:"The New York bodega classic: adobo-seasoned ground beef and onions chopped together on a hot griddle with melted American cheese, piled into toasted rolls with lettuce, tomato and egg-free mayo.",
  ings:[["0001",1.25,"lb","ground beef (85% lean)"],["0002",1,"tbsp","canola oil"],["0003",1,"","onion, diced"],["0004",1.5,"tsp","adobo seasoning"],["0005",.5,"tsp","garlic powder"],["0006",.5,"tsp","black pepper"],["0007",8,"","American or cheddar cheese slices"],["0008",4,"","hoagie rolls, split (egg-free, sesame-free)"],["0009",1,"tbsp","butter (for toasting)"],["0010",.25,"cup","egg-free mayo"],["0011",2,"tbsp","ketchup (optional)"],["0012",2,"cup","shredded iceberg or romaine lettuce"],["0013",1,"","large tomato, thinly sliced"]],
  steps:[["Cook and chop the beef","Heat {0002} in a large skillet or griddle over medium-high heat. Add {0001} and {0003}, season with {0004}, {0005}, and {0006}, and cook, chopping the meat finely with your spatula, until browned and 160°F, about 6–7 minutes. Spoon off extra fat.",400],
  ["Melt in the cheese","Divide the chopped meat into 4 roll-length piles in the pan. Lay {0007} over the piles, let melt 1 minute, then chop and fold the melted cheese right into the meat.",60],
  ["Toast and build","Toast {0008} cut-side down with {0009}. Spread with {0010} and {0011} if using, scoop the cheesy meat inside, pile on {0012} and {0013}, slice in half and eat hot.",120]],
  notes:["Bodega chopped cheese always gets mayo on the roll — use our Egg-Free Mayo (or a safe store egg-free mayo) and plain unseeded rolls with no egg wash.","Add a few sliced pickled jalapeños if you like heat."]},

{ id:"tres-leches-cake", kind:"dessert", also:["world","celebrate"], cuisine:"Mexican", title:"Egg-Free Tres Leches Cake", base:12,
  yield:"One 9×13-inch cake, 12 squares", time:"50 min + 4 hr chill",
  desc:"A light, tender vanilla sponge soaked in a sweet three-milk bath of evaporated milk, sweetened condensed milk and whole milk, crowned with clouds of fresh whipped cream and cinnamon.",
  ings:[["0001",2,"cup","all-purpose flour"],["0002",1,"cup","granulated sugar"],["0003",1.5,"tsp","baking powder"],["0004",.5,"tsp","baking soda"],["0005",.5,"tsp","salt"],["0006",1,"cup","whole milk (for the cake)"],["0007",.33,"cup","canola oil"],["0008",1,"tbsp","white vinegar"],["0009",2,"tsp","vanilla extract (for the cake)"],["0010",12,"oz","canned evaporated milk"],["0011",14,"oz","canned sweetened condensed milk"],["0012",.5,"cup","whole milk (for the soak)"],["0013",1.5,"cup","heavy cream, very cold"],["0014",3,"tbsp","powdered sugar"],["0015",1,"tsp","vanilla extract (for the topping)"],["0016",.5,"tsp","ground cinnamon (for dusting)"]],
  steps:[["Prep","Heat the oven to 350°F and lightly grease a 9×13-inch baking dish.",0],
  ["Mix the batter","Whisk {0001}, {0002}, {0003}, {0004}, and {0005} in a large bowl. Pour in {0006}, {0007}, {0008}, and {0009} and whisk just until smooth.",0],
  ["Bake and cool","Pour into the dish and bake until golden and a toothpick in the center comes out clean, about 24–28 minutes. Cool 20 minutes.",1560],
  ["Soak in three milks","Whisk {0010}, {0011}, and {0012} together. Poke holes all over the warm cake with a fork or skewer, then pour the three-milk mixture slowly and evenly over the whole cake.",0],
  ["Chill","Cover and refrigerate at least 4 hours (or overnight) so the cake drinks up every drop of milk.",14400],
  ["Whip and serve","Beat {0013}, {0014}, and {0015} to soft peaks. Spread thickly over the chilled cake, dust with {0016}, cut into 12 squares and serve cold.",180]],
  notes:["Traditional tres leches uses 5–6 separated eggs. Baking soda + white vinegar creates a light, airy crumb that absorbs the three-milk soak cleanly without a single egg.","Skip the strawberry or cherry garnish you often see at bakeries — a dusting of cinnamon or fresh diced mango/pineapple is a great berry-free finish.","Make sure you grab regular dairy sweetened condensed milk, not coconut condensed milk."]},

{ id:"oreo-cheesecake", kind:"dessert", title:"No-Bake Cookies & Cream Cheesecake", base:12,
  yield:"One 9-inch cheesecake, 12 slices", time:"20 min + 4 hr chill",
  desc:"A crunchy Oreo cookie crust under a cloud-light, egg-free vanilla cheesecake filling packed with chunks of Oreo cookies — no oven and no eggs.",
  ings:[["0001",24,"","Oreo Original cookies, finely crushed (for the crust)"],["0002",5,"tbsp","butter, melted"],["0003",16,"oz","cream cheese, softened"],["0004",.75,"cup","powdered sugar"],["0005",2,"tsp","vanilla extract"],["0006",1,"pinch","salt"],["0007",1.25,"cup","heavy cream, very cold"],["0008",12,"","Oreo Original cookies, roughly chopped (for the filling and top)"]],
  steps:[["Make the crust","Stir {0001} and {0002} together until evenly moistened. Press firmly into the bottom and slightly up the sides of a 9-inch springform pan or deep pie dish. Chill while you make the filling.",0],
  ["Whip the cream","Beat {0007} until stiff peaks hold, about 2–3 minutes. Set aside.",150],
  ["Beat the cream cheese","In a large bowl, beat {0003}, {0004}, {0005}, and {0006} until completely smooth with no lumps, about 2 minutes.",120],
  ["Fold in cream and cookies","Gently fold the whipped cream into the cream cheese mixture until smooth, then fold in three-quarters of {0008}.",0],
  ["Chill and serve","Spread over the chilled crust, scatter the remaining chopped cookies on top, cover and refrigerate until firm, at least 4 hours (or overnight). Slice cold with a warm knife.",14400]],
  notes:["Oreo Original cookies are egg-free and nut-free (check the label for any flavor variants or limited editions, and stick to Original).","Soften the cream cheese on the counter for 45 minutes so the filling whips up silky with zero lumps.","No springform pan? Press the crust into a parchment-lined 8×8-inch pan and cut into 12–16 chilled cheesecake bars."]}
);
