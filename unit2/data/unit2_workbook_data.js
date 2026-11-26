window.UNIT2_WORKBOOK_DATA = {
  "unit": 2,
  "title": "Unit 2 Workbook: Going Shopping",
  "source_book": "10-0148-02_V2_Agglika_ST-Dimotikou_Tetradio-Ergasion.pdf",
  "teacher_key_source": "unit2/source/30_TB_unit.txt",
  "total_activities": 18,
  "activities": [
    {
      "id": "opening_page",
      "number": "Opening",
      "section": "Warm-up",
      "title": "Warm-up: Shops where we buy clothes",
      "page": 9,
      "type": "semi-open",
      "instruction": "Name some shops in your area where you can buy dresses or trousers. Where or how do you usually buy your clothes?",
      "part1": {
        "prompt": "1. Name some shops where you can buy clothes.",
        "choices": ["clothes shop", "department store", "market", "shopping mall", "boutique", "online store"],
        "model_answers": ["clothes shop", "department store", "market"]
      },
      "part2": {
        "prompt": "2. Where or how do you usually buy your clothes?",
        "languages": [
          { "language": "At the shop: try on clothes, ask for a size" },
          { "language": "Online: choose an item, check the price" }
        ]
      },
      "hints": "Tap the shop ideas in Part 1 and choose how you prefer to shop in Part 2, then write a short sentence."
    },
    {
      "id": "a1",
      "number": "A1",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 1. Shops and goods",
      "page": 9,
      "type": "closed",
      "instruction": "Match each shop from the Word Bank to its picture clue, then choose what you can buy there.",
      "word_bank": ["butcher’s", "greengrocer’s", "bakery", "clothes department", "school canteen", "grocer’s"],
      "shop_cards": [
        {
          "id": "a1_1",
          "emoji": "🥩",
          "clue": "Fresh meat counter",
          "shop_answer": "butcher’s",
          "goods_options": ["pork chops and lamb ribs", "bread and cakes", "sandwiches and drinks"],
          "goods_answer": "pork chops and lamb ribs"
        },
        {
          "id": "a1_2",
          "emoji": "🥦",
          "clue": "Fresh produce stalls",
          "shop_answer": "greengrocer’s",
          "goods_options": ["fruit and vegetables", "clothes", "pork chops and lamb ribs"],
          "goods_answer": "fruit and vegetables"
        },
        {
          "id": "a1_3",
          "emoji": "🥖",
          "clue": "Warm ovens & pastries",
          "shop_answer": "bakery",
          "goods_options": ["bread and cakes", "food and household goods", "fruit and vegetables"],
          "goods_answer": "bread and cakes"
        },
        {
          "id": "a1_4",
          "emoji": "👕",
          "clue": "T-shirts, jeans & dresses",
          "shop_answer": "clothes department",
          "goods_options": ["clothes", "bread and cakes", "sandwiches and drinks"],
          "goods_answer": "clothes"
        },
        {
          "id": "a1_5",
          "emoji": "🥪",
          "clue": "Break-time snacks at school",
          "shop_answer": "school canteen",
          "goods_options": ["sandwiches and drinks", "pork chops and lamb ribs", "clothes"],
          "goods_answer": "sandwiches and drinks"
        },
        {
          "id": "a1_6",
          "emoji": "🛒",
          "clue": "Everyday kitchen & home items",
          "shop_answer": "grocer’s",
          "goods_options": ["food and household goods", "clothes", "fruit and vegetables"],
          "goods_answer": "food and household goods"
        }
      ],
      "model_answers": [
        "Butcher’s: pork chops or lamb ribs",
        "Greengrocer’s: fruit and vegetables",
        "Bakery: bread and cakes",
        "Clothes department: clothes",
        "School canteen: sandwiches and drinks",
        "Grocer’s: food and household goods"
      ],
      "hints": "Drag or tap a shop name into each card, then pick the matching goods you can buy there."
    },
    {
      "id": "a2",
      "number": "A2",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 2. Where can you find these things?",
      "page": 10,
      "type": "closed",
      "instruction": "Match each shopping item to the place where you can find it.",
      "pairs": [
        { "left": "A watch and a bracelet", "right": "jewellery" },
        { "left": "A bunch of flowers", "right": "florist’s" },
        { "left": "A newspaper", "right": "newsagent’s" },
        { "left": "A pen and envelopes", "right": "stationer’s" },
        { "left": "Stamps", "right": "post office" }
      ],
      "hints": "Think about the root word in each shop name: florist (flowers), newsagent (news), stationer (stationery/pens)."
    },
    {
      "id": "a3",
      "number": "A3",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 3. Containers and measures",
      "page": 10,
      "type": "closed",
      "instruction": "Match the container or measure with the object. Some other combinations are possible in real life.",
      "pairs": [
        { "left": "a bar of", "right": "chocolate" },
        { "left": "a loaf of", "right": "bread" },
        { "left": "a dozen of", "right": "eggs" },
        { "left": "a can of", "right": "cider" },
        { "left": "a jar of", "right": "jam" },
        { "left": "two pounds of", "right": "mince" },
        { "left": "a bottle of", "right": "orange juice" },
        { "left": "two packets of", "right": "muffins" },
        { "left": "a carton of", "right": "milk" }
      ],
      "book_check": "The Teacher’s Book accepts a can of cider for the printed matching task. Cider is alcoholic; the school-canteen suitability decision remains separate.",
      "hints": "Remember common collocations: a loaf of bread, a dozen eggs, a jar of jam, a carton of milk."
    },
    {
      "id": "a4",
      "number": "A4",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 4. Complete with the word bank",
      "page": 10,
      "type": "closed",
      "instruction": "Complete the sentences with: mince, chops, organic, ribs, fruit, vegetables, flans, cakes.",
      "word_bank": ["mince", "chops", "organic", "ribs", "fruit", "vegetables", "flans", "cakes"],
      "gaps": [
        { "id": "a4_a", "label": "a.", "prefix": "Many people buy", "suffix": "products these days. They are good for our health.", "accepted": ["organic"], "key_answer": "organic" },
        { "id": "a4_b1", "label": "b1.", "prefix": "Riki is greedy. She wants to eat pork", "suffix": "for breakfast.", "accepted": ["chops"], "key_answer": "chops" },
        { "id": "a4_b2", "label": "b2.", "prefix": "She wants to eat lamb", "suffix": "for dinner.", "accepted": ["ribs"], "key_answer": "ribs" },
        { "id": "a4_c1", "label": "c1.", "prefix": "Jim doesn’t like fruit", "suffix": "for breakfast.", "accepted": ["flans"], "key_answer": "flans" },
        { "id": "a4_c2", "label": "c2.", "prefix": "He prefers cream", "suffix": ".", "accepted": ["cakes"], "key_answer": "cakes" },
        { "id": "a4_d", "label": "d.", "prefix": "Jane needs a pound of", "suffix": "to make meat balls.", "accepted": ["mince", "minced meat"], "key_answer": "mince" },
        { "id": "a4_e1", "label": "e.", "prefix": "If you are on a diet, eat a lot of", "suffix": "and", "accepted": ["vegetables", "fruit"], "key_answer": "vegetables", "pair_group": "a4_e" },
        { "id": "a4_e2", "label": "", "prefix": "", "suffix": ".", "accepted": ["fruit", "vegetables"], "key_answer": "fruit", "pair_group": "a4_e" }
      ],
      "book_check": "The word bank prints mince, while the Teacher’s Book key says minced meat. Both forms are accepted in this digital activity pending teacher review.",
      "hints": "Look at the word before each gap: pork ___, lamb ___, fruit ___, cream ___, a pound of ___."
    },
    {
      "id": "a5",
      "number": "A5",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 5. My favourite cake",
      "page": 11,
      "type": "open",
      "instruction": "What is your favourite kind of cake? Write the things you need to make it. Ask someone else if you are not sure.",
      "checklist": [
        { "id": "cake_name", "label": "Name the kind of cake.", "keywords": ["cake", "pie", "flan"] },
        { "id": "ingredients", "label": "List at least three ingredients.", "keywords": ["butter", "sugar", "flour", "fruit", "milk", "eggs", "pastry", "chocolate"] },
        { "id": "steps", "label": "Use a list or short sentences.", "keywords": ["need", "put", "mix", "bake", "add"] }
      ],
      "word_bank": ["butter", "sugar", "flour", "fruit", "milk", "eggs", "pastry"],
      "sentence_starters": ["My favourite kind of cake is...", "I need...", "First, I put...", "Then I mix..."],
      "model_text": "My favourite kind of cake is a fruit flan. I need pastry, fruit, sugar and butter. First, I put the pastry in a dish. Then I add the fruit and sugar. Finally, I bake the flan."
    },
    {
      "id": "a6",
      "number": "A6",
      "section": "A. Vocabulary",
      "title": "A. Vocabulary — 6. A Father’s Day T-shirt dialogue",
      "page": 11,
      "type": "closed",
      "dialogue_mode": true,
      "instruction": "Complete the dialogue between Customer (C) and Shop Assistant (A) using the speech chips below.",
      "word_bank": [
        "Here is your change.",
        "No, I don’t think so.",
        "How much is this?",
        "That’s a nice idea!",
        "What size does he take?",
        "What does he look like?",
        "I’m looking for a Father’s Day gift."
      ],
      "gaps": [
        { "id": "a6_1", "label": "1", "speaker": "C", "prefix": "", "suffix": "→ A: How about getting your father a nice T-shirt?", "accepted": ["g", "I’m looking for a Father’s Day gift."], "key_answer": "I’m looking for a Father’s Day gift." },
        { "id": "a6_2", "label": "2", "speaker": "C", "prefix": "", "suffix": "→ A: What size does he take?", "accepted": ["d", "That’s a nice idea!"], "key_answer": "That’s a nice idea!" },
        { "id": "a6_3", "label": "3", "speaker": "A", "prefix": "", "suffix": "→ C: He wears medium.", "accepted": ["e", "What size does he take?"], "key_answer": "What size does he take?" },
        { "id": "a6_4", "label": "4", "speaker": "C", "prefix": "", "suffix": "→ A: What does he look like?", "accepted": ["b", "No, I don’t think so."], "key_answer": "No, I don’t think so." },
        { "id": "a6_5", "label": "5", "speaker": "A", "prefix": "", "suffix": "→ C: He is dark with brown hair and brown eyes.", "accepted": ["f", "What does he look like?"], "key_answer": "What does he look like?" },
        { "id": "a6_6", "label": "6", "speaker": "C", "prefix": "", "suffix": "→ A: It’s 25 euros.", "accepted": ["c", "d", "How much is this?", "That’s a nice idea!"], "key_answer": "How much is this?" },
        { "id": "a6_7", "label": "7", "speaker": "A", "prefix": "", "suffix": "→ C: Here you are!", "accepted": ["a", "Here is your change."], "key_answer": "Here is your change." }
      ],
      "book_check": "The extracted Teacher’s Book key repeats d for blank 6 and does not use c. The digital check accepts both the contextual answer ('How much is this?') and the printed key pending teacher review.",
      "hints": "Read the reply after each arrow (→) carefully! For example, 'It's 25 euros' answers a question about price."
    },
    {
      "id": "a7",
      "number": "A7",
      "section": "A. Reading",
      "title": "A. Reading — 1. Steve’s e-mail from Glasgow",
      "page": 12,
      "type": "semi-open",
      "instruction": "Read Steve’s e-mail and answer the questions below.",
      "email_meta": {
        "from": "Steve <steve@glasgow-school.uk>",
        "subject": "Hi from Glasgow, Scotland!"
      },
      "letter_text": "Hi,\nMy name is Steve and I come from Glasgow, UK. Glasgow is a beautiful city in Scotland. The weather up here is rainy and cold but the people are warm and friendly. A few things about myself: I’m eleven years old; I like casual clothes; I usually wear jeans and dark T-shirts. I think these clothes suit me best. What do I look like? Well, I’m quite tall with big green eyes and fair, curly hair. The first thing people notice on me is my double chin and charming smile. I’m attaching a photo. Open it!\nWhat do you look like? Send me an e-mail. I’d like to know!\nBest regards,\nSteve",
      "questions": [
        { "id": "a7_a", "question": "Where does Steve come from?", "key_facts": ["Glasgow", "UK", "Scotland"], "model_answer": "He comes from Glasgow, UK." },
        { "id": "a7_b", "question": "What is the weather like in his hometown?", "key_facts": ["rainy", "cold"], "model_answer": "It is rainy and cold." },
        { "id": "a7_c", "question": "Which clothes suit him best?", "key_facts": ["casual", "jeans", "dark T-shirts"], "model_answer": "Casual clothes, especially jeans and dark T-shirts, suit him best." },
        { "id": "a7_d", "question": "What does he look like?", "key_facts": ["tall", "green eyes", "curly hair", "fair"], "model_answer": "He is quite tall with big green eyes and fair, curly hair." }
      ],
      "book_check": "The Teacher’s Book key says rather tall and dark bright T-shirts, while the printed e-mail says quite tall and dark T-shirts. The activity keeps the printed e-mail and records the key mismatch.",
      "hints": "Scan Steve's e-mail for key words: Glasgow/Scotland, rainy/cold, casual/jeans/dark T-shirts, tall/green eyes/fair, curly hair."
    },
    {
      "id": "b1",
      "number": "B1",
      "section": "B. Grammar",
      "title": "B. Grammar — 1. a, some and any",
      "page": 13,
      "type": "closed",
      "tense": "Quantifiers: a / some / any",
      "instruction": "Complete the dialogue with a, some and any. Tap or drag chips from the Word Bank!",
      "word_bank": ["a", "some", "any"],
      "gaps": [
        { "id": "b1_1", "label": "1", "prefix": "Well, we haven’t got", "suffix": "bread or butter.", "accepted": ["any"], "key_answer": "any" },
        { "id": "b1_2", "label": "2", "prefix": "I’ll get", "suffix": "bread.", "accepted": ["some"], "key_answer": "some" },
        { "id": "b1_3", "label": "3", "prefix": "and", "suffix": "butter.", "accepted": ["some", "any"], "key_answer": "some" },
        { "id": "b1_4", "label": "4", "prefix": "Do we have", "suffix": "milk?", "accepted": ["any", "some"], "key_answer": "any" },
        { "id": "b1_5", "label": "5", "prefix": "Yes... we have", "suffix": ".", "accepted": ["some"], "key_answer": "some" },
        { "id": "b1_6", "label": "6", "prefix": "but we want to make", "suffix": "cake.", "accepted": ["a"], "key_answer": "a" },
        { "id": "b1_7", "label": "7", "prefix": "So buy", "suffix": "carton.", "accepted": ["a"], "key_answer": "a" },
        { "id": "b1_8", "label": "8", "prefix": "Can I buy", "suffix": "bottle of orange juice too?", "accepted": ["a"], "key_answer": "a" }
      ],
      "book_check": "The extracted Teacher’s Book sequence appears to conflict with the grammatical context for blanks 3 and 4. The check accepts the extracted key forms and the contextually correct forms pending teacher review.",
      "hints": "Use 'a' before a singular countable noun (cake, carton, bottle), 'some' in affirmative sentences, and 'any' in negatives and questions."
    },
    {
      "id": "b2",
      "number": "B2",
      "section": "B. Grammar",
      "title": "B. Grammar — 2. how much and how many",
      "page": 13,
      "type": "closed",
      "tense": "Quantifiers: How much / How many",
      "instruction": "Complete the dialogue using How much and How many.",
      "word_bank": ["How much", "How many"],
      "gaps": [
        { "id": "b2_1", "label": "1", "prefix": "", "suffix": "does a packet of sugar cost?", "accepted": ["How much"], "key_answer": "How much" },
        { "id": "b2_2", "label": "2", "prefix": "", "suffix": "packets do you need?", "accepted": ["How many"], "key_answer": "How many" },
        { "id": "b2_3", "label": "3", "prefix": "", "suffix": "eggs do you want?", "accepted": ["How many"], "key_answer": "How many" },
        { "id": "b2_4", "label": "4", "prefix": "", "suffix": "bread?", "accepted": ["How much"], "key_answer": "How much" }
      ],
      "hints": "Use 'How much' for prices and uncountable nouns (bread, sugar); use 'How many' for plural countable nouns (packets, eggs)."
    },
    {
      "id": "b3",
      "number": "B3",
      "section": "B. Grammar",
      "title": "B. Grammar — 3. In the fridge",
      "page": 13,
      "type": "closed",
      "tense": "there is / there are + some / any",
      "instruction": "Complete the conversation about the food in the fridge using the phrase chips below.",
      "word_bank": ["there is some", "there are some", "there isn’t any", "there aren’t any"],
      "gaps": [
        { "id": "b3_1", "label": "1", "prefix": "Yes,", "suffix": "bread in the fridge.", "accepted": ["there is some"], "key_answer": "there is some" },
        { "id": "b3_2", "label": "2", "prefix": "No,", "suffix": "sausages, but we can make an omelette.", "accepted": ["there aren’t any", "there are not any"], "key_answer": "there aren’t any" },
        { "id": "b3_3", "label": "3", "prefix": "Yes, of course", "suffix": "butter.", "accepted": ["there is some"], "key_answer": "there is some" },
        { "id": "b3_4", "label": "4", "prefix": "No,", "suffix": "Coca-Cola, but we have orange juice.", "accepted": ["there isn’t any", "there is not any"], "key_answer": "there isn’t any" },
        { "id": "b3_5", "label": "5", "prefix": "No,", "suffix": "doughnuts, but", "accepted": ["there aren’t any", "there are not any"], "key_answer": "there aren’t any" },
        { "id": "b3_6", "label": "", "prefix": "", "suffix": "ice-cream.", "accepted": ["there is some"], "key_answer": "there is some" }
      ],
      "hints": "Uncountable nouns (bread, butter, Coca-Cola, ice-cream) use 'there is some' / 'there isn’t any'. Plural nouns (sausages, doughnuts) use 'there aren’t any'."
    },
    {
      "id": "b4",
      "number": "B4",
      "section": "B. Grammar",
      "title": "B. Grammar — 4. Choose the correct answer",
      "page": 14,
      "type": "closed",
      "tense": "Quantifiers & Containers",
      "instruction": "Choose the correct answer for each sentence.",
      "items": [
        { "id": "b4_1", "context": "There is _____ bread on the table.", "options": ["a", "an", "a loaf of"], "key_answer": "a loaf of" },
        { "id": "b4_2", "context": "We haven’t got _____ butter in the fridge.", "options": ["a", "some", "any"], "key_answer": "any" },
        { "id": "b4_3", "context": "_____ orange juice have we got?", "options": ["how", "how much", "how many"], "key_answer": "how much" },
        { "id": "b4_4", "context": "We need _____ egg for this cake.", "options": ["much", "many", "an"], "key_answer": "an" },
        { "id": "b4_5", "context": "Mary has got _____ money in her pocket.", "options": ["a", "some", "an"], "key_answer": "some" },
        { "id": "b4_6", "context": "Terry wants to buy _____ beer for his father.", "options": ["two bottles of", "many", "a packet of"], "key_answer": "two bottles of" },
        { "id": "b4_7", "context": "I haven’t got _____ money today.", "options": ["some", "much", "many"], "key_answer": "much" },
        { "id": "b4_8", "context": "Susan drinks _____ orange juice.", "options": ["much", "many", "a lot of"], "key_answer": "a lot of" },
        { "id": "b4_9", "context": "There is _____ sugar in the pot. Let’s buy some.", "options": ["few", "little", "any"], "key_answer": "little" },
        { "id": "b4_10", "context": "There aren’t _____ eggs left. How are we going to make the omelette?", "options": ["many", "much", "few"], "key_answer": "many" }
      ],
      "book_check": "The printed B4 item 6 uses beer. The app preserves the book exercise but keeps the age-suitability question for teacher review.",
      "hints": "Check whether the noun is countable singular (a/an), countable plural (many/few), or uncountable (much/little/a loaf of/some/any)."
    },
    {
      "id": "b5",
      "number": "B5",
      "section": "B. Grammar",
      "title": "B. Grammar — 5. Restaurant order",
      "page": 14,
      "type": "open",
      "instruction": "You and your friend are in a restaurant. Order something to eat and to drink. Use a, some, a bottle of, etc.",
      "checklist": [
        { "id": "food", "label": "Order food.", "keywords": ["would like", "some", "a", "sandwich", "rice", "salad", "pizza"] },
        { "id": "drink", "label": "Order a drink.", "keywords": ["bottle", "glass", "water", "juice", "milk"] },
        { "id": "politeness", "label": "Use a polite restaurant expression.", "keywords": ["please", "thank", "can we have", "would like"] }
      ],
      "word_bank": ["a sandwich", "some rice", "a bottle of water", "a glass of juice", "please"],
      "sentence_starters": ["I would like...", "My friend would like...", "Can we have...?", "Here is our order."],
      "model_text": "Waiter: What would you like to eat? Pupil: I would like a sandwich, please. My friend would like some rice. Can we have a bottle of water, please? Waiter: Of course."
    },
    {
      "id": "b6",
      "number": "B6",
      "section": "B. Grammar",
      "title": "B. Grammar — 6. Is your diet healthy?",
      "page": 15,
      "type": "open",
      "instruction": "Complete the survey about how much or many of these foods you eat each week. Then say whether you have a healthy diet and why.",
      "survey_options": ["not any", "not much / not many", "some", "a lot"],
      "survey_items": [
        { "id": "meat", "label": "Meat", "emoji": "🥩" },
        { "id": "fish", "label": "Fish", "emoji": "🐟" },
        { "id": "vegetables", "label": "Vegetables", "emoji": "🥦" },
        { "id": "fruit", "label": "Fruit", "emoji": "🍎" },
        { "id": "dairy", "label": "Dairy products", "emoji": "🧀" },
        { "id": "sweets", "label": "Sweets", "emoji": "🍬" }
      ],
      "checklist": [
        { "id": "foods", "label": "Mention foods from the survey.", "keywords": ["meat", "fish", "vegetables", "fruit", "dairy", "sweets"] },
        { "id": "quantities", "label": "Use not any, not much, not many, some or a lot.", "keywords": ["not any", "not much", "not many", "some", "a lot"] },
        { "id": "reason", "label": "Give a reason for your answer.", "keywords": ["because", "so", "healthy", "fruit", "vegetables"] }
      ],
      "word_bank": ["not any", "not much", "not many", "some", "a lot", "healthy diet", "because"],
      "sentence_starters": ["I eat...", "I do not eat...", "I have a healthy diet because...", "I do not have a healthy diet because..."],
      "model_text": "I eat some fruit and vegetables every day. I do not eat many sweets. I have a healthy diet because I choose fruit, vegetables and dairy products."
    },
    {
      "id": "b7",
      "number": "B7",
      "section": "B. Grammar",
      "title": "B. Grammar — 7. Paul’s shopping mistakes",
      "page": 15,
      "type": "closed",
      "tense": "Quantifiers: much / many / a lot of / some / any",
      "instruction": "Correct the quantity word in each sentence. Pick the right replacement for each sentence below.",
      "items": [
        { "id": "b7_1", "context": "Example: I want to spend [much] time looking around.", "options": ["much", "a lot of"], "key_answer": "a lot of" },
        { "id": "b7_2", "context": "I don’t eat [many] frozen food.", "options": ["many", "much"], "key_answer": "much" },
        { "id": "b7_3", "context": "I usually buy [many] different vegetables.", "options": ["many", "a lot of"], "key_answer": "a lot of" },
        { "id": "b7_4", "context": "I prefer [much] apples.", "options": ["much", "many"], "key_answer": "many" },
        { "id": "b7_5", "context": "I don’t eat [many] meat.", "options": ["many", "much"], "key_answer": "much" },
        { "id": "b7_6", "context": "I always buy [any] fish.", "options": ["any", "some"], "key_answer": "some" }
      ],
      "hints": "Use 'much' with uncountable nouns in negatives (frozen food, meat), 'many' with countable plurals (apples), and 'a lot of' or 'some' in affirmative sentences."
    },
    {
      "id": "b8",
      "number": "B8",
      "section": "B. Speaking",
      "title": "B. Speaking — Persuading a friend",
      "page": 16,
      "type": "open",
      "instruction": "At a clothes shop, persuade your friend that the T-shirt is not a good choice. Use it doesn’t fit, it doesn’t match, the sleeves are short/long, and it doesn’t suit you.",
      "checklist": [
        { "id": "fit", "label": "Give a reason about fit or sleeves.", "keywords": ["fit", "sleeves", "short", "long"] },
        { "id": "match", "label": "Give a reason about matching or colour.", "keywords": ["match", "colour", "color", "shoes", "suit"] },
        { "id": "dialogue", "label": "Write a friendly dialogue.", "keywords": ["don't", "try", "look", "choose", "why"] }
      ],
      "word_bank": ["it doesn’t fit", "it doesn’t match", "the sleeves are short", "the sleeves are long", "it doesn’t suit you", "try another one"],
      "sentence_starters": ["I don’t think this one is right.", "It doesn’t fit you.", "The sleeves are...", "Why don’t you try...?", "This one matches..."],
      "model_text": "Friend: I like this blue T-shirt. You: But it is too tight. It doesn’t fit you, and the sleeves are too short. This colour doesn’t match your shoes. Why don’t you try the green one? It suits you better."
    },
    {
      "id": "c",
      "number": "C",
      "section": "C. Mediation",
      "title": "C. Mediation — Signs in a supermarket",
      "page": 16,
      "type": "open",
      "instruction": "Explain five Greek supermarket signs to a friend from Australia, then write a shopping list.",
      "sign_cards": [
        { "num": "1", "icon": "🥐", "topic": "Bakery sign", "cue": "Freshly made pastries" },
        { "num": "2", "icon": "🎁", "topic": "1 + 1 Deal", "cue": "Buy one, get one free" },
        { "num": "3", "icon": "🏷️", "topic": "Sports offer", "cue": "Tracksuits at half price" },
        { "num": "4", "icon": "💳", "topic": "Checkout sign", "cue": "Credit cards accepted" },
        { "num": "5", "icon": "⭐", "topic": "Daily promo", "cue": "Special offers today" }
      ],
      "book_check": "The extracted Greek sign layout and OCR are incomplete. The digital activity presents the source signs as a mediation prompt and labels the answer meaning for teacher review; it does not invent missing sign text.",
      "checklist": [
        { "id": "pastries", "label": "Explain the sign about pastries.", "keywords": ["pastries", "freshly", "made"] },
        { "id": "offer", "label": "Explain buy one, get one free.", "keywords": ["buy", "one", "free"] },
        { "id": "track_suit", "label": "Explain the half-price sports offer.", "keywords": ["tracksuit", "half", "price"] },
        { "id": "credit_card", "label": "Explain the payment sign.", "keywords": ["accept", "credit", "cards"] },
        { "id": "offers", "label": "Explain the general offer sign.", "keywords": ["offers", "today"] }
      ],
      "word_bank": ["freshly made pastries", "buy one, get one free", "half price", "credit cards", "special offers", "shopping list"],
      "sentence_starters": ["The first sign says...", "The second sign means...", "This means...", "I can buy...", "For the list, I need..."],
      "model_text": "The first sign says that the pastries are freshly made. The second sign means buy one and get one free. The third sign says that tracksuits are half price today. The fourth sign says that the shop accepts credit cards. The last sign means that there are special offers today. For the shopping list, I need bread, milk and fruit."
    },
    {
      "id": "d",
      "number": "D",
      "section": "D. Writing",
      "title": "D. Writing — Birthday-party shopping list",
      "page": 16,
      "type": "open",
      "instruction": "It is your birthday soon and you want to organize a party for your friends. Make a shopping list for your party and put it in your portfolio.",
      "checklist": [
        { "id": "party", "label": "Name the occasion and guests.", "keywords": ["birthday", "party", "friends"] },
        { "id": "quantities", "label": "Give a quantity for each item.", "keywords": ["some", "a", "two", "three", "how much", "how many"] },
        { "id": "budget", "label": "Check prices and total.", "keywords": ["cost", "price", "total", "euros"] },
        { "id": "healthy", "label": "Include food and drinks.", "keywords": ["bread", "fruit", "water", "juice", "cake"] }
      ],
      "word_bank": ["bread", "fruit", "water", "juice", "cake", "plates", "cups", "some", "a", "how much", "how many"],
      "sentence_starters": ["For my birthday party, I need...", "I need two...", "How much is...?", "The total is...", "I will buy..."],
      "model_text": "For my birthday party, I need some bread, a fruit cake, two bottles of water and six plates. I also need some cups. The cakes cost four euros, and the drinks cost three euros. The total is seven euros."
    }
  ]
};
