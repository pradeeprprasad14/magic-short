/* Magic Sorting Garden - All 15 Levels, Badges & Treasures */
(function (GG) {
  GG.BADGES = [
    { id: 'first_bloom',   icon: '🌱', title: 'First Bloom',     desc: 'Finish Level 1',                  type: 'levels_any', target: 1 },
    { id: 'star_catcher',  icon: '⭐', title: 'Star Catcher',    desc: 'Collect 15 Stars',                type: 'stars', target: 15 },
    { id: 'nature_pal',    icon: '🌻', title: 'Nature Pal',      desc: 'Beat Levels 1, 3 & 5',            type: 'specific_levels', levels: [1, 3, 5] },
    { id: 'animal_friend', icon: '🦁', title: 'Animal Friend',   desc: 'Beat Levels 2, 4 & 7',            type: 'specific_levels', levels: [2, 4, 7] },
    { id: 'brain_spark',   icon: '🎨', title: 'Shape & Color Pro', desc: 'Beat Levels 8 & 9',             type: 'specific_levels', levels: [8, 9] },
    { id: 'explorer',      icon: '🚀', title: 'Super Explorer',  desc: 'Beat Levels 10 & 11',             type: 'specific_levels', levels: [10, 11] },
    { id: 'eco_hero',      icon: '♻️', title: 'Eco Hero',        desc: 'Beat Levels 12, 13 & 14',         type: 'specific_levels', levels: [12, 13, 14] },
    { id: 'grand_master',  icon: '👑', title: 'Grand Master',    desc: 'Beat Level 15',                   type: 'specific_levels', levels: [15] }
  ];

  GG.PRAISE_PHRASES = [
    'Nice one!',
    'You got it!',
    'Way to go!',
    'Awesome job, friend!',
    'Oh, nicely done!',
    "That's a perfect match!"
  ];

  GG.LEVELS = [
    {
      id: 1,
      title: 'Fruits vs Vegetables',
      icon: '🍎',
      instruction: "Hey there! Pop the sweet fruits into the Fruits basket, and the crunchy veggies into Vegetables.",
      collectible: { id: 'col_1', icon: '🍓', name: 'Berry Charm' },
      categories: [
        { id: 'fruits',     label: 'Fruits',     icon: '🍎', color: 0xf2243c },
        { id: 'vegetables', label: 'Vegetables', icon: '🥕', color: 0x16b83c }
      ],
      items: [
        { id: 'f1', model: 'apple',      name: 'Apple',      emoji: '🍎', category: 'fruits',     hint: 'Apples are sweet and grow on trees. Try Fruits!' },
        { id: 'f2', model: 'banana',     name: 'Banana',     emoji: '🍌', category: 'fruits',     hint: 'Bananas are sweet yellow fruits. Try Fruits!' },
        { id: 'f3', model: 'orange',     name: 'Orange',     emoji: '🍊', category: 'fruits',     hint: 'Oranges are juicy and sweet. Try Fruits!' },
        { id: 'f4', model: 'strawberry', name: 'Strawberry', emoji: '🍓', category: 'fruits',     hint: 'Strawberries are yummy red fruits. Try Fruits!' },
        { id: 'v1', model: 'carrot',     name: 'Carrot',     emoji: '🥕', category: 'vegetables', hint: 'Carrots grow underground and are crunchy. Try Vegetables!' },
        { id: 'v2', model: 'broccoli',   name: 'Broccoli',   emoji: '🥦', category: 'vegetables', hint: 'Broccoli looks like a tiny green tree. Try Vegetables!' },
        { id: 'v3', model: 'corn',       name: 'Corn',       emoji: '🌽', category: 'vegetables', hint: 'Corn on the cob is a veggie. Try Vegetables!' },
        { id: 'v4', model: 'eggplant',   name: 'Eggplant',   emoji: '🍆', category: 'vegetables', hint: 'Eggplant is a shiny purple veggie. Try Vegetables!' }
      ]
    },
    {
      id: 2,
      title: 'Animals vs Birds',
      icon: '🦆',
      instruction: "Birds have wings, feathers, and beaks. Let's sort our Animal friends and Birds!",
      collectible: { id: 'col_2', icon: '🪶', name: 'Sky Feather' },
      categories: [
        { id: 'animals', label: 'Animals', icon: '🐶', color: 0xff7700 },
        { id: 'birds',   label: 'Birds',   icon: '🦜', color: 0x0095ff }
      ],
      items: [
        { id: 'a1', model: 'dog',      name: 'Dog',      emoji: '🐶', category: 'animals', hint: 'A dog has four furry legs and no wings. Try Animals!' },
        { id: 'a2', model: 'cat',      name: 'Cat',      emoji: '🐱', category: 'animals', hint: 'A cat purrs and walks on paws. Try Animals!' },
        { id: 'a3', model: 'bear',     name: 'Bear',     emoji: '🐻', category: 'animals', hint: 'A bear is big and furry. Try Animals!' },
        { id: 'a4', model: 'elephant', name: 'Elephant', emoji: '🐘', category: 'animals', hint: 'An elephant has a long trunk and big ears. Try Animals!' },
        { id: 'b1', model: 'duck',     name: 'Duck',     emoji: '🦆', category: 'birds',   hint: 'A duck has feathers, wings, and a beak. Try Birds!' },
        { id: 'b2', model: 'owl',      name: 'Owl',      emoji: '🦉', category: 'birds',   hint: 'An owl flies at night with feathered wings. Try Birds!' },
        { id: 'b3', model: 'parrot',   name: 'Parrot',   emoji: '🦜', category: 'birds',   hint: 'A parrot has colorful wings and can fly. Try Birds!' },
        { id: 'b4', model: 'chicken',  name: 'Chicken',  emoji: '🐔', category: 'birds',   hint: 'A chicken has feathers and lays eggs. Try Birds!' }
      ]
    },
    {
      id: 3,
      title: 'Flowers vs Trees',
      icon: '🌻',
      instruction: "Let's put the pretty blooms in Flowers, and the tall woody ones in Trees!",
      collectible: { id: 'col_3', icon: '🌸', name: 'Blossom Gem' },
      categories: [
        { id: 'flowers', label: 'Flowers', icon: '🌷', color: 0xff2977 },
        { id: 'trees',   label: 'Trees',   icon: '🌳', color: 0x14b040 }
      ],
      items: [
        { id: 'fl1', model: 'sunflower',  name: 'Sunflower',  emoji: '🌻', category: 'flowers', hint: 'A sunflower has big yellow petals. Try Flowers!' },
        { id: 'fl2', model: 'tulip',      name: 'Tulip',      emoji: '🌷', category: 'flowers', hint: 'A tulip is a cup-shaped spring flower. Try Flowers!' },
        { id: 'fl3', model: 'rose',       name: 'Rose',       emoji: '🌹', category: 'flowers', hint: 'A rose is a soft, sweet-smelling flower. Try Flowers!' },
        { id: 'fl4', model: 'daisy',      name: 'Daisy',      emoji: '🌼', category: 'flowers', hint: 'A daisy has white petals and a sunny center. Try Flowers!' },
        { id: 'tr1', model: 'pine_tree',  name: 'Pine Tree',  emoji: '🌲', category: 'trees',   hint: 'A pine tree is tall with a wooden trunk. Try Trees!' },
        { id: 'tr2', model: 'oak_tree',   name: 'Oak Tree',   emoji: '🌳', category: 'trees',   hint: 'An oak tree has a strong trunk and shady leaves. Try Trees!' },
        { id: 'tr3', model: 'palm_tree',  name: 'Palm Tree',  emoji: '🌴', category: 'trees',   hint: 'A palm tree grows tall by the beach. Try Trees!' },
        { id: 'tr4', model: 'apple_tree', name: 'Apple Tree', emoji: '🍏', category: 'trees',   hint: 'An apple tree has a brown trunk and grows apples. Try Trees!' }
      ]
    },
    {
      id: 4,
      title: 'Land vs Water Animals',
      icon: '🐳',
      instruction: "Who walks on land, and who swims in the water? Let's sort them out!",
      collectible: { id: 'col_4', icon: '🐚', name: 'Ocean Pearl' },
      categories: [
        { id: 'land_a',  label: 'Land Animals',  icon: '🦁', color: 0xff8c00 },
        { id: 'water_a', label: 'Water Animals', icon: '🐟', color: 0x008cff }
      ],
      items: [
        { id: 'la1', model: 'lion',     name: 'Lion',     emoji: '🦁', category: 'land_a',  hint: 'A lion runs on sunny grass on land. Try Land Animals!' },
        { id: 'la2', model: 'giraffe',  name: 'Giraffe',  emoji: '🦒', category: 'land_a',  hint: 'A giraffe walks on land and eats tall leaves. Try Land Animals!' },
        { id: 'la3', model: 'elephant', name: 'Elephant', emoji: '🐘', category: 'land_a',  hint: 'An elephant lives and walks on land. Try Land Animals!' },
        { id: 'la4', model: 'bear',     name: 'Bear',     emoji: '🐻', category: 'land_a',  hint: 'A bear walks in forests on land. Try Land Animals!' },
        { id: 'wa1', model: 'fish',     name: 'Fish',     emoji: '🐟', category: 'water_a', hint: 'A fish breathes and swims underwater. Try Water Animals!' },
        { id: 'wa2', model: 'whale',    name: 'Whale',    emoji: '🐳', category: 'water_a', hint: 'A whale swims in the deep ocean. Try Water Animals!' },
        { id: 'wa3', model: 'octopus',  name: 'Octopus',  emoji: '🐙', category: 'water_a', hint: 'An octopus swims with eight arms in the sea. Try Water Animals!' },
        { id: 'wa4', model: 'crab',     name: 'Crab',     emoji: '🦀', category: 'water_a', hint: 'A crab lives in the sea and splashy waves. Try Water Animals!' }
      ]
    },
    {
      id: 5,
      title: 'Living vs Non-Living',
      icon: '🐝',
      instruction: "Living things grow and need food and water. Let's sort Living and Non-Living!",
      collectible: { id: 'col_5', icon: '🦋', name: 'Crystal Wing' },
      categories: [
        { id: 'living',     label: 'Living',     icon: '🌿', color: 0x1abf3d },
        { id: 'non_living', label: 'Non-Living', icon: '🪨', color: 0x3b6cb8 }
      ],
      items: [
        { id: 'lv1', model: 'bee',       name: 'Bee',       emoji: '🐝', category: 'living',     hint: 'A bee flies, eats nectar, and is alive. Try Living!' },
        { id: 'lv2', model: 'frog',      name: 'Frog',      emoji: '🐸', category: 'living',     hint: 'A frog hops, grows, and eats bugs. Try Living!' },
        { id: 'lv3', model: 'tulip',     name: 'Tulip',     emoji: '🌷', category: 'living',     hint: 'Plants grow and drink water, so they are Living!' },
        { id: 'lv4', model: 'duck',      name: 'Duck',      emoji: '🦆', category: 'living',     hint: 'A duck swims, quacks, and grows. Try Living!' },
        { id: 'nl1', model: 'rock',      name: 'Rock',      emoji: '🪨', category: 'non_living', hint: 'A rock cannot grow or eat. Try Non-Living!' },
        { id: 'nl2', model: 'ball',      name: 'Ball',      emoji: '⚽', category: 'non_living', hint: 'A toy ball does not breathe or grow. Try Non-Living!' },
        { id: 'nl3', model: 'toy_block', name: 'Toy Block', emoji: '🧱', category: 'non_living', hint: 'A wooden block is a toy, not alive. Try Non-Living!' },
        { id: 'nl4', model: 'cup',       name: 'Cup',       emoji: '☕', category: 'non_living', hint: 'A cup never grows or eats. Try Non-Living!' }
      ]
    },
    {
      id: 6,
      title: 'Healthy vs Junk Food',
      icon: '🥦',
      instruction: "Healthy food helps you grow strong, and junk food is just a treat. Can you sort them?",
      collectible: { id: 'col_6', icon: '🥗', name: 'Veggie Medal' },
      categories: [
        { id: 'healthy', label: 'Healthy Food', icon: '🥕', color: 0x19bd3f },
        { id: 'junk',    label: 'Junk Food',    icon: '🍩', color: 0xff2970 }
      ],
      items: [
        { id: 'hf1', model: 'apple',    name: 'Apple',    emoji: '🍎', category: 'healthy', hint: 'Apples give you healthy vitamins. Try Healthy Food!' },
        { id: 'hf2', model: 'broccoli', name: 'Broccoli', emoji: '🥦', category: 'healthy', hint: 'Broccoli helps you grow big and strong. Try Healthy Food!' },
        { id: 'hf3', model: 'carrot',   name: 'Carrot',   emoji: '🥕', category: 'healthy', hint: 'Carrots are great for your eyes and body. Try Healthy Food!' },
        { id: 'hf4', model: 'milk',     name: 'Milk',     emoji: '🥛', category: 'healthy', hint: 'Milk makes your bones super strong. Try Healthy Food!' },
        { id: 'jf1', model: 'donut',    name: 'Donut',    emoji: '🍩', category: 'junk',    hint: 'A donut has lots of sugar. Try Junk Food!' },
        { id: 'jf2', model: 'cupcake',  name: 'Cupcake',  emoji: '🧁', category: 'junk',    hint: 'A cupcake is a sugary treat. Try Junk Food!' },
        { id: 'jf3', model: 'fries',    name: 'Fries',    emoji: '🍟', category: 'junk',    hint: 'French fries are oily fast food. Try Junk Food!' },
        { id: 'jf4', model: 'lollipop', name: 'Lollipop', emoji: '🍭', category: 'junk',    hint: 'A lollipop is pure candy sugar. Try Junk Food!' }
      ]
    },
    {
      id: 7,
      title: 'Domestic vs Wild Animals',
      icon: '🦁',
      instruction: "Domestic animals live with people. Wild animals live out in nature. Let's sort them!",
      collectible: { id: 'col_7', icon: '🐾', name: 'Golden Paw' },
      categories: [
        { id: 'domestic', label: 'Domestic', icon: '🏠', color: 0x20c73d },
        { id: 'wild',     label: 'Wild',     icon: '🌴', color: 0xff6b00 }
      ],
      items: [
        { id: 'dm1', model: 'dog',      name: 'Dog',      emoji: '🐶', category: 'domestic', hint: 'Dogs are friendly pets at home. Try Domestic!' },
        { id: 'dm2', model: 'cat',      name: 'Cat',      emoji: '🐱', category: 'domestic', hint: 'Cats live snugly in homes with us. Try Domestic!' },
        { id: 'dm3', model: 'cow',      name: 'Cow',      emoji: '🐮', category: 'domestic', hint: 'Cows live on farms with farmers. Try Domestic!' },
        { id: 'dm4', model: 'sheep',    name: 'Sheep',    emoji: '🐑', category: 'domestic', hint: 'Sheep are cared for on farms. Try Domestic!' },
        { id: 'wd1', model: 'lion',     name: 'Lion',     emoji: '🦁', category: 'wild',     hint: 'Lions roam free in the wild savanna. Try Wild!' },
        { id: 'wd2', model: 'elephant', name: 'Elephant', emoji: '🐘', category: 'wild',     hint: 'Elephants live in wild jungles and plains. Try Wild!' },
        { id: 'wd3', model: 'giraffe',  name: 'Giraffe',  emoji: '🦒', category: 'wild',     hint: 'Tall giraffes live out in the wild. Try Wild!' },
        { id: 'wd4', model: 'monkey',   name: 'Monkey',   emoji: '🐵', category: 'wild',     hint: 'Monkeys swing in wild jungle trees. Try Wild!' }
      ]
    },
    {
      id: 8,
      title: 'Shape Sorting',
      icon: '🔺',
      instruction: "Take a good look at each shape! Can you sort the Circles, Squares, and Triangles?",
      collectible: { id: 'col_8', icon: '🔷', name: 'Prism Jewel' },
      categories: [
        { id: 'circle',   label: 'Circle',   icon: '⚪', color: 0x0092ff },
        { id: 'square',   label: 'Square',   icon: '🟧', color: 0xff7700 },
        { id: 'triangle', label: 'Triangle', icon: '🔺', color: 0xff2470 }
      ],
      items: [
        { id: 'sh1', model: 'circle_disc', name: 'Round Disc',  emoji: '🔵', category: 'circle',   hint: 'This is round like a ring with no corners. Try Circle!' },
        { id: 'sh2', model: 'ball',        name: 'Round Ball',  emoji: '⚽', category: 'circle',   hint: 'A ball is completely round. Try Circle!' },
        { id: 'sh3', model: 'donut',       name: 'Round Donut', emoji: '🍩', category: 'circle',   hint: 'A donut is shaped like a round circle. Try Circle!' },
        { id: 'sh4', model: 'cube_block',  name: 'Cube Block',  emoji: '🟦', category: 'square',   hint: 'This block has four equal square sides. Try Square!' },
        { id: 'sh5', model: 'gift_box',    name: 'Gift Box',    emoji: '🎁', category: 'square',   hint: 'A gift box has square flat sides. Try Square!' },
        { id: 'sh6', model: 'dice',        name: 'Toy Dice',    emoji: '🎲', category: 'square',   hint: 'Dice have six square faces. Try Square!' },
        { id: 'sh7', model: 'pyramid',     name: 'Pyramid',     emoji: '🔺', category: 'triangle', hint: 'It has three pointy triangle sides. Try Triangle!' },
        { id: 'sh8', model: 'party_hat',   name: 'Party Hat',   emoji: '🎉', category: 'triangle', hint: 'A party hat goes up to a triangle point. Try Triangle!' },
        { id: 'sh9', model: 'pizza_slice', name: 'Pizza Slice', emoji: '🍕', category: 'triangle', hint: 'A slice of pizza looks like a triangle. Try Triangle!' }
      ]
    },
    {
      id: 9,
      title: 'Colour Sorting',
      icon: '🎨',
      instruction: "Ooh, so colourful! Match each one to Red, Blue, or Yellow.",
      collectible: { id: 'col_9', icon: '🌈', name: 'Rainbow Brush' },
      categories: [
        { id: 'red',    label: 'Red',    icon: '🔴', color: 0xf51b26 },
        { id: 'blue',   label: 'Blue',   icon: '🔵', color: 0x0077ff },
        { id: 'yellow', label: 'Yellow', icon: '🟡', color: 0xffcc00 }
      ],
      items: [
        { id: 'cr1', model: 'apple',        name: 'Red Apple',      emoji: '🍎', category: 'red',    hint: 'This apple is bright red. Try the Red basket!' },
        { id: 'cr2', model: 'strawberry',   name: 'Red Berry',      emoji: '🍓', category: 'red',    hint: 'Look at that red berry. Try the Red basket!' },
        { id: 'cr3', model: 'heart_red',    name: 'Red Heart',      emoji: '❤️', category: 'red',    hint: 'This heart is vivid red. Try the Red basket!' },
        { id: 'cb1', model: 'whale',        name: 'Blue Whale',     emoji: '🐳', category: 'blue',   hint: 'The whale is splashy blue. Try the Blue basket!' },
        { id: 'cb2', model: 'blue_balloon', name: 'Blue Balloon',   emoji: '🎈', category: 'blue',   hint: 'This balloon is sky blue. Try the Blue basket!' },
        { id: 'cb3', model: 'blue_gem',     name: 'Blue Crystal',   emoji: '💎', category: 'blue',   hint: 'This crystal sparkles blue. Try the Blue basket!' },
        { id: 'cy1', model: 'banana',       name: 'Yellow Banana',  emoji: '🍌', category: 'yellow', hint: 'This banana is sunny yellow. Try the Yellow basket!' },
        { id: 'cy2', model: 'lemon',        name: 'Yellow Lemon',   emoji: '🍋', category: 'yellow', hint: 'This lemon is bright yellow. Try the Yellow basket!' },
        { id: 'cy3', model: 'star_gold',    name: 'Yellow Star',    emoji: '⭐', category: 'yellow', hint: 'This star shines golden yellow. Try the Yellow basket!' }
      ]
    },
    {
      id: 10,
      title: 'Land, Water & Air Vehicles',
      icon: '🚀',
      instruction: "Where does each one go? Let's sort Land, Water, and Air vehicles!",
      collectible: { id: 'col_10', icon: '✈️', name: 'Cloud Wings' },
      categories: [
        { id: 'v_land',  label: 'Land',  icon: '🚗', color: 0xff7300 },
        { id: 'v_water', label: 'Water', icon: '⛵', color: 0x0090ff },
        { id: 'v_air',   label: 'Air',   icon: '✈️', color: 0x8538ff }
      ],
      items: [
        { id: 'vl1', model: 'car',              name: 'Car',       emoji: '🚗', category: 'v_land',  hint: 'A car drives on roads on land. Try Land!' },
        { id: 'vl2', model: 'bus',              name: 'Bus',       emoji: '🚌', category: 'v_land',  hint: 'A bus rolls on wheels on roads. Try Land!' },
        { id: 'vl3', model: 'train',            name: 'Train',     emoji: '🚂', category: 'v_land',  hint: 'A train rides on tracks on land. Try Land!' },
        { id: 'vw1', model: 'boat',             name: 'Sailboat',  emoji: '⛵', category: 'v_water', hint: 'A sailboat floats on water. Try Water!' },
        { id: 'vw2', model: 'submarine',        name: 'Submarine', emoji: '🤿', category: 'v_water', hint: 'A submarine dives underwater. Try Water!' },
        { id: 'vw3', model: 'ship',             name: 'Ship',      emoji: '🚢', category: 'v_water', hint: 'A big ship sails across the ocean. Try Water!' },
        { id: 'va1', model: 'airplane',         name: 'Airplane',  emoji: '✈️', category: 'v_air',   hint: 'An airplane flies high in the sky. Try Air!' },
        { id: 'va2', model: 'helicopter',       name: 'Chopper',   emoji: '🚁', category: 'v_air',   hint: 'A helicopter lifts into the air with blades. Try Air!' },
        { id: 'va3', model: 'hot_air_balloon',  name: 'Balloon',   emoji: '🎈', category: 'v_air',   hint: 'A hot air balloon floats up in the air. Try Air!' }
      ]
    },
    {
      id: 11,
      title: 'Farm Objects Sorting',
      icon: '🚜',
      instruction: "Welcome to the farm! Let's sort Farm Animals, Farm Crops, and Farm Tools.",
      collectible: { id: 'col_11', icon: '🌻', name: 'Harvest Ribbon' },
      categories: [
        { id: 'f_animals', label: 'Farm Animals', icon: '🐮', color: 0xff5926 },
        { id: 'f_crops',   label: 'Farm Crops',   icon: '🌽', color: 0x1dc73d },
        { id: 'f_tools',   label: 'Farm Tools',   icon: '🚜', color: 0x008cff }
      ],
      items: [
        { id: 'fa1', model: 'cow',          name: 'Cow',          emoji: '🐮', category: 'f_animals', hint: 'A cow gives milk on the farm. Try Farm Animals!' },
        { id: 'fa2', model: 'sheep',        name: 'Sheep',        emoji: '🐑', category: 'f_animals', hint: 'A fluffy sheep is a farm animal. Try Farm Animals!' },
        { id: 'fa3', model: 'pig',          name: 'Pig',          emoji: '🐷', category: 'f_animals', hint: 'A pink pig oinks on the farm. Try Farm Animals!' },
        { id: 'fc1', model: 'corn',         name: 'Corn',         emoji: '🌽', category: 'f_crops',   hint: 'Corn grows tall in farm fields. Try Farm Crops!' },
        { id: 'fc2', model: 'pumpkin',      name: 'Pumpkin',      emoji: '🎃', category: 'f_crops',   hint: 'Pumpkins grow on vines in the farm. Try Farm Crops!' },
        { id: 'fc3', model: 'wheat',        name: 'Wheat',        emoji: '🌾', category: 'f_crops',   hint: 'Golden wheat is a crop used to make bread. Try Farm Crops!' },
        { id: 'ft1', model: 'tractor',      name: 'Tractor',      emoji: '🚜', category: 'f_tools',   hint: 'A tractor helps farmers work the field. Try Farm Tools!' },
        { id: 'ft2', model: 'watering_can', name: 'Watering Can', emoji: '🚿', category: 'f_tools',   hint: 'Farmers use a watering can on plants. Try Farm Tools!' },
        { id: 'ft3', model: 'bucket',       name: 'Bucket',       emoji: '🪣', category: 'f_tools',   hint: 'A bucket is a handy farm tool. Try Farm Tools!' }
      ]
    },
    {
      id: 12,
      title: 'Natural vs Man-Made',
      icon: '🍃',
      instruction: "Did nature make it, or did people build it? Let's sort Natural and Man-Made!",
      collectible: { id: 'col_12', icon: '🍂', name: 'Nature Compass' },
      categories: [
        { id: 'natural',  label: 'Natural',  icon: '🌲', color: 0x17b840 },
        { id: 'man_made', label: 'Man-Made', icon: '🤖', color: 0x6142ff }
      ],
      items: [
        { id: 'nt1', model: 'rock',      name: 'Rock',      emoji: '🪨', category: 'natural',  hint: 'Rocks come straight from nature. Try Natural!' },
        { id: 'nt2', model: 'leaf',      name: 'Leaf',      emoji: '🍃', category: 'natural',  hint: 'Leaves grow naturally on trees. Try Natural!' },
        { id: 'nt3', model: 'shell',     name: 'Seashell',  emoji: '🐚', category: 'natural',  hint: 'Seashells are made by ocean creatures. Try Natural!' },
        { id: 'nt4', model: 'mushroom',  name: 'Mushroom',  emoji: '🍄', category: 'natural',  hint: 'Mushrooms grow in the forest naturally. Try Natural!' },
        { id: 'nt5', model: 'pine_tree', name: 'Pine Tree', emoji: '🌲', category: 'natural',  hint: 'Trees grow from seeds in nature. Try Natural!' },
        { id: 'mm1', model: 'car',       name: 'Car',       emoji: '🚗', category: 'man_made', hint: 'People build cars in factories. Try Man-Made!' },
        { id: 'mm2', model: 'chair',     name: 'Chair',     emoji: '🪑', category: 'man_made', hint: 'Carpenters build chairs for us. Try Man-Made!' },
        { id: 'mm3', model: 'book',      name: 'Book',      emoji: '📘', category: 'man_made', hint: 'People write and print books. Try Man-Made!' },
        { id: 'mm4', model: 'robot',     name: 'Robot',     emoji: '🤖', category: 'man_made', hint: 'Engineers invent and build robots. Try Man-Made!' },
        { id: 'mm5', model: 'cup',       name: 'Cup',       emoji: '☕', category: 'man_made', hint: 'People craft cups to hold drinks. Try Man-Made!' }
      ]
    },
    {
      id: 13,
      title: 'Day vs Night Objects',
      icon: '🌙',
      instruction: "Sunny day or sleepy night? Let's sort all the Day and Night things!",
      collectible: { id: 'col_13', icon: '🌙', name: 'Moon Locket' },
      categories: [
        { id: 'day',   label: 'Day',   icon: '☀️', color: 0xffb300 },
        { id: 'night', label: 'Night', icon: '🌙', color: 0x2f4dff }
      ],
      items: [
        { id: 'dy1', model: 'sun',        name: 'Sun',        emoji: '☀️', category: 'day',   hint: 'The bright sun shines in the daytime. Try Day!' },
        { id: 'dy2', model: 'rainbow',    name: 'Rainbow',    emoji: '🌈', category: 'day',   hint: 'Rainbows shine in the sunny daytime sky. Try Day!' },
        { id: 'dy3', model: 'sunflower',  name: 'Sunflower',  emoji: '🌻', category: 'day',   hint: 'Sunflowers turn to face the day sun. Try Day!' },
        { id: 'dy4', model: 'sunglasses', name: 'Sunglasses', emoji: '🕶️', category: 'day',   hint: 'We wear sunglasses on bright sunny days. Try Day!' },
        { id: 'dy5', model: 'kite',       name: 'Kite',       emoji: '🪁', category: 'day',   hint: 'We fly kites outside in the daytime breeze. Try Day!' },
        { id: 'ni1', model: 'moon',       name: 'Moon',       emoji: '🌙', category: 'night', hint: 'The moon glows in the dark night sky. Try Night!' },
        { id: 'ni2', model: 'star_gold',  name: 'Twinkle Star', emoji: '⭐', category: 'night', hint: 'Stars twinkle brightly at night. Try Night!' },
        { id: 'ni3', model: 'owl',        name: 'Owl',        emoji: '🦉', category: 'night', hint: 'Owls stay awake and hoot at night. Try Night!' },
        { id: 'ni4', model: 'lantern',    name: 'Lantern',    emoji: '🏮', category: 'night', hint: 'Lanterns glow to light up the dark night. Try Night!' },
        { id: 'ni5', model: 'pillow',     name: 'Pillow',     emoji: '🛏️', category: 'night', hint: 'We rest our head on a pillow at bedtime. Try Night!' }
      ]
    },
    {
      id: 14,
      title: 'Waste & Recycling',
      icon: '♻️',
      instruction: "Let's keep our Earth clean! Sort Recycle, Compost, and Trash.",
      collectible: { id: 'col_14', icon: '🌍', name: 'Earth Hero Star' },
      categories: [
        { id: 'recycle', label: 'Recycle', icon: '♻️', color: 0x0084ff },
        { id: 'compost', label: 'Compost', icon: '🌱', color: 0x1cc43d },
        { id: 'trash',   label: 'Trash',   icon: '🗑️', color: 0x5a6275 }
      ],
      items: [
        { id: 'rc1', model: 'plastic_bottle', name: 'Water Bottle', emoji: '🧴', category: 'recycle', hint: 'Clean plastic bottles can be recycled. Try Recycle!' },
        { id: 'rc2', model: 'soda_can',       name: 'Metal Can',    emoji: '🥫', category: 'recycle', hint: 'Metal cans are melted and reused. Try Recycle!' },
        { id: 'rc3', model: 'cardboard_box',  name: 'Cardboard',    emoji: '📦', category: 'recycle', hint: 'Clean cardboard goes in the blue bin. Try Recycle!' },
        { id: 'cp1', model: 'apple_core',     name: 'Apple Core',   emoji: '🍎', category: 'compost', hint: 'Food scraps turn into garden soil. Try Compost!' },
        { id: 'cp2', model: 'banana_peel',    name: 'Banana Peel',  emoji: '🍌', category: 'compost', hint: 'Banana peels break down into rich soil. Try Compost!' },
        { id: 'cp3', model: 'leaf',           name: 'Fallen Leaf',  emoji: '🍂', category: 'compost', hint: 'Leaves make wonderful compost for plants. Try Compost!' },
        { id: 'tr1', model: 'candy_wrapper',  name: 'Wrapper',      emoji: '🍬', category: 'trash',   hint: 'Shiny candy wrappers go in Trash. Try Trash!' },
        { id: 'tr2', model: 'broken_cup',     name: 'Foam Cup',     emoji: '🥤', category: 'trash',   hint: 'Foam cups cannot be recycled or composted. Try Trash!' },
        { id: 'tr3', model: 'old_sponge',     name: 'Old Sponge',   emoji: '🧽', category: 'trash',   hint: 'A worn-out sponge belongs in Trash. Try Trash!' }
      ]
    },
    {
      id: 15,
      title: 'Grand Master Challenge',
      icon: '👑',
      instruction: "Here's the big finale! Sort Food, Animals, Vehicles, and Recycling.",
      collectible: { id: 'col_15', icon: '👑', name: 'Royal Crown' },
      categories: [
        { id: 'gm_food',     label: 'Food',      icon: '🍎', color: 0xf5223c },
        { id: 'gm_animals',  label: 'Animals',   icon: '🐘', color: 0xff7b00 },
        { id: 'gm_vehicles', label: 'Vehicles',  icon: '✈️', color: 0x0092ff },
        { id: 'gm_recycle',  label: 'Recycle',   icon: '♻️', color: 0x18c443 }
      ],
      items: [
        { id: 'gm1',  model: 'apple',          name: 'Apple',        emoji: '🍎', category: 'gm_food',     hint: 'Apples are yummy food we eat. Try Food!' },
        { id: 'gm2',  model: 'carrot',         name: 'Carrot',       emoji: '🥕', category: 'gm_food',     hint: 'Carrots are crunchy veggies we eat. Try Food!' },
        { id: 'gm3',  model: 'banana',         name: 'Banana',       emoji: '🍌', category: 'gm_food',     hint: 'Bananas are sweet fruit to eat. Try Food!' },
        { id: 'gm4',  model: 'elephant',       name: 'Elephant',     emoji: '🐘', category: 'gm_animals',  hint: 'An elephant is a living creature. Try Animals!' },
        { id: 'gm5',  model: 'duck',           name: 'Duck',         emoji: '🦆', category: 'gm_animals',  hint: 'A duck is a bird animal that swims. Try Animals!' },
        { id: 'gm6',  model: 'whale',          name: 'Whale',        emoji: '🐳', category: 'gm_animals',  hint: 'A whale is a giant ocean animal. Try Animals!' },
        { id: 'gm7',  model: 'airplane',       name: 'Airplane',     emoji: '✈️', category: 'gm_vehicles', hint: 'Airplanes carry people through the sky. Try Vehicles!' },
        { id: 'gm8',  model: 'boat',           name: 'Sailboat',     emoji: '⛵', category: 'gm_vehicles', hint: 'Boats travel across the water. Try Vehicles!' },
        { id: 'gm9',  model: 'plastic_bottle', name: 'Water Bottle', emoji: '🧴', category: 'gm_recycle',  hint: 'Plastic bottles can be recycled! Try Recycle!' },
        { id: 'gm10', model: 'soda_can',       name: 'Metal Can',    emoji: '🥫', category: 'gm_recycle',  hint: 'Metal cans go in Recycle to be reused!' }
      ]
    }
  ];

  GG.getLevel = function (id) {
    return GG.LEVELS.find((l) => l.id === Number(id)) || GG.LEVELS[0];
  };
})(window.GardenGame = window.GardenGame || {});
