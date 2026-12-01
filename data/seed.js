/* Starting saves carried over from the Claude version of the recipe box (Nov 30, 2026):
   favorites, hidden recipes, pantry, safe brands, the shopping list, "made it" history, ratings and the look.
   app/standalone.js copies these into a browser only the first time that browser opens the recipe box.
   Same shape the old Claude account stored (sync.js docOf/stateOf). Pantry keys are encoded: ~20 is a space. */
window.RB_SEED = {
  me: { goal: 0, pgoal: 0, show: true, look: "winter", por: {} },
  state: {
    v: 2,
    haveInit: true,
    favs: { "creamy-garlic-chicken": true, "potato-hash": true, "shepherds-pie": true, "smothered-pork-chops": true },
    removed: { "apple-coleslaw": true, "baked-oatmeal": true, "banana-smoothie": true, "brazilian-lemonade": true, "cheesy-grits": true, "chocolate-cupcakes": true, "garlic-breadsticks": true, "overnight-oats": true },
    ratings: { "haitian-epis": "love" },
    list: {
      "celery-free-stuffing": { at: 1795264356769, serv: 8 },
      "classic-roast-turkey": { at: 1795264356769, serv: 12 },
      "cornbread-dressing": { at: 1795264356769, serv: 8 },
      "egg-free-pumpkin-pie": { at: 1795264356769, serv: 8 },
      "garlic-mashed-potatoes": { at: 1795264356769, serv: 6 },
      "holiday-apple-pie": { at: 1795264356769, serv: 8 },
      "make-ahead-turkey-gravy": { at: 1795264356769, serv: 16 },
      "sweet-potato-casserole": { at: 1795264356769, serv: 10 }
    },
    made: {
      "alton-buffalo-wings": [1791568931435], "alton-miami-mule": [1791569029128], "apple-crisp": [1791569010224],
      "bannann-peze": [1791728527629], "cheddar-bacon-waffles": [1794506594905], "creamy-garlic-chicken": [1791568946265],
      "dous-makos": [1791912185536], "garlic-butter-rice": [1791728520703], "grilled-cheese-tomato-soup": [1795463156346],
      "haitian-epis": [1794069778441], "haitian-espageti": [1795463147267], "lemon-garlic-chicken": [1791568955793],
      "lemon-squares": [1791569022189], "lemonade": [1791569025744], "mini-apple-cakes": [1791569016822],
      "mug-lava-cake": [1791569021555], "potato-breakfast-burritos": [1794186299368], "potato-hash": [1791568914064],
      "shepherds-pie": [1791741739472], "smothered-pork-chops": [1791568971473], "southern-biscuits": [1791568923804]
    },
    brandMap: {
      b01: { i: "Baked original", b: "Lays", t: 1791688561440 },
      b02: { i: "Barnum's Animal Crackers", b: "Nabisco (Mondelēz)", t: 1791580883371 },
      b03: { i: "belVita Cinnamon Brown Sugar biscuits", b: "belVita (Mondelēz)", t: 1791688547626 },
      b04: { i: "Bran Flakes", b: "Wegmans", t: 1791688547626 },
      b05: { i: "Butter Lovers microwave popcorn", b: "ACT II", t: 1791580693776 },
      b06: { i: "Cheese Puffs", b: "Brim's", t: 1791580699476 },
      b07: { i: "Chips Ahoy! Original", b: "Nabisco (Mondelēz)", t: 1791580863683 },
      b08: { i: "Cinnamon Squares", b: "Wegmans", t: 1791580946256 },
      b09: { i: "Cookies & cream", b: "Friendlys", t: 1791581150214 },
      b10: { i: "Corn Flakes", b: "Wegmans", t: 1791688547626 },
      b11: { i: "Corn Squares", b: "Wegmans", t: 1791688547626 },
      b12: { i: "Crispy Rice", b: "Wegmans", t: 1791581021661 },
      b13: { i: "Dark Chocolate Morsels", b: "Enjoy Life (Mondelēz)", t: 1791688547626 },
      b14: { i: "Diced peach’s (Strawberry)", b: "Dole", t: 1791580997544 },
      b15: { i: "Friendwich minis", b: "Friendlys", t: 1791581122210 },
      b16: { i: "Frosted Brown Sugar Cinnamon Pop-Tarts", b: "Pop-Tarts", t: 1791580697177 },
      b17: { i: "Frosted Flakes", b: "Wegmans", t: 1791580818115 },
      b18: { i: "Fruity o’s", b: "Wegmans", t: 1791580839857 },
      b19: { i: "Gushers Tropical", b: "Gushers", t: 1791580700794 },
      b20: { i: "Honey Maid Honey Graham Crackers", b: "Nabisco (Mondelēz)", t: 1791580663272 },
      b21: { i: "Lorna Doone Shortbread", b: "Nabisco (Mondelēz)", t: 1791580670456 },
      b22: { i: "No Sugar Added Applesauce pouches", b: "Mott's", t: 1791580718913 },
      b23: { i: "Oat Crisps", b: "Wegmans", t: 1791688547626 },
      b24: { i: "Oreo Original cookies", b: "Nabisco (Mondelēz)", t: 1791580656605 },
      b25: { i: "Premium Original Saltines", b: "Nabisco (Mondelēz)", t: 1791688547626 },
      b26: { i: "Ritz Original crackers", b: "Nabisco (Mondelēz)", t: 1791688547626 },
      b27: { i: "Semi-Sweet Mini Chips", b: "Enjoy Life (Mondelēz)", t: 1791688547626 },
      b28: { i: "Teddy Grahams Honey", b: "Nabisco (Mondelēz)", t: 1791580665568 },
      b29: { i: "Toasted Oats", b: "Wegmans", t: 1791688547626 },
      b30: { i: "Triscuit Original", b: "Nabisco (Mondelēz)", t: 1791688547626 },
      b31: { i: "Wheat Thins Original", b: "Nabisco (Mondelēz)", t: 1791580887806 }
    },
    pantry: Object.fromEntries([
      "Haitian~20epis", "active~20dry~20yeast", "adobo~20seasoning", "aged~20rum", "all-purpose~20flour", "angostura~20bitters",
      "apples", "baking~20powder", "baking~20soda", "bay~20leaves", "bell~20pepper", "black~20pepper", "black~20tea~20bags",
      "bouillon~20cube", "broccoli", "butter", "canned~20black~20beans", "canned~20evaporated~20milk", "canned~20peaches~20in~20juice",
      "canned~20pumpkin~20pur~C3~A9e", "canned~20sweetened~20condensed~20milk", "carrot", "cayenne~20pepper", "celery~20stalks",
      "chicken~20breast", "chicken~20wings", "chocolate~20chips", "cinnamon~20sticks", "club~20soda", "cornmeal", "cornstarch",
      "corn~20tortillas", "cream~20cheese", "dashes~20grapefruit~20bitters", "dash~20orange~20bitters",
      "dried~20oregano~20or~20Italian~20seasoning", "dried~20sage", "dried~20thyme", "dry~20vermouth", "flank~20steak",
      "flour~20tortillas", "food~20coloring", "fresh~20ginger", "frozen~20corn~20kernels", "garam~20masala", "garlic",
      "garlic~20powder", "granulated~20sugar", "grated~20Parmigiano-Reggiano", "green~20onions", "green~20plantain", "grenadine",
      "ground~20allspice", "ground~20beef", "ground~20cinnamon", "ground~20cloves", "ground~20cumin", "ground~20ginger",
      "ground~20nutmeg", "habanero~20or~20Scotch~20bonnet~20pepper", "heavy~20cream", "honey", "hot~20dogs", "hot~20sauce",
      "ketchup", "lemons", "lettuce", "light~20brown~20sugar", "limes", "long-grain~20white~20rice", "low-sodium~20chicken~20broth",
      "masa~20harina", "mild~20italian~20sausage", "milk", "mini~20marshmallows", "msg", "nonfat~20dry~20milk~20powder",
      "old-fashioned~20rolled~20oats", "olive~20or~20canola~20oil", "onion", "onion~20powder", "oranges",
      "packet~20saz~C3~B3n~20with~20achiote", "parsley", "plain~20yogurt", "popcorn~20kernels", "pure~20maple~20syrup",
      "red~20pepper~20flakes", "russet~20potatoes", "salt", "self-rising~20flour", "short~20pasta", "shredded~20cheddar",
      "shredded~20mozzarella", "simple~20syrup", "slices~20bacon", "slices~20sandwich~20bread", "smoked~20paprika", "sour~20cream",
      "soy~20sauce", "sweet~20potatoes", "taco~20shells", "tomato", "tomato~20paste", "turkey~20wings", "unsweetened~20cocoa~20powder",
      "vanilla~20extract", "vegetable~20shortening", "vodka", "white~20vinegar", "whole~20turkey"
    ].map((k) => [k, true]))
  }
};
