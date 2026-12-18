import { Question } from "../types/quiz";

export interface EnglishVocabEntry {
  word: string;
  unit: number;
  unitTitle: string;
  meaningVi: string;
  emoji: string;
  ipa: string;
  listenPrompt: string;
  essaySentence: string;
  blankIndex?: number;
}

export const ENGLISH_GRADE1_VOCAB_ENTRIES: EnglishVocabEntry[] = [
  // Học kì 1: Unit 1 – Unit 8 (32 từ)
  {
    word: "Bill",
    unit: 1,
    unitTitle: "In the school playground",
    meaningVi: "bạn Bill",
    emoji: "👦",
    ipa: "/bɪl/",
    listenPrompt: "Hi, I am Bill.",
    essaySentence: "Hello! This is my friend [?].",
    blankIndex: 1,
  },
  {
    word: "ball",
    unit: 1,
    unitTitle: "In the school playground",
    meaningVi: "quả bóng",
    emoji: "🏀",
    ipa: "/bɔːl/",
    listenPrompt: "Look at the ball.",
    essaySentence: "Bill has a big [?] to play with.",
    blankIndex: 1,
  },
  {
    word: "bike",
    unit: 1,
    unitTitle: "In the school playground",
    meaningVi: "xe đạp",
    emoji: "🚲",
    ipa: "/baɪk/",
    listenPrompt: "I have a bike.",
    essaySentence: "I ride my [?] in the playground.",
    blankIndex: 2,
  },
  {
    word: "book",
    unit: 1,
    unitTitle: "In the school playground",
    meaningVi: "quyển sách",
    emoji: "📖",
    ipa: "/bʊk/",
    listenPrompt: "This is my book.",
    essaySentence: "Open your [?] and read.",
    blankIndex: 2,
  },
  {
    word: "cake",
    unit: 2,
    unitTitle: "In the dining room",
    meaningVi: "bánh ngọt",
    emoji: "🍰",
    ipa: "/keɪk/",
    listenPrompt: "I have a cake.",
    essaySentence: "This birthday [?] is very sweet.",
    blankIndex: 1,
  },
  {
    word: "car",
    unit: 2,
    unitTitle: "In the dining room",
    meaningVi: "xe ô tô",
    emoji: "🚗",
    ipa: "/kɑː/",
    listenPrompt: "Look at the car.",
    essaySentence: "My dad drives a blue [?].",
    blankIndex: 1,
  },
  {
    word: "cat",
    unit: 2,
    unitTitle: "In the dining room",
    meaningVi: "con mèo",
    emoji: "🐱",
    ipa: "/kæt/",
    listenPrompt: "It is a cat.",
    essaySentence: "The cute [?] says meow.",
    blankIndex: 1,
  },
  {
    word: "cup",
    unit: 2,
    unitTitle: "In the dining room",
    meaningVi: "cái cốc",
    emoji: "☕",
    ipa: "/kʌp/",
    listenPrompt: "That is a cup.",
    essaySentence: "There is tea in the [?].",
    blankIndex: 1,
  },
  {
    word: "apple",
    unit: 3,
    unitTitle: "At the street market",
    meaningVi: "quả táo",
    emoji: "🍎",
    ipa: "/ˈæpl/",
    listenPrompt: "This is an apple.",
    essaySentence: "I eat a red [?] every day.",
    blankIndex: 2,
  },
  {
    word: "bag",
    unit: 3,
    unitTitle: "At the street market",
    meaningVi: "cái túi",
    emoji: "👜",
    ipa: "/bæɡ/",
    listenPrompt: "It is my bag.",
    essaySentence: "Put the apple into the [?].",
    blankIndex: 1,
  },
  {
    word: "can",
    unit: 3,
    unitTitle: "At the street market",
    meaningVi: "cái lon",
    emoji: "🥫",
    ipa: "/kæn/",
    listenPrompt: "There is a can.",
    essaySentence: "I see an orange juice [?].",
    blankIndex: 1,
  },
  {
    word: "hat",
    unit: 3,
    unitTitle: "At the street market",
    meaningVi: "cái mũ",
    emoji: "👒",
    ipa: "/hæt/",
    listenPrompt: "That is a hat.",
    essaySentence: "She wears a yellow [?] in the sun.",
    blankIndex: 1,
  },
  {
    word: "desk",
    unit: 4,
    unitTitle: "In the bedroom",
    meaningVi: "bàn học",
    emoji: "🪑",
    ipa: "/desk/",
    listenPrompt: "This is a desk.",
    essaySentence: "My notebook is on the [?].",
    blankIndex: 1,
  },
  {
    word: "dog",
    unit: 4,
    unitTitle: "In the bedroom",
    meaningVi: "con chó",
    emoji: "🐶",
    ipa: "/dɒɡ/",
    listenPrompt: "I have a dog.",
    essaySentence: "The happy [?] barks woof woof.",
    blankIndex: 1,
  },
  {
    word: "door",
    unit: 4,
    unitTitle: "In the bedroom",
    meaningVi: "cửa ra vào",
    emoji: "🚪",
    ipa: "/dɔː/",
    listenPrompt: "Open the door.",
    essaySentence: "Please close the bedroom [?].",
    blankIndex: 2,
  },
  {
    word: "duck",
    unit: 4,
    unitTitle: "In the bedroom",
    meaningVi: "con vịt",
    emoji: "🦆",
    ipa: "/dʌk/",
    listenPrompt: "Look at the duck.",
    essaySentence: "The yellow [?] can swim fast.",
    blankIndex: 1,
  },
  {
    word: "chicken",
    unit: 5,
    unitTitle: "At the fish and chip shop",
    meaningVi: "thịt gà",
    emoji: "🍗",
    ipa: "/ˈtʃɪkɪn/",
    listenPrompt: "I like chicken.",
    essaySentence: "For lunch, I want fried [?].",
    blankIndex: 3,
  },
  {
    word: "chips",
    unit: 5,
    unitTitle: "At the fish and chip shop",
    meaningVi: "khoai tây chiên",
    emoji: "🍟",
    ipa: "/tʃɪps/",
    listenPrompt: "I like chips.",
    essaySentence: "We eat fish and [?] at the shop.",
    blankIndex: 2,
  },
  {
    word: "fish",
    unit: 5,
    unitTitle: "At the fish and chip shop",
    meaningVi: "con cá",
    emoji: "🐟",
    ipa: "/fɪʃ/",
    listenPrompt: "Look at the fish.",
    essaySentence: "A little [?] swims in the water.",
    blankIndex: 2,
  },
  {
    word: "milk",
    unit: 5,
    unitTitle: "At the fish and chip shop",
    meaningVi: "sữa",
    emoji: "🥛",
    ipa: "/mɪlk/",
    listenPrompt: "I like milk.",
    essaySentence: "I drink a glass of [?] in the morning.",
    blankIndex: 2,
  },
  {
    word: "bell",
    unit: 6,
    unitTitle: "In the classroom",
    meaningVi: "cái chuông",
    emoji: "🔔",
    ipa: "/bel/",
    listenPrompt: "Listen to the bell.",
    essaySentence: "The school [?] rings for class.",
    blankIndex: 1,
  },
  {
    word: "pen",
    unit: 6,
    unitTitle: "In the classroom",
    meaningVi: "bút mực",
    emoji: "🖊️",
    ipa: "/pen/",
    listenPrompt: "This is my pen.",
    essaySentence: "I write with a blue [?].",
    blankIndex: 1,
  },
  {
    word: "pencil",
    unit: 6,
    unitTitle: "In the classroom",
    meaningVi: "bút chì",
    emoji: "✏️",
    ipa: "/ˈpensl/",
    listenPrompt: "I have a pencil.",
    essaySentence: "Draw a star with your [?].",
    blankIndex: 3,
  },
  {
    word: "red",
    unit: 6,
    unitTitle: "In the classroom",
    meaningVi: "màu đỏ",
    emoji: "🟥",
    ipa: "/red/",
    listenPrompt: "It is red.",
    essaySentence: "My favorite color is [?].",
    blankIndex: 1,
  },
  {
    word: "garden",
    unit: 7,
    unitTitle: "In the garden",
    meaningVi: "khu vườn",
    emoji: "🏡🌷",
    ipa: "/ˈɡɑːdn/",
    listenPrompt: "There is a garden.",
    essaySentence: "Many flowers grow in the [?].",
    blankIndex: 3,
  },
  {
    word: "gate",
    unit: 7,
    unitTitle: "In the garden",
    meaningVi: "cái cổng",
    emoji: "🏡🚪",
    ipa: "/ɡeɪt/",
    listenPrompt: "Open the gate.",
    essaySentence: "Walk through the green [?].",
    blankIndex: 1,
  },
  {
    word: "girl",
    unit: 7,
    unitTitle: "In the garden",
    meaningVi: "bạn gái",
    emoji: "👧",
    ipa: "/ɡɜːl/",
    listenPrompt: "There is a girl.",
    essaySentence: "The little [?] is smiling.",
    blankIndex: 1,
  },
  {
    word: "goat",
    unit: 7,
    unitTitle: "In the garden",
    meaningVi: "con dê",
    emoji: "🐐",
    ipa: "/ɡəʊt/",
    listenPrompt: "Look at the goat.",
    essaySentence: "The white [?] eats green grass.",
    blankIndex: 2,
  },
  {
    word: "hair",
    unit: 8,
    unitTitle: "In the park",
    meaningVi: "mái tóc",
    emoji: "💇‍♀️",
    ipa: "/heə/",
    listenPrompt: "Touch your hair.",
    essaySentence: "She has long brown [?].",
    blankIndex: 2,
  },
  {
    word: "hand",
    unit: 8,
    unitTitle: "In the park",
    meaningVi: "bàn tay",
    emoji: "🖐️",
    ipa: "/hænd/",
    listenPrompt: "Raise your hand.",
    essaySentence: "Wave your [?] to say hello.",
    blankIndex: 2,
  },
  {
    word: "head",
    unit: 8,
    unitTitle: "In the park",
    meaningVi: "cái đầu",
    emoji: "🧑",
    ipa: "/hed/",
    listenPrompt: "Touch your head.",
    essaySentence: "Wear a hat on your [?].",
    blankIndex: 1,
  },
  {
    word: "horse",
    unit: 8,
    unitTitle: "In the park",
    meaningVi: "con ngựa",
    emoji: "🐴",
    ipa: "/hɔːs/",
    listenPrompt: "Look at the horse.",
    essaySentence: "A brown [?] runs in the park.",
    blankIndex: 2,
  },

  // Học kì 2: Unit 9 – Unit 16 (29 từ)
  {
    word: "clocks",
    unit: 9,
    unitTitle: "In the shop",
    meaningVi: "những cái đồng hồ",
    emoji: "⏰🕰️",
    ipa: "/klɒks/",
    listenPrompt: "How many clocks? Clocks.",
    essaySentence: "There are two [?] on the shelf.",
    blankIndex: 2,
  },
  {
    word: "locks",
    unit: 9,
    unitTitle: "In the shop",
    meaningVi: "những cái ổ khóa",
    emoji: "🔒🔒",
    ipa: "/lɒks/",
    listenPrompt: "I can see locks.",
    essaySentence: "We need strong [?] for the doors.",
    blankIndex: 2,
  },
  {
    word: "mops",
    unit: 9,
    unitTitle: "In the shop",
    meaningVi: "những cây lau nhà",
    emoji: "🧹🧹",
    ipa: "/mɒps/",
    listenPrompt: "Look at the mops.",
    essaySentence: "Clean the floor with those [?].",
    blankIndex: 1,
  },
  {
    word: "pots",
    unit: 9,
    unitTitle: "In the shop",
    meaningVi: "những cái nồi",
    emoji: "🍲🍲",
    ipa: "/pɒts/",
    listenPrompt: "I see three pots.",
    essaySentence: "Mom cooks soup in big [?].",
    blankIndex: 1,
  },
  {
    word: "mango",
    unit: 10,
    unitTitle: "At the zoo",
    meaningVi: "quả xoài",
    emoji: "🥭",
    ipa: "/ˈmæŋɡəʊ/",
    listenPrompt: "That is a mango.",
    essaySentence: "This yellow [?] tastes sweet.",
    blankIndex: 2,
  },
  {
    word: "monkey",
    unit: 10,
    unitTitle: "At the zoo",
    meaningVi: "con khỉ",
    emoji: "🐒",
    ipa: "/ˈmʌŋki/",
    listenPrompt: "That is a monkey.",
    essaySentence: "The funny [?] climbs the tree.",
    blankIndex: 2,
  },
  {
    word: "mother",
    unit: 10,
    unitTitle: "At the zoo",
    meaningVi: "mẹ",
    emoji: "👩",
    ipa: "/ˈmʌðə/",
    listenPrompt: "She is my mother.",
    essaySentence: "I go to the zoo with my [?].",
    blankIndex: 2,
  },
  {
    word: "mouse",
    unit: 10,
    unitTitle: "At the zoo",
    meaningVi: "con chuột",
    emoji: "🐭",
    ipa: "/maʊs/",
    listenPrompt: "Look at the mouse.",
    essaySentence: "The tiny grey [?] likes cheese.",
    blankIndex: 2,
  },
  {
    word: "bus",
    unit: 11,
    unitTitle: "At the bus stop",
    meaningVi: "xe buýt",
    emoji: "🚌",
    ipa: "/bʌs/",
    listenPrompt: "I see a bus.",
    essaySentence: "We wait at the [?] stop.",
    blankIndex: 1,
  },
  {
    word: "run",
    unit: 11,
    unitTitle: "At the bus stop",
    meaningVi: "chạy",
    emoji: "🏃",
    ipa: "/rʌn/",
    listenPrompt: "The boy can run.",
    essaySentence: "Hurry up and [?] to the bus stop.",
    blankIndex: 1,
  },
  {
    word: "sun",
    unit: 11,
    unitTitle: "At the bus stop",
    meaningVi: "mặt trời",
    emoji: "☀️",
    ipa: "/sʌn/",
    listenPrompt: "Look at the sun.",
    essaySentence: "The bright [?] shines in the sky.",
    blankIndex: 1,
  },
  {
    word: "truck",
    unit: 11,
    unitTitle: "At the bus stop",
    meaningVi: "xe tải",
    emoji: "🚚",
    ipa: "/trʌk/",
    listenPrompt: "Look at the truck.",
    essaySentence: "A green [?] carries big boxes.",
    blankIndex: 2,
  },
  {
    word: "lake",
    unit: 12,
    unitTitle: "At the lake",
    meaningVi: "hồ nước",
    emoji: "🏞️",
    ipa: "/leɪk/",
    listenPrompt: "Look at the lake.",
    essaySentence: "Ducks are swimming in the [?].",
    blankIndex: 2,
  },
  {
    word: "leaf",
    unit: 12,
    unitTitle: "At the lake",
    meaningVi: "chiếc lá",
    emoji: "🍃",
    ipa: "/liːf/",
    listenPrompt: "It is a green leaf.",
    essaySentence: "A green [?] falls onto the grass.",
    blankIndex: 1,
  },
  {
    word: "lemons",
    unit: 12,
    unitTitle: "At the lake",
    meaningVi: "những quả chanh",
    emoji: "🍋🍋",
    ipa: "/ˈlemənz/",
    listenPrompt: "Look at the lemons.",
    essaySentence: "These yellow [?] are sour.",
    blankIndex: 2,
  },
  {
    word: "bananas",
    unit: 13,
    unitTitle: "In the school canteen",
    meaningVi: "những quả chuối",
    emoji: "🍌🍌",
    ipa: "/bəˈnɑːnəz/",
    listenPrompt: "I like bananas.",
    essaySentence: "Monkeys love eating sweet [?].",
    blankIndex: 5,
  },
  {
    word: "noodles",
    unit: 13,
    unitTitle: "In the school canteen",
    meaningVi: "mì sợi",
    emoji: "🍜",
    ipa: "/ˈnuːdlz/",
    listenPrompt: "She likes noodles.",
    essaySentence: "I have a warm bowl of [?].",
    blankIndex: 3,
  },
  {
    word: "nuts",
    unit: 13,
    unitTitle: "In the school canteen",
    meaningVi: "các loại hạt",
    emoji: "🥜",
    ipa: "/nʌts/",
    listenPrompt: "He likes nuts.",
    essaySentence: "There are crunchy [?] in the snack box.",
    blankIndex: 1,
  },
  {
    word: "teddy bear",
    unit: 14,
    unitTitle: "In the toy shop",
    meaningVi: "gấu bông",
    emoji: "🧸",
    ipa: "/ˈtedi beə/",
    listenPrompt: "It is a teddy bear.",
    essaySentence: "I hug my soft [?] at bedtime.",
  },
  {
    word: "tiger",
    unit: 14,
    unitTitle: "In the toy shop",
    meaningVi: "con hổ",
    emoji: "🐅",
    ipa: "/ˈtaɪɡə/",
    listenPrompt: "I can see a tiger.",
    essaySentence: "That toy [?] has orange stripes.",
    blankIndex: 2,
  },
  {
    word: "top",
    unit: 14,
    unitTitle: "In the toy shop",
    meaningVi: "con quay",
    emoji: "🪀",
    ipa: "/tɒp/",
    listenPrompt: "Spin the top.",
    essaySentence: "The colorful [?] spins round and round.",
    blankIndex: 1,
  },
  {
    word: "turtle",
    unit: 14,
    unitTitle: "In the toy shop",
    meaningVi: "con rùa",
    emoji: "🐢",
    ipa: "/ˈtɜːtl/",
    listenPrompt: "I can see a turtle.",
    essaySentence: "The green [?] walks very slowly.",
    blankIndex: 2,
  },
  {
    word: "face",
    unit: 15,
    unitTitle: "At the football match",
    meaningVi: "khuôn mặt",
    emoji: "😊",
    ipa: "/feɪs/",
    listenPrompt: "Point to your face.",
    essaySentence: "Wash your [?] every morning.",
    blankIndex: 2,
  },
  {
    word: "father",
    unit: 15,
    unitTitle: "At the football match",
    meaningVi: "bố",
    emoji: "👨",
    ipa: "/ˈfɑːðə/",
    listenPrompt: "He is my father.",
    essaySentence: "My [?] plays sports with me.",
    blankIndex: 2,
  },
  {
    word: "foot",
    unit: 15,
    unitTitle: "At the football match",
    meaningVi: "bàn chân",
    emoji: "🦶",
    ipa: "/fʊt/",
    listenPrompt: "Point to your foot.",
    essaySentence: "Kick the ball with your [?].",
    blankIndex: 1,
  },
  {
    word: "football",
    unit: 15,
    unitTitle: "At the football match",
    meaningVi: "bóng đá",
    emoji: "⚽",
    ipa: "/ˈfʊtbɔːl/",
    listenPrompt: "He is playing football.",
    essaySentence: "Boys love playing [?] on the field.",
    blankIndex: 4,
  },
  {
    word: "wash",
    unit: 16,
    unitTitle: "At home",
    meaningVi: "rửa, giặt",
    emoji: "🧼🤲",
    ipa: "/wɒʃ/",
    listenPrompt: "Wash your hands.",
    essaySentence: "Always [?] your hands before meals.",
    blankIndex: 2,
  },
  {
    word: "water",
    unit: 16,
    unitTitle: "At home",
    meaningVi: "nước",
    emoji: "💧",
    ipa: "/ˈwɔːtə/",
    listenPrompt: "Drink some water.",
    essaySentence: "We use clean [?] to wash.",
    blankIndex: 2,
  },
  {
    word: "window",
    unit: 16,
    unitTitle: "At home",
    meaningVi: "cửa sổ",
    emoji: "🪟",
    ipa: "/ˈwɪndəʊ/",
    listenPrompt: "Open the window.",
    essaySentence: "Open the [?] to let fresh air in.",
    blankIndex: 2,
  },
];

// Existing words already covered in specific question types in DEFAULT_QUESTION_BANK.english
const EXISTING_CHOICE_WORDS = new Set(["cat", "red", "book", "mother", "dog", "sun"]);
const EXISTING_LISTEN_WORDS = new Set(["pencil"]);
const EXISTING_FILL_WORDS = new Set(["tiger", "monkey"]);
const EXISTING_ARRANGE_WORDS = new Set(["cake", "book", "duck", "fish", "apple"]);

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function deterministicScramble(word: string, seed: number): string[] {
  const letters = word.replace(/\s+/g, "").toUpperCase().split("");
  if (letters.length <= 1) return letters;

  const n = letters.length;
  // Build deterministic permutation using stride & offset
  const shift = (seed % (n - 1)) + 1;
  let candidate = letters.map((_, i) => letters[(i + shift) % n]);
  if (candidate.join("") === letters.join("")) {
    candidate = [...letters].reverse();
  }
  if (candidate.join("") === letters.join("") && n >= 2) {
    // Swap first two distinct letters
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (letters[i] !== letters[j]) {
          candidate = [...letters];
          [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
          return candidate;
        }
      }
    }
  }
  return candidate;
}

function buildDistractorEntries(
  target: EnglishVocabEntry,
  allEntries: EnglishVocabEntry[],
  seed: number
): EnglishVocabEntry[] {
  // Prefer words from the same unit first so choices feel like cohesive Grade 1 practice,
  // then fill from neighboring units if the unit has < 4 words (Units 12, 13, 16 have 3 words).
  const sameUnit = allEntries.filter(
    (e) => e.unit === target.unit && e.word.toLowerCase() !== target.word.toLowerCase()
  );
  const others = allEntries.filter(
    (e) => e.unit !== target.unit && e.word.toLowerCase() !== target.word.toLowerCase()
  );
  const rotatedOthers = others.map((_, i) => others[(i + seed * 7) % others.length]);
  return [...sameUnit, ...rotatedOthers].slice(0, 3);
}

function buildLetterDistractors(correctLetter: string, seed: number): [string, string, string] {
  const upper = correctLetter.toUpperCase();
  const vowelPool = ["A", "E", "I", "O", "U"];
  const commonPool = [
    "B",
    "C",
    "D",
    "G",
    "H",
    "K",
    "L",
    "M",
    "N",
    "P",
    "R",
    "S",
    "T",
    "W",
    "A",
    "E",
    "I",
    "O",
    "U",
  ];
  const primaryPool = vowelPool.includes(upper)
    ? [...vowelPool, ...commonPool]
    : commonPool;
  const filtered = Array.from(new Set(primaryPool)).filter((ch) => ch !== upper);
  const result: string[] = [];
  for (let i = 0; i < 3; i++) {
    result.push(filtered[(seed * 3 + i) % filtered.length]);
  }
  // Ensure 3 distinct letters
  const unique = Array.from(new Set(result));
  for (const ch of filtered) {
    if (unique.length >= 3) break;
    if (!unique.includes(ch)) unique.push(ch);
  }
  return [unique[0], unique[1], unique[2]];
}

function buildFillQuestion(entry: EnglishVocabEntry, index: number): Question {
  const answerIdx = (index + 1) % 4;
  if (entry.word.toLowerCase() === "teddy bear") {
    const distractors = buildLetterDistractors("E", index);
    const opts = ["", "", "", ""];
    let d = 0;
    for (let i = 0; i < 4; i++) {
      opts[i] = i === answerIdx ? "E" : distractors[d++];
    }
    return {
      q: `Điền chữ cái còn thiếu: T E D D Y · B _ A R (${entry.meaningVi})`,
      questionType: "fill",
      fillWord: "BEAR",
      fillPattern: "T E D D Y · B _ A R",
      visual: `${entry.emoji} T E D D Y · B _ A R`,
      options: opts,
      answer: answerIdx,
      explanation: `Từ tiếng Anh của '${entry.meaningVi}' (Unit ${entry.unit}) là 'teddy bear'. Chữ cái còn thiếu là chữ E.`,
    };
  }

  const upper = entry.word.toUpperCase();
  const bIdx = Math.min(Math.max(entry.blankIndex ?? 1, 0), upper.length - 1);
  const missingChar = upper[bIdx];
  const pattern = upper
    .split("")
    .map((ch, idx) => (idx === bIdx ? "_" : ch))
    .join(" ");

  const distractors = buildLetterDistractors(missingChar, index);
  const opts = ["", "", "", ""];
  let d = 0;
  for (let i = 0; i < 4; i++) {
    opts[i] = i === answerIdx ? missingChar : distractors[d++];
  }

  return {
    q: `Điền chữ cái còn thiếu: ${pattern} (${capitalizeFirst(entry.meaningVi)})`,
    questionType: "fill",
    fillWord: upper,
    fillPattern: pattern,
    visual: `${entry.emoji} ${pattern}`,
    options: opts,
    answer: answerIdx,
    explanation: `Từ tiếng Anh của '${entry.meaningVi}' (Unit ${entry.unit}) là '${entry.word}' (${entry.ipa}). Chữ cái còn thiếu là chữ ${missingChar}.`,
  };
}

function buildArrangeQuestion(entry: EnglishVocabEntry, index: number): Question {
  if (entry.word.toLowerCase() === "teddy bear") {
    return {
      q: "Sắp xếp các từ sau thành câu tiếng Anh đúng (Đây là một chú gấu bông):",
      questionType: "arrange",
      targetWord: "It is a teddy bear",
      scrambledLetters: ["bear", "is", "teddy", "It", "a"],
      visual: entry.emoji,
      options: [
        "It is a teddy bear",
        "It a is teddy bear",
        "Is it teddy bear a",
        "Teddy bear is a it",
      ],
      answer: 0,
      explanation: `Câu đúng là: 'It is a teddy bear' (Đây là một chú gấu bông · Unit ${entry.unit}).`,
    };
  }

  const upper = entry.word.toUpperCase();
  const scrambled = deterministicScramble(upper, index);

  return {
    q: `Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (${capitalizeFirst(entry.meaningVi)}):`,
    questionType: "arrange",
    targetWord: upper,
    scrambledLetters: scrambled,
    visual: entry.emoji,
    options: [upper, scrambled.join(""), upper.split("").reverse().join(""), upper],
    answer: 0,
    explanation: `'${capitalizeFirst(entry.meaningVi)}' trong tiếng Anh (Unit ${entry.unit}) là ${upper} (${upper.split("").join(" - ")}, phát âm ${entry.ipa}).`,
  };
}

function buildUnitEssayQuestions(entries: EnglishVocabEntry[]): Question[] {
  const units = Array.from(new Set(entries.map((e) => e.unit))).sort((a, b) => a - b);
  return units.map((unitNum) => {
    const unitEntries = entries.filter((e) => e.unit === unitNum);
    const unitTitle = unitEntries[0]?.unitTitle ?? "";
    // Build word choices pool (pad to 4 choices if unit has 3 words by picking 1 word from next unit)
    const rawChoices = unitEntries.map((e) => e.word);
    if (rawChoices.length < 4) {
      const extra = entries.find((e) => e.unit !== unitNum);
      if (extra) rawChoices.push(extra.word);
    }

    const items = unitEntries.map((entry, idx) => {
      const segments = entry.essaySentence.split("[?]");
      const parts: NonNullable<Question["essaySpec"]>["items"][number]["parts"] = [
        { type: "text", text: `${entry.emoji}` },
      ];
      if (segments[0]?.trim()) {
        parts.push({ type: "text", text: segments[0].trim() });
      }
      parts.push({
        type: "blank",
        blankIndex: idx,
        width: "md",
        choices: rawChoices,
      });
      if (segments[1]?.trim()) {
        parts.push({ type: "text", text: segments[1].trim() });
      }
      return {
        label: `${String.fromCharCode(97 + idx)})`,
        parts,
      };
    });

    const acceptedAnswers = unitEntries.map((e) => [e.word]);
    const displayAnswer = unitEntries.map((e) => e.word).join(" · ");

    return {
      q: `Tự luận (Unit ${unitNum}: ${unitTitle}): Chọn từ tiếng Anh thích hợp điền vào từng câu dưới đây:`,
      questionType: "essay",
      essaySpec: {
        layout: "list",
        items,
        acceptedAnswers,
        displayAnswer,
      },
      options: [displayAnswer, displayAnswer, displayAnswer, displayAnswer],
      answer: 0,
      explanation: `Đáp án Unit ${unitNum} (${unitTitle}): ${unitEntries
        .map((e) => `${e.word} (${e.meaningVi})`)
        .join(", ")}.`,
    };
  });
}

function buildEnglishVocabPack(): Question[] {
  const questions: Question[] = [];

  ENGLISH_GRADE1_VOCAB_ENTRIES.forEach((entry, index) => {
    const lowerWord = entry.word.toLowerCase();
    const distractors = buildDistractorEntries(entry, ENGLISH_GRADE1_VOCAB_ENTRIES, index);

    // 1. Visual / Meaning Multiple Choice
    if (!EXISTING_CHOICE_WORDS.has(lowerWord)) {
      const answerIdx = index % 4;
      const pool = [entry, ...distractors];
      const options: string[] = ["", "", "", ""];
      let d = 1;
      for (let i = 0; i < 4; i++) {
        const chosen = i === answerIdx ? pool[0] : pool[d++];
        options[i] = capitalizeFirst(chosen.word);
      }

      questions.push({
        q: `Từ tiếng Anh nào có nghĩa là '${entry.meaningVi}'? (Unit ${entry.unit})`,
        visual: entry.emoji,
        options,
        answer: answerIdx,
        explanation: `'${capitalizeFirst(entry.word)}' (${entry.ipa}) có nghĩa là '${entry.meaningVi}' (Unit ${entry.unit}: ${entry.unitTitle}).`,
      });
    }

    // 2. Listening Comprehension Multiple Choice
    if (!EXISTING_LISTEN_WORDS.has(lowerWord)) {
      const answerIdx = (index + 2) % 4;
      const pool = [entry, ...distractors];
      const options: string[] = ["", "", "", ""];
      let d = 1;
      for (let i = 0; i < 4; i++) {
        const chosen = i === answerIdx ? pool[0] : pool[d++];
        options[i] = `${chosen.emoji} ${capitalizeFirst(chosen.meaningVi)}`;
      }

      questions.push({
        q: `Nghe câu tiếng Anh #${index + 1} (Unit ${entry.unit}: ${entry.unitTitle}) và chọn hình/nghĩa đúng:`,
        audioText: entry.listenPrompt,
        audioLang: "en",
        options,
        answer: answerIdx,
        explanation: `Câu nghe nhắc tới '${entry.word}' (${entry.ipa}), nghĩa là '${entry.meaningVi}'.`,
      });
    }

    // 3. Missing Letter Fill-in-the-blank
    if (!EXISTING_FILL_WORDS.has(lowerWord)) {
      questions.push(buildFillQuestion(entry, index));
    }

    // 4. Letter / Phrase Arrangement
    if (!EXISTING_ARRANGE_WORDS.has(lowerWord)) {
      questions.push(buildArrangeQuestion(entry, index));
    }
  });

  // 5. Unit Essay Sentence Completion (16 unit review tasks covering all 61 words)
  questions.push(...buildUnitEssayQuestions(ENGLISH_GRADE1_VOCAB_ENTRIES));

  return questions;
}

export const ENGLISH_VOCAB_PACK_61: Question[] = buildEnglishVocabPack();
