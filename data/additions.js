/* New recipes go here, so adding one means publishing this one small file.

   Before adding anything, check every ingredient against the allergy rules in data/safety.js (ASK_RULES).
   Label and "double-check first" warnings come from the ingredient names, so write them the way the other recipes do.
   If an ingredient is a new wording of something we already keep (another kind of salt, another size of tortilla),
   add it to SAME in data/pantry.js, so What can I make? still shows that thing once.

   Copy this shape, without the comment markers:

   RECIPES.push({
     id:"sheet-pan-chicken",         // unique, lowercase, never changes once anyone has it saved
     kind:"dinner",                  // a key of MEAL_LABEL in app/core.js
     title:"Sheet-Pan Chicken",
     base:4, yield:"Serves 4", time:"40 min",
     desc:"One sentence on what it is.",
     ings:[["0001",1.5,"lb","chicken thighs"],["0002",2,"Tbsp","olive oil"]],   // [ingredient id, amount, unit, name]
     steps:[["Roast","Toss {0001} with {0002} and roast at 425°F.",1800]],       // [title, text with {ingredient id} refs, timer seconds or 0]
     notes:[]
   });
   NUTRI["sheet-pan-chicken"]=[420,38];            // estimated calories, grams of protein, per serving
   SERV["sheet-pan-chicken"]="1 thigh, plus veg";  // what a serving is
   ICONS["sheet-pan-chicken"]="🍗";
   SUB["sheet-pan-chicken"]="Chicken";             // dinners only: one of SUBS in app/core.js
   PREP["sheet-pan-chicken"]=[true,P3,Z3,"How to store and reheat it."];  // [good for prep, fridge, freezer or null, tip]

   Then run: node tools/check_data.mjs   It lists added recipes and fails if any older recipe changed. */

RECIPES.push(
{ id:"cinnamon-delights", kind:"dessert", also:["takeout"], title:"Taco Bell-Style Cinnamon Delights", base:6,
  optGroups:[
    { key:"dough", label:"Dough", opts:[
      { id:"homemade", n:"Homemade yeast dough" },
      { id:"biscuits", n:"Canned biscuit shortcut", time:"30 min", nutriDelta:[-25,-1],
        drop:["0001","0002","0003","0004","0005","0006"],
        ings:[["0015",16,"oz","refrigerated canned biscuits (egg-free, sunflower-free, check label)"]],
        stepTitles:{
          "Wake up the yeast":null,
          "Make the dough":null,
          "Rise":null,
          "Make the filling":["Make the filling","Beat {0007} and {0008} in a bowl until completely smooth. Beat in {0009}, {0010}, and {0011} until fluffy. Spoon it into a piping bag with a small round tip, or a zip-top bag, and chill it.",0],
          "Shape":["Shape","Cut each biscuit from {0015} into quarters (or 24 pieces total) and roll each piece into a smooth ball.",0]
        }
      }
    ]},
    { key:"method", label:"Method", opts:[
      { id:"fried", n:"Deep-fried" },
      { id:"air-fryer", n:"Air fryer", nutriDelta:[-120,0],
        drop:["0012"],
        ings:[["0016",2,"tbsp","butter, melted (for brushing)"]],
        stepTitles:{
          "Heat the oil":["Prep air fryer","Heat the air fryer to 350°F. Mix {0013} and {0014} in a bowl.",0],
          "Fry":["Air fry","Brush the dough balls with half of {0016} and arrange in a single layer in the basket. Air fry at 350°F for 6–8 minutes, turning halfway, until puffed and golden.",420],
          "Coat":["Coat","While they're still warm, brush with the rest of {0016} and roll in the cinnamon sugar a few at a time.",0]
        }
      }
    ]}
  ],
  yield:"24 bites", time:"1 hr 45 min",
  desc:"Our take on Cinnabon Delights: warm, fluffy doughnut bites rolled in cinnamon sugar with a sweet cream cheese frosting piped into the middle.",
  ings:[["0001",.5,"cup","milk, warmed to about 110°F"],["0002",2.25,"tsp","active dry yeast (1 packet)"],["0003",2,"tbsp","granulated sugar (for the dough)"],["0004",2,"tbsp","butter, melted (for the dough)"],["0005",.5,"tsp","salt"],["0006",1.75,"cup","all-purpose flour, plus more for shaping"],["0007",4,"oz","cream cheese, softened"],["0008",2,"tbsp","butter, very soft (for the filling)"],["0009",1,"cup","powdered sugar"],["0010",.5,"tsp","vanilla extract"],["0011",1,"tbsp","milk (for the filling)"],["0012",4,"cup","canola oil (for frying)"],["0013",.33,"cup","granulated sugar (for coating)"],["0014",1.5,"tsp","ground cinnamon"]],
  steps:[["Wake up the yeast","Stir {0002} and a pinch of the sugar into {0001}. Let it sit until foamy, about 5 minutes.",300],
  ["Make the dough","In a large bowl, mix the yeast mixture with the rest of {0003}, {0004}, and {0005}. Stir in {0006} until a soft dough forms, then knead on a lightly floured counter until smooth and only slightly tacky, about 5 minutes.",300],
  ["Rise","Put the dough in a buttered bowl, cover, and let it rise somewhere warm until doubled, about 45 minutes.",2700],
  ["Make the filling","While the dough rises, beat {0007} and {0008} in a bowl until completely smooth. Beat in {0009}, {0010}, and {0011} until fluffy. Spoon it into a piping bag with a small round tip, or a zip-top bag, and chill it.",0],
  ["Shape","Cut the dough into 24 equal pieces: 4 strips, then 6 pieces from each. Roll each one into a smooth ball and set them on a lightly floured sheet pan. Cover loosely and let them rest until slightly puffy, about 15 minutes.",900],
  ["Heat the oil","Heat {0012} in a heavy pot to 350°F. The oil should be about 1½ inches deep, with the pot no more than half full. Mix {0013} and {0014} in a bowl, and set a wire rack over a sheet pan.",0],
  ["Fry","Fry 6 bites at a time, turning them with a slotted spoon, until deep golden all over, about 2 minutes. Drain on the rack, and let the oil come back to 350°F between batches.",120],
  ["Coat","While they're still warm, roll the bites in the cinnamon sugar a few at a time.",0],
  ["Fill","Poke a hole in the side of each bite with a chopstick or skewer and wiggle it to open a small pocket. If you used a zip-top bag, snip off a corner. Push the tip into the hole and squeeze until the bite feels heavy and the filling just starts to show. Serve warm.",0]],
  notes:["Restaurant versions come out of shared fryers and their recipes change, so check the current allergen chart before ordering the real thing. These are made without egg from start to finish.","Use a plain brick of cream cheese. Flavored tubs can add berries or other ingredients.","There's a little extra filling on purpose. Serve it on the side for dipping.","Fry at 350°F with a thermometer. Too cool and the bites soak up oil; too hot and they brown before the middle cooks. Break the first one open to check that it's cooked through.","Shortcut: cut canned biscuit dough into quarters, roll the pieces into balls, and fry, coat and fill them the same way. See the label check first.","Air fryer: brush the balls with melted butter and cook at 350°F for 6–8 minutes, turning halfway, then brush with a little more butter so the cinnamon sugar sticks. They come out more like soft rolls than doughnuts, but they're lighter.","Never leave hot oil alone, and don't reuse oil that fried other foods."],
  lab:["canned biscuits"]},

{ id:"famous-bowls", kind:"takeout", title:"KFC-Style Famous Bowls", base:4,
  optsLabel:"Method",
  opts:[
    { id:"fried", n:"Pan-fried chicken" },
    { id:"air-fryer", n:"Air fryer chicken", time:"55 min", nutri:[670,39],
      ings:[["0017",2,"tbsp","canola oil (for brushing)"]],
      steps:{
        5:["Air fry","Heat the air fryer to 400°F. Arrange the coated chicken in a single layer in the basket (work in 2 batches if needed) and brush or drizzle lightly with {0017}. Air fry 8–10 minutes, shaking halfway, until crisp, golden and 165°F inside.",540]
      }
    }
  ],
  yield:"4 bowls", time:"1 hr",
  desc:"The KFC Famous Bowl at home: creamy mashed potatoes topped with sweet corn, crispy popcorn chicken, brown gravy and melted cheese.",
  ings:[["0001",1,"lb","boneless, skinless chicken breasts, cut into ¾-inch pieces"],["0002",.75,"cup","buttermilk"],["0003",.5,"tsp","salt (for the soak)"],["0004",2,"lb","russet potatoes (peeled and cut into 1½-inch chunks)"],["0005",1,"tbsp","salt (for the water)"],["0006",3,"tbsp","butter (for the potatoes)"],["0007",.5,"cup","milk"],["0008",.5,"tsp","salt (for the potatoes)"],["0009",.75,"cup","all-purpose flour (for the coating)"],["0010",2,"tbsp","cornstarch"],["0011",1,"tsp","salt (for the coating)"],["0012",1,"tsp","smoked paprika"],["0013",.5,"tsp","garlic powder"],["0014",.5,"tsp","onion powder (for the coating)"],["0015",.5,"tsp","black pepper (for the coating)"],["0016",.25,"tsp","dried thyme"],["0017",2,"cup","canola oil (for frying)"],["0018",2,"tbsp","butter (for the gravy)"],["0019",2,"tbsp","all-purpose flour (for the gravy)"],["0020",1.5,"cup","water (for the gravy)"],["0021",1,"","chicken bouillon cube, crumbled"],["0022",1,"tsp","soy sauce, sesame-free"],["0023",.25,"tsp","onion powder (for the gravy)"],["0024",.25,"tsp","black pepper (for the gravy)"],["0025",1.5,"cup","frozen corn kernels"],["0026",.75,"cup","shredded cheddar or Monterey Jack"]],
  steps:[["Soak the chicken","Stir {0001} into {0002} with {0003}. Refrigerate for 20 minutes, or up to 4 hours.",1200],
  ["Boil the potatoes","Put {0004} in a large pot, cover with cold water by about an inch, and add {0005}. Bring to a boil, then simmer until a fork slides in easily, about 15–20 minutes.",1080],
  ["Mix the coating","While the potatoes cook, whisk {0009}, {0010}, {0011}, {0012}, {0013}, {0014}, {0015}, and {0016} in a shallow dish.",0],
  ["Coat","Lift the chicken out a few pieces at a time, letting extra buttermilk drip off, and toss in the coating, pressing so it sticks. Rest on a rack for 5 minutes.",300],
  ["Mash","Drain the potatoes well, then return them to the empty pot over low heat for 1 minute to steam off extra water. Microwave {0007} with {0006} until the butter melts, about 45 seconds. Mash the potatoes, then stir in the warm milk and butter and {0008} until creamy. Cover to keep warm.",60],
  ["Fry","Heat {0017} in a heavy skillet, about ¾ inch deep, to 350°F. Fry the chicken in two batches without crowding, turning once, until golden and 165°F inside, about 3 minutes. Drain on a rack.",180],
  ["Make the gravy","Melt {0018} in a saucepan over medium heat. Whisk in {0019} and cook until it turns light brown and smells toasty, about 2 minutes. Slowly whisk in {0020}, then add {0021}, {0022}, {0023}, and {0024}. Simmer, whisking, until it's thick enough to coat a spoon, about 3–4 minutes.",210],
  ["Warm the corn","Microwave {0025} in a covered bowl with a tablespoon of water until hot, about 2 minutes. Drain.",120],
  ["Build the bowls","Divide the mashed potatoes among 4 bowls. Top each with corn, crispy chicken and a ladle of gravy, then sprinkle with {0026} so it melts. Serve right away.",0]],
  notes:["Restaurant versions come out of shared fryers and their recipes change, so check the current allergen chart before ordering the real thing. Homemade skips the guesswork.","Most copycat recipes dip the chicken in egg. Buttermilk holds the coating on just as well.","The gravy is made from scratch because gravy packets and jars sometimes contain egg.","Lighter bowl: air-fry the chicken and swap in our Half-and-Half Cauliflower Mash. That brings it to about 600 calories a bowl with the same protein.","Air fryer: brush the coated chicken with a little canola oil and cook at 400°F for 8–10 minutes, shaking halfway.","Short on time? Leftover Garlic Mashed Potatoes or our Crispy Chicken Nuggets fit right in.","Spicy bowl: toss the fried chicken with a pinch of cayenne pepper and a drizzle of honey."]}
);
NUTRI["cinnamon-delights"]=[467,6];
SERV["cinnamon-delights"]="4 bites with filling";
ICONS["cinnamon-delights"]="🍥";
PREP["cinnamon-delights"]=[false,"2 days (filled)","Up to 1 month (plain)","Best warm, within an hour or two. Keep filled bites in the fridge because of the cream cheese, and warm them in the microwave for about 10 seconds. To freeze, fry them plain. Rewarm at 350°F for 5 minutes, brush with a little melted butter so the cinnamon sugar sticks, then coat and fill."];
NUTRI["famous-bowls"]=[763,40];
SERV["famous-bowls"]="1 bowl";
ICONS["famous-bowls"]="🍗";
PREP["famous-bowls"]=[true,P3,Z3+" (chicken)","Store the potatoes, corn, gravy and chicken in separate containers. Re-crisp the chicken at 400°F for 6–8 minutes, warm the potatoes and gravy with a splash of milk, and build the bowls fresh."];

RECIPES.push(
{ id:"bacon-cheddar-muffins", kind:"breakfast", title:"Bacon, Cheddar & Green Onion Muffins", base:12,
  yield:"12 muffins", time:"45 min",
  desc:"Savory grab-and-go breakfast muffins packed with crispy bacon, sharp cheddar and green onions. Tender inside, golden and cheesy on top.",
  ings:[["0001",6,"","slices bacon"],["0002",2,"cup","all-purpose flour"],["0003",1,"tbsp","granulated sugar"],["0004",2.5,"tsp","baking powder"],["0005",.5,"tsp","baking soda"],["0006",.75,"tsp","salt"],["0007",.5,"tsp","garlic powder"],["0008",.25,"tsp","black pepper"],["0009",1.5,"cup","shredded sharp cheddar"],["0010",3,"","green onions, sliced"],["0011",1.25,"cup","buttermilk"],["0012",6,"tbsp","butter, melted and slightly cooled (plus more for the tin)"]],
  steps:[["Cook the bacon","Cook {0001} in a large skillet over medium heat, turning now and then, until crisp, about 8–10 minutes. Drain on paper towels, then chop into small pieces.",540],
  ["Heat the oven","Heat the oven to 400°F and butter a 12-cup muffin tin well.",0],
  ["Mix the dry ingredients","Whisk {0002}, {0003}, {0004}, {0005}, {0006}, {0007}, and {0008} in a large bowl.",0],
  ["Add the good stuff","Set aside a small handful of {0009} for the tops. Toss the rest into the flour mixture with {0010} and the bacon, so every piece gets coated.",0],
  ["Add the wet ingredients","Stir in {0011} and {0012} just until no dry streaks remain. The batter will be thick and lumpy. Let it sit for 5 minutes.",300],
  ["Fill and bake","Divide the batter among the muffin cups and sprinkle with the cheese you set aside. Bake until golden and a toothpick in the center comes out clean, about 18–20 minutes.",1140],
  ["Cool","Cool in the tin for 5 minutes, then run a knife around each muffin and lift them out. Serve warm.",300]],
  notes:["Most muffins use eggs. Buttermilk and baking soda give these their lift instead, and resting the batter helps them hold together.","Butter the tin instead of using paper liners. Egg-free muffins tend to stick to paper.","Don't overmix. Stir just until the flour disappears, or the muffins turn tough.","No buttermilk? Stir 1 tablespoon of lemon juice into 1¼ cups of milk and let it sit 5 minutes.","Swap the bacon for ¾ cup of diced plain ham, or leave the meat out and add ½ cup of finely diced bell pepper.","Two muffins make a breakfast: about 440 calories and 16 g of protein."]},

{ id:"cheddar-bacon-waffles", kind:"breakfast", title:"Savory Cheddar & Bacon Waffles", base:3,
  yield:"About 6 waffles, depending on your iron", time:"40 min",
  desc:"Crisp, golden waffles with sharp cheddar, crumbled bacon and green onions cooked right into the batter. The cheese gets lacy and crunchy at the edges.",
  ings:[["0001",4,"","slices bacon"],["0002",1.75,"cup","all-purpose flour"],["0003",.25,"cup","cornstarch"],["0004",1,"tbsp","baking powder"],["0005",.5,"tsp","salt"],["0006",.5,"tsp","garlic powder"],["0007",.25,"tsp","black pepper"],["0008",1.75,"cup","milk"],["0009",.33,"cup","butter, melted and slightly cooled"],["0010",1,"cup","shredded sharp cheddar"],["0011",3,"","green onions, sliced"],["0012",1,"tbsp","butter, melted (for the waffle iron)"]],
  steps:[["Cook the bacon","Cook {0001} in a skillet over medium heat, turning now and then, until crisp, about 8–10 minutes. Drain on paper towels, then chop into small pieces.",540],
  ["Heat the waffle iron","Turn on your waffle iron so it's fully hot when the batter is ready.",0],
  ["Mix the dry ingredients","Whisk {0002}, {0003}, {0004}, {0005}, {0006}, and {0007} in a large bowl.",0],
  ["Mix and rest","Whisk {0008} and {0009}, pour it into the dry ingredients, and stir just until combined. Fold in {0010}, {0011}, and the bacon. Let the batter rest for 5 minutes.",300],
  ["Cook","Brush the iron with {0012}. Pour in enough batter to cover about two-thirds of the grid, close the lid, and cook until deep golden and the steam slows down, about 5–6 minutes.",330],
  ["Serve","Keep finished waffles crisp in a single layer on a rack in a 200°F oven. Serve with sour cream and hot sauce, or a drizzle of maple syrup for sweet and salty.",0]],
  lab:["sour cream","hot sauce","maple syrup"],
  notes:["Egg-free waffles need the full cook time to crisp, and the cheese needs it to brown. Opening the iron early makes them tear.","Brush the iron with melted butter instead of cooking spray, since some sprays contain sunflower or coconut oil.","The cornstarch is what keeps these crisp with all the cheese in the batter, so don't skip it.","One waffle is about 400 calories and 13 g of protein, if two is more than you want.","Make it a sandwich: fold a waffle around sliced ham or leftover chicken tenders."]},

{ id:"steak-potato-skillet", kind:"breakfast", title:"Steak & Potato Breakfast Skillet", base:4,
  yield:"4 plates", time:"40 min",
  desc:"A diner-style skillet: seared steak bites, crispy golden potatoes, peppers and onions, finished with garlic butter and smoked paprika.",
  ings:[["0001",1.5,"lb","russet potatoes, scrubbed (peeled if you like), cut into ½-inch cubes"],["0002",1,"tbsp","salt (for boiling water)"],["0003",1,"lb","boneless sirloin steak (cut into ¾-inch cubes)"],["0004",.75,"tsp","salt (for the steak)"],["0005",.5,"tsp","black pepper"],["0006",1,"tbsp","olive or canola oil (for searing)"],["0007",2,"tbsp","olive or canola oil (for the potatoes)"],["0008",1,"","bell pepper, diced"],["0009",1,"","small onion, diced"],["0010",1,"tbsp","butter"],["0011",3,"","garlic cloves, minced"],["0012",1,"tsp","smoked paprika"],["0013",.5,"tsp","salt (for seasoning)"],["0014",.5,"cup","shredded cheddar (optional)"],["0015",2,"","green onions, sliced (optional)"]],
  steps:[["Par-boil the potatoes","Bring a pot of water to a boil with {0002}. Add {0001} and cook about 4 minutes, checking early: the edges should be just soft while the centers stay firm.",240],
  ["Steam dry","Drain gently and let the potatoes steam dry in the colander for about 5 minutes. The drier they are, the crispier they get.",300],
  ["Sear the steak","While the potatoes dry, pat {0003} dry with paper towels and toss with {0004} and {0005}. Heat {0006} in a large skillet over high heat until it shimmers. Sear the steak in a single layer without moving it for 2 minutes, then turn the pieces and cook 1 minute more. Move it to a plate.",180],
  ["Crisp the potatoes","Lower the heat to medium-high and add {0007} to the same skillet. Add the potatoes in a single layer and cook without stirring until golden underneath, about 5 minutes. Flip gently with a spatula and cook another 5 minutes.",600],
  ["Add the vegetables","Add {0008} and {0009}. Cook, turning gently with the spatula now and then, until the vegetables are soft and the potatoes are crispy all over, about 5 minutes.",300],
  ["Season","Lower the heat to medium. Fold in {0010}, {0011}, {0012}, and {0013} and cook 1 minute, until the garlic smells fragrant.",60],
  ["Finish","Return the steak and its juices to the pan and toss for 1 minute to warm it through (145°F for medium). Sprinkle with {0014} if using, cover until it melts, about 1 minute, and top with {0015}.",120]],
  lab:["salsa","hot sauce","sour cream"],
  notes:["Diner skillets usually come with eggs on top. This one is finished with garlic butter instead, and it's great with salsa, hot sauce or a spoonful of sour cream.","The steak only gets a quick sear at first because it finishes cooking when it goes back in. That keeps it tender.","Dry meat and a very hot pan give the steak a brown crust. Don't crowd the pan.","Sirloin is the easiest cut. Leftover steak works too: skip the searing and fold it in at the end.","The cheese adds about 55 calories per plate."]}
);
NUTRI["bacon-cheddar-muffins"]=[220,8];
SERV["bacon-cheddar-muffins"]="1 muffin";
ICONS["bacon-cheddar-muffins"]="🧀";
PREP["bacon-cheddar-muffins"]=[true,"4–5 days",Z3,"Keep them in the fridge because of the bacon and cheese. Freeze in a bag, then warm one in the microwave for 30–45 seconds, or at 350°F for 8–10 minutes."];
NUTRI["cheddar-bacon-waffles"]=[805,25];
SERV["cheddar-bacon-waffles"]="2 waffles";
ICONS["cheddar-bacon-waffles"]="🧇";
PREP["cheddar-bacon-waffles"]=[true,P3,Z3,"Cool them on a rack, freeze in a single layer, then reheat in the toaster."];
NUTRI["steak-potato-skillet"]=[419,28];
SERV["steak-potato-skillet"]="1 plate (without cheese)";
ICONS["steak-potato-skillet"]="🥩";
PREP["steak-potato-skillet"]=[false,P3,null,"Reheat in a hot skillet just until warm so the potatoes crisp up and the steak doesn't overcook. Potatoes turn soft and watery in the freezer."];

/* added 2026-11-12: T-bone night */
RECIPES.push(
{ id:"garlic-butter-tbone", kind:"dinner", title:"Garlic-Herb Butter T-Bone with Potatoes & Green Beans", base:4,
  yield:"2 T-bones, serves 4", time:"1 hr",
  desc:"Steakhouse-style T-bones seared hard in cast iron and basted with foaming butter, garlic and thyme, with crispy roasted potatoes and green beans tossed in the pan butter.",
  ings:[["0001",2,"","T-bone steaks, about 1 inch thick (1–1¼ lb each)"],["0002",1.5,"tsp","salt (for the steaks)"],["0003",.5,"tsp","black pepper"],["0004",1.5,"lb","russet potatoes, scrubbed, cut into 1-inch chunks"],["0005",2,"tbsp","olive or canola oil (for the potatoes)"],["0006",.5,"tsp","salt (for the potatoes)"],["0007",.5,"tsp","garlic powder"],["0008",12,"oz","green beans, trimmed"],["0009",1,"tbsp","olive or canola oil (for searing)"],["0010",4,"tbsp","butter"],["0011",4,"","garlic cloves, smashed"],["0012",4,"","fresh thyme sprigs (or 1 tsp dried thyme)"],["0013",1,"tbsp","fresh parsley, chopped (optional)"]],
  steps:[["Salt the steaks","Pat {0001} dry with paper towels and season both sides with {0002} and {0003}. Let them sit on a rack for 30 minutes so the salt soaks in and the chill comes off.",1800],
  ["Roast the potatoes","Meanwhile, heat the oven to 425°F. Toss {0004} with {0005}, {0006} and {0007} on a sheet pan and roast for 20 minutes.",1200],
  ["Add the green beans","Push the potatoes to one side, add {0008} and toss them in the oil left on the pan. Roast until the potatoes are golden and the beans are blistered, about 15 minutes. Sear the steaks while they roast.",900],
  ["Sear","Heat {0009} in a large cast-iron skillet over high heat until it just starts to smoke. Sear the steaks without moving them, 3–4 minutes per side, keeping the small filet side toward the cooler edge of the pan. Then hold each steak on its fat edge with tongs for about 1 minute to render it.",480],
  ["Baste","Turn the heat to medium. Add {0010}, {0011} and {0012}. Tilt the pan and spoon the foaming butter over the steaks again and again until the strip side reads 140°F, away from the bone, about 1–2 minutes.",90],
  ["Rest and serve","Rest the steaks on a cutting board for 5 minutes. They'll rise to about 145°F. Spoon the garlic butter from the pan over the potatoes and green beans. Cut the meat off both sides of the bone, slice it across the grain and sprinkle with {0013} if using.",300]],
  notes:["A T-bone is two steaks in one: the big strip and the small, extra-tender filet. Keeping the filet toward the cooler edge of the pan stops it from overcooking.","Two T-bones feed four. Slicing the meat off the bone lets everyone get some of each side.","Like it pinker? Pull the steaks at 130°F for medium-rare.","Use plain butter and pure olive or canola oil. Some cooking sprays and \"vegetable oil\" blends contain sunflower oil.","Searing makes smoke. Turn on the fan or crack a window first."]},

{ id:"adobo-tbone", kind:"dinner", also:["world"], cuisine:"Puerto Rican", title:"Adobo T-Bone with Sazón Rice & Peppers", base:4,
  yield:"2 T-bones, serves 4", time:"1 hr",
  desc:"T-bones rubbed with adobo, garlic and lime, seared hard and sliced over golden sazón rice with charred peppers and onions.",
  ings:[["0001",2,"","T-bone steaks, about 1 inch thick (1–1¼ lb each)"],["0002",2,"tsp","adobo seasoning (for the steaks)"],["0003",.5,"tsp","dried oregano"],["0004",2,"","garlic cloves, minced (for the steaks)"],["0005",2,"tbsp","fresh lime juice"],["0006",1,"tbsp","olive or canola oil (for the steaks)"],["0007",1,"tbsp","olive or canola oil (for the rice)"],["0008",.5,"","onion, diced (for the rice)"],["0009",2,"","garlic cloves, minced (for the rice)"],["0010",1.5,"cup","long-grain white rice"],["0011",1,"","packet sazón with culantro and achiote"],["0012",1,"","chicken bouillon cube, crumbled"],["0013",2.75,"cup","water (for the rice)"],["0015",1,"tbsp","olive or canola oil (for the peppers)"],["0016",2,"","bell peppers, sliced"],["0017",1,"","onion, sliced (for the peppers)"],["0018",.25,"tsp","adobo seasoning (for the peppers)"],["0019",1,"","lime, cut into wedges"]],
  steps:[["Season the steaks","Pat {0001} dry. Rub them all over with {0002}, {0003}, {0004}, {0005} and {0006}. Let them sit for 30 minutes, or refrigerate up to 4 hours.",1800],
  ["Start the rice","Heat {0007} in a pot over medium heat. Cook {0008} until soft, about 3 minutes, then add {0009} for 30 seconds. Stir in {0010} and {0011} and toast for 1 minute.",210],
  ["Cook the rice","Add {0012} and {0013} and bring to a boil. Cover, turn the heat to low and cook for 18 minutes. Take it off the heat and let it rest, covered.",1080],
  ["Char the peppers","While the rice cooks, heat {0015} in a large cast-iron skillet over medium-high heat. Cook {0016} and {0017} with {0018}, stirring now and then, until soft and charred at the edges, about 8 minutes. Move them to a plate.",480],
  ["Sear the steaks","Wipe out the pan and turn the heat to high. Scrape the garlic bits off the steaks so they don't burn. Sear the steaks 4 minutes per side, keeping the small filet side toward the cooler edge, until the strip side reads 140°F away from the bone.",480],
  ["Rest","Rest the steaks on a cutting board for 5 minutes. They'll rise to about 145°F. Tip the peppers back into the hot pan to warm through.",300],
  ["Serve","Fluff the rice. Cut the meat off the bone and slice it across the grain. Serve over the rice with the peppers and {0019}.",0]],
  notes:["Adobo, sazón and bouillon are all salty, so there's no extra salt here. Taste the rice before adding any.","Don't marinate longer than 4 hours. The lime starts to make the meat mushy.","Use classic all-purpose adobo and the culantro y achiote sazón. Skip flavored versions that list mustard or sesame.","Like it pinker? Pull the steaks at 130°F for medium-rare.","Leftover steak, rice and peppers make a great burrito bowl the next day."]},

{ id:"chimichurri-tbone", kind:"dinner", also:["world"], cuisine:"Argentine", title:"T-Bone with Chimichurri & Charred Zucchini", base:4,
  yield:"2 T-bones, serves 4", time:"50 min",
  desc:"Simply salted T-bones seared and topped with a bright, garlicky parsley chimichurri, with charred zucchini and red onion alongside.",
  ings:[["0001",2,"","T-bone steaks, about 1 inch thick (1–1¼ lb each)"],["0002",1.5,"tsp","salt (for the steaks)"],["0003",.5,"tsp","black pepper"],["0004",1,"cup","fresh parsley, packed, finely chopped"],["0006",3,"","garlic cloves, minced"],["0007",2,"tbsp","red wine vinegar"],["0008",.5,"tsp","dried oregano"],["0009",.25,"tsp","red pepper flakes"],["0010",.5,"tsp","salt (for the chimichurri)"],["0011",.33,"cup","olive oil (for the chimichurri)"],["0012",2,"","zucchini, halved lengthwise and cut into 3-inch pieces"],["0013",1,"","red onion, cut into thick wedges through the root"],["0014",1,"tbsp","olive or canola oil (for the vegetables)"],["0015",.25,"tsp","salt (for the vegetables)"],["0016",1,"tbsp","olive or canola oil (for searing)"]],
  steps:[["Salt the steaks","Pat {0001} dry and season both sides with {0002} and {0003}. Let them sit on a rack for 30 minutes.",1800],
  ["Make the chimichurri","Meanwhile, stir {0004}, {0006}, {0007}, {0008}, {0009} and {0010} in a bowl, then stir in {0011}. Let it sit at least 20 minutes so the flavors come together.",1200],
  ["Char the vegetables","Toss {0012} and {0013} with {0014} and {0015}. Heat a large cast-iron skillet over high heat and cook them cut side down without moving until deeply charred, about 4 minutes. Turn and cook until just tender, about 2 minutes more. Move them to a platter.",360],
  ["Sear the steaks","Add {0016} to the hot pan. Sear the steaks 4 minutes per side, keeping the small filet side toward the cooler edge, until the strip side reads 140°F away from the bone.",480],
  ["Rest and serve","Rest the steaks for 5 minutes. They'll rise to about 145°F. Cut the meat off the bone, slice it across the grain and lay it next to the vegetables. Spoon the chimichurri over everything.",300]],
  notes:["Chop the herbs by hand instead of blending them. Blended chimichurri turns into a paste, and hand-chopped stays bright and loose.","On the grill: cook the vegetables and steaks over high, direct heat for about the same times.","Jarred chimichurri can be made with sunflower or \"vegetable\" oil blends. Homemade is quick and you know what's in it.","Leftover chimichurri keeps 3 days in the fridge. It's great on chicken, breakfast potatoes or rice.","Like it pinker? Pull the steaks at 130°F for medium-rare.","This is the lightest of our T-bones. Use 2 tablespoons of chimichurri per plate to save about 80 calories."]},

{ id:"haitian-tbone", kind:"dinner", also:["world"], cuisine:"Haitian", title:"Haitian Epis T-Bone with Sòs and Pikliz", base:4,
  yield:"2 T-bones, serves 4", time:"40 min + 1 hr marinating",
  desc:"T-bones marinated in epis, citrus and a pinch of cloves, seared hard, then smothered in a quick pan sòs of onions, peppers and thyme. Served with crunchy, spicy pikliz.",
  ings:[["0001",2,"","T-bone steaks, about 1 inch thick (1–1¼ lb each)"],["0002",.25,"cup","Haitian epis"],["0003",3,"tbsp","fresh orange juice"],["0004",1,"tbsp","fresh lime juice"],["0005",1,"tsp","salt"],["0006",.5,"tsp","black pepper"],["0007",.25,"tsp","ground cloves"],["0008",1,"tbsp","olive or canola oil (for searing)"],["0009",1,"tbsp","butter"],["0010",1,"","onion, sliced"],["0011",1,"","bell pepper, sliced"],["0012",1,"tbsp","tomato paste"],["0013",.5,"tsp","dried thyme"],["0014",.5,"cup","water"],["0015",1,"","habanero or Scotch bonnet pepper, left whole (optional)"],["0016",1,"cup","pikliz (for serving)"],["0017",.5,"cup","Sòs Ti Malice (for serving, optional)"]],
  steps:[["Marinate","Pat {0001} dry and poke them all over with a fork. Rub with {0002}, {0003}, {0004}, {0005}, {0006} and {0007}. Cover and refrigerate at least 1 hour, or overnight.",3600],
  ["Get ready","Take the steaks out 20 minutes before cooking. Scrape most of the marinade into a small bowl and save it, then pat the steaks dry so they brown.",1200],
  ["Sear","Heat {0008} in a large cast-iron skillet over high heat until it just starts to smoke. Sear the steaks 4 minutes per side, keeping the small filet side toward the cooler edge, until the strip side reads 140°F away from the bone. Move them to a board to rest.",480],
  ["Make the sòs","Turn the heat to medium. Melt {0009} and cook {0010} and {0011} until soft, about 4 minutes. Stir in {0012}, {0013} and the saved marinade for 1 minute. Add {0014} and {0015} if using, bring to a boil and simmer, scraping up the browned bits, until saucy, about 3–4 minutes. Fish out the hot pepper.",300],
  ["Serve","Cut the meat off the bone and slice it across the grain. Spoon the onions, peppers and sòs over the top, and serve with {0016} and {0017} if using.",0]],
  notes:["Haitian cooks marinate meat in epis and sour orange (zoranj si). Sour orange is hard to find, so orange and lime juice stand in. If you find bottled sour orange, check that it's only juice.","Use our homemade Haitian epis. Store-bought blends can contain mustard.","The saved marinade touched raw meat, so let the sòs come to a full boil and simmer the whole 3–4 minutes.","Cloves are a dried flower bud, not a nut or a berry.","Great with white rice, Mayi Moulen or bannann peze. Pikliz and Sòs Ti Malice are in Sauces & basics.","The steak rises to about 145°F as it rests. Like it pinker? Pull it at 130°F for medium-rare."]}
);
NUTRI["garlic-butter-tbone"]=[690,45];
SERV["garlic-butter-tbone"]="½ T-bone with potatoes and green beans";
ICONS["garlic-butter-tbone"]="🥩";
SUB["garlic-butter-tbone"]="Beef";
PREP["garlic-butter-tbone"]=[false,P3,null,"Best straight from the pan. Slice leftover steak thin and warm it very briefly, or use it cold in sandwiches. Re-crisp the potatoes at 425°F for 8 minutes."];
NUTRI["adobo-tbone"]=[770,46];
SERV["adobo-tbone"]="½ T-bone with rice and peppers";
ICONS["adobo-tbone"]="🥩";
SUB["adobo-tbone"]="Beef";
PREP["adobo-tbone"]=[true,P3,Z3+" (rice)","Pack sliced steak, rice and peppers together for lunches. Reheat the rice with a splash of water and add the steak for the last 30 seconds so it doesn't overcook."];
NUTRI["chimichurri-tbone"]=[640,42];
SERV["chimichurri-tbone"]="½ T-bone with vegetables and chimichurri";
ICONS["chimichurri-tbone"]="🥩";
SUB["chimichurri-tbone"]="Beef";
PREP["chimichurri-tbone"]=[false,P3,null,"Keep the chimichurri in its own jar. Eat leftover steak cold over greens with a spoonful of chimichurri, or warm it very briefly."];
NUTRI["haitian-tbone"]=[510,41];
SERV["haitian-tbone"]="½ T-bone with sòs (without rice)";
ICONS["haitian-tbone"]="🥩";
SUB["haitian-tbone"]="Beef";
PREP["haitian-tbone"]=[false,P3,null,"Marinate up to a day ahead. Store leftover steak in the sòs and warm it gently in a covered pan just until hot."];

/* added 2026-11-18: pork chop night */
RECIPES.push(
{ id:"haitian-epis-pork-chops", kind:"dinner", also:["world"], cuisine:"Haitian", title:"Haitian Epis Pork Chops with Sòs and Pikliz", base:4,
  yield:"4 chops with sòs", time:"40 min + 1 hr marinating",
  desc:"Pork chops marinated in epis and citrus, seared golden, then simmered in a quick sòs of onions, peppers and thyme, with crunchy, spicy pikliz on the side.",
  ings:[["0001",4,"","pork chops, ¾–1 inch thick (boneless or bone-in)"],["0002",.25,"cup","Haitian epis"],["0003",3,"tbsp","fresh orange juice"],["0004",1,"tbsp","fresh lime juice"],["0005",1,"tsp","salt"],["0006",.5,"tsp","black pepper"],["0007",1,"pinch","ground cloves"],["0008",1,"tbsp","olive or canola oil (for searing)"],["0009",1,"tbsp","butter"],["0010",1,"","onion, sliced"],["0011",1,"","bell pepper, sliced"],["0012",1,"tbsp","tomato paste"],["0013",.5,"tsp","dried thyme"],["0014",.75,"cup","water"],["0015",1,"","habanero or Scotch bonnet pepper, left whole (optional)"],["0016",1,"cup","pikliz (for serving)"],["0017",2,"tbsp","fresh parsley, chopped (optional)"]],
  steps:[["Marinate","Pat {0001} dry and poke them all over with a fork. Rub with {0002}, {0003}, {0004}, {0005}, {0006} and {0007}. Cover and refrigerate at least 1 hour, or overnight.",3600],
  ["Get ready","Take the chops out 15 minutes before cooking. Scrape most of the marinade into a small bowl and save it, then pat the chops dry so they brown.",900],
  ["Sear","Heat {0008} in a large skillet over medium-high heat. Sear the chops until deep golden, about 3–4 minutes per side. They don't need to be cooked through yet. Move them to a plate.",420],
  ["Make the sòs","Turn the heat to medium. Melt {0009} and cook {0010} and {0011} until soft, about 4 minutes. Stir in {0012}, {0013} and the saved marinade for 1 minute. Add {0014} and {0015} if using, and bring to a full boil, scraping up the browned bits.",300],
  ["Simmer the chops","Return the chops and their juices to the pan and spoon the sòs over them. Cover and simmer on low until the chops reach 145°F in the thickest part, about 5–8 minutes. Fish out the hot pepper.",390],
  ["Serve","Let the chops rest for 3 minutes. Spoon the onions, peppers and sòs over the top, sprinkle with {0017} if using, and serve with {0016}.",180]],
  notes:["Haitian cooks marinate pork in epis and sour orange (zoranj si). Sour orange is hard to find, so orange and lime juice stand in. If you find bottled sour orange, check that it's only juice.","Use our homemade Haitian epis. Store-bought blends can contain mustard.","The saved marinade touched raw pork, so let the sòs come to a full boil before the chops go back in.","Cloves are a dried flower bud, not a nut or a berry.","Serve with white rice or Diri ak Pwa. Bannann Peze and Sòs Ti Malice are great with it too.","Pull the chops at 145°F so they stay juicy. A little pink in the center is safe for pork."]},

{ id:"apple-cider-pork-chops", kind:"dinner", title:"Apple Cider Pork Chops with Apples & Onions", base:4,
  yield:"4 chops with apples and sauce", time:"40 min",
  desc:"Golden seared pork chops in a buttery cider pan sauce with caramelized apples, onions and thyme. The apples are peeled and cooked completely soft, and there's no Dijon.",
  ings:[["0001",4,"","pork chops, ¾–1 inch thick (boneless or bone-in)"],["0002",.75,"tsp","salt (for the chops)"],["0003",.5,"tsp","black pepper"],["0004",1,"tbsp","olive or canola oil (for searing)"],["0005",1,"tbsp","butter (for the apples)"],["0006",2,"","Pink Lady or Gala apples, peeled, cored and sliced ¼ inch thick"],["0007",1,"","onion, thinly sliced"],["0008",1,"tbsp","packed light brown sugar"],["0009",.5,"tsp","dried thyme"],["0010",1,"pinch","ground cinnamon (optional)"],["0011",2,"","garlic cloves, minced"],["0012",1,"cup","pasteurized apple cider"],["0013",.5,"cup","water (for the sauce)"],["0014",1,"","chicken bouillon cube, crumbled"],["0015",1,"tbsp","butter (to finish)"],["0016",2,"tsp","apple cider vinegar"]],
  steps:[["Season","Pat {0001} dry and season both sides with {0002} and {0003}.",0],
  ["Sear","Heat {0004} in a large skillet over medium-high heat. Sear the chops until deep golden, about 3–4 minutes per side, in 2 batches if they don't all fit. They don't need to be cooked through yet. Move them to a plate.",420],
  ["Cook the apples and onions","Turn the heat to medium. Melt {0005} in the same pan and add {0006}, {0007}, {0008}, {0009}, and {0010} if using. Cook, stirring often, until the onions are soft and the apples start to brown at the edges, about 5 minutes. Stir in {0011} for 30 seconds.",330],
  ["Simmer the sauce","Pour in {0012} and {0013}, add {0014}, and scrape up the browned bits. Bring to a boil, then simmer briskly, uncovered, until the apples are completely soft all the way through and the sauce has cooked down by about half, about 8–10 minutes.",540],
  ["Finish the chops","Turn the heat to low. Return the chops and their juices to the pan, nestle them into the apples and spoon the sauce over them. Simmer, turning once, until the chops reach 145°F in the thickest part, about 3–5 minutes.",240],
  ["Serve","Take the pan off the heat and swirl {0015} and {0016} into the sauce until glossy. Let the chops rest for 3 minutes, then serve them topped with the apples, onions and sauce.",180]],
  notes:["For birch pollen allergies, the apples are peeled and cooked completely soft, so don't stop at crisp-tender. Poke a few slices with a fork before the chops go back in. There shouldn't be any crunch left.","Use pasteurized apple cider. Heated cider is usually fine with a birch pollen allergy, since heat breaks down the trigger, but double-check tolerance the first time, the same as our Hot Spiced Apple Cider.","Apple cider vinegar is a processed, heat-treated product, not raw apple. If you'd rather avoid it, use white vinegar.","Most apple pork chop recipes stir in Dijon mustard. This one doesn't need it.","The bouillon is salty, so taste the sauce before adding more salt. For a thicker sauce, stir 1 teaspoon of cornstarch into 1 tablespoon of water and simmer it in for 1 minute.","Serve with Garlic Mashed Potatoes or our Half-and-Half Cauliflower Mash, and Garlic Butter Green Beans."]},

{ id:"bbq-pork-chops", kind:"dinner", title:"Baked BBQ Pork Chops with Potatoes & Corn", base:4,
  yield:"4 chops with potatoes and corn", time:"50 min",
  desc:"A one-pan supper: pork chops with a smoky brown sugar rub, glazed with our Sweet & Smoky BBQ Sauce and roasted with crispy potatoes and sweet corn.",
  ings:[["0001",1.25,"lb","russet or Yukon Gold potatoes, cut into 1-inch chunks"],["0002",1,"tbsp","olive or canola oil (for the potatoes)"],["0003",.5,"tsp","salt (for the potatoes)"],["0004",.5,"tsp","smoked paprika (for the potatoes)"],["0005",1.5,"cup","frozen corn kernels, thawed"],["0006",1,"tsp","olive or canola oil (for the corn)"],["0007",1,"pinch","salt (for the corn)"],["0008",4,"","pork chops, ¾–1 inch thick (boneless or bone-in)"],["0009",1,"tsp","olive or canola oil (for the chops)"],["0010",1,"tbsp","packed light brown sugar"],["0011",1,"tsp","smoked paprika (for the chops)"],["0012",.5,"tsp","garlic powder"],["0013",.5,"tsp","onion powder"],["0014",.75,"tsp","salt (for the chops)"],["0015",.5,"tsp","black pepper"],["0016",.5,"cup","Sweet & Smoky BBQ Sauce"],["0017",.25,"cup","Sweet & Smoky BBQ Sauce, extra for serving (optional)"],["0018",2,"","green onions, sliced (optional)"]],
  steps:[["Roast the potatoes","Heat the oven to 425°F. Toss {0001} with {0002}, {0003} and {0004} on a large rimmed sheet pan and spread them out, cut sides down. Roast for 20 minutes.",1200],
  ["Rub the chops","While the potatoes roast, mix {0010}, {0011}, {0012}, {0013}, {0014} and {0015} in a small bowl. Pat {0008} dry, rub them with {0009}, then press the spice mix onto both sides.",0],
  ["Add the chops and corn","Flip the potatoes and push them to the edges of the pan. Pat {0005} dry, toss it with {0006} and {0007} in an open corner, and lay the chops in the middle. Roast for 8 minutes.",480],
  ["Glaze","Brush the tops of the chops with half of {0016} and roast for 5 minutes. Thin chops may already be close to done, so check the temperature.",300],
  ["Glaze again","Brush with the rest of the sauce and roast until sticky and the chops reach 145°F in the thickest part, about 2–5 minutes more.",210],
  ["Rest and serve","Let the chops rest on the pan for 3 minutes. Sprinkle with {0018} if using, and serve with the potatoes, corn and {0017} on the side.",180]],
  notes:["Bottled BBQ sauces often contain mustard, and many use Worcestershire, which is made with anchovies. Make a batch of our Sweet & Smoky BBQ Sauce ahead. It keeps about 3 weeks in the fridge.","The sauce goes on near the end because the sugar in it burns if it bakes the whole time.","Bone-in chops take a few minutes longer than boneless. Check the temperature away from the bone.","If everything doesn't fit in a single layer, roast the corn on a second pan. A crowded pan steams the potatoes instead of crisping them.","Serve with Caramelized Apple Coleslaw or Creamy Cookout Coleslaw for a cookout-style plate."]},

{ id:"chuletas-encebolladas", kind:"dinner", also:["world"], cuisine:"Puerto Rican", title:"Chuletas Encebolladas (Adobo Pork Chops with Onions)", base:4,
  yield:"8 thin chops, serves 4", time:"40 min + 30 min marinating",
  desc:"Thin bone-in pork chops rubbed with garlic, oregano and adobo, seared golden and smothered in tangy sautéed onions and peppers, the Puerto Rican way.",
  ings:[["0001",8,"","thin-cut bone-in pork chops, about ½ inch thick (about 2 lb total)"],["0002",4,"","garlic cloves, minced"],["0003",2,"tsp","adobo seasoning (for the chops)"],["0004",1,"tsp","dried oregano"],["0005",1,"tbsp","olive oil (for the marinade)"],["0006",1,"tbsp","white vinegar (for the marinade)"],["0007",1,"tbsp","olive or canola oil (for searing)"],["0008",1,"tbsp","olive or canola oil (for the onions)"],["0009",2,"","onions, sliced into thin rings"],["0010",1,"","green bell pepper, sliced"],["0011",.25,"tsp","adobo seasoning (for the onions)"],["0012",1,"tbsp","white vinegar (for the onions)"],["0013",.25,"cup","water"],["0014",1,"","lime, cut into wedges"]],
  steps:[["Season the chops","Stir {0002}, {0003} and {0004} together in a bowl, pressing the garlic with the back of a spoon to make a rough paste, then stir in {0005} and {0006}. Rub it all over {0001}. Let them sit for 30 minutes, or refrigerate up to 4 hours.",1800],
  ["Sear","Heat {0007} in a large skillet over medium-high heat. Scrape the big bits of garlic off the chops so they don't burn. Sear the chops in batches without crowding until golden and 145°F near the bone, about 2–3 minutes per side. Move them to a plate and cover loosely with foil.",300],
  ["Cook the onions","Turn the heat to medium. Add {0008}, {0009}, {0010} and {0011}, and cook, stirring and scraping up the browned bits, until the onions are soft and golden, about 8–10 minutes.",540],
  ["Finish","Add {0012} and {0013} and let it bubble until the liquid is mostly gone, about 1–2 minutes. Return the chops and their juices to the pan and pile the onions on top to warm through for 1 minute.",150],
  ["Serve","Serve the chops topped with the onions and peppers, with {0014} for squeezing.",0]],
  notes:["Adobo is salty, so there's no extra salt here. Taste the onions before adding any.","Thicker chops work too. Sear ¾–1 inch chops about 4–5 minutes per side, until they reach 145°F.","Don't marinate longer than 4 hours. The vinegar starts to make the meat mushy.","Serve with white rice and Habichuelas Guisadas for the classic plate. Bannann Peze are great with them too. They're made just like tostones."]},

{ id:"buffalo-chicken-pizza", kind:"dinner", also:["gameday"], title:"Buffalo Chicken Pizza", base:4,
  optsLabel:"Base sauce",
  opts:[
    { id:"ranch", n:"Ranch" },
    { id:"garlic-butter", n:"Garlic butter",
      desc:"Store-bought pizza dough baked crisp with a rich garlic butter base, tender skillet-seared buffalo chicken, melty mozzarella and sharp cheddar, finished with green onions and a brush of garlic butter on the crust.",
      nutri:[765,47],
      ings:[
        ["0006",1,"tbsp","olive oil (for the chicken)"],
        ["0009",3,"tbsp","butter, melted (for the garlic butter base)"],
        ["0015",2,"","garlic cloves, minced (for the base)"],
        ["0016",1,"tbsp","fresh parsley, finely chopped (optional, or ½ tsp dried oregano)"]
      ],
      steps:{
        1:["Cook the chicken","Pat {0002} dry and toss with {0003}, {0004} and half of {0005}. Heat {0006} in a large skillet over medium-high heat and sear the chicken until browned and 165°F inside, about 5–6 minutes.",330],
        3:["Shape and brush the dough","Dust a sheet of parchment paper with {0014}. Stretch or press the dough into a 12-to-14-inch round (or a rectangle to fit your sheet pan), leaving a slightly thicker rim. Stir {0009}, {0015} and {0016} if using in a small bowl, and brush two-thirds of it over the dough and outer rim.",0],
        4:["Build the pizza","Scatter half of {0010} over the garlic butter base, pile on the buffalo chicken and any sauce from the pan, add {0012} if using, and finish with the rest of {0010} and all of {0011}.",0],
        6:["Rest and finish","Let the pizza rest for 2 minutes so the cheese sets, then brush the hot crust edge with the remaining garlic butter, scatter {0013} over the top, slice into 8 pieces and serve.",120]
      }
    }
  ],
  yield:"1 twelve-to-fourteen-inch pizza, 8 slices", time:"30 min",
  desc:"Store-bought pizza dough baked crisp with a cool egg-free ranch base, tender skillet-seared buffalo chicken, melty mozzarella and sharp cheddar, finished with green onions and a ranch drizzle.",
  ings:[["0001",1,"lb","pizza dough, store-bought (egg-free, sesame-free), at room temperature"],["0002",1,"lb","boneless skinless chicken breasts, cut into ½-inch pieces"],["0003",.5,"tsp","salt"],["0004",.25,"tsp","black pepper"],["0005",.5,"tsp","garlic powder"],["0006",1.5,"tbsp","olive oil, divided"],["0007",2,"tbsp","butter"],["0008",.33,"cup","cayenne pepper hot sauce (such as Frank's RedHot Original)"],["0009",.5,"cup","ranch-style dressing, divided"],["0010",1.5,"cup","shredded mozzarella"],["0011",.5,"cup","shredded cheddar"],["0012",.5,"","small red onion, thinly sliced (optional)"],["0013",2,"","green onions, sliced"],["0014",2,"tbsp","all-purpose flour (for dusting)"]],
  steps:[["Heat the oven","Put a sheet pan or pizza stone in the oven and heat it to 475°F so the bottom gets crisp. If {0001} is cold from the fridge, let it sit on the counter for 20–30 minutes so it stretches without snapping back.",900],
  ["Cook the chicken","Pat {0002} dry and toss with {0003}, {0004} and half of {0005}. Heat 1 tablespoon of {0006} in a large skillet over medium-high heat and sear the chicken until browned and 165°F inside, about 5–6 minutes.",330],
  ["Toss in buffalo sauce","Lower the heat to low. Add {0007}, {0008} and the rest of {0005} right into the skillet and stir until the butter melts and coats every piece in glossy buffalo sauce. Take off the heat.",60],
  ["Shape the dough","Dust a sheet of parchment paper with {0014}. Stretch or press the dough into a 12-to-14-inch round (or a rectangle to fit your sheet pan), leaving a slightly thicker rim, and brush the outer edge with the remaining {0006}.",0],
  ["Build the pizza","Spread half of {0009} in a thin, even layer over the dough, staying inside the rim. Scatter half of {0010} over the ranch, pile on the buffalo chicken and any sauce from the pan, add {0012} if using, and finish with the rest of {0010} and all of {0011}.",0],
  ["Bake","Slide the pizza on its parchment onto the hot sheet pan or stone and bake until the crust is deeply golden and the cheese is bubbling and browned in spots, about 12–14 minutes.",780],
  ["Rest and drizzle","Let the pizza rest for 2 minutes so the cheese sets, then drizzle with the rest of {0009}, scatter {0013} over the top, slice into 8 pieces and serve.",120]],
  notes:["Use the Base sauce buttons above to switch between our egg-free Ranch base and a rich Garlic butter base (which also updates the steps and shopping list).","Bottled ranch and blue cheese dressings usually contain egg. For the Ranch version, make a batch of our Ranch-Style Dressing in Sauces & basics ahead — or in a pinch, whisk ¼ cup sour cream, 2 tablespoons milk, ½ teaspoon lemon juice, ¼ teaspoon garlic powder, ¼ teaspoon dried dill and a pinch of salt.","Already have cooked or leftover shredded chicken? Skip searing — just warm the butter, hot sauce and garlic powder in a pan and toss about 2 cups of cooked chicken right in.","Check store-bought pizza dough for egg, sesame, seeds and sunflower or \"vegetable\" oil blends. Plain bakery or refrigerated dough is usually just flour, water, yeast, salt and olive oil, or use half a batch of our Pizza Night dough.","Putting half the mozzarella underneath the chicken protects the crust from turning soggy and locks the toppings to every slice.","Want it spicier? Add an extra drizzle of hot sauce or a pinch of cayenne right after it comes out of the oven. Milder? Add an extra tablespoon of butter to the buffalo sauce."]}
);
NUTRI["haitian-epis-pork-chops"]=[401,37];
SERV["haitian-epis-pork-chops"]="1 chop with sòs and pikliz (without rice)";
ICONS["haitian-epis-pork-chops"]="🌿";
SUB["haitian-epis-pork-chops"]="Pork";
PREP["haitian-epis-pork-chops"]=[true,P3,Z3,"Marinate up to a day ahead. Store leftover chops in the sòs so they stay moist, and warm them gently in a covered pan just until hot. Keep the pikliz in its own jar."];
NUTRI["apple-cider-pork-chops"]=[445,36];
SERV["apple-cider-pork-chops"]="1 chop with apples and sauce";
ICONS["apple-cider-pork-chops"]="🍎";
SUB["apple-cider-pork-chops"]="Pork";
PREP["apple-cider-pork-chops"]=[true,P3,Z3,"Store the chops in the sauce with the apples so they stay moist. Warm them gently in a covered pan with a splash of water just until hot."];
NUTRI["bbq-pork-chops"]=[552,40];
SERV["bbq-pork-chops"]="1 chop with potatoes and corn";
ICONS["bbq-pork-chops"]="🔥";
SUB["bbq-pork-chops"]="Pork";
PREP["bbq-pork-chops"]=[true,P3,Z3+" (chops)","Pack a chop with potatoes and corn for lunches. Reheat at 400°F for 8–10 minutes so the potatoes crisp up again. Potatoes turn soft and watery in the freezer, so freeze only the chops."];
NUTRI["chuletas-encebolladas"]=[395,36];
SERV["chuletas-encebolladas"]="2 thin chops with onions and peppers (without rice and beans)";
ICONS["chuletas-encebolladas"]="🧅";
SUB["chuletas-encebolladas"]="Pork";
PREP["chuletas-encebolladas"]=[false,P3,null,"Thin chops dry out fast, so warm leftovers covered with the onions and a splash of water for just a minute or two."];
NUTRI["buffalo-chicken-pizza"]=[735,48];
SERV["buffalo-chicken-pizza"]="2 slices (¼ of the pizza)";
ICONS["buffalo-chicken-pizza"]="🍕";
SUB["buffalo-chicken-pizza"]="Pizza";
PREP["buffalo-chicken-pizza"]=[false,"3–4 days",null,"Reheat leftover slices in a 400°F oven, air fryer or covered skillet for 4–5 minutes so the crust crisps back up. Keep extra ranch on the side for drizzling after reheating."];
/* our Sweet & Smoky BBQ Sauce as an ingredient (the ribs and the BBQ pork chops): one batch makes about 1½ cups.
   Without this, putting either recipe on the shopping list stopped the list from drawing. */
MAKE["sweet & smoky bbq sauce"]=[C(1.5),"recipe in Sauces & basics"];
