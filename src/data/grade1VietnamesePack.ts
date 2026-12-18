export interface VietnameseLetterTile {
  letter: string;
  uppercase: string;
  exampleWord: string;
  emoji: string;
  kind: "vowel" | "consonant";
  speakText: string;
}

export interface VietnameseToneEntry {
  name: string;
  mark: string;
  sample: string;
  meaningHint: string;
  speakText: string;
}

export interface VietnameseLessonEntry {
  id: string;
  semester: "hk1" | "hk2";
  categoryTitle: string;
  title: string;
  emoji: string;
  rule: string;
  examples: Array<{ word: string; note: string }>;
  tip: string;
  speakText: string;
  quickCheck: {
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  };
}

export const GRADE1_VIETNAMESE_ALPHABET: VietnameseLetterTile[] = [
  { letter: "a", uppercase: "A", exampleWord: "quả na", emoji: "🍏", kind: "vowel", speakText: "a, quả na" },
  { letter: "ă", uppercase: "Ă", exampleWord: "mặt trăng", emoji: "🌙", kind: "vowel", speakText: "á, mặt trăng" },
  { letter: "â", uppercase: "Â", exampleWord: "cái cân", emoji: "⚖️", kind: "vowel", speakText: "ớ, cái cân" },
  { letter: "b", uppercase: "B", exampleWord: "bóng bay", emoji: "🎈", kind: "consonant", speakText: "bờ, bóng bay" },
  { letter: "c", uppercase: "C", exampleWord: "con cá", emoji: "🐟", kind: "consonant", speakText: "cờ, con cá" },
  { letter: "d", uppercase: "D", exampleWord: "quả dừa", emoji: "🥥", kind: "consonant", speakText: "dờ, quả dừa" },
  { letter: "đ", uppercase: "Đ", exampleWord: "đồng hồ", emoji: "⏰", kind: "consonant", speakText: "đờ, đồng hồ" },
  { letter: "e", uppercase: "E", exampleWord: "em bé", emoji: "👶", kind: "vowel", speakText: "e, em bé" },
  { letter: "ê", uppercase: "Ê", exampleWord: "quả lê", emoji: "🍐", kind: "vowel", speakText: "ê, quả lê" },
  { letter: "g", uppercase: "G", exampleWord: "con gà", emoji: "🐔", kind: "consonant", speakText: "gờ, con gà" },
  { letter: "h", uppercase: "H", exampleWord: "bông hoa", emoji: "🌸", kind: "consonant", speakText: "hờ, bông hoa" },
  { letter: "i", uppercase: "I", exampleWord: "hòn bi", emoji: "🔮", kind: "vowel", speakText: "i, hòn bi" },
  { letter: "k", uppercase: "K", exampleWord: "cái kéo", emoji: "✂️", kind: "consonant", speakText: "ca, cái kéo" },
  { letter: "l", uppercase: "L", exampleWord: "chiếc lá", emoji: "🍃", kind: "consonant", speakText: "lờ, chiếc lá" },
  { letter: "m", uppercase: "M", exampleWord: "con mèo", emoji: "🐱", kind: "consonant", speakText: "mờ, con mèo" },
  { letter: "n", uppercase: "N", exampleWord: "cái nơ", emoji: "🎀", kind: "consonant", speakText: "nờ, cái nơ" },
  { letter: "o", uppercase: "O", exampleWord: "con ong", emoji: "🐝", kind: "vowel", speakText: "o, con ong" },
  { letter: "ô", uppercase: "Ô", exampleWord: "cái ô", emoji: "☂️", kind: "vowel", speakText: "ô, cái ô" },
  { letter: "ơ", uppercase: "Ơ", exampleWord: "lá cờ", emoji: "🚩", kind: "vowel", speakText: "ơ, lá cờ" },
  { letter: "p", uppercase: "P", exampleWord: "đèn pin", emoji: "🔦", kind: "consonant", speakText: "pờ, đèn pin" },
  { letter: "q", uppercase: "Q", exampleWord: "hộp quà", emoji: "🎁", kind: "consonant", speakText: "quờ, hộp quà" },
  { letter: "r", uppercase: "R", exampleWord: "con rùa", emoji: "🐢", kind: "consonant", speakText: "rờ, con rùa" },
  { letter: "s", uppercase: "S", exampleWord: "ngôi sao", emoji: "⭐", kind: "consonant", speakText: "sờ, ngôi sao" },
  { letter: "t", uppercase: "T", exampleWord: "quả táo", emoji: "🍎", kind: "consonant", speakText: "tờ, quả táo" },
  { letter: "u", uppercase: "U", exampleWord: "cái mũ", emoji: "👒", kind: "vowel", speakText: "u, cái mũ" },
  { letter: "ư", uppercase: "Ư", exampleWord: "sư tử", emoji: "🦁", kind: "vowel", speakText: "ư, sư tử" },
  { letter: "v", uppercase: "V", exampleWord: "con voi", emoji: "🐘", kind: "consonant", speakText: "vờ, con voi" },
  { letter: "x", uppercase: "X", exampleWord: "xe đạp", emoji: "🚲", kind: "consonant", speakText: "xờ, xe đạp" },
  { letter: "y", uppercase: "Y", exampleWord: "y tá", emoji: "🩺", kind: "vowel", speakText: "i dài, y tá" },
];

export const GRADE1_VIETNAMESE_DIGRAPHS: Array<{
  sound: string;
  example: string;
  emoji: string;
  note: string;
}> = [
  { sound: "ch", example: "con chó", emoji: "🐶", note: "Đọc nhẹ: chờ" },
  { sound: "tr", example: "mặt trời", emoji: "☀️", note: "Uốn lưỡi: trờ" },
  { sound: "gh", example: "cái ghế", emoji: "🪑", note: "Chỉ đi với i, e, ê" },
  { sound: "gi", example: "cặp gia đình", emoji: "👨‍👩‍👧", note: "Đọc giống dờ (giờ)" },
  { sound: "kh", example: "quả khế", emoji: "⭐", note: "Bật hơi: khờ" },
  { sound: "ng", example: "con ngựa", emoji: "🐴", note: "Đi với a, o, ô, ơ, u, ư..." },
  { sound: "ngh", example: "con nghé", emoji: "🐃", note: "Chỉ đi với i, e, ê" },
  { sound: "nh", example: "ngôi nhà", emoji: "🏠", note: "Âm nhờ" },
  { sound: "ph", example: "phố xá", emoji: "🏙️", note: "Âm phờ" },
  { sound: "qu", example: "quả cam", emoji: "🍊", note: "Luôn đi cặp q + u" },
  { sound: "th", example: "con thỏ", emoji: "🐇", note: "Âm thờ" },
];

export const GRADE1_VIETNAMESE_TONES: VietnameseToneEntry[] = [
  { name: "Thanh ngang", mark: "(không dấu)", sample: "ca", meaningHint: "cái ca", speakText: "ca, thanh ngang" },
  { name: "Thanh huyền", mark: "̀", sample: "cà", meaningHint: "quả cà", speakText: "cà, thanh huyền" },
  { name: "Thanh sắc", mark: "́", sample: "cá", meaningHint: "con cá", speakText: "cá, thanh sắc" },
  { name: "Thanh hỏi", mark: "̉", sample: "cả", meaningHint: "cá cả", speakText: "cả, thanh hỏi" },
  { name: "Thanh ngã", mark: "̃", sample: "cã", meaningHint: "vấp ngã", speakText: "ngã, thanh ngã" },
  { name: "Thanh nặng", mark: "̣", sample: "cạ", meaningHint: "gạo tạ", speakText: "tạ, thanh nặng" },
];

export const GRADE1_VIETNAMESE_LESSONS: VietnameseLessonEntry[] = [
  {
    id: "vi-rule-ckq",
    semester: "hk1",
    categoryTitle: "Quy tắc chính tả vàng",
    title: "Phân biệt c, k, q",
    emoji: "✂️",
    rule: "Chữ 'k' chỉ đứng trước i, e, ê. Chữ 'q' luôn đi cùng 'u' tạo thành 'qu'. Chữ 'c' đứng trước các âm còn lại (a, ă, â, o, ô, ơ, u, ư).",
    examples: [
      { word: "cá cờ", note: "c + a, ơ" },
      { word: "cái kéo, kì diệu", note: "k + e, i" },
      { word: "quả quýt, quê hương", note: "q + u" },
    ],
    tip: "Mẹo nhớ: 'Kẻ kiêu kì' — chữ k chỉ thích đi với e, ê, i.",
    speakText: "Quy tắc c, k, q. Chữ k đứng trước i, e, ê. Ví dụ: cái kéo, con kiến, cá cờ, quả quýt.",
    quickCheck: {
      question: "Từ nào dưới đây viết ĐÚNG chính tả?",
      options: ["con ciến", "con kiến", "cái céo", "kây cau"],
      answer: 1,
      explanation: "Trước âm 'iê' phải viết là 'k' → con kiến.",
    },
  },
  {
    id: "vi-rule-g-gh-ng-ngh",
    semester: "hk1",
    categoryTitle: "Quy tắc chính tả vàng",
    title: "Phân biệt g / gh và ng / ngh",
    emoji: "🪑",
    rule: "Âm kép 'gh' và 'ngh' (có chữ h) chỉ đứng trước ba nguyên âm: i, e, ê. Âm đơn 'g' và 'ng' đứng trước các âm còn lại.",
    examples: [
      { word: "con gà, gỗ quý", note: "g + a, ô" },
      { word: "cái ghế, ghi nhớ", note: "gh + ê, i" },
      { word: "ngón tay, ngọt ngào", note: "ng + o, a" },
      { word: "nghỉ ngơi, lắng nghe", note: "ngh + i, e" },
    ],
    tip: "Chỉ cần nhớ 3 chữ cái đặc biệt: i, e, ê → luôn chọn k, gh, ngh!",
    speakText: "Phân biệt g và gh, ng và ngh. Gh và ngh chỉ đứng trước i, e, ê. Ví dụ: cái ghế, lắng nghe, nghỉ ngơi.",
    quickCheck: {
      question: "Điền âm thích hợp: 'suy ...ĩ'",
      options: ["ng", "ngh", "g", "gh"],
      answer: 1,
      explanation: "Trước âm 'i' (ĩ) dùng 'ngh' → suy nghĩ.",
    },
  },
  {
    id: "vi-rule-ch-tr",
    semester: "hk1",
    categoryTitle: "Phân biệt âm đầu",
    title: "Phân biệt ch / tr và s / x",
    emoji: "☀️",
    rule: "Đọc tròn vành rõ chữ để phân biệt: 'tr, s' đọc hơi cong lưỡi; 'ch, x' đọc nhẹ, không cong lưỡi.",
    examples: [
      { word: "cây tre, bầu trời, trong suốt", note: "Âm tr" },
      { word: "chú chó, chữ viết, chia sẻ", note: "Âm ch" },
      { word: "dòng sông, ngôi sao, chia sẻ", note: "Âm s" },
      { word: "xe đạp, mùa xuân, xanh biếc", note: "Âm x" },
    ],
    tip: "Nhóm đồ vật trong nhà thường dùng 'ch' (chổi, chậu, chén, chiếu), tên cây cối tự nhiên hay dùng 'tr' (tre, trúc, trầu).",
    speakText: "Phân biệt chờ nhẹ và trờ nặng, sờ nặng và xờ nhẹ. Ví dụ: cây tre, chú chó, ngôi sao, xe đạp.",
    quickCheck: {
      question: "Từ nào viết đúng chính tả?",
      options: ["bầu chời", "bầu trời", "ngôi xao", "con sông xâu"],
      answer: 1,
      explanation: "Viết đúng là 'bầu trời'.",
    },
  },
  {
    id: "vi-rule-r-d-gi-l-n",
    semester: "hk1",
    categoryTitle: "Phân biệt âm đầu",
    title: "Phân biệt l / n và r / d / gi",
    emoji: "🍃",
    rule: "Luyện phát âm chuẩn: 'l' cong lưỡi chạm lợi trên; 'n' hơi đi qua mũi. Phân biệt rõ 'r' rung nhẹ với 'd' và 'gi'.",
    examples: [
      { word: "chiếc lá, lung linh, làn gió", note: "Âm l" },
      { word: "nắng sớm, cái nón, nấu cơm", note: "Âm n" },
      { word: "rực rỡ, dòng sông, giữ gìn", note: "Âm r / d / gi" },
    ],
    tip: "Các từ chỉ thời gian, nắng mưa hoặc đồ đội/mang trên đầu hay viết với 'n': nắng, nóng, nón, nồi.",
    speakText: "Phân biệt âm lờ và nờ: chiếc lá lung linh, nắng sớm. Âm rờ, dờ, giờ: rực rỡ, dòng sông, giữ gìn.",
    quickCheck: {
      question: "Điền âm thích hợp vào câu: 'Đêm trăng ...ung ...inh'",
      options: ["n - n", "l - l", "n - l", "l - n"],
      answer: 1,
      explanation: "Từ láy đúng là 'lung linh'.",
    },
  },
  {
    id: "vi-rhymes-ai-ay",
    semester: "hk2",
    categoryTitle: "Vần thông dụng Lớp 1",
    title: "Nhóm vần ai / ay / ây và ao / au / âu",
    emoji: "🖐️",
    rule: "Chú ý âm chính và độ ngắn dài của âm cuối: 'ai' kéo dài hơn 'ay'; 'ao' mở miệng rộng hơn 'au'.",
    examples: [
      { word: "cái tai (ai) · bàn tay (ay) · đám mây (ây)", note: "Nhóm i / y" },
      { word: "ngôi sao (ao) · rau xanh (au) · con trâu (âu)", note: "Nhóm o / u" },
      { word: "bài hát hay · bay nhảy · quả dâu", note: "Ghép vần thực tế" },
    ],
    tip: "Phân biệt nghĩa: 'cái tai' để nghe, 'bàn tay' để cầm nắm.",
    speakText: "Nhóm vần ai, ay, ây và ao, au, âu. Cái tai, bàn tay, đám mây, ngôi sao, rau xanh, con trâu.",
    quickCheck: {
      question: "Điền vần đúng: 'Bé vỗ ... khen hay'",
      options: ["tai", "tay", "tây", "tao"],
      answer: 1,
      explanation: "Vỗ tay dùng 'ay' (bàn tay).",
    },
  },
  {
    id: "vi-rhymes-uot-uot",
    semester: "hk2",
    categoryTitle: "Vần thông dụng Lớp 1",
    title: "Nhóm vần dễ nhầm: uôt / ươt và iêu / yêu",
    emoji: "🐭",
    rule: "Vần 'uôt' có âm đôi uô, đọc tròn môi; vần 'ươt' có âm đôi ươ, đọc mở nhẹ. 'yêu' đứng một mình hoặc sau âm đệm u (quyến), còn sau phụ âm đầu thường viết 'iêu'.",
    examples: [
      { word: "con chuột, trắng muốt, chải chuốt", note: "Vần uôt" },
      { word: "trượt chân, mượt mà, rượt đuổi", note: "Vần ươt" },
      { word: "yêu thương, cánh diều, nhiều điều", note: "Vần yêu / iêu" },
    ],
    tip: "Trong từ 'trắng muốt', 'chải chuốt' là vần uôt; còn 'mượt mà', 'lướt ván' là vần ươt.",
    speakText: "Phân biệt vần uôt và ươt: con chuột, trắng muốt, trượt chân, mượt mà. Yêu thương, cánh diều.",
    quickCheck: {
      question: "Từ nào viết đúng chính tả?",
      options: ["con chượt", "trắng mướt", "trượt chân", "mụôt mà"],
      answer: 2,
      explanation: "Viết đúng là 'trượt chân', 'con chuột', 'trắng muốt', 'mượt mà'.",
    },
  },
  {
    id: "vi-rhymes-oa-oe-uy",
    semester: "hk2",
    categoryTitle: "Vần có âm đệm",
    title: "Vần có âm đệm o, u: oa, oe, uy, uê",
    emoji: "🌸",
    rule: "Khi đọc các vần có âm đệm o hoặc u đứng đầu, bé nhớ tròn môi trước khi phát âm âm chính.",
    examples: [
      { word: "bông hoa, sách giáo khoa, tòa nhà", note: "Vần oa" },
      { word: "mạnh khỏe, chim chích chòe, khoe sắc", note: "Vần oe" },
      { word: "hoa huệ, mùa xuân, tàu thủy", note: "Vần uê, uân, uy" },
    ],
    tip: "Thanh điệu ở các vần oa, oe, uy đặt trên âm chính (ví dụ: hòA → hòa, khỏE → khỏe, thủY → thủy).",
    speakText: "Vần có âm đệm tròn môi: bông hoa, mạnh khỏe, chim chích chòe, tàu thủy, hoa huệ.",
    quickCheck: {
      question: "Từ nào viết đúng dấu thanh?",
      options: ["mạnh khẻo", "mạnh khỏe", "hòa bình", "Cả B và C đều đúng"],
      answer: 3,
      explanation: "'mạnh khỏe' và 'hòa bình' đều đặt dấu thanh đúng vị trí.",
    },
  },
  {
    id: "vi-reading-sentences",
    semester: "hk2",
    categoryTitle: "Luyện đọc & Viết câu",
    title: "Ghép câu đúng nghĩa và quy tắc viết hoa",
    emoji: "📖",
    rule: "Một câu hoàn chỉnh cần có đủ ý (ai/cái gì + làm gì/như thế nào). Chữ cái đầu câu và tên riêng phải viết hoa, cuối câu có dấu chấm (.) hoặc dấu hỏi (?).",
    examples: [
      { word: "Cô giáo dạy chúng em nhiều điều hay.", note: "Viết hoa 'Cô', kết thúc dấu chấm" },
      { word: "Bầy chim hót líu lo trong vườn.", note: "Câu có ý rõ ràng, sinh động" },
      { word: "Lan và Minh cùng đi học.", note: "Viết hoa tên riêng Lan, Minh" },
    ],
    tip: "Khi làm bài sắp xếp từ thành câu, hãy tìm từ viết hoa đặt lên đầu tiên và từ có dấu chấm đặt cuối cùng!",
    speakText: "Quy tắc viết câu: chữ cái đầu câu và tên riêng luôn viết hoa, cuối câu kể có dấu chấm.",
    quickCheck: {
      question: "Khi bắt đầu viết một câu mới, chữ cái đầu tiên phải viết như thế nào?",
      options: ["Viết thường", "Viết hoa", "Không cần viết", "Viết số"],
      answer: 1,
      explanation: "Luôn viết hoa chữ cái đầu câu và tên riêng của người.",
    },
  },
];
