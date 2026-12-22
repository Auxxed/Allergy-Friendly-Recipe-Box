/* Thanksgiving: the classic dishes, made allergy-friendly, plus what the Thanksgiving planner
   (app/thanksgiving.js) needs to put them in order. Same recipe shape as data/additions.js.
   Every ingredient here was checked against ASK_RULES in data/safety.js. */

RECIPES.push(
{ id:"classic-roast-turkey", kind:"holiday", title:"Classic Roast Turkey", base:12,
  yield:"One 12–14 lb turkey, serves 10–12 with leftovers", time:"4 hr + 1–2 days dry-brining",
  desc:"The centerpiece: a whole turkey dry-brined with salt so the meat is seasoned all the way through, rubbed with garlic, sage and thyme butter, and roasted until the skin is deep golden.",
  ings:[["0001",1,"","whole turkey, 12–14 lb, thawed (natural, not self-basting or pre-brined)"],["0002",3,"tbsp","kosher salt (Diamond Crystal, or 2 tbsp Morton)"],["0003",2,"tsp","black pepper"],["0004",1,"tsp","baking powder"],["0005",8,"tbsp","butter, softened"],["0006",4,"","garlic cloves, minced"],["0007",2,"tsp","dried sage"],["0008",2,"tsp","dried thyme"],["0009",2,"","onions, quartered"],["0010",2,"","carrots, cut in chunks"],["0011",2,"","celery stalks, cut in chunks"],["0012",2,"cup","water (for the pan)"]],
  steps:[["Dry-brine","1 to 2 days ahead, take the neck and giblets out of {0001} (save the neck for gravy) and pat it very dry. Mix {0002}, {0003} and {0004} and sprinkle it all over the turkey, inside the cavity, and under the breast skin where you can reach. Set it on a rack in a pan and refrigerate uncovered.",0],
  ["Warm up","Take the turkey out of the fridge 1 hour before roasting. Set a rack in the lowest position and heat the oven to 425°F. Don't rinse the turkey; just pat off any moisture.",3600],
  ["Herb butter","Stir {0005} with {0006}, {0007} and {0008} until smooth. Loosen the breast skin with your fingers and spread half the butter underneath it, then rub the rest over the outside. Tuck the wing tips under and tie the legs together loosely.",0],
  ["Set up the pan","Scatter {0009}, {0010} and {0011} in a roasting pan, set the turkey breast side up on a rack over them, and pour in {0012}.",0],
  ["Roast hot","Roast for 30 minutes to start browning the skin.",1800],
  ["Roast low","Lower the oven to 325°F and roast until the thickest part of the breast reads 165°F and the thigh reads 170–175°F, about 2–2¾ hours more. Start checking at 2 hours. Tent the breast with foil if it browns too fast, and add a splash of water if the pan goes dry.",7200],
  ["Rest","Move the turkey to a cutting board, tent it loosely with foil and let it rest at least 30 minutes and up to an hour. It stays hot, and this is when the side dishes get the oven.",1800],
  ["Save the juices","Pour the pan juices into a measuring cup and spoon off the fat. Whisk the juices into our Make-Ahead Turkey Gravy.",0],
  ["Carve","Cut off the legs and thighs, then slice each breast half off the bone in one piece and slice it across the grain. Arrange everything on a warm platter.",0]],
  notes:["Buy about 1 lb of turkey per person, or a little more for leftovers. A 12–14 lb turkey feeds 10–12.","Thaw a frozen turkey in the fridge, allowing about 1 day for every 4–5 lb: a 12–14 lb turkey needs 3–4 days. Once thawed, it keeps 1–2 more days in the fridge.","Skip self-basting, \"enhanced\" and kosher turkeys. They're already salted, and the added solution can hide other ingredients. If that's all you can find, leave the salt out of the dry brine and read the label.","Dry-brining is just salt and time. It seasons the meat and dries the skin so it crisps. The baking powder helps the skin brown.","Roast the stuffing in its own dish, not inside the turkey. It's safer and gets crispier.","Don't rinse the turkey: it splashes germs around the sink. Wash your hands, the counter and anything raw turkey touched with hot, soapy water.","The USDA's time for an unstuffed 12–14 lb turkey at 325°F is 3–3¾ hours. Our hot start makes it a little quicker. Always go by the thermometer, not the clock.","Done early? Keep it tented with foil and a clean kitchen towel on top. It stays hot for over an hour."]},

{ id:"make-ahead-turkey-gravy", kind:"holiday", title:"Make-Ahead Turkey Gravy", base:16,
  yield:"About 4 cups (16 servings of ¼ cup)", time:"3 hr 15 min, up to 2 days ahead",
  desc:"Rich, silky gravy made from roasted turkey wings a couple of days before, so Thanksgiving Day only needs a reheat and a whisk of the turkey's pan juices.",
  ings:[["0001",3,"lb","turkey wings (or drumsticks)"],["0002",1,"","onion, quartered"],["0003",2,"","carrots, cut in chunks"],["0004",2,"","celery stalks, cut in chunks"],["0005",1,"tbsp","olive or canola oil"],["0006",10,"cup","water"],["0007",1,"","chicken bouillon cube, crumbled"],["0008",1,"tsp","dried thyme"],["0009",1,"","bay leaf"],["0010",6,"tbsp","butter"],["0011",.5,"cup","all-purpose flour"],["0012",.5,"tsp","dried sage"],["0013",.5,"tsp","black pepper"],["0014",1,"pinch","salt (to taste)"],["0015",1,"tsp","soy sauce, sesame-free, for color (optional)"]],
  steps:[["Roast the wings","Heat the oven to 425°F. Toss {0001}, {0002} and {0003} with {0005} on a sheet pan and roast until deep brown, about 45 minutes.",2700],
  ["Simmer the stock","Scrape everything into a large pot, browned bits and all (loosen them from the pan with a splash of the water). Add {0004}, {0006}, {0007}, {0008} and {0009}. Bring to a boil, then simmer gently, uncovered, for 2 hours, skimming any foam.",7200],
  ["Strain","Strain the stock and spoon off the fat. You want about 5 cups: add water if you're short, or simmer it down if you have more. Pull the meat off the wings for soup or sandwiches.",0],
  ["Make the gravy","Melt {0010} in a saucepan over medium heat. Whisk in {0011} and cook, whisking, until it smells toasty and turns light tan, about 3 minutes. Slowly whisk in the hot stock, then add {0012} and {0013}. Simmer, whisking often, until it coats a spoon, about 10 minutes.",600],
  ["Season and store","Season with {0014}, and {0015} if using. Cool, cover and refrigerate for up to 2 days, or freeze for up to 3 months.",0],
  ["On Thanksgiving","Warm the gravy over medium-low heat, whisking. Spoon the fat off the turkey's pan juices and whisk in as much of the juices as you like. Thin it with water if it gets too thick.",600]],
  notes:["Gravy packets and jarred gravy sometimes contain egg or other hidden ingredients. Homemade is safe, and making it ahead takes the last-minute rush out of dinner.","Toss the turkey's neck into the pot with the wings for even more flavor.","Lumpy? Whisk hard, or blend it smooth with a stick blender.","Leftover gravy keeps 1–2 days in the fridge. Bring it to a full boil before serving it again."]},

{ id:"green-bean-casserole", kind:"holiday", also:["veggie"], title:"Green Bean Casserole from Scratch", base:8,
  yield:"One 9×13-inch dish, about 8 servings", time:"1 hr 15 min",
  desc:"The famous one, made from scratch: tender green beans in a creamy garlic sauce under a pile of crispy fried onions. No canned soup, no mushrooms and no packaged onions.",
  ings:[["0001",2,"lb","green beans, trimmed and cut in 2-inch pieces"],["0002",1,"tbsp","salt (for the water)"],["0003",1,"","large onion, very thinly sliced (for the topping)"],["0004",.5,"cup","all-purpose flour (for the topping)"],["0005",.5,"tsp","salt (for the topping)"],["0006",1,"cup","canola oil (for frying)"],["0007",4,"tbsp","butter"],["0009",3,"","garlic cloves, minced"],["0010",.25,"cup","all-purpose flour (for the sauce)"],["0011",1,"","chicken bouillon cube, crumbled"],["0012",1.5,"cup","milk"],["0013",.5,"cup","heavy cream"],["0014",.5,"tsp","dried thyme"],["0015",.5,"tsp","black pepper"],["0016",1,"tsp","soy sauce, sesame-free (optional)"]],
  steps:[["Crisp the onions","Toss {0003} with {0004} and {0005}. Heat {0006} in a large skillet over medium-high heat until a piece of onion sizzles right away. Fry the onions in 2 or 3 batches, stirring, until deep golden, about 3–4 minutes a batch. Drain on paper towels. They crisp up more as they cool.",720],
  ["Blanch the beans","Bring a large pot of water to a boil with {0002}. Cook {0001} until bright green and just tender, about 5 minutes. Drain and rinse with cold water so they stay green.",300],
  ["Make the sauce","Melt {0007} in a large skillet over medium heat. Stir in {0009} for 30 seconds, then {0010} and {0011} for 1 minute. Slowly stir in {0012} and {0013}, then add {0014}, {0015}, and {0016} if using. Simmer until thick, about 3 minutes.",300],
  ["Assemble","Heat the oven to 400°F. Stir the beans into the sauce, spread it in a buttered 9×13-inch dish and stir in a third of the onions.",0],
  ["Bake","Bake until bubbling, about 20 minutes. Top with the rest of the onions and bake 5 minutes more.",1500]],
  notes:["The classic version uses canned cream of mushroom soup and packaged fried onions, which can be fried in sunflower or \"vegetable\" oil blends. This one makes a garlic cream sauce instead and fries its own onions.","Fry in canola oil. Many \"vegetable oil\" blends include sunflower.","Make it ahead: blanch the beans and make the sauce up to 2 days before, stir them together in the baking dish, cover and refrigerate. Fry the onions the day before and keep them airtight at room temperature. Bake from the fridge for about 30 minutes, then add the topping.","Frozen cut green beans work too. Thaw them and skip the boiling."]},

{ id:"sweet-potato-casserole", kind:"holiday", title:"Sweet Potato Casserole with Marshmallows", base:10,
  yield:"One 9×13-inch dish, about 10 servings", time:"1 hr 30 min",
  desc:"Creamy mashed sweet potatoes with brown sugar, butter and cinnamon under a toasty marshmallow top. Made without the usual eggs and pecans.",
  ings:[["0001",4,"lb","sweet potatoes (about 6 medium), scrubbed"],["0002",6,"tbsp","butter, melted"],["0003",.5,"cup","packed light brown sugar"],["0004",.5,"cup","milk"],["0005",1,"tsp","vanilla extract"],["0006",1,"tsp","ground cinnamon"],["0007",.25,"tsp","ground nutmeg"],["0008",.75,"tsp","salt"],["0009",4,"cup","mini marshmallows (egg-free)"]],
  steps:[["Roast the potatoes","Heat the oven to 400°F. Prick {0001} all over with a fork, set them on a foil-lined sheet pan and roast until very soft, about 50–60 minutes.",3300],
  ["Mash","When they're cool enough to handle, scoop the flesh into a bowl and mash it with {0002}, {0003}, {0004}, {0005}, {0006}, {0007} and {0008} until smooth.",0],
  ["Fill the dish","Spread it in a buttered 9×13-inch dish. To make it ahead, cover and refrigerate for up to 2 days.",0],
  ["Bake","Bake at 400°F until hot all the way through, about 20 minutes, or 30 minutes straight from the fridge.",1200],
  ["Toast the marshmallows","Scatter {0009} over the top and bake until puffed and golden, about 6–8 minutes. Watch closely: they go from golden to burnt fast.",420]],
  lab:["oats"],
  notes:["Most bags of marshmallows are corn syrup, sugar, gelatin and starch, but check the label. Marshmallow creme (fluff) and some specialty marshmallows are made with egg whites.","Skip the classic pecan streusel. For a crunchy top instead of marshmallows, rub together ½ cup flour, ½ cup brown sugar, ½ cup oats and 4 tablespoons of cold butter and bake it on top for 25 minutes. Check the oats label for nut warnings.","Roasting the sweet potatoes whole makes them sweeter and less watery than boiling."]},

{ id:"baked-mac-and-cheese", kind:"holiday", also:["side"], title:"Baked Mac and Cheese", base:12,
  optsLabel:"Style",
  opts:[
    { id:"classic", n:"Classic" },
    { id:"buffalo-chicken", n:"Buffalo Chicken Mac", nutriDelta:[85,12],
      desc:"Southern-style baked macaroni tossed with shredded chicken and tangy cayenne hot sauce in a sharp cheddar sauce, baked bubbling under a crunchy crumb top.",
      ings:[
        ["0015",3,"cup","cooked chicken, shredded (about 1 lb)"],
        ["0016",.5,"cup","cayenne pepper hot sauce (such as Frank's RedHot Original)"],
        ["0017",3,"","green onions, sliced"]
      ],
      steps:{
        3:["Assemble","Stir {0016} into the cheese sauce, then fold in the pasta and {0015}. Spread it in a buttered 9×13-inch dish and top with the rest of the cheddar. Toss {0013} with {0014} and scatter it over the top.",0],
        4:["Bake","Bake until bubbling at the edges and golden on top, about 20–25 minutes. Let it sit 10 minutes so it sets, scatter {0017} on top and serve.",1350]
      }
    }
  ],
  yield:"One 9×13-inch dish, about 12 side servings", time:"1 hr",
  desc:"Southern-style baked macaroni in a thick, sharp cheddar sauce with a golden, crunchy top. Rich and sliceable without the usual eggs.",
  ings:[["0001",1,"lb","elbow macaroni (dried elbows, egg-free)"],["0002",1,"tbsp","salt (for the water)"],["0003",4,"tbsp","butter"],["0004",1/3,"cup","all-purpose flour"],["0005",3,"cup","whole milk"],["0006",1,"","can evaporated milk (12 oz)"],["0007",1,"tsp","salt (for the sauce)"],["0008",.5,"tsp","black pepper"],["0009",1,"tsp","garlic powder"],["0010",.5,"tsp","paprika"],["0011",16,"oz","sharp cheddar, shredded from a block (about 4 cups)"],["0012",8,"oz","Monterey Jack, shredded (about 2 cups)"],["0013",.5,"cup","plain breadcrumbs (egg-free, sesame-free)"],["0014",2,"tbsp","butter, melted (for the topping)"]],
  steps:[["Boil the pasta","Heat the oven to 400°F. Cook {0001} in boiling water with {0002} for 2 minutes less than the package says. Drain.",420],
  ["Make the sauce","In the same pot, melt {0003} over medium heat and whisk in {0004} for 1 minute. Slowly whisk in {0005} and {0006}. Simmer, whisking, until it thickens enough to coat a spoon, about 5–7 minutes.",360],
  ["Melt in the cheese","Take the pot off the heat. Stir in {0007}, {0008}, {0009} and {0010}, then all of {0012} and three-quarters of {0011}, until smooth.",0],
  ["Assemble","Stir in the pasta. It should look very saucy; the pasta soaks it up as it bakes. Spread it in a buttered 9×13-inch dish and top with the rest of the cheddar. Toss {0013} with {0014} and scatter it over the top.",0],
  ["Bake","Bake until bubbling at the edges and golden on top, about 20–25 minutes. Let it sit 10 minutes so it sets before serving.",1350]],
  notes:["Most Southern baked mac sets the sauce with eggs. Evaporated milk and a little extra flour make it just as creamy and sliceable without them.","Shred the cheese yourself. Pre-shredded cheese has anti-caking powder that keeps it from melting smoothly.","Lots of recipes add dry mustard. We leave it out; garlic powder and paprika give it a little kick instead.","Make it ahead: assemble without the crumb topping, cover and refrigerate up to 1 day. Add the topping and bake from the fridge for about 35 minutes."]},

{ id:"brown-butter-glazed-carrots", kind:"holiday", also:["side","veggie"], title:"Brown Butter Glazed Carrots", base:6,
  yield:"About 6 side servings", time:"25 min",
  desc:"Carrots simmered until tender, then glazed in nutty brown butter and a little brown sugar, all on the stovetop so the oven stays free on the big day.",
  ings:[["0001",2,"lb","carrots, peeled and sliced ½ inch thick on an angle"],["0002",3,"tbsp","butter"],["0003",.5,"cup","water"],["0004",2,"tbsp","packed light brown sugar"],["0005",.5,"tsp","salt"],["0006",.25,"tsp","black pepper"],["0007",.5,"tsp","dried thyme"],["0008",1,"tsp","lemon juice"],["0009",1,"tbsp","fresh parsley, chopped (optional)"]],
  steps:[["Brown the butter","Melt {0002} in a large skillet over medium heat and keep cooking, swirling the pan, until it smells nutty and the bits on the bottom turn golden brown, about 3 minutes.",180],
  ["Simmer","Add {0001}, {0003}, {0004}, {0005}, {0006} and {0007}. Cover and simmer until the carrots are just tender, about 8–10 minutes.",540],
  ["Glaze","Uncover and cook, stirring, until the liquid turns into a shiny glaze that coats the carrots, about 3–5 minutes.",240],
  ["Finish","Stir in {0008}, and sprinkle with {0009} if using.",0]],
  notes:["Make it ahead: do the first two steps up to 2 days before and refrigerate the carrots in their liquid. On the day, glaze them in the pan for about 5 minutes.","Honey or pure maple syrup works in place of the brown sugar.","Carrots are generally safe (check labels for your profile), raw or cooked."]},

{ id:"holiday-apple-pie", kind:"holiday", also:["dessert"], title:"Classic Apple Pie", base:8,
  yield:"One 9-inch double-crust pie, 8 slices", time:"2 hr 30 min + 3 hr cooling",
  desc:"A tall, flaky all-butter double-crust pie packed with cinnamon apples. The filling cooks on the stove first, so every apple is completely soft and the top crust doesn't sink.",
  ings:[["0001",2.5,"cup","all-purpose flour"],["0002",1,"tbsp","granulated sugar (for the crust)"],["0003",1,"tsp","salt (for the crust)"],["0004",16,"tbsp","cold butter, cubed"],["0005",8,"tbsp","ice water"],["0006",3.5,"lb","apples (half Granny Smith and half Honeycrisp or Pink Lady), peeled and cored"],["0007",2,"tbsp","butter (for the filling)"],["0008",.5,"cup","granulated sugar (for the filling)"],["0009",.25,"cup","packed light brown sugar"],["0010",2,"tsp","ground cinnamon"],["0011",.25,"tsp","ground nutmeg"],["0012",.25,"tsp","salt (for the filling)"],["0013",1,"tbsp","lemon juice"],["0014",2,"tbsp","cornstarch"],["0015",1,"tbsp","milk or cream (for brushing)"],["0016",1,"tbsp","granulated sugar (for sprinkling)"]],
  steps:[["Make the dough","Whisk {0001}, {0002} and {0003}. Rub in {0004} with your fingers until it looks like coarse crumbs with some bigger flakes of butter. Sprinkle in {0005} a tablespoon at a time, stirring with a fork, until the dough holds together when squeezed. Divide it into two disks, wrap, and chill at least 1 hour.",3600],
  ["Peel and slice","Peel and core {0006} and slice them ¼ inch thick. Peel every apple completely.",0],
  ["Cook the filling","Melt {0007} in a large pot over medium heat. Add the apples, {0008}, {0009}, {0010}, {0011}, {0012} and {0013}. Cover and cook, stirring now and then, until the apples are completely soft but still hold their shape, about 12–15 minutes. Stir {0014} into 2 tablespoons of the juices, stir it back in and simmer 1 minute until thick. Spread the filling on a sheet pan to cool completely.",840],
  ["Fill","Heat the oven to 425°F with a rack in the lowest position and a sheet pan on it. Roll one disk into a 12-inch round and fit it into a 9-inch pie plate. Spoon in the cooled filling. Roll out the second disk, lay it over the top, trim, and crimp the edges together. Cut 4 slits in the top.",0],
  ["Bake hot","Brush the top with {0015} and sprinkle with {0016}. Bake on the hot sheet pan for 20 minutes.",1200],
  ["Bake low","Lower the oven to 375°F and bake until deep golden and bubbling through the slits, about 35–45 minutes more. Cover the edges with foil if they brown too fast.",2400],
  ["Cool","Cool on a rack for at least 3 hours so the juices set before slicing.",10800]],
  notes:["For birch pollen allergies, apples only peeled and cooked completely soft. Cooking the filling first makes sure of that, and it also stops the gap that forms under the top crust.","Most pies get an egg wash. Milk or cream with a sprinkle of sugar browns just as nicely.","Store-bought crusts work too. Check the label for egg and for sunflower or coconut oil.","Make it ahead: the dough keeps 2 days in the fridge or 3 months in the freezer. The baked pie keeps 2 days at room temperature, loosely covered.","Serve with cream you whip yourself or our No-Churn Vanilla Ice Cream. Frozen whipped topping contains coconut oil."]},

{ id:"apple-orange-relish", kind:"holiday", title:"Spiced Apple-Orange Relish", base:8,
  yield:"About 2½ cups (8 servings of ⅓ cup)", time:"40 min + chilling",
  desc:"Our stand-in for cranberry sauce: peeled apples simmered with orange, brown sugar, ginger and cinnamon until jammy, with a splash of cider vinegar for the tart bite that cuts through turkey and gravy.",
  ings:[["0001",2.5,"lb","apples (Granny Smith or Honeycrisp), peeled, cored and diced"],["0002",1,"","orange, zested and juiced"],["0003",.5,"cup","packed light brown sugar"],["0004",.25,"cup","water"],["0005",2,"tbsp","apple cider vinegar"],["0006",1,"","cinnamon stick"],["0007",1,"tsp","fresh ginger, grated"],["0008",1,"pinch","ground cloves"],["0009",1,"pinch","salt"]],
  steps:[["Simmer","Put {0001}, the zest and juice of {0002}, {0003}, {0004}, {0005}, {0006}, {0007}, {0008} and {0009} in a saucepan. Bring to a boil, then cover and simmer over medium-low heat, stirring now and then, for 15 minutes.",900],
  ["Cook it down","Uncover and keep simmering, stirring more often and mashing some of the apples against the side of the pan, until every piece is completely soft and the juices turn thick and glossy, about 10–15 minutes more.",720],
  ["Chill","Take out the cinnamon stick. Cool, then refrigerate; it thickens as it chills. Serve cold or at room temperature.",0]],
  notes:["Cranberries are berries, so they're out. This fills the same spot on the plate: sweet, tart and bright next to the turkey.","For birch pollen allergies, apples only peeled and cooked completely soft, so keep cooking until no piece has any crunch left.","It keeps a week in the fridge, so make it early in the week. It's great on turkey sandwiches the next day, too.","Cinnamon and cloves give it the warm holiday flavor without allspice, which is a dried berry."]},

{ id:"leftover-turkey-soup", kind:"dinner", also:["holiday"], title:"Leftover Turkey & Vegetable Soup", base:6,
  yield:"About 12 cups, 6 servings", time:"45 min (+ 3 hr for homemade stock)",
  desc:"The day-after soup: leftover turkey, carrots, celery, spinach and rice in a broth made from the turkey's own bones. Light, filling and a good reset after the feast.",
  ings:[["0001",1,"","turkey carcass from the roast (optional, for homemade stock)"],["0002",12,"cup","water (for the stock)"],["0003",1,"tbsp","olive or canola oil"],["0004",1,"","onion, diced"],["0005",3,"","carrots, diced"],["0006",2,"","celery stalks, diced"],["0007",3,"","garlic cloves, minced"],["0008",1,"tsp","dried thyme"],["0009",1,"","bay leaf"],["0010",8,"cup","turkey stock (homemade, or water with 3 chicken bouillon cubes)"],["0011",.75,"cup","long-grain white rice"],["0012",3,"cup","leftover turkey, chopped"],["0013",4,"cup","baby spinach"],["0014",1,"tsp","salt (to taste)"],["0015",.5,"tsp","black pepper"],["0016",1,"tbsp","lemon juice"]],
  steps:[["Make the stock (optional)","Break up {0001} so it fits in a large pot, cover it with {0002} and bring to a boil. Simmer gently, uncovered, for 3 hours, skimming the foam. Strain and spoon off the fat. You'll have about 8 cups.",10800],
  ["Cook the vegetables","Heat {0003} in a large pot over medium heat. Cook {0004}, {0005} and {0006} until softened, about 8 minutes. Stir in {0007}, {0008} and {0009} for 1 minute.",480],
  ["Simmer the rice","Add {0010} and bring to a boil. Stir in {0011}, lower the heat and simmer, partly covered, until the rice is tender, about 15–18 minutes.",1020],
  ["Add the turkey","Stir in {0012} and {0013} and simmer until the turkey is hot and the spinach wilts, about 3 minutes. Take out the bay leaf.",180],
  ["Season","Season with {0014}, {0015} and {0016}. Taste and add more salt if it needs it.",0]],
  notes:["Make the stock Thanksgiving night or the next day. Turkey leftovers keep 3–4 days in the fridge, so make the soup by Monday, or freeze the meat.","Swap the rice for dried ditalini or another small pasta if you like. Skip egg noodles.","The rice keeps soaking up broth. Add a splash of water when you reheat it.","Store-bought stock or broth: check the label, since some add other seasonings."]}
);

NUTRI["classic-roast-turkey"]=[420,48]; SERV["classic-roast-turkey"]="about 6 oz sliced turkey with skin";
NUTRI["make-ahead-turkey-gravy"]=[70,2]; SERV["make-ahead-turkey-gravy"]="¼ cup";
NUTRI["green-bean-casserole"]=[275,6]; SERV["green-bean-casserole"]="about ¾ cup";
NUTRI["sweet-potato-casserole"]=[330,3]; SERV["sweet-potato-casserole"]="about ⅔ cup";
NUTRI["baked-mac-and-cheese"]=[505,23]; SERV["baked-mac-and-cheese"]="about 1 cup";
NUTRI["brown-butter-glazed-carrots"]=[130,1]; SERV["brown-butter-glazed-carrots"]="about ⅔ cup";
NUTRI["holiday-apple-pie"]=[535,4]; SERV["holiday-apple-pie"]="1 slice (⅛ of the pie)";
NUTRI["apple-orange-relish"]=[115,0]; SERV["apple-orange-relish"]="⅓ cup";
NUTRI["leftover-turkey-soup"]=[305,26]; SERV["leftover-turkey-soup"]="2 cups";

Object.assign(ICONS,{"classic-roast-turkey":"🦃","make-ahead-turkey-gravy":"🥣","green-bean-casserole":"🫛","sweet-potato-casserole":"🍠","baked-mac-and-cheese":"🧀","brown-butter-glazed-carrots":"🥕","holiday-apple-pie":"🥧","apple-orange-relish":"🍊","leftover-turkey-soup":"🍲"});
Object.assign(COURSE_ID,{"classic-roast-turkey":"main","make-ahead-turkey-gravy":"sauce","holiday-apple-pie":"dessert","apple-orange-relish":"sauce"});
SUB["leftover-turkey-soup"]="Turkey";

PREP["classic-roast-turkey"]=[true,P3,"2–3 months (sliced)","Slice all the meat off the bone within 2 hours of dinner and refrigerate it in shallow containers. Reheat slices covered with a splash of gravy or broth so they stay moist."];
PREP["make-ahead-turkey-gravy"]=[false,"1–2 days",Z3,"Bring it to a full boil when you reheat it, and whisk in a splash of water if it's thick."];
PREP["green-bean-casserole"]=[true,P3,null,"Reheat covered at 350°F until hot, about 20 minutes, or microwave portions. The onions soften as it sits."];
PREP["sweet-potato-casserole"]=[true,P3,Z3+" (without the marshmallows)","Reheat covered at 350°F or microwave portions. If you're reheating the whole dish, add fresh marshmallows and toast them for the last few minutes."];
PREP["baked-mac-and-cheese"]=[true,P3,Z3,"Reheat portions in the microwave with a splash of milk, stirring halfway."];
PREP["brown-butter-glazed-carrots"]=[true,P3,null,"Reheat in a covered pan with a splash of water, or in the microwave."];
PREP["holiday-apple-pie"]=[false,"2 days at room temperature, 4 days in the fridge",Z3+" (baked or unbaked)","Warm slices at 350°F for about 10 minutes to re-crisp the crust."];
PREP["apple-orange-relish"]=[false,"1 week",Z3,"Serve it cold, or warm it gently."];
PREP["leftover-turkey-soup"]=[true,P3,Z3,"Freeze in portions. The rice softens a little after freezing, which is fine in soup."];

// a whole turkey has its own label check (the existing turkey breast one doesn't match it)
LABELS.push(["whole turkey",/whole turkey/i,"Choose a natural turkey. Self-basting, \"enhanced\" and kosher turkeys are pre-salted, and the added solution can hide other ingredients. If that's all you can find, read the label and skip the salt in the dry brine."]);

/* the Thanksgiving planner's menu and timing. Each dish: its group, whether it's on the menu to start with,
   jobs to do ahead ([days before Thanksgiving, what to do]), and on the day: an oven slot at 400°F while the
   turkey rests (min: minutes from the fridge; mid: [minutes in, what to do]; last: goes in last to warm; rack:
   takes a whole rack) or stovetop jobs ([minutes before dinner, what to do]). */
const TG_DISHES=[
 ["make-ahead-turkey-gravy","main",true,{ahead:[[-2,"Make the gravy (steps 1–5). It keeps 2 days in the fridge."]],stove:[[-30,"Warm the gravy over low heat, whisking."],[-15,"Whisk the turkey's pan juices into the gravy."]]}],
 ["celery-free-stuffing","side",true,{ahead:[[-2,"Cut the bread into cubes and leave them out on sheet pans to dry (or dry them in the oven, step 1)."],[-1,"Cook the onion and assemble the stuffing in its dish (steps 2–4, without baking). Cover and refrigerate."]],oven:{min:50,name:"stuffing",in:"Stuffing in, covered with foil",mid:[[30,"Uncover the stuffing"]]}}],
 ["garlic-mashed-potatoes","side",true,{ahead:[[-1,"Peel and cut the potatoes. Keep them covered in cold water in the fridge."]],stove:[[-55,"Start the potatoes boiling (step 1)."],[-25,"Drain and mash the potatoes (steps 2–5). Cover to keep warm."]]}],
 ["green-bean-casserole","side",true,{ahead:[[-2,"Blanch the beans and make the sauce (steps 2–3). Stir them together in the baking dish, cover and refrigerate."],[-1,"Fry the crispy onions (step 1). Once cool, keep them airtight at room temperature."]],oven:{min:35,name:"green bean casserole",in:"Green bean casserole in",mid:[[30,"Pile the crispy onions on the green bean casserole"]]}}],
 ["sweet-potato-casserole","side",true,{ahead:[[-2,"Roast and mash the sweet potatoes and spread them in the dish (steps 1–3). Cover and refrigerate."]],oven:{min:40,name:"sweet potato casserole",in:"Sweet potato casserole in",mid:[[32,"Marshmallows on the sweet potatoes, and watch them"]]}}],
 ["brown-sugar-sweet-potatoes","side",false,{ahead:[[-1,"Peel and cube the sweet potatoes. Keep them covered in the fridge."]],oven:{min:40,rack:true,name:"sweet potatoes",in:"Sweet potatoes in to roast, spread out on a sheet pan",mid:[[20,"Flip the sweet potatoes"]]}}],
 ["baked-mac-and-cheese","side",true,{ahead:[[-1,"Make and assemble the mac and cheese (steps 1–4) without the crumb topping. Cover and refrigerate."]],oven:{min:35,name:"mac and cheese",in:"Mac and cheese in. Add the crumb topping first"}}],
 ["brown-butter-glazed-carrots","side",true,{ahead:[[-1,"Brown the butter and simmer the carrots (steps 1–2). Refrigerate them in their liquid."]],stove:[[-20,"Glaze the carrots in the pan (steps 3–4)."]]}],
 ["apple-orange-relish","side",true,{ahead:[[-3,"Make the relish. It keeps a week in the fridge."]],stove:[[-60,"Take the relish out of the fridge."]]}],
 ["dinner-rolls","bread",true,{ahead:[[-1,"Bake the rolls, cool them and wrap them up. (Or bake them any time this month and freeze them.)"]],oven:{min:10,last:true,in:"Rolls in to warm"}}],
 ["egg-free-pumpkin-pie","dessert",true,{ahead:[[-3,"Make the pumpkin pie dough (step 1). Keep it wrapped in the fridge."],[-1,"Bake the pumpkin pie and chill it overnight (steps 2–5)."]]}],
 ["holiday-apple-pie","dessert",true,{ahead:[[-3,"Make the apple pie dough (step 1). Keep it wrapped in the fridge."],[-1,"Cook the filling, then assemble and bake the apple pie. Cool it at room temperature."]]}],
 ["pumpkin-bread","dessert",false,{ahead:[[-1,"Bake the pumpkin bread."]]}],
 ["leftover-turkey-soup","after",true,{after:[[1,"Make the stock from the turkey carcass, then the soup."]]}]
];
