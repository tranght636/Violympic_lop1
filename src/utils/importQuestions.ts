import { CoreSubjectId, EssayItem, EssayPromptPart, EssaySpec, ImageCrop, Question } from "../types/quiz";

export interface ParseImportResult {
  questions: Question[];
  error: string | null;
}

const MATH_SAMPLE_IMPORT_TEXT = `// === MẪU CÂU HỎI MÔN TOÁN (ĐẦY ĐỦ CÁC DẠNG) ===

// 1. Trắc nghiệm cơ bản có biểu thức/gợi ý trực quan (visual)
{
  q: "Bé hãy đếm xem có tất cả bao nhiêu quả táo ở dưới đây?",
  questionType: "choice",
  visual: "🍎 🍎 🍎 🍎 🍎   🍎 🍎 🍎",
  options: ["7 quả táo", "8 quả táo", "9 quả táo", "6 quả táo"],
  answer: 1,
  explanation: "Bên trái có 5 quả táo, bên phải có 3 quả táo. Ta lấy 5 + 3 = 8 quả táo."
},

// 2. Trắc nghiệm có hình minh họa (image)
{
  q: "Trong bức ảnh dưới đây có mấy con kiến?",
  questionType: "choice",
  image: "/assets/aistudio/image_af1db8c7.png",
  options: ["2 con", "3 con", "4 con", "5 con"],
  answer: 2,
  explanation: "Trong ảnh có 4 con kiến đang cùng giữ cành cây."
},

// 3. Trắc nghiệm cắt vùng ảnh từ phiếu bài tập (image + imageCrop)
{
  q: "Đồ vật trong hình có dạng khối gì?",
  questionType: "choice",
  image: "/assets/aistudio/image_ad82c78a.png",
  imageCrop: {
    viewBox: "544 928 344 242",
    width: 961,
    height: 1280
  },
  options: ["Hình vuông", "Hình khối lập phương", "Hình chữ nhật", "Hình khối hộp chữ nhật"],
  answer: 3,
  explanation: "Bàn cờ có dạng hình khối hộp chữ nhật."
},

// 4. Trắc nghiệm dùng hình vẽ có sẵn (diagramId: house-geometry | triangle-count-9 | tomato-expressions | grid-2x3)
{
  q: "Trong hình dưới đây có mấy hình tam giác?",
  questionType: "choice",
  diagramId: "triangle-count-9",
  options: ["7 hình", "8 hình", "9 hình", "6 hình"],
  answer: 2,
  explanation: "Đếm phần bên trái (3 hình) và phần bên phải (6 hình), tổng cộng có 9 hình tam giác."
},

// 5. Tự luận điền ô trống (hỗ trợ nhiều đáp án đúng cho 1 ô)
{
  q: "Điền số thích hợp vào ô trống:",
  questionType: "essay",
  essaySpec: {
    layout: "grid",
    items: [
      {
        label: "a)",
        parts: [
          { type: "text", text: "9 - 6 =" },
          { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" }
        ]
      },
      {
        label: "b)",
        parts: [
          { type: "text", text: "4 <" },
          { type: "blank", blankIndex: 1, width: "sm", placeholder: "?" },
          { type: "text", text: "+ 3 < 8" }
        ]
      }
    ],
    acceptedAnswers: [["3"], ["2", "3", "4"]],
    displayAnswer: "a) 3 · b) 2, 3 hoặc 4"
  },
  explanation: "a) 9 - 6 = 3. b) 4 < □ + 3 < 8 nên □ có thể là 2, 3 hoặc 4."
},

// 6. Tự luận chọn nút đáp án có sẵn (choices: >, <, = hoặc Đ, S)
{
  q: "Điền dấu >, <, = thích hợp vào ô trống:",
  questionType: "essay",
  essaySpec: {
    layout: "grid",
    items: [
      {
        parts: [
          { type: "text", text: "4 + 3" },
          { type: "blank", blankIndex: 0, choices: [">", "<", "="] },
          { type: "text", text: "9 - 2" }
        ]
      },
      {
        parts: [
          { type: "text", text: "5 + 1" },
          { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
          { type: "text", text: "8" }
        ]
      }
    ],
    acceptedAnswers: [["="], ["<"]],
    displayAnswer: "= · <"
  },
  explanation: "4 + 3 = 7 = 9 - 2 nên điền '='; 5 + 1 = 6 < 8 nên điền '<'."
},

// 7. Tự luận viết phép tính nhiều ô (validExpressions chấp nhận nhiều cách viết)
{
  q: "Nhà Minh có 5 con gà, bác Linh cho thêm 3 con gà nữa. Viết phép tính tìm tổng số gà:",
  questionType: "essay",
  visual: "🐔 5 con gà  ➕  🐥 3 con gà",
  essaySpec: {
    layout: "row",
    items: [
      {
        parts: [
          { type: "blank", blankIndex: 0, width: "sm" },
          { type: "blank", blankIndex: 1, choices: ["+", "-"] },
          { type: "blank", blankIndex: 2, width: "sm" },
          { type: "blank", blankIndex: 3, choices: ["="] },
          { type: "blank", blankIndex: 4, width: "sm" }
        ]
      }
    ],
    acceptedAnswers: [["5", "3"], ["+"], ["3", "5"], ["="], ["8"]],
    validExpressions: ["5+3=8", "3+5=8"],
    displayAnswer: "5 + 3 = 8 (hoặc 3 + 5 = 8)"
  },
  explanation: "Tổng số gà là 5 + 3 = 8 (hoặc 3 + 5 = 8)."
}`;

const VIETNAMESE_SAMPLE_IMPORT_TEXT = `// === MẪU CÂU HỎI MÔN TIẾNG VIỆT (ĐẦY ĐỦ CÁC DẠNG) ===

// 1. Trắc nghiệm chính tả / từ vựng với gợi ý trực quan (visual)
{
  q: "Từ nào dưới đây viết đúng chính tả?",
  questionType: "choice",
  visual: "🌙  Chú Cuội ngồi gốc cây ...",
  options: ["cây đa", "cây da", "kây đa", "cây đaa"],
  answer: 0,
  explanation: "'Cây đa' viết đúng chính tả với chữ 'đ'."
},

// 2. Trắc nghiệm quan sát hình ảnh minh họa (image)
{
  q: "Quan sát bức ảnh dưới đây và chọn câu mô tả đúng nhất:",
  questionType: "choice",
  image: "/assets/aistudio/image_af1db8c7.png",
  options: [
    "Các chú kiến đang cùng nhau giữ cành cây.",
    "Chú mèo đang nằm ngủ trên thảm cỏ.",
    "Đàn vịt đang bơi lội tung tăng dưới ao.",
    "Các bạn nhỏ đang chơi đá bóng ở sân."
  ],
  answer: 0,
  explanation: "Bức ảnh vẽ 4 chú kiến đang hợp sức giữ một cành cây."
},

// 3. Câu hỏi nghe hiểu Tiếng Việt (audioText + audioLang: "vi", tùy chọn audioUrl)
{
  q: "Bé hãy bấm Nghe và chọn con vật được nhắc đến trong câu:",
  questionType: "choice",
  audioText: "Buổi sáng, chú gà trống gáy vang ò ó o gọi mọi người thức dậy.",
  audioLang: "vi",
  // audioUrl: "https://example.com/tieng-viet.mp3",
  visual: "🔊 Bấm nút Nghe để trả lời câu hỏi",
  options: ["Con gà trống", "Con mèo mướp", "Con chó vàng", "Con thỏ trắng"],
  answer: 0,
  explanation: "Trong câu nghe có nhắc đến 'chú gà trống gáy vang ò ó o'."
},

// 4. Câu hỏi điền chữ/âm còn thiếu (questionType: "fill")
{
  q: "Điền chữ cái còn thiếu: B _ N G  H O A (Bông hoa)",
  questionType: "fill",
  fillWord: "BÔNG HOA",
  fillPattern: "B _ N G  H O A",
  visual: "🌸 B _ N G  H O A",
  options: ["Ơ", "Ô", "O", "U"],
  answer: 1,
  explanation: "Từ đúng là BÔNG HOA, chữ cái còn thiếu là Ô."
},

// 5. Câu hỏi sắp xếp chữ cái thành từ (questionType: "arrange" - ghép chữ)
{
  q: "Sắp xếp các chữ cái sau thành tên một đồ dùng học tập quen thuộc:",
  questionType: "arrange",
  targetWord: "SÁCH",
  scrambledLetters: ["C", "Á", "H", "S"],
  visual: "📖",
  explanation: "Ghép các chữ cái C, Á, H, S thành từ SÁCH."
},

// 6. Câu hỏi sắp xếp từ ngữ thành câu hoàn chỉnh (questionType: "arrange" - ghép câu)
{
  q: "Sắp xếp các từ ngữ sau thành câu hoàn chỉnh:",
  questionType: "arrange",
  targetWord: "Trời mưa như trút nước.",
  scrambledLetters: ["như", "Trời mưa", "trút nước."],
  visual: "🌧️",
  explanation: "Câu hoàn chỉnh là: Trời mưa như trút nước."
},

// 7. Câu hỏi tự luận điền âm vần bằng nút chọn có sẵn (choices: ng | ngh)
{
  q: "Điền ng hay ngh vào chỗ chấm:",
  questionType: "essay",
  essaySpec: {
    layout: "grid",
    items: [
      {
        parts: [
          { type: "text", text: "rau" },
          { type: "blank", blankIndex: 0, choices: ["ng", "ngh"] },
          { type: "text", text: "ót" }
        ]
      },
      {
        parts: [
          { type: "blank", blankIndex: 1, choices: ["ng", "ngh"] },
          { type: "text", text: "iêm túc" }
        ]
      },
      {
        parts: [
          { type: "text", text: "suy" },
          { type: "blank", blankIndex: 2, choices: ["ng", "ngh"] },
          { type: "text", text: "ĩ" }
        ]
      }
    ],
    acceptedAnswers: [["ng"], ["ngh"], ["ngh"]],
    displayAnswer: "rau ngót · nghiêm túc · suy nghĩ"
  },
  explanation: "'ngh' đứng trước i, e, ê; 'ng' đứng trước các âm còn lại."
},

// 8. Câu hỏi tự luận hoàn thiện câu (dạng danh sách chọn từ hoặc tự nhập chữ)
{
  q: "Điền từ thích hợp (ấm áp, líu lo) hoặc viết từ còn thiếu vào chỗ trống:",
  questionType: "essay",
  essaySpec: {
    layout: "list",
    items: [
      {
        parts: [
          { type: "text", text: "Lời ru của mẹ thật" },
          { type: "blank", blankIndex: 0, choices: ["ấm áp", "líu lo", "trắng muốt"] }
        ]
      },
      {
        parts: [
          { type: "text", text: "Bầy chim hót" },
          { type: "blank", blankIndex: 1, width: "md", placeholder: "nhập từ..." },
          { type: "text", text: "trong vườn." }
        ]
      }
    ],
    acceptedAnswers: [["ấm áp"], ["líu lo"]],
    displayAnswer: "ấm áp · líu lo"
  },
  explanation: "Lời ru của mẹ thật ấm áp; Bầy chim hót líu lo trong vườn."
}`;

const ENGLISH_SAMPLE_IMPORT_TEXT = `// === MẪU CÂU HỎI MÔN TIẾNG ANH (ĐẦY ĐỦ CÁC DẠNG) ===

// 1. Trắc nghiệm từ vựng cơ bản với biểu tượng gợi ý (visual)
{
  q: "Màu ĐỎ trong tiếng Anh là gì?",
  questionType: "choice",
  visual: "🍎 Red apple",
  options: ["Blue", "Yellow", "Red", "Green"],
  answer: 2,
  explanation: "'Red' nghĩa là màu đỏ. Blue là xanh dương, Yellow là vàng, Green là xanh lá."
},

// 2. Trắc nghiệm quan sát hình ảnh minh họa (image)
{
  q: "Look at the picture. What animals are these? (Đây là con vật gì?)",
  questionType: "choice",
  image: "/assets/aistudio/image_af1db8c7.png",
  options: ["Ants (Con kiến)", "Cats (Con mèo)", "Ducks (Con vịt)", "Fish (Con cá)"],
  answer: 0,
  explanation: "Trong hình là các chú kiến. Tiếng Anh con kiến là 'Ant' (số nhiều: Ants)."
},

// 3. Câu hỏi nghe tiếng Anh và chọn đáp án đúng (audioText + audioLang: "en", tùy chọn audioUrl)
{
  q: "Listen and choose the correct animal: (Nghe và chọn con vật được nhắc đến)",
  questionType: "choice",
  audioText: "Hello! Look at the yellow duck.",
  audioLang: "en",
  // audioUrl: "https://example.com/english.mp3",
  visual: "🔊 Press Play to listen",
  options: ["Cat", "Duck", "Dog", "Fish"],
  answer: 1,
  explanation: "Câu nghe nói 'Look at the yellow duck' nghĩa là con vịt màu vàng."
},

// 4. Câu hỏi điền chữ cái còn thiếu (questionType: "fill")
{
  q: "Điền chữ cái còn thiếu: B _ N A N A (Quả chuối)",
  questionType: "fill",
  fillWord: "BANANA",
  fillPattern: "B _ N A N A",
  visual: "🍌 B _ N A N A",
  options: ["E", "A", "O", "I"],
  answer: 1,
  explanation: "Từ tiếng Anh của quả chuối là BANANA. Chữ cái còn thiếu là A."
},

// 5. Câu hỏi sắp xếp chữ cái thành từ Tiếng Anh (questionType: "arrange" - ghép chữ)
{
  q: "Sắp xếp các chữ cái sau thành từ tiếng Anh chỉ chiếc bánh ngọt:",
  questionType: "arrange",
  targetWord: "CAKE",
  scrambledLetters: ["K", "E", "C", "A"],
  visual: "🍰",
  explanation: "Ghép các chữ cái K, E, C, A thành từ CAKE (bánh ngọt)."
},

// 6. Câu hỏi sắp xếp các từ thành câu Tiếng Anh (questionType: "arrange" - ghép câu)
{
  q: "Sắp xếp các từ sau thành câu tiếng Anh đúng:",
  questionType: "arrange",
  targetWord: "I love my school",
  scrambledLetters: ["school", "I", "my", "love"],
  visual: "🏫 ❤️",
  explanation: "Câu đúng là: I love my school (Em yêu trường của em)."
},

// 7. Câu hỏi tự luận chọn từ tiếng Anh đúng (essay với choices)
{
  q: "Chọn từ tiếng Anh chỉ màu sắc phù hợp cho mỗi sự vật:",
  questionType: "essay",
  essaySpec: {
    layout: "list",
    items: [
      {
        label: "☀️ Mặt trời:",
        parts: [{ type: "blank", blankIndex: 0, choices: ["Yellow", "Blue", "Black"] }]
      },
      {
        label: "🌊 Bầu trời / Nước biển:",
        parts: [{ type: "blank", blankIndex: 1, choices: ["Yellow", "Blue", "Pink"] }]
      }
    ],
    acceptedAnswers: [["Yellow"], ["Blue"]],
    displayAnswer: "Yellow · Blue"
  },
  explanation: "Mặt trời màu vàng (Yellow), nước biển/bầu trời màu xanh dương (Blue)."
},

// 8. Câu hỏi tự luận tự nhập từ tiếng Anh (essay điền chữ vào ô trống)
{
  q: "Viết từ tiếng Anh thích hợp vào chỗ trống:",
  questionType: "essay",
  essaySpec: {
    layout: "grid",
    items: [
      {
        label: "1 + 1 =",
        parts: [{ type: "blank", blankIndex: 0, width: "md", placeholder: "vd: two" }]
      },
      {
        label: "🍎 Quả táo:",
        parts: [{ type: "blank", blankIndex: 1, width: "md", placeholder: "vd: apple" }]
      }
    ],
    acceptedAnswers: [["two", "2"], ["apple"]],
    displayAnswer: "two · apple"
  },
  explanation: "Số 2 là 'two', quả táo là 'apple'."
}`;

export function getSampleImportQuestionsText(subject: CoreSubjectId): string {
  if (subject === "vietnamese") return VIETNAMESE_SAMPLE_IMPORT_TEXT;
  if (subject === "english") return ENGLISH_SAMPLE_IMPORT_TEXT;
  return MATH_SAMPLE_IMPORT_TEXT;
}

export const SAMPLE_IMPORT_QUESTIONS_TEXT = MATH_SAMPLE_IMPORT_TEXT;

const VALID_DIAGRAM_IDS = new Set([
  "house-geometry",
  "triangle-count-9",
  "tomato-expressions",
  "grid-2x3",
  "olympic-grid-diagonal",
  "olympic-6-triangles",
  "olympic-row-orange-girl",
  "olympic-ducks-5-2",
  "olympic-cubes-count",
  "olympic-boys-girls-count",
  "olympic-rectangular-prisms",
  "olympic-circles-hexagons",
  "olympic-scale-4-1-1",
  "olympic-scale-2-3-3",
  "olympic-arrow-9-4-1",
  "olympic-arrow-plus2-8",
  "olympic-mice-direction",
  "olympic-find-shadow",
  "olympic-count-5-thermometer",
  "violympic-count-5-pics-3",
  "violympic-bird-nest-2",
]);

/**
 * Safely converts pasted JSON or JavaScript object literal snippets (with unquoted keys,
 * single-quoted strings, trailing commas, or multiple comma-separated objects without outer brackets)
 * into valid JSON without using eval().
 */
function normalizeToJsonArrayString(raw: string): string {
  const input = raw.trim();
  if (!input) return "";

  let out = "";
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];

    // Double-quoted string
    if (ch === '"') {
      out += '"';
      i++;
      while (i < len) {
        const c = input[i];
        if (c === "\\") {
          out += c + (input[i + 1] ?? "");
          i += 2;
          continue;
        }
        if (c === '"') {
          out += '"';
          i++;
          break;
        }
        if (c === "\n") {
          out += "\\n";
          i++;
          continue;
        }
        if (c === "\r") {
          i++;
          continue;
        }
        out += c;
        i++;
      }
      continue;
    }

    // Single-quoted string -> convert to JSON double-quoted string
    if (ch === "'") {
      out += '"';
      i++;
      while (i < len) {
        const c = input[i];
        if (c === "\\") {
          const next = input[i + 1] ?? "";
          if (next === "'") {
            out += "'";
          } else {
            out += c + next;
          }
          i += 2;
          continue;
        }
        if (c === '"') {
          out += '\\"';
          i++;
          continue;
        }
        if (c === "'") {
          out += '"';
          i++;
          break;
        }
        if (c === "\n") {
          out += "\\n";
          i++;
          continue;
        }
        if (c === "\r") {
          i++;
          continue;
        }
        out += c;
        i++;
      }
      continue;
    }

    // Line comment
    if (ch === "/" && input[i + 1] === "/") {
      i += 2;
      while (i < len && input[i] !== "\n") {
        i++;
      }
      continue;
    }

    // Block comment
    if (ch === "/" && input[i + 1] === "*") {
      i += 2;
      while (i < len && !(input[i] === "*" && input[i + 1] === "/")) {
        i++;
      }
      i += 2;
      continue;
    }

    // Unquoted property key outside strings: identifier followed by optional whitespace and ':'
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[a-zA-Z0-9_$]/.test(input[j])) {
        j++;
      }
      const ident = input.slice(i, j);
      let k = j;
      while (k < len && /\s/.test(input[k])) {
        k++;
      }
      if (input[k] === ":") {
        out += `"${ident}":`;
        i = k + 1;
        continue;
      }
      out += ident;
      i = j;
      continue;
    }

    out += ch;
    i++;
  }

  // Remove trailing commas before } or ]
  let cleaned = out.replace(/,\s*([}\]])/g, "$1").trim();

  // Strip stray leading/trailing commas
  cleaned = cleaned.replace(/^,+/, "").replace(/,+$/, "").trim();

  // If user pasted one or more { ... }, { ... } objects without outer [ ]
  if (cleaned.startsWith("{")) {
    cleaned = `[${cleaned}]`;
  }

  return cleaned;
}

function parseImageCrop(rawCrop: unknown): ImageCrop | undefined {
  if (!rawCrop || typeof rawCrop !== "object" || Array.isArray(rawCrop)) return undefined;
  const obj = rawCrop as Record<string, unknown>;
  const viewBox = typeof obj.viewBox === "string" ? obj.viewBox.trim() : "";
  const width = Number(obj.width);
  const height = Number(obj.height);
  if (!viewBox || !Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    return undefined;
  }
  return { viewBox, width, height };
}

function parseEssaySpec(rawSpec: unknown): EssaySpec | null {
  if (!rawSpec || typeof rawSpec !== "object" || Array.isArray(rawSpec)) return null;
  const spec = rawSpec as Record<string, unknown>;
  if (!Array.isArray(spec.items) || spec.items.length === 0) return null;
  if (!Array.isArray(spec.acceptedAnswers) || spec.acceptedAnswers.length === 0) return null;

  const layout: EssaySpec["layout"] =
    spec.layout === "grid" || spec.layout === "row" || spec.layout === "list"
      ? spec.layout
      : "list";

  const items: EssayItem[] = [];
  for (const rawItem of spec.items) {
    if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) return null;
    const itemObj = rawItem as Record<string, unknown>;
    if (!Array.isArray(itemObj.parts) || itemObj.parts.length === 0) return null;

    const parts: EssayPromptPart[] = [];
    for (const rawPart of itemObj.parts) {
      if (!rawPart || typeof rawPart !== "object" || Array.isArray(rawPart)) return null;
      const partObj = rawPart as Record<string, unknown>;

      if (partObj.type === "text") {
        parts.push({
          type: "text",
          text: String(partObj.text ?? ""),
        });
        continue;
      }

      if (partObj.type === "blank") {
        const blankIndex = Number(partObj.blankIndex);
        if (!Number.isInteger(blankIndex) || blankIndex < 0) return null;

        const choices = Array.isArray(partObj.choices)
          ? partObj.choices.map((c) => String(c ?? "").trim()).filter(Boolean)
          : undefined;

        parts.push({
          type: "blank",
          blankIndex,
          width: partObj.width === "md" ? "md" : partObj.width === "sm" ? "sm" : undefined,
          placeholder:
            typeof partObj.placeholder === "string" && partObj.placeholder.trim()
              ? partObj.placeholder.trim()
              : undefined,
          choices: choices && choices.length > 0 ? choices : undefined,
        });
        continue;
      }

      return null;
    }

    const label =
      typeof itemObj.label === "string" && itemObj.label.trim()
        ? itemObj.label.trim()
        : undefined;

    items.push({ label, parts });
  }

  const acceptedAnswers: string[][] = spec.acceptedAnswers.map((group) => {
    if (Array.isArray(group)) {
      const cleaned = group.map((g) => String(g ?? "").trim()).filter(Boolean);
      return cleaned.length > 0 ? cleaned : [""];
    }
    const single = String(group ?? "").trim();
    return single ? [single] : [""];
  });

  const validExpressions = Array.isArray(spec.validExpressions)
    ? spec.validExpressions.map((v) => String(v ?? "").trim()).filter(Boolean)
    : undefined;

  const fallbackDisplay = acceptedAnswers.map((group) => group[0] || "?").join(" · ");
  const displayAnswer =
    typeof spec.displayAnswer === "string" && spec.displayAnswer.trim()
      ? spec.displayAnswer.trim()
      : fallbackDisplay;

  return {
    layout,
    items,
    acceptedAnswers,
    validExpressions: validExpressions && validExpressions.length > 0 ? validExpressions : undefined,
    displayAnswer,
  };
}

export function parseImportedQuestions(raw: string): ParseImportResult {
  const normalized = normalizeToJsonArrayString(raw);
  if (!normalized) {
    return {
      questions: [],
      error: "Vui lòng dán nội dung câu hỏi hoặc chọn tệp để import.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(normalized);
  } catch {
    return {
      questions: [],
      error:
        "Không đọc được định dạng dữ liệu. Hãy kiểm tra lại dấu ngoặc nhọn { }, dấu phẩy hoặc dấu ngoặc kép.",
    };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return {
      questions: [],
      error: "Dữ liệu phải chứa ít nhất 1 câu hỏi dạng { q: ..., options: [...], answer: ... }.",
    };
  }

  const validQuestions: Question[] = [];

  for (let idx = 0; idx < parsed.length; idx++) {
    const item = parsed[idx] as Record<string, unknown> | null;
    const itemNumber = idx + 1;

    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return {
        questions: [],
        error: `Mục số ${itemNumber} không phải là đối tượng câu hỏi hợp lệ.`,
      };
    }

    const q = typeof item.q === "string" ? item.q.trim() : "";
    if (!q) {
      return {
        questions: [],
        error: `Câu hỏi số ${itemNumber} đang thiếu nội dung "q".`,
      };
    }

    const visual = typeof item.visual === "string" ? item.visual.trim() : "";
    const image = typeof item.image === "string" ? item.image.trim() : "";
    const imageCrop = parseImageCrop(item.imageCrop);
    const diagramId =
      typeof item.diagramId === "string" && VALID_DIAGRAM_IDS.has(item.diagramId)
        ? (item.diagramId as Question["diagramId"])
        : undefined;
    const audioText = typeof item.audioText === "string" ? item.audioText.trim() : "";
    const audioUrl = typeof item.audioUrl === "string" ? item.audioUrl.trim() : "";
    const audioLang =
      item.audioLang === "en" ? "en" : item.audioLang === "vi" ? "vi" : undefined;
    const explanation =
      typeof item.explanation === "string" && item.explanation.trim()
        ? item.explanation.trim()
        : "Hãy tính toán và quan sát thật kỹ nhé bé!";

    if (item.questionType === "essay" || item.essaySpec !== undefined) {
      const essaySpec = parseEssaySpec(item.essaySpec);
      if (!essaySpec) {
        return {
          questions: [],
          error: `Câu hỏi tự luận số ${itemNumber} cần có "essaySpec" hợp lệ gồm layout, items và acceptedAnswers.`,
        };
      }

      const rawOptions = Array.isArray(item.options) && item.options.length === 4
        ? item.options.map((opt) => String(opt ?? "").trim())
        : null;
      const options =
        rawOptions && rawOptions.every(Boolean)
          ? rawOptions
          : [
              essaySpec.displayAnswer,
              essaySpec.displayAnswer,
              essaySpec.displayAnswer,
              essaySpec.displayAnswer,
            ];
      const rawAnswer = Number(item.answer);
      const answer =
        Number.isInteger(rawAnswer) && rawAnswer >= 0 && rawAnswer <= 3 ? rawAnswer : 0;

      validQuestions.push({
        q,
        questionType: "essay",
        essaySpec,
        diagramId,
        visual: visual || undefined,
        image: image || undefined,
        imageCrop,
        audioText: audioText || undefined,
        audioLang: audioText ? audioLang : undefined,
        audioUrl: audioUrl || undefined,
        options,
        answer,
        explanation,
      });
      continue;
    }

    if (item.questionType === "arrange" || typeof item.targetWord === "string") {
      const rawTarget = typeof item.targetWord === "string" ? item.targetWord.trim() : "";
      if (!rawTarget) {
        return {
          questions: [],
          error: `Câu hỏi sắp xếp chữ số ${itemNumber} cần có "targetWord".`,
        };
      }
      const rawTokens = Array.isArray(item.scrambledLetters)
        ? item.scrambledLetters.map((c) => String(c ?? "").trim()).filter(Boolean)
        : [];
      const isPhraseArrange =
        rawTarget.includes(" ") || rawTokens.some((token) => token.length > 1);
      const targetWord = isPhraseArrange ? rawTarget.replace(/\s+/g, " ") : rawTarget.toUpperCase();
      const scrambledLetters =
        rawTokens.length > 0
          ? isPhraseArrange
            ? rawTokens
            : rawTokens.map((t) => t.toUpperCase())
          : isPhraseArrange
          ? targetWord.split(/\s+/)
          : targetWord.split("");

      validQuestions.push({
        q,
        questionType: "arrange",
        targetWord,
        scrambledLetters,
        diagramId,
        visual: visual || undefined,
        image: image || undefined,
        imageCrop,
        audioText: audioText || undefined,
        audioLang: audioText ? audioLang : undefined,
        audioUrl: audioUrl || undefined,
        options: [targetWord, targetWord, targetWord, targetWord],
        answer: 0,
        explanation,
      });
      continue;
    }

    if (!Array.isArray(item.options) || item.options.length !== 4) {
      return {
        questions: [],
        error: `Câu hỏi số ${itemNumber} cần có đúng 4 đáp án trong mảng "options".`,
      };
    }

    const options = item.options.map((opt) => String(opt ?? "").trim());
    if (options.some((opt) => !opt)) {
      return {
        questions: [],
        error: `Câu hỏi số ${itemNumber} có đáp án bị trống trong "options".`,
      };
    }

    const answer = Number(item.answer);
    if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
      return {
        questions: [],
        error: `Câu hỏi số ${itemNumber} có "answer" không hợp lệ (phải là số 0, 1, 2 hoặc 3).`,
      };
    }

    const fillWord = typeof item.fillWord === "string" ? item.fillWord.trim().toUpperCase() : "";
    const fillPattern = typeof item.fillPattern === "string" ? item.fillPattern.trim() : "";

    validQuestions.push({
      q,
      questionType: item.questionType === "fill" || fillPattern ? "fill" : "choice",
      fillWord: fillWord || undefined,
      fillPattern: fillPattern || undefined,
      diagramId,
      visual: visual || undefined,
      image: image || undefined,
      imageCrop,
      audioText: audioText || undefined,
      audioLang: audioText ? audioLang : undefined,
      audioUrl: audioUrl || undefined,
      options,
      answer,
      explanation,
    });
  }

  return {
    questions: validQuestions,
    error: null,
  };
}

export function formatQuestionAsJson(question: Question): string {
  const ordered: Record<string, unknown> = {
    q: question.q,
  };

  if (question.questionType) {
    ordered.questionType = question.questionType;
  } else {
    ordered.questionType = "choice";
  }

  if (question.targetWord) ordered.targetWord = question.targetWord;
  if (question.scrambledLetters && question.scrambledLetters.length > 0) {
    ordered.scrambledLetters = question.scrambledLetters;
  }
  if (question.fillWord) ordered.fillWord = question.fillWord;
  if (question.fillPattern) ordered.fillPattern = question.fillPattern;
  if (question.essaySpec) ordered.essaySpec = question.essaySpec;
  if (question.diagramId) ordered.diagramId = question.diagramId;
  if (question.visual) ordered.visual = question.visual;
  if (question.image) ordered.image = question.image;
  if (question.imageCrop) ordered.imageCrop = question.imageCrop;
  if (question.audioText) ordered.audioText = question.audioText;
  if (question.audioLang) ordered.audioLang = question.audioLang;
  if (question.audioUrl) ordered.audioUrl = question.audioUrl;

  if (question.questionType !== "essay" && question.questionType !== "arrange") {
    ordered.options = question.options;
    ordered.answer = question.answer;
  }

  if (question.explanation) ordered.explanation = question.explanation;

  return JSON.stringify(ordered, null, 2);
}
