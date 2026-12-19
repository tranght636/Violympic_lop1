import {
  CoreSubjectId,
  EssaySpec,
  ExamHistoryEntry,
  ExamTerm,
  MedalTier,
  Question,
  QuestionBank,
  SubjectId,
  UserAnswer,
} from "../types/quiz";
import {
  ENGLISH_GRADE1_VOCAB_ENTRIES,
  ENGLISH_VOCAB_PACK_61,
} from "./englishVocabPack";
import {
  ENGLISH_GRADE1_SENTENCE_ENTRIES,
  EnglishSentenceEntry,
} from "./englishSentencePack";
import { LESSON_EXERCISES } from "./curriculumQuizPack";

export const QUESTIONS_PER_EXAM = 30;
export const EXAM_DURATION_SECONDS = 30 * 60;

const STORAGE_KEY_BANK = "olympic_lop1_question_bank_v2";
const STORAGE_KEY_HISTORY = "olympic_lop1_exam_history_v1";

export interface SubjectMeta {
  id: SubjectId;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  accentBg: string;
  accentSoft: string;
  accentText: string;
  accentBorder: string;
}

export const SUBJECT_META: Record<SubjectId, SubjectMeta> = {
  math: {
    id: "math",
    title: "Toán Violympic",
    shortTitle: "Toán",
    description: "Cộng trừ vui, đếm hình, so sánh và tự luận điền số",
    icon: "🔢",
    accentBg: "bg-sky-600",
    accentSoft: "bg-sky-50",
    accentText: "text-sky-700",
    accentBorder: "border-sky-200",
  },
  vietnamese: {
    id: "vietnamese",
    title: "Tiếng Việt Violympic",
    shortTitle: "Tiếng Việt",
    description: "Điền vần, chính tả, nghe hiểu và ghép từ ý nghĩa",
    icon: "📚",
    accentBg: "bg-emerald-600",
    accentSoft: "bg-emerald-50",
    accentText: "text-emerald-700",
    accentBorder: "border-emerald-200",
  },
  english: {
    id: "english",
    title: "Tiếng Anh",
    shortTitle: "Tiếng Anh",
    description: "Từ vựng, bài nghe và sắp xếp chữ cái thành từ đúng",
    icon: "🔤",
    accentBg: "bg-rose-600",
    accentSoft: "bg-rose-50",
    accentText: "text-rose-700",
    accentBorder: "border-rose-200",
  },
  mixed: {
    id: "mixed",
    title: "Thử Thách Tổng Hợp",
    shortTitle: "Tổng hợp",
    description: "Kết hợp ngẫu nhiên cả 3 môn học trong một bài thi",
    icon: "🚀",
    accentBg: "bg-indigo-600",
    accentSoft: "bg-indigo-50",
    accentText: "text-indigo-700",
    accentBorder: "border-indigo-200",
  },
};

const MATH_WORKSHEET_PACK_11: Question[] = [
  // === ĐỀ ÔN TẬP TOÁN - SỐ 4 (image_ad82c78a.png) ===
  {
    q: "Trong các số: 0, 3, 5, 2, 7. Số lớn nhất là:",
    visual: "0  •  3  •  5  •  2  •  7",
    options: ["3", "5", "7", "2"],
    answer: 2,
    explanation: "So sánh các số 0 < 2 < 3 < 5 < 7. Số lớn nhất là 7.",
  },
  {
    q: "Phép tính thích hợp là ? (?  ?  ? = 3)",
    visual: "❓  ❓  ❓  =  3",
    options: ["5 - 2", "10 - 2", "2 + 2", "4 + 3"],
    answer: 0,
    explanation: "Ta có 5 - 2 = 3 (còn 10 - 2 = 8; 2 + 2 = 4; 4 + 3 = 7). Đáp án đúng là 5 - 2.",
  },
  {
    q: "Điền dấu thích hợp vào ô trống: 3 + 6 + 0 [ ] 8 - 1",
    visual: "3 + 6 + 0   ⬜   8 - 1",
    options: ["<", ">", "=", "+"],
    answer: 1,
    explanation: "Ta có 3 + 6 + 0 = 9 và 8 - 1 = 7. Vì 9 > 7 nên dấu cần điền là '>'.",
  },
  {
    q: "Kết quả của phép tính: 9 - 6 + 1 = ?",
    visual: "9 - 6 + 1 = ❓",
    options: ["3", "4", "5", "6"],
    answer: 1,
    explanation: "Tính từ trái sang phải: 9 - 6 = 3, sau đó 3 + 1 = 4.",
  },
  {
    q: "Các số 0, 10, 7, 5 được xếp theo thứ tự từ bé đến lớn là:",
    visual: "0  •  10  •  7  •  5",
    options: ["0, 5, 10, 7", "5, 7, 0, 10", "10, 7, 5, 0", "0, 5, 7, 10"],
    answer: 3,
    explanation: "Xếp từ bé đến lớn: 0 < 5 < 7 < 10. Đáp án đúng là 0, 5, 7, 10.",
  },
  {
    q: "Đồ vật sau có dạng hình gì?",
    image: "/assets/aistudio/image_ad82c78a.png",
    imageCrop: {
      viewBox: "544 928 344 242",
      width: 961,
      height: 1280,
    },
    options: [
      "Hình vuông",
      "Hình khối lập phương",
      "Hình chữ nhật",
      "Hình khối hộp chữ nhật",
    ],
    answer: 3,
    explanation: "Bàn cờ trong hình là vật khối có 6 mặt hình chữ nhật nên có dạng hình khối hộp chữ nhật.",
  },

  // === ĐỀ ÔN TẬP TOÁN - SỐ 3 (image_3baa3080.png) ===
  {
    q: "Chọn số bé nhất và số lớn nhất trong các dãy số sau:",
    questionType: "essay",
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "a) Số bé nhất (3; 1; 4; 6; 0; 5):",
          parts: [{ type: "blank", blankIndex: 0, choices: ["3", "1", "4", "6", "0", "5"] }],
        },
        {
          label: "b) Số lớn nhất (0; 5; 3; 6; 4; 1):",
          parts: [{ type: "blank", blankIndex: 1, choices: ["0", "5", "3", "6", "4", "1"] }],
        },
      ],
      acceptedAnswers: [["0"], ["6"]],
      displayAnswer: "a) 0 · b) 6",
    },
    options: ["a) 0, b) 6", "a) 0, b) 6", "a) 0, b) 6", "a) 0, b) 6"],
    answer: 0,
    explanation: "a) Trong các số 3, 1, 4, 6, 0, 5 thì số bé nhất là 0. b) Trong các số 0, 5, 3, 6, 4, 1 thì số lớn nhất là 6.",
  },
  {
    q: "Điền số thích hợp vào ô trống (Đề 3):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          label: "a)",
          parts: [
            { type: "text", text: "4 +" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "= 5" },
          ],
        },
        {
          label: "b)",
          parts: [
            { type: "text", text: "1 + 3 <" },
            { type: "blank", blankIndex: 1, width: "sm" },
            { type: "text", text: "+ 4" },
          ],
        },
        {
          label: "c)",
          parts: [
            { type: "text", text: "3 + 2 + 5 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          label: "d)",
          parts: [
            { type: "text", text: "8 -" },
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "text", text: "- 1 = 3" },
          ],
        },
      ],
      acceptedAnswers: [["1"], ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], ["10"], ["4"]],
      displayAnswer: "a) 1 · b) 1 (hoặc số lớn hơn 0) · c) 10 · d) 4",
    },
    options: ["1, 1, 10, 4", "1, 1, 10, 4", "1, 1, 10, 4", "1, 1, 10, 4"],
    answer: 0,
    explanation:
      "a) 4 + 1 = 5; b) 4 < □ + 4 nên điền số lớn hơn 0 (ví dụ 1, 2, 3...); c) 3 + 2 + 5 = 10; d) 8 - 4 - 1 = 3.",
  },
  {
    q: "Hình bên có bao nhiêu hình tam giác?",
    image: "/assets/aistudio/image_3baa3080.png",
    imageCrop: {
      viewBox: "530 610 222 140",
      width: 953,
      height: 1280,
    },
    options: ["4", "5", "3", "6"],
    answer: 3,
    explanation:
      "Có 3 hình tam giác đơn lẻ, 2 hình tam giác ghép bởi 2 phần cạnh nhau và 1 hình tam giác lớn ngoài cùng. Tổng cộng 3 + 2 + 1 = 6 hình tam giác.",
  },
  {
    q: "Phép tính thích hợp với bức tranh đàn vịt là?",
    image: "/assets/aistudio/image_3baa3080.png",
    imageCrop: {
      viewBox: "516 735 364 230",
      width: 953,
      height: 1280,
    },
    options: ["5 + 2 = 7", "2 + 5 = 7", "7 - 5 = 2", "7 - 2 = 5"],
    answer: 0,
    explanation:
      "Trong hồ có 5 chú vịt ở bên trái và 2 chú vịt đang bơi từ bên phải lại nhập đàn. Phép tính thích hợp là 5 + 2 = 7.",
  },
  {
    q: "Số chín viết là:",
    visual: "Chữ: chín ➡️ Số: ❓",
    options: ["5", "6", "7", "9"],
    answer: 3,
    explanation: "Số chín được viết bằng chữ số là 9.",
  },
  {
    q: "Cho dãy số: 0; 2; 4; .....; .......; 10. Số còn thiếu là:",
    visual: "0  •  2  •  4  •  ❓  •  ❓  •  10",
    options: ["4; 6", "6; 8", "8; 10", "2; 4"],
    answer: 1,
    explanation: "Dãy các số chẵn tăng thêm 2 đơn vị mỗi bước: 0, 2, 4, 6, 8, 10. Hai số còn thiếu là 6; 8.",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 7 (image_7a924a99.png) ===
  {
    q: "Trong các số dưới đây, số nào là số chẵn?",
    visual: "6  •  5  •  7  •  9",
    options: ["6", "5", "7", "9"],
    answer: 0,
    explanation: "Số chẵn là các số 0, 2, 4, 6, 8, 10... Trong các đáp án, 6 là số chẵn.",
  },
  {
    q: "Trong các số dưới đây, số nào là số lẻ?",
    visual: "6  •  10  •  1  •  0",
    options: ["6", "10", "1", "0"],
    answer: 2,
    explanation: "Số lẻ là các số 1, 3, 5, 7, 9... Trong các đáp án, 1 là số lẻ.",
  },
  {
    q: "Các số: 1, 5, 8, 2, 10 được xếp theo thứ tự từ lớn đến bé là:",
    visual: "1  •  5  •  8  •  2  •  10",
    options: [
      "10, 8, 5, 2, 1",
      "1, 2, 5, 8, 10",
      "8, 10, 2, 5, 1",
      "10, 5, 8, 2, 1",
    ],
    answer: 0,
    explanation: "Xếp từ lớn đến bé: 10 > 8 > 5 > 2 > 1.",
  },
  {
    q: "Số cần điền vào phép tính 9 - 2 = 8 - ......... là:",
    visual: "9 - 2  =  8 - ❓",
    options: ["7", "4", "6", "1"],
    answer: 3,
    explanation: "Ta có 9 - 2 = 7. Để 8 - ... = 7 thì số cần điền là 1 (vì 8 - 1 = 7).",
  },
  {
    q: "Trong hình dưới đây có mấy hình tam giác? (Đề 7)",
    image: "/assets/aistudio/image_7a924a99.png",
    imageCrop: {
      viewBox: "660 512 168 176",
      width: 911,
      height: 1280,
    },
    options: ["2", "4", "3", "1"],
    answer: 0,
    explanation:
      "Đoạn thẳng chia hình tam giác lớn thành 1 hình tam giác nhỏ ở phía trên và 1 hình tứ giác ở phía dưới. Vậy có tất cả 2 hình tam giác (1 hình nhỏ trên và 1 hình lớn ngoài cùng).",
  },
  {
    q: "Tính nhẩm và điền số thích hợp (Đề 7):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 - 2 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 - 3 =" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 + 1 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 - 1 =" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 4 - 2 =" },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 - 4 + 5 =" },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["3"], ["7"], ["5"], ["3"], ["5"], ["6"]],
      displayAnswer: "3 · 7 · 5 · 3 · 5 · 6",
    },
    options: ["3, 7, 5, 3, 5, 6", "3, 7, 5, 3, 5, 6", "3, 7, 5, 3, 5, 6", "3, 7, 5, 3, 5, 6"],
    answer: 0,
    explanation:
      "9 - 4 - 2 = 3; 6 + 4 - 3 = 7; 8 - 4 + 1 = 5; 7 - 3 - 1 = 3; 3 + 4 - 2 = 5; 5 - 4 + 5 = 6.",
  },
  {
    q: "Chọn quả chanh có số nhỏ nhất (màu xanh) và số lớn nhất (màu vàng):",
    questionType: "essay",
    visual: "🍋 3  •  🍋 9  •  🍋 2  •  🍋 0  •  🍋 6  •  🍋 7",
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "Màu xanh (số nhỏ nhất):",
          parts: [{ type: "blank", blankIndex: 0, choices: ["3", "9", "2", "0", "6", "7"] }],
        },
        {
          label: "Màu vàng (số lớn nhất):",
          parts: [{ type: "blank", blankIndex: 1, choices: ["3", "9", "2", "0", "6", "7"] }],
        },
      ],
      acceptedAnswers: [["0"], ["9"]],
      displayAnswer: "Xanh: 0 · Vàng: 9",
    },
    options: ["Xanh: 0, Vàng: 9", "Xanh: 0, Vàng: 9", "Xanh: 0, Vàng: 9", "Xanh: 0, Vàng: 9"],
    answer: 0,
    explanation: "Trong các số 3, 9, 2, 0, 6, 7 thì số nhỏ nhất là 0 (màu xanh) và số lớn nhất là 9 (màu vàng).",
  },
  {
    q: "Viết phép tính thích hợp vào chỗ trống (Cá và Dâu tây):",
    questionType: "essay",
    image: "/assets/aistudio/image_7a924a99.png",
    imageCrop: {
      viewBox: "26 1020 810 158",
      width: 911,
      height: 1280,
    },
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "Hình cá:",
          parts: [
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "blank", blankIndex: 1, choices: ["+", "-"] },
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "blank", blankIndex: 3, choices: ["="] },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          label: "Hình dâu tây:",
          parts: [
            { type: "blank", blankIndex: 5, width: "sm" },
            { type: "blank", blankIndex: 6, choices: ["+", "-"] },
            { type: "blank", blankIndex: 7, width: "sm" },
            { type: "blank", blankIndex: 8, choices: ["="] },
            { type: "blank", blankIndex: 9, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [
        ["8"],
        ["-"],
        ["3", "5"],
        ["="],
        ["5", "3"],
        ["6"],
        ["-"],
        ["2", "4"],
        ["="],
        ["4", "2"],
      ],
      validExpressions: ["8-3=56-2=4", "8-5=36-2=4", "8-3=56-4=2", "8-5=36-4=2"],
      displayAnswer: "Cá: 8 - 3 = 5 · Dâu tây: 6 - 2 = 4",
    },
    options: ["8 - 3 = 5 và 6 - 2 = 4", "8 - 3 = 5 và 6 - 2 = 4", "8 - 3 = 5 và 6 - 2 = 4", "8 - 3 = 5 và 6 - 2 = 4"],
    answer: 0,
    explanation:
      "Hình cá có 8 con cá, gạch bớt 3 con nên còn 5 con: 8 - 3 = 5. Hình dâu tây có 6 quả, gạch bớt 2 quả nên còn 4 quả: 6 - 2 = 4.",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 49 (image_6156c447.png) ===
  {
    q: "Trong các số dưới đây, số nào là số lớn hơn 5 và nhỏ hơn 7?",
    visual: "5  <  ❓  <  7",
    options: ["2", "5", "4", "6"],
    answer: 3,
    explanation: "Số vừa lớn hơn 5 vừa nhỏ hơn 7 là số 6.",
  },
  {
    q: "Các số: 0, 5, 7, 2, 10 được xếp theo thứ tự từ lớn đến bé là:",
    visual: "0  •  5  •  7  •  2  •  10",
    options: [
      "10, 7, 5, 2, 0",
      "0, 2, 5, 7, 10",
      "7, 10, 2, 5, 0",
      "10, 5, 7, 2, 0",
    ],
    answer: 0,
    explanation: "Xếp từ lớn đến bé: 10 > 7 > 5 > 2 > 0.",
  },
  {
    q: "Số cần điền vào phép tính 9 - 5 = 8 - ......... là:",
    visual: "9 - 5  =  8 - ❓",
    options: ["6", "4", "2", "1"],
    answer: 1,
    explanation: "Ta có 9 - 5 = 4. Để 8 - ... = 4 thì số cần điền là 4 (vì 8 - 4 = 4).",
  },
  {
    q: "Trong hình dưới đây có mấy hình tam giác? (Đề 49)",
    image: "/assets/aistudio/image_6156c447.png",
    imageCrop: {
      viewBox: "600 532 228 174",
      width: 900,
      height: 1280,
    },
    options: ["5 hình", "6 hình", "7 hình", "4 hình"],
    answer: 2,
    explanation:
      "Nửa bên trái có 1 hình tam giác; nửa bên phải phía dưới có 3 hình tam giác (2 hình nhỏ + 1 hình ghép); nửa bên phải phía trên ghép với 2 phần dưới thành 3 hình tam giác nữa (1 hình trên, 1 hình ghép 2 phần, 1 hình lớn cả nửa phải). Tổng cộng 1 + 3 + 3 = 7 hình tam giác.",
  },
  {
    q: "Điền số thích hợp vào chỗ chấm (Đề 49):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 + 2 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 - 5 =" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 + 6 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 + 1 =" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 4 + 2 =" },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 + 4 - 5 =" },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["7"], ["5"], ["10"], ["5"], ["9"], ["4"]],
      displayAnswer: "7 · 5 · 10 · 5 · 9 · 4",
    },
    options: ["7, 5, 10, 5, 9, 4", "7, 5, 10, 5, 9, 4", "7, 5, 10, 5, 9, 4", "7, 5, 10, 5, 9, 4"],
    answer: 0,
    explanation:
      "9 - 4 + 2 = 7; 6 + 4 - 5 = 5; 8 - 4 + 6 = 10; 7 - 3 + 1 = 5; 3 + 4 + 2 = 9; 5 + 4 - 5 = 4.",
  },
  {
    q: "Chọn quả cà chua có số nhỏ nhất (màu xanh) và số lớn nhất (màu đỏ):",
    questionType: "essay",
    visual: "🍅 7  •  🍅 6  •  🍅 10  •  🍅 4  •  🍅 9  •  🍅 1  •  🍅 0",
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "Màu xanh (số nhỏ nhất):",
          parts: [{ type: "blank", blankIndex: 0, choices: ["7", "6", "10", "4", "9", "1", "0"] }],
        },
        {
          label: "Màu đỏ (số lớn nhất):",
          parts: [{ type: "blank", blankIndex: 1, choices: ["7", "6", "10", "4", "9", "1", "0"] }],
        },
      ],
      acceptedAnswers: [["0"], ["10"]],
      displayAnswer: "Xanh: 0 · Đỏ: 10",
    },
    options: ["Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10"],
    answer: 0,
    explanation: "Trong các số 7, 6, 10, 4, 9, 1, 0 thì số nhỏ nhất là 0 (màu xanh) và số lớn nhất là 10 (màu đỏ).",
  },
  {
    q: "Nhìn hình, điền số và dấu (>, <, =) thích hợp (Cá và Táo):",
    questionType: "essay",
    image: "/assets/aistudio/image_6156c447.png",
    imageCrop: {
      viewBox: "26 1012 800 158",
      width: 900,
      height: 1280,
    },
    essaySpec: {
      layout: "grid",
      items: [
        {
          label: "Hình cá:",
          parts: [
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          label: "Hình táo:",
          parts: [
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "blank", blankIndex: 4, choices: [">", "<", "="] },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["4"], ["="], ["4"], ["3", "2"], [">", "<"], ["2", "3"]],
      validExpressions: ["4=43>2", "4=42<3"],
      displayAnswer: "Cá: 4 = 4 · Táo: 3 > 2",
    },
    options: ["4 = 4 và 3 > 2", "4 = 4 và 3 > 2", "4 = 4 và 3 > 2", "4 = 4 và 3 > 2"],
    answer: 0,
    explanation:
      "Hình cá có 4 con bên trái và 4 con bên phải nên 4 = 4. Hình táo có 3 quả bên trái và 2 quả bên phải nên 3 > 2.",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 48 (image_c59106ac.png) ===
  {
    q: "Đếm số lượng từng loại quả trong hình và điền số thích hợp:",
    questionType: "essay",
    image: "/assets/aistudio/image_c59106ac.png",
    imageCrop: {
      viewBox: "28 188 844 134",
      width: 910,
      height: 1280,
    },
    essaySpec: {
      layout: "grid",
      items: [
        {
          label: "🍎 Táo:",
          parts: [{ type: "blank", blankIndex: 0, width: "sm" }],
        },
        {
          label: "🍌 Chuối:",
          parts: [{ type: "blank", blankIndex: 1, width: "sm" }],
        },
        {
          label: "🍊 Cam:",
          parts: [{ type: "blank", blankIndex: 2, width: "sm" }],
        },
        {
          label: "🥕 Cà rốt:",
          parts: [{ type: "blank", blankIndex: 3, width: "sm" }],
        },
      ],
      acceptedAnswers: [["6"], ["8"], ["8"], ["10"]],
      displayAnswer: "Táo: 6 · Chuối: 8 · Cam: 8 · Cà rốt: 10",
    },
    options: ["6, 8, 8, 10", "6, 8, 8, 10", "6, 8, 8, 10", "6, 8, 8, 10"],
    answer: 0,
    explanation: "Đếm từng ô từ trái sang phải: có 6 quả táo, 8 quả chuối, 8 quả cam và 10 củ cà rốt.",
  },
  {
    q: "Dấu cần điền vào chỗ chấm là: 2 + 5 ............ 3 + 6",
    visual: "2 + 5   ⬜   3 + 6",
    options: [">", "<", "=", "+"],
    answer: 1,
    explanation: "Ta có 2 + 5 = 7 và 3 + 6 = 9. Vì 7 < 9 nên dấu cần điền là '<'.",
  },
  {
    q: "Chọn số lớn nhất trong các số: 8, 7, 6, 9",
    visual: "8  •  7  •  6  •  9",
    options: ["8", "7", "6", "9"],
    answer: 3,
    explanation: "Trong các số 8, 7, 6, 9 thì số lớn nhất là 9.",
  },
  {
    q: "Chọn số bé nhất trong các số: 8, 10, 4, 7",
    visual: "8  •  10  •  4  •  7",
    options: ["8", "10", "4", "7"],
    answer: 2,
    explanation: "Trong các số 8, 10, 4, 7 thì số bé nhất là 4.",
  },
  {
    q: "Chọn số nhỏ nhất trong mỗi dãy số sau:",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          label: "b) 7, 3, 5, 4:",
          parts: [{ type: "blank", blankIndex: 0, choices: ["7", "3", "5", "4"] }],
        },
        {
          label: "c) 1, 3, 10, 8:",
          parts: [{ type: "blank", blankIndex: 1, choices: ["1", "3", "10", "8"] }],
        },
        {
          label: "d) 9, 2, 4, 10:",
          parts: [{ type: "blank", blankIndex: 2, choices: ["9", "2", "4", "10"] }],
        },
        {
          label: "e) 3, 5, 1, 6:",
          parts: [{ type: "blank", blankIndex: 3, choices: ["3", "5", "1", "6"] }],
        },
        {
          label: "f) 6, 9, 2, 5:",
          parts: [{ type: "blank", blankIndex: 4, choices: ["6", "9", "2", "5"] }],
        },
      ],
      acceptedAnswers: [["3"], ["1"], ["2"], ["1"], ["2"]],
      displayAnswer: "b) 3 · c) 1 · d) 2 · e) 1 · f) 2",
    },
    options: ["3, 1, 2, 1, 2", "3, 1, 2, 1, 2", "3, 1, 2, 1, 2", "3, 1, 2, 1, 2"],
    answer: 0,
    explanation: "Số nhỏ nhất ở từng câu là: b) 3; c) 1; d) 2; e) 1; f) 2.",
  },
  {
    q: "Điền số thích hợp vào ô trống theo mũi tên:",
    questionType: "essay",
    essaySpec: {
      layout: "list",
      items: [
        {
          parts: [
            { type: "text", text: "8  + 2 →" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "- 5 →" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "4  + 5 →" },
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "text", text: "- 3 →" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["10"], ["5"], ["9"], ["6"]],
      displayAnswer: "10 · 5 và 9 · 6",
    },
    options: ["10, 5, 9, 6", "10, 5, 9, 6", "10, 5, 9, 6", "10, 5, 9, 6"],
    answer: 0,
    explanation: "Dãy 1: 8 + 2 = 10, 10 - 5 = 5. Dãy 2: 4 + 5 = 9, 9 - 3 = 6.",
  },
  {
    q: "Quan sát hình bên và cho biết hình bên có mấy hình vuông, mấy hình chữ nhật?",
    questionType: "essay",
    diagramId: "grid-2x3",
    essaySpec: {
      layout: "list",
      items: [
        {
          parts: [
            { type: "text", text: "Có tất cả" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "hình vuông" },
          ],
        },
        {
          parts: [
            { type: "text", text: "Có tất cả" },
            { type: "blank", blankIndex: 1, width: "sm" },
            { type: "text", text: "hình chữ nhật" },
          ],
        },
      ],
      acceptedAnswers: [["8"], ["10", "18"]],
      displayAnswer: "8 hình vuông · 10 hình chữ nhật (hoặc 18 nếu tính cả hình vuông)",
    },
    options: ["8 và 10", "8 và 10", "8 và 10", "8 và 10"],
    answer: 0,
    explanation:
      "Có 6 ô vuông nhỏ và 2 hình vuông lớn (ghép 2×2) → 8 hình vuông. Hình chữ nhật không vuông gồm: 4 hình ghép 2 ô ngang, 2 hình ghép 3 ô ngang, 3 hình ghép 2 ô dọc và 1 hình lớn 2×3 → 10 hình chữ nhật (hoặc 18 nếu tính cả hình vuông).",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 6 (image_570e4005.png) ===
  {
    q: "Số thích hợp điền vào chỗ chấm là: 7 > ............",
    visual: "7  >  ❓",
    options: ["6", "7", "8", "9"],
    answer: 0,
    explanation: "Trong các số 6, 7, 8, 9 chỉ có số 6 nhỏ hơn 7 (7 > 6).",
  },
  {
    q: "Số bé nhất trong các số: 6, 0, 1, 5, 10 là:",
    visual: "6  •  0  •  1  •  5  •  10",
    options: ["6", "10", "1", "0"],
    answer: 3,
    explanation: "Trong các số trên, số 0 là số bé nhất.",
  },
  {
    q: "Các số: 1, 3, 8, 2, 9 được xếp theo thứ tự từ lớn đến bé là:",
    visual: "1  •  3  •  8  •  2  •  9",
    options: [
      "9, 8, 3, 2, 1",
      "1, 2, 3, 8, 9",
      "8, 9, 2, 3, 1",
      "9, 3, 8, 2, 1",
    ],
    answer: 0,
    explanation: "Xếp từ lớn đến bé: 9 > 8 > 3 > 2 > 1.",
  },
  {
    q: "Số cần điền vào phép tính 9 - 2 = 1 + ......... là:",
    visual: "9 - 2  =  1 + ❓",
    options: ["7", "4", "6", "1"],
    answer: 2,
    explanation: "Ta có 9 - 2 = 7. Để 1 + ... = 7 thì số cần điền là 6 (vì 1 + 6 = 7).",
  },
  {
    q: "Trong hình dưới đây có mấy hình chữ nhật? (Đề 6)",
    image: "/assets/aistudio/image_570e4005.png",
    imageCrop: {
      viewBox: "638 560 232 138",
      width: 918,
      height: 1280,
    },
    options: ["7", "8", "9", "5"],
    answer: 2,
    explanation:
      "Có 4 hình chữ nhật đơn, 2 hình ghép theo hàng ngang, 2 hình ghép theo cột dọc và 1 hình chữ nhật lớn ngoài cùng. Tổng cộng 4 + 2 + 2 + 1 = 9 hình chữ nhật.",
  },
  {
    q: "Điền số thích hợp vào chỗ chấm (Đề 6):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 =" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 3 =" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 =" },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 4 =" },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 - 4 =" },
            { type: "blank", blankIndex: 6, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 4 =" },
            { type: "blank", blankIndex: 7, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["5"], ["10"], ["4"], ["9"], ["4"], ["7"], ["1"], ["6"]],
      displayAnswer: "5 · 10 · 4 · 9 · 4 · 7 · 1 · 6",
    },
    options: ["5, 10, 4, 9, 4, 7, 1, 6", "5, 10, 4, 9, 4, 7, 1, 6", "5, 10, 4, 9, 4, 7, 1, 6", "5, 10, 4, 9, 4, 7, 1, 6"],
    answer: 0,
    explanation:
      "9 - 4 = 5; 6 + 4 = 10; 8 - 4 = 4; 6 + 3 = 9; 7 - 3 = 4; 3 + 4 = 7; 5 - 4 = 1; 2 + 4 = 6.",
  },
  {
    q: "Chọn quả táo có số nhỏ nhất (màu xanh) và số lớn nhất (màu đỏ):",
    questionType: "essay",
    visual: "🍏 0  •  🍎 10  •  🍎 9  •  🍎 6  •  🍎 3",
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "Màu xanh (số nhỏ nhất):",
          parts: [{ type: "blank", blankIndex: 0, choices: ["0", "10", "9", "6", "3"] }],
        },
        {
          label: "Màu đỏ (số lớn nhất):",
          parts: [{ type: "blank", blankIndex: 1, choices: ["0", "10", "9", "6", "3"] }],
        },
      ],
      acceptedAnswers: [["0"], ["10"]],
      displayAnswer: "Xanh: 0 · Đỏ: 10",
    },
    options: ["Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10", "Xanh: 0, Đỏ: 10"],
    answer: 0,
    explanation: "Trong các số 0, 10, 9, 6, 3 thì số nhỏ nhất là 0 (màu xanh) và số lớn nhất là 10 (màu đỏ).",
  },
  {
    q: "Nhìn hình, điền số và dấu (>, <, =) thích hợp (Vịt và Dâu tây):",
    questionType: "essay",
    image: "/assets/aistudio/image_570e4005.png",
    imageCrop: {
      viewBox: "26 1008 816 164",
      width: 918,
      height: 1280,
    },
    essaySpec: {
      layout: "grid",
      items: [
        {
          label: "Hình vịt:",
          parts: [
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          label: "Hình dâu tây:",
          parts: [
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "blank", blankIndex: 4, choices: [">", "<", "="] },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["3", "4"], ["<", ">"], ["4", "3"], ["4", "3"], [">", "<"], ["3", "4"]],
      validExpressions: ["3<44>3", "3<43<4", "4>34>3", "4>33<4"],
      displayAnswer: "Vịt: 3 < 4 · Dâu tây: 4 > 3",
    },
    options: ["3 < 4 và 4 > 3", "3 < 4 và 4 > 3", "3 < 4 và 4 > 3", "3 < 4 và 4 > 3"],
    answer: 0,
    explanation:
      "Hình vịt có 3 con bên trái và 4 con bên phải nên 3 < 4. Hình dâu tây có 4 quả bên trái và 3 quả bên phải nên 4 > 3.",
  },

  // === ÔN TẬP CUỐI HỌC KÌ I - TOÁN SỐ 3 (image_e935b33e.png) ===
  {
    q: "Kết quả của phép tính 6 - 2 + 1 là:",
    visual: "6 - 2 + 1 = ❓",
    options: ["4", "5", "6", "7"],
    answer: 1,
    explanation: "Tính từ trái sang phải: 6 - 2 = 4, rồi 4 + 1 = 5.",
  },
  {
    q: "Số còn thiếu trong dãy số 9; 7; 5; .......; 1 là:",
    visual: "9  •  7  •  5  •  ❓  •  1",
    options: ["5", "4", "3", "2"],
    answer: 2,
    explanation: "Dãy các số lẻ giảm dần 2 đơn vị: 9, 7, 5, 3, 1. Số còn thiếu là 3.",
  },
  {
    q: "Số thích hợp điền vào chỗ chấm là: 4 + ........ = 7 + 1",
    visual: "4 + ❓  =  7 + 1",
    options: ["4", "3", "5", "2"],
    answer: 0,
    explanation: "Ta có 7 + 1 = 8. Để 4 + ... = 8 thì số cần điền là 4 (vì 4 + 4 = 8).",
  },
  {
    q: "Dãy số được sắp xếp theo thứ tự tăng dần là:",
    visual: "Bé ➡️ Lớn",
    options: ["1; 3; 4; 7", "3; 4; 2; 6", "7; 4; 3; 0", "8; 6; 4; 7"],
    answer: 0,
    explanation: "Dãy 1; 3; 4; 7 được xếp đúng theo thứ tự tăng dần (1 < 3 < 4 < 7).",
  },
  {
    q: "Các số lớn hơn 5 và nhỏ hơn 8 là:",
    visual: "5  <  ❓  <  8",
    options: ["5; 6; 7; 8", "6; 7; 8", "6; 7", "5; 6; 7"],
    answer: 2,
    explanation: "Các số vừa lớn hơn 5 vừa nhỏ hơn 8 là 6 và 7.",
  },
  {
    q: "Dấu thích hợp điền vào chỗ chấm là: 6 - 3 .......... 8 - 2",
    visual: "6 - 3   ⬜   8 - 2",
    options: [">", "<", "=", "+"],
    answer: 1,
    explanation: "Ta có 6 - 3 = 3 và 8 - 2 = 6. Vì 3 < 6 nên dấu cần điền là '<'.",
  },
  {
    q: "Trong vườn nhà bà có 4 cây cam và 5 cây bưởi. Vậy trong vườn có tất cả số cây là:",
    visual: "🍊 4 cây cam  ➕  🍐 5 cây bưởi",
    options: ["1 cây", "8 cây", "9 cây", "7 cây"],
    answer: 2,
    explanation: "Tổng số cây trong vườn là: 4 + 5 = 9 (cây).",
  },
  {
    q: "Hình bên có bao nhiêu khối lập phương?",
    image: "/assets/aistudio/image_e935b33e.png",
    imageCrop: {
      viewBox: "552 722 192 140",
      width: 862,
      height: 1280,
    },
    options: ["3 khối", "4 khối", "5 khối", "6 khối"],
    answer: 3,
    explanation:
      "Đếm theo từng cột: cột trước bên trái có 1 khối, cột cao ở sau có 3 khối, cột bên phải có 2 khối. Tổng cộng 1 + 3 + 2 = 6 khối lập phương.",
  },
  {
    q: "Tính nhẩm và điền số thích hợp (Ôn tập HK1 - Đề 3):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "10 - 8 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 - 4 + 7 =" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "10 - 6 - 2 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 5 + 6 =" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 =" },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 2 + 1 =" },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "9 - 3 + 1 =" },
            { type: "blank", blankIndex: 6, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "10 - 5 + 3 =" },
            { type: "blank", blankIndex: 7, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["2"], ["9"], ["2"], ["9"], ["4"], ["6"], ["7"], ["8"]],
      displayAnswer: "2 · 9 · 2 · 9 · 4 · 6 · 7 · 8",
    },
    options: ["2, 9, 2, 9, 4, 6, 7, 8", "2, 9, 2, 9, 4, 6, 7, 8", "2, 9, 2, 9, 4, 6, 7, 8", "2, 9, 2, 9, 4, 6, 7, 8"],
    answer: 0,
    explanation:
      "10 - 8 = 2; 6 - 4 + 7 = 9; 10 - 6 - 2 = 2; 8 - 5 + 6 = 9; 7 - 3 = 4; 3 + 2 + 1 = 6; 9 - 3 + 1 = 7; 10 - 5 + 3 = 8.",
  },
  {
    q: "Nối ô tô với cây xăng tương ứng (7, 5, 8, 9):",
    questionType: "essay",
    image: "/assets/aistudio/image_e935b33e.png",
    imageCrop: {
      viewBox: "92 972 644 218",
      width: 862,
      height: 1280,
    },
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "5 + 1 >" },
            { type: "blank", blankIndex: 0, choices: ["7", "5", "8", "9"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 <" },
            { type: "blank", blankIndex: 1, choices: ["7", "5", "8", "9"] },
            { type: "text", text: "< 8" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 2 <" },
            { type: "blank", blankIndex: 2, choices: ["7", "5", "8", "9"] },
          ],
        },
        {
          parts: [
            { type: "blank", blankIndex: 3, choices: ["7", "5", "8", "9"] },
            { type: "text", text: "= 4 + 1 + 3" },
          ],
        },
      ],
      acceptedAnswers: [["5"], ["7"], ["9"], ["8"]],
      displayAnswer: "5 + 1 > 5 · 6 < 7 < 8 · 6 + 2 < 9 · 8 = 4 + 1 + 3",
    },
    options: ["5, 7, 9, 8", "5, 7, 9, 8", "5, 7, 9, 8", "5, 7, 9, 8"],
    answer: 0,
    explanation: "5 + 1 = 6 > 5; 6 < 7 < 8; 6 + 2 = 8 < 9; 8 = 4 + 1 + 3.",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 5 (image_679a0782.png) ===
  {
    q: "Số lớn nhất trong các số sau là: 2, 3, 9, 6, 8:",
    visual: "2  •  3  •  9  •  6  •  8",
    options: ["2", "0", "9", "3"],
    answer: 2,
    explanation: "Trong các số 2, 3, 9, 6, 8 thì số lớn nhất là 9.",
  },
  {
    q: "Số bé nhất trong các số: 6, 8, 1, 5, 9 là:",
    visual: "6  •  8  •  1  •  5  •  9",
    options: ["6", "9", "1", "5"],
    answer: 2,
    explanation: "Trong các số 6, 8, 1, 5, 9 thì số bé nhất là 1.",
  },
  {
    q: "Các số: 1, 3, 8, 2, 9 được xếp theo thứ tự từ bé đến lớn là:",
    visual: "1  •  3  •  8  •  2  •  9",
    options: [
      "1, 3, 8, 2, 9",
      "1, 2, 3, 8, 9",
      "8, 9, 2, 3, 1",
      "1, 2, 8, 3, 9",
    ],
    answer: 1,
    explanation: "Xếp từ bé đến lớn: 1 < 2 < 3 < 8 < 9.",
  },
  {
    q: "Số cần điền vào phép tính 7 + 2 = 0 + ......... là:",
    visual: "7 + 2  =  0 + ❓",
    options: ["9", "7", "0", "1"],
    answer: 0,
    explanation: "Ta có 7 + 2 = 9. Để 0 + ... = 9 thì số cần điền là 9.",
  },
  {
    q: "Trong hình dưới đây có mấy hình chữ nhật? (Đề 5)",
    image: "/assets/aistudio/image_679a0782.png",
    imageCrop: {
      viewBox: "602 515 266 158",
      width: 915,
      height: 1280,
    },
    options: ["4", "6", "5", "3"],
    answer: 1,
    explanation:
      "Có 3 hình chữ nhật đơn lẻ, 2 hình chữ nhật ghép bởi 2 phần cạnh nhau và 1 hình chữ nhật lớn ngoài cùng. Tổng cộng 3 + 2 + 1 = 6 hình chữ nhật.",
  },
  {
    q: "Đúng ghi Đ, sai ghi S (Đề 5):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 = 5" },
            { type: "blank", blankIndex: 0, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 = 9" },
            { type: "blank", blankIndex: 1, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 = 3" },
            { type: "blank", blankIndex: 2, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 3 = 9" },
            { type: "blank", blankIndex: 3, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 = 2" },
            { type: "blank", blankIndex: 4, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 4 = 7" },
            { type: "blank", blankIndex: 5, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 - 4 = 1" },
            { type: "blank", blankIndex: 6, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 4 = 6" },
            { type: "blank", blankIndex: 7, choices: ["Đ", "S"] },
          ],
        },
      ],
      acceptedAnswers: [["Đ"], ["S"], ["S"], ["Đ"], ["S"], ["Đ"], ["Đ"], ["Đ"]],
      displayAnswer: "Đ · S · S · Đ · S · Đ · Đ · Đ",
    },
    options: ["Đ, S, S, Đ, S, Đ, Đ, Đ", "Đ, S, S, Đ, S, Đ, Đ, Đ", "Đ, S, S, Đ, S, Đ, Đ, Đ", "Đ, S, S, Đ, S, Đ, Đ, Đ"],
    answer: 0,
    explanation:
      "9 - 4 = 5 (Đ); 6 + 4 = 10 ≠ 9 (S); 8 - 4 = 4 ≠ 3 (S); 6 + 3 = 9 (Đ); 7 - 3 = 4 ≠ 2 (S); 3 + 4 = 7 (Đ); 5 - 4 = 1 (Đ); 2 + 4 = 6 (Đ).",
  },
  {
    q: "Điền số thích hợp vào ô trống (Đề 5):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "5 -" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "= 2" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 -" },
            { type: "blank", blankIndex: 1, width: "sm" },
            { type: "text", text: "= 0" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 -" },
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "text", text: "= 1" },
          ],
        },
        {
          parts: [
            { type: "text", text: "4 -" },
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "text", text: "= 1" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankIndex: 4, width: "sm" },
            { type: "text", text: "= 3" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 -" },
            { type: "blank", blankIndex: 5, width: "sm" },
            { type: "text", text: "= 4" },
          ],
        },
      ],
      acceptedAnswers: [["3"], ["3"], ["5"], ["3"], ["4"], ["4"]],
      displayAnswer: "3 · 3 · 5 · 3 · 4 · 4",
    },
    options: ["3, 3, 5, 3, 4, 4", "3, 3, 5, 3, 4, 4", "3, 3, 5, 3, 4, 4", "3, 3, 5, 3, 4, 4"],
    answer: 0,
    explanation: "5 - 3 = 2; 3 - 3 = 0; 6 - 5 = 1; 4 - 3 = 1; 7 - 4 = 3; 8 - 4 = 4.",
  },
  {
    q: "Chọn quả táo có số thích hợp với mỗi phép so sánh (0, 10, 9, 6, 3):",
    questionType: "essay",
    visual: "🍎 0  •  🍎 10  •  🍎 9  •  🍎 6  •  🍎 3",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 >" },
            { type: "blank", blankIndex: 0, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "1 <" },
            { type: "blank", blankIndex: 1, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 >" },
            { type: "blank", blankIndex: 2, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 =" },
            { type: "blank", blankIndex: 3, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 >" },
            { type: "blank", blankIndex: 4, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
      ],
      acceptedAnswers: [
        ["0", "3", "6"],
        ["10", "9", "6", "3"],
        ["0", "3", "6"],
        ["3"],
        ["0", "3", "6"],
      ],
      displayAnswer: "9 > 6 · 1 < 10 · 8 > 0 · 3 = 3 · 7 > 6 (hoặc 0, 3)",
    },
    options: ["9 > 6, 1 < 10, 8 > 0, 3 = 3, 7 > 6", "9 > 6, 1 < 10, 8 > 0, 3 = 3, 7 > 6", "9 > 6, 1 < 10, 8 > 0, 3 = 3, 7 > 6", "9 > 6, 1 < 10, 8 > 0, 3 = 3, 7 > 6"],
    answer: 0,
    explanation:
      "3 = 3; các số bé hơn 7, 8, 9 trong nhóm là 0, 3, 6; các số lớn hơn 1 trong nhóm là 3, 6, 9, 10.",
  },

  // === KIỂM TRA GIỮA KÌ 1 - ĐỀ 8 (image_26e811fc.png) ===
  {
    q: "Số liền trước số 4 là:",
    visual: "❓ ➡️ 4",
    options: ["5", "3", "2", "6"],
    answer: 1,
    explanation: "Số liền trước số 4 là 4 - 1 = 3.",
  },
  {
    q: "Số liền sau số 8 là:",
    visual: "8 ➡️ ❓",
    options: ["7", "9", "2", "4"],
    answer: 1,
    explanation: "Số liền sau số 8 là 8 + 1 = 9.",
  },
  {
    q: "Các số chẵn là:",
    visual: "🔢  2  •  4  •  6  •  8  •  10",
    options: ["1, 3, 8, 2", "2, 6, 8, 10", "8, 4, 3, 2", "2, 5, 6, 8"],
    answer: 1,
    explanation: "Dãy gồm toàn các số chẵn là 2, 6, 8, 10.",
  },
  {
    q: "Số cần điền vào phép tính 7 - 2 = 3 + ......... là:",
    visual: "7 - 2  =  3 + ❓",
    options: ["2", "5", "4", "1"],
    answer: 0,
    explanation: "Ta có 7 - 2 = 5. Để 3 + ... = 5 thì số cần điền là 2 (vì 3 + 2 = 5).",
  },
  {
    q: "Trong hình dưới đây có mấy hình tam giác? (Đề 8)",
    image: "/assets/aistudio/image_26e811fc.png",
    imageCrop: {
      viewBox: "634 526 254 170",
      width: 911,
      height: 1280,
    },
    options: ["4 hình", "6 hình", "5 hình", "3 hình"],
    answer: 2,
    explanation:
      "Nửa trái có 2 hình tam giác, nửa phải có 2 hình tam giác và ghép 2 phần ở giữa phía trên được thêm 1 hình tam giác lớn. Tổng cộng 2 + 2 + 1 = 5 hình tam giác.",
  },
  {
    q: "Đúng ghi Đ, sai ghi S (Đề 8):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 = 5" },
            { type: "blank", blankIndex: 0, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 > 9" },
            { type: "blank", blankIndex: 1, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 > 3" },
            { type: "blank", blankIndex: 2, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 3 < 9" },
            { type: "blank", blankIndex: 3, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 3 < 2" },
            { type: "blank", blankIndex: 4, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 4 < 7" },
            { type: "blank", blankIndex: 5, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 - 4 < 1" },
            { type: "blank", blankIndex: 6, choices: ["Đ", "S"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 4 = 6" },
            { type: "blank", blankIndex: 7, choices: ["Đ", "S"] },
          ],
        },
      ],
      acceptedAnswers: [["Đ"], ["Đ"], ["Đ"], ["S"], ["S"], ["S"], ["S"], ["Đ"]],
      displayAnswer: "Đ · Đ · Đ · S · S · S · S · Đ",
    },
    options: ["Đ, Đ, Đ, S, S, S, S, Đ", "Đ, Đ, Đ, S, S, S, S, Đ", "Đ, Đ, Đ, S, S, S, S, Đ", "Đ, Đ, Đ, S, S, S, S, Đ"],
    answer: 0,
    explanation:
      "9 - 4 = 5 (Đ); 6 + 4 = 10 > 9 (Đ); 8 - 4 = 4 > 3 (Đ); 6 + 3 = 9 (nên < 9 là S); 7 - 3 = 4 (S); 3 + 4 = 7 (S); 5 - 4 = 1 (S); 2 + 4 = 6 (Đ).",
  },
  {
    q: "Điền số thích hợp vào ô trống (Đề 8):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "6 +" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "= 8" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 -" },
            { type: "blank", blankIndex: 1, width: "sm" },
            { type: "text", text: "= 0" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 +" },
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "text", text: "= 8" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 +" },
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "text", text: "= 9" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankIndex: 4, width: "sm" },
            { type: "text", text: "= 5" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 -" },
            { type: "blank", blankIndex: 5, width: "sm" },
            { type: "text", text: "= 3" },
          ],
        },
      ],
      acceptedAnswers: [["2"], ["5"], ["3"], ["4"], ["2"], ["5"]],
      displayAnswer: "2 · 5 · 3 · 4 · 2 · 5",
    },
    options: ["2, 5, 3, 4, 2, 5", "2, 5, 3, 4, 2, 5", "2, 5, 3, 4, 2, 5", "2, 5, 3, 4, 2, 5"],
    answer: 0,
    explanation: "6 + 2 = 8; 5 - 5 = 0; 5 + 3 = 8; 5 + 4 = 9; 7 - 2 = 5; 8 - 5 = 3.",
  },
  {
    q: "Nối phép tính với quả táo có kết quả tương ứng (0, 10, 9, 6, 3):",
    questionType: "essay",
    visual: "🍎 0  •  🍎 10  •  🍎 9  •  🍎 6  •  🍎 3",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "7 + 3 =" },
            { type: "blank", blankIndex: 0, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "4 + 5 =" },
            { type: "blank", blankIndex: 1, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 8 =" },
            { type: "blank", blankIndex: 2, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 4 =" },
            { type: "blank", blankIndex: 3, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 4 =" },
            { type: "blank", blankIndex: 4, choices: ["0", "10", "9", "6", "3"] },
          ],
        },
      ],
      acceptedAnswers: [["10"], ["9"], ["0"], ["3"], ["6"]],
      displayAnswer: "10 · 9 · 0 · 3 · 6",
    },
    options: ["10, 9, 0, 3, 6", "10, 9, 0, 3, 6", "10, 9, 0, 3, 6", "10, 9, 0, 3, 6"],
    answer: 0,
    explanation: "7 + 3 = 10; 4 + 5 = 9; 8 - 8 = 0; 7 - 4 = 3; 2 + 4 = 6.",
  },

  // === ÔN TẬP CUỐI HỌC KÌ I - TOÁN SỐ 1 (image_e7021736.png) ===
  {
    q: "Số cần điền vào chỗ chấm là: 5 - ........... = 2",
    visual: "5  -  ❓  =  2",
    options: ["7", "2", "3", "4"],
    answer: 2,
    explanation: "Ta có 5 - 3 = 2. Số cần điền là 3.",
  },
  {
    q: "Cho dãy số 1; 3; .......; 7; 9. Số thích hợp điền vào chỗ chấm là:",
    visual: "1  •  3  •  ❓  •  7  •  9",
    options: ["4", "5", "6", "8"],
    answer: 1,
    explanation: "Dãy số lẻ tăng thêm 2 đơn vị: 1, 3, 5, 7, 9. Số thích hợp là 5.",
  },
  {
    q: "Dấu thích hợp vào chỗ chấm là: 10 - 5 ......... 3 + 4",
    visual: "10 - 5   ⬜   3 + 4",
    options: [">", "<", "=", "+"],
    answer: 1,
    explanation: "Ta có 10 - 5 = 5 và 3 + 4 = 7. Vì 5 < 7 nên dấu cần điền là '<'.",
  },
  {
    q: "Các số 4; 2; 7; 1; 9 được sắp xếp theo thứ tự tăng dần là:",
    visual: "4  •  2  •  7  •  1  •  9",
    options: ["1; 2; 4; 7; 9", "9; 7; 4; 2; 1", "1; 4; 2; 7; 9", "1; 2; 7; 4; 9"],
    answer: 0,
    explanation: "Thứ tự tăng dần từ bé đến lớn là: 1; 2; 4; 7; 9.",
  },
  {
    q: "Phép tính phù hợp với hình táo bên là:",
    image: "/assets/aistudio/image_e7021736.png",
    imageCrop: {
      viewBox: "552 452 216 152",
      width: 870,
      height: 1280,
    },
    options: ["2 + 4 = 6", "4 + 2 = 6", "6 - 2 = 4", "4 - 2 = 2"],
    answer: 2,
    explanation:
      "Ban đầu có 6 quả táo, đã ăn hết 2 quả (còn 2 lõi táo) nên còn lại 4 quả nguyên. Phép tính phù hợp là 6 - 2 = 4.",
  },
  {
    q: "Các số lớn hơn 5 và bé hơn 9 là:",
    visual: "5  <  ❓  <  9",
    options: ["5; 6; 7; 8; 9", "6; 7; 8", "6; 7; 8; 9", "5; 6; 7; 8"],
    answer: 1,
    explanation: "Các số vừa lớn hơn 5 vừa bé hơn 9 là: 6; 7; 8.",
  },
  {
    q: "Một đàn gà có 5 con gà con và 1 con gà mẹ. Hỏi đàn gà đó có tất cả bao nhiêu con?",
    visual: "🐥🐥🐥🐥🐥  ➕  🐔",
    options: ["4 con", "5 con", "6 con", "7 con"],
    answer: 2,
    explanation: "Đàn gà có tất cả: 5 + 1 = 6 (con).",
  },
  {
    q: "Số cần điền vào chỗ chấm là: 3 + ....... > 10 - 2",
    visual: "3 + ❓  >  10 - 2",
    options: ["6", "5", "4", "3"],
    answer: 0,
    explanation: "Ta có 10 - 2 = 8. Để 3 + ... > 8 thì 3 + 6 = 9 > 8. Vậy số cần điền là 6.",
  },
  {
    q: "Tính nhẩm và điền số thích hợp trên củ cà rốt:",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "3 + 2 + 4 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 - 3 + 8 =" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 6 - 5 =" },
            { type: "blank", blankIndex: 2, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "3 + 5 - 2 =" },
            { type: "blank", blankIndex: 3, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 - 6 + 5 =" },
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
        {
          parts: [
            { type: "text", text: "4 - 3 - 1 =" },
            { type: "blank", blankIndex: 5, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["9"], ["10"], ["4"], ["6"], ["5"], ["0"]],
      displayAnswer: "9 · 10 · 4 · 6 · 5 · 0",
    },
    options: ["9, 10, 4, 6, 5, 0", "9, 10, 4, 6, 5, 0", "9, 10, 4, 6, 5, 0", "9, 10, 4, 6, 5, 0"],
    answer: 0,
    explanation:
      "3 + 2 + 4 = 9; 5 - 3 + 8 = 10; 3 + 6 - 5 = 4; 3 + 5 - 2 = 6; 6 - 6 + 5 = 5; 4 - 3 - 1 = 0.",
  },
  {
    q: "Điền dấu >, <, = thích hợp vào ô trống (Mèo con):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "6 - 2" },
            { type: "blank", blankIndex: 0, choices: [">", "<", "="] },
            { type: "text", text: "7 - 5" },
          ],
        },
        {
          parts: [
            { type: "text", text: "9 - 3" },
            { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
            { type: "text", text: "4 + 2 - 1" },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 0" },
            { type: "blank", blankIndex: 2, choices: [">", "<", "="] },
            { type: "text", text: "8 - 2" },
          ],
        },
        {
          parts: [
            { type: "text", text: "1 + 5" },
            { type: "blank", blankIndex: 3, choices: [">", "<", "="] },
            { type: "text", text: "8 - 1 - 1" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5" },
            { type: "blank", blankIndex: 4, choices: [">", "<", "="] },
            { type: "text", text: "10 - 3 + 1" },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 4" },
            { type: "blank", blankIndex: 5, choices: [">", "<", "="] },
            { type: "text", text: "3 + 3 + 0" },
          ],
        },
      ],
      acceptedAnswers: [[">"], [">"], ["<"], ["="], ["<"], ["="]],
      displayAnswer: "> · > · < · = · < · =",
    },
    options: [">, >, <, =, <, =", ">, >, <, =, <, =", ">, >, <, =, <, =", ">, >, <, =, <, ="],
    answer: 0,
    explanation:
      "6 - 2 = 4 > 2; 9 - 3 = 6 > 5; 2 + 0 = 2 < 6; 1 + 5 = 6 = 6; 5 < 8; 2 + 4 = 6 = 6.",
  },

  // === B. TỰ LUẬN (7,0 ĐIỂM) (image_518594da.png) ===
  {
    q: "Điền số thích hợp vào ô trống (Bài tập tự luận):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "4 + 3 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "+ 6" },
          ],
        },
        {
          parts: [
            { type: "text", text: "7 - 2 >" },
            { type: "blank", blankIndex: 1, width: "sm" },
            { type: "text", text: "+ 3" },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 6 - 2 <" },
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "text", text: "- 1 + 4" },
          ],
        },
        {
          parts: [
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "text", text: "- 5 < 3 + 2" },
          ],
        },
        {
          parts: [
            { type: "text", text: "9 -" },
            { type: "blank", blankIndex: 4, width: "sm" },
            { type: "text", text: "= 6" },
          ],
        },
        {
          parts: [
            { type: "text", text: "10 - 4 + 0 >" },
            { type: "blank", blankIndex: 5, width: "sm" },
            { type: "text", text: "- 3" },
          ],
        },
      ],
      acceptedAnswers: [
        ["1"],
        ["0", "1"],
        ["4", "5", "6", "7", "8", "9", "10"],
        ["5", "6", "7", "8", "9"],
        ["3"],
        ["3", "4", "5", "6", "7", "8"],
      ],
      displayAnswer: "1 · 0 hoặc 1 · 4..10 · 5..9 · 3 · 3..8",
    },
    options: ["1, 1, 4, 6, 3, 5", "1, 1, 4, 6, 3, 5", "1, 1, 4, 6, 3, 5", "1, 1, 4, 6, 3, 5"],
    answer: 0,
    explanation:
      "4 + 3 = 1 + 6 (= 7); 5 > 0 + 3 hoặc 1 + 3; 6 < □ + 3 (□ từ 4 trở lên); □ - 5 < 5 (□ từ 5 đến 9); 9 - 3 = 6; 6 > □ - 3 (□ từ 3 đến 8).",
  },
  {
    q: "Cho các số 5, 1, 2, 4, 7. Hãy thực hiện các yêu cầu sau:",
    questionType: "essay",
    visual: "🐧 5  •  🐧 1  •  🐧 2  •  🐧 4  •  🐧 7",
    essaySpec: {
      layout: "list",
      items: [
        {
          label: "a) Số lớn nhất là:",
          parts: [{ type: "blank", blankIndex: 0, width: "sm" }],
        },
        {
          label: "b) Số bé nhất là:",
          parts: [{ type: "blank", blankIndex: 1, width: "sm" }],
        },
        {
          label: "c) Sắp xếp từ bé đến lớn:",
          parts: [
            { type: "blank", blankIndex: 2, width: "sm" },
            { type: "blank", blankIndex: 3, width: "sm" },
            { type: "blank", blankIndex: 4, width: "sm" },
            { type: "blank", blankIndex: 5, width: "sm" },
            { type: "blank", blankIndex: 6, width: "sm" },
          ],
        },
        {
          label: "d) Số lớn nhất cộng với số bé nhất bằng:",
          parts: [{ type: "blank", blankIndex: 7, width: "sm" }],
        },
      ],
      acceptedAnswers: [["7"], ["1"], ["1"], ["2"], ["4"], ["5"], ["7"], ["8"]],
      displayAnswer: "a) 7 · b) 1 · c) 1, 2, 4, 5, 7 · d) 8",
    },
    options: ["a) 7, b) 1, c) 1 2 4 5 7, d) 8", "a) 7, b) 1, c) 1 2 4 5 7, d) 8", "a) 7, b) 1, c) 1 2 4 5 7, d) 8", "a) 7, b) 1, c) 1 2 4 5 7, d) 8"],
    answer: 0,
    explanation:
      "Số lớn nhất là 7, số bé nhất là 1. Sắp xếp từ bé đến lớn: 1, 2, 4, 5, 7. Tổng số lớn nhất và số bé nhất: 7 + 1 = 8.",
  },
  {
    q: "Điền dấu >, <, = thích hợp (Bài tập tự luận):",
    questionType: "essay",
    essaySpec: {
      layout: "grid",
      items: [
        {
          parts: [
            { type: "text", text: "5 + 2" },
            { type: "blank", blankIndex: 0, choices: [">", "<", "="] },
            { type: "text", text: "10 - 3" },
          ],
        },
        {
          parts: [
            { type: "text", text: "2 + 7" },
            { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
            { type: "text", text: "5 - 2" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 6 + 3" },
            { type: "blank", blankIndex: 2, choices: [">", "<", "="] },
            { type: "text", text: "2 + 3" },
          ],
        },
        {
          parts: [
            { type: "text", text: "5 + 4 - 2" },
            { type: "blank", blankIndex: 3, choices: [">", "<", "="] },
            { type: "text", text: "2 + 8" },
          ],
        },
        {
          parts: [
            { type: "text", text: "6 + 4 - 8" },
            { type: "blank", blankIndex: 4, choices: [">", "<", "="] },
            { type: "text", text: "5 - 3 + 0" },
          ],
        },
        {
          parts: [
            { type: "text", text: "8 - 4 + 2" },
            { type: "blank", blankIndex: 5, choices: [">", "<", "="] },
            { type: "text", text: "9 + 0" },
          ],
        },
      ],
      acceptedAnswers: [["="], [">"], ["="], ["<"], ["="], ["<"]],
      displayAnswer: "= · > · = · < · = · <",
    },
    options: ["=, >, =, <, =, <", "=, >, =, <, =, <", "=, >, =, <, =, <", "=, >, =, <, =, <"],
    answer: 0,
    explanation:
      "5 + 2 = 7 = 10 - 3; 2 + 7 = 9 > 3; 8 - 6 + 3 = 5 = 2 + 3; 5 + 4 - 2 = 7 < 10; 6 + 4 - 8 = 2 = 5 - 3 + 0; 8 - 4 + 2 = 6 < 9.",
  },
  {
    q: "Nhà Minh có 5 con gà, bác Linh cho nhà em thêm 3 con gà nữa. Hỏi nhà Minh có tất cả bao nhiêu con gà?",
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
            { type: "blank", blankIndex: 4, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["5", "3"], ["+"], ["3", "5"], ["="], ["8"]],
      validExpressions: ["5+3=8", "3+5=8"],
      displayAnswer: "5 + 3 = 8",
    },
    options: ["5 + 3 = 8", "5 + 3 = 8", "5 + 3 = 8", "5 + 3 = 8"],
    answer: 0,
    explanation: "Nhà Minh có tất cả số con gà là: 5 + 3 = 8 (con gà).",
  },
  {
    q: "Đếm hình: Quan sát hình dưới đây và điền số hình tam giác thích hợp:",
    questionType: "essay",
    image: "/assets/aistudio/image_518594da.png",
    imageCrop: {
      viewBox: "470 1030 340 178",
      width: 971,
      height: 1280,
    },
    essaySpec: {
      layout: "list",
      items: [
        {
          parts: [
            { type: "text", text: "Có" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "hình tam giác" },
          ],
        },
      ],
      acceptedAnswers: [["11"]],
      displayAnswer: "11 hình tam giác",
    },
    options: ["11 hình tam giác", "11 hình tam giác", "11 hình tam giác", "11 hình tam giác"],
    answer: 0,
    explanation:
      "Phần tam giác bên trái (màu đỏ và vàng) có 3 hình tam giác (2 hình nhỏ và 1 hình ghép). Phần hình vuông bên phải có 4 hình tam giác nhỏ và 4 hình tam giác ghép từ 2 hình nhỏ kề nhau, tạo thành 8 hình tam giác. Tổng cộng 3 + 8 = 11 hình tam giác.",
  },
];

export const OLYMPIC_SAMPLE_MATH_30: Question[] = [
  // Câu 1
  {
    q: "Tính: 1 + 5 = ?",
    visual: "1 + 5 = ❓",
    options: ["6", "5", "7", "4"],
    answer: 0,
    explanation: "Ta có 1 + 5 = 6.",
  },
  // Câu 2
  {
    q: "Hãy chọn 1 đáp án đúng. Hình cần điền vào dấu ? là (các hình trong ô vuông giống nhau theo đường chéo từ trái qua phải):",
    diagramId: "olympic-grid-diagonal",
    options: ["Hình ngôi sao ⭐", "Hình tròn 🔵", "Hình tam giác 🔺", "Hình vuông 🟩"],
    answer: 0,
    explanation: "Theo đường chéo từ trên-trái xuống dưới-phải, hai ô đầu và cuối đều là hình ngôi sao ⭐, nên ô ở giữa dấu ? là hình ngôi sao ⭐.",
  },
  // Câu 3
  {
    q: "Hình nào dưới đây vẽ 6 hình tam giác? Hãy chọn 1 đáp án đúng:",
    diagramId: "olympic-6-triangles",
    options: [
      "Hình a (2 tam giác, 6 hình tròn)",
      "Hình b (6 tam giác, 2 hình tròn)",
      "Cả hai hình a và b",
      "Không có hình nào",
    ],
    answer: 1,
    explanation: "Hình a có 2 tam giác và 6 hình tròn. Hình b có 6 hình tam giác và 2 hình tròn. Đáp án đúng là Hình b.",
  },
  // Câu 4
  {
    q: "Điền số thích hợp vào ô vuông: 0 + 7 < □ < 0 + 9",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "0 + 7 <" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "< 0 + 9" },
          ],
        },
      ],
      acceptedAnswers: [["8"]],
      displayAnswer: "8",
    },
    options: ["8", "7", "9", "6"],
    answer: 0,
    explanation: "Ta có 0 + 7 = 7 và 0 + 9 = 9. Số lớn hơn 7 và bé hơn 9 là 8.",
  },
  // Câu 5
  {
    q: "Điền số thích hợp vào ô vuông: 9 - 5 = 0 + □",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 5 = 0 +" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "5", "3", "6"],
    answer: 0,
    explanation: "Ta có 9 - 5 = 4, mà 0 + 4 = 4. Vậy số cần điền là 4.",
  },
  // Câu 6
  {
    q: "Sắp xếp các số 17, 27, 20, 13 theo thứ tự từ lớn đến bé:",
    visual: "17  •  27  •  20  •  13",
    options: [
      "27, 20, 17, 13",
      "27, 17, 20, 13",
      "13, 17, 20, 27",
      "20, 27, 17, 13",
    ],
    answer: 0,
    explanation: "So sánh: 27 > 20 > 17 > 13. Thứ tự từ lớn đến bé là 27, 20, 17, 13.",
  },
  // Câu 7
  {
    q: "Số bé nhất trong các số 27, 36, 67, 23 là:",
    visual: "27  •  36  •  67  •  23",
    options: ["27", "36", "67", "23"],
    answer: 3,
    explanation: "So sánh các số: 23 < 27 < 36 < 67. Vậy số bé nhất là 23.",
  },
  // Câu 8
  {
    q: "Số cần điền vào ô trống là: 7 - 3 > 3 + □",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "7 - 3 > 3 +" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["0"]],
      displayAnswer: "0",
    },
    options: ["0", "1", "2", "3"],
    answer: 0,
    explanation: "Ta có 7 - 3 = 4. Để 4 > 3 + □ thì số cần điền là 0 (vì 3 + 0 = 3 < 4).",
  },
  // Câu 9
  {
    q: "Có mấy bạn nam ngồi bên tay trái của bạn nữ mặc áo cam?",
    diagramId: "olympic-row-orange-girl",
    options: ["1 bạn nam", "2 bạn nam", "3 bạn nam", "4 bạn nam"],
    answer: 1,
    explanation: "Quan sát hình (các bạn ngồi cùng hướng lên bảng), bên tay trái của bạn nữ mặc áo cam có 2 bạn nam.",
  },
  // Câu 10
  {
    q: "Quan sát hình đàn vịt. Kết quả của phép tính là: 5 + 2 = □",
    questionType: "essay",
    diagramId: "olympic-ducks-5-2",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "5 + 2 =" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "6", "8", "5"],
    answer: 0,
    explanation: "Có 5 con vịt và thêm 2 con vịt, tất cả có 5 + 2 = 7 con vịt.",
  },
  // Câu 11
  {
    q: "Quan sát hình cậu bé chơi đồ chơi. Trong hình có tất cả ... khối lập phương.",
    questionType: "essay",
    diagramId: "olympic-cubes-count",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Trong hình có tất cả" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "khối lập phương" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "5", "7", "4"],
    answer: 0,
    explanation: "Đếm từ dưới lên: hàng dưới 3 khối, hàng giữa 2 khối, hàng trên 1 khối. Tổng cộng 3 + 2 + 1 = 6 khối lập phương.",
  },
  // Câu 12
  {
    q: "Quan sát hình vẽ. Trong hình có ... bạn nam.",
    questionType: "essay",
    diagramId: "olympic-boys-girls-count",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Trong hình có" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "bạn nam" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "3", "5", "7"],
    answer: 0,
    explanation: "Đếm trong hình có 4 bạn nam (tóc ngắn, mặc quần áo) và 3 bạn nữ (buộc tóc hai bên, mặc váy).",
  },
  // Câu 13
  {
    q: "Số nào bớt 5 còn 1?",
    visual: "❓  -  5  =  1",
    options: ["4", "5", "6", "7"],
    answer: 2,
    explanation: "Vì 6 - 5 = 1 nên số cần tìm là 6.",
  },
  // Câu 14
  {
    q: "Nhóm đồ vật gồm quyển sách dày, cục gạch, hộp bánh, hộp khăn giấy có dạng hình gì?",
    diagramId: "olympic-rectangular-prisms",
    options: ["Khối hộp chữ nhật", "Khối lập phương", "Hình tròn", "Hình tam giác"],
    answer: 0,
    explanation: "Quyển sách dày, cục gạch, hộp bánh, hộp khăn giấy đều có 6 mặt chữ nhật nên có dạng khối hộp chữ nhật.",
  },
  // Câu 15
  {
    q: "Quan sát hình (3 hình tròn chứa số 5, 1, 6; 3 hình lục giác chứa ?, 2, 9). Số cần điền vào dấu ? là:",
    questionType: "essay",
    diagramId: "olympic-circles-hexagons",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Số cần điền vào dấu ? là" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "6", "8", "5"],
    answer: 0,
    explanation: "Ở hàng hình tròn: 5 + 1 = 6. Theo quy luật đó ở hàng hình lục giác: ? + 2 = 9, suy ra ? = 7.",
  },
  // Câu 16
  {
    q: "Quan sát cán cân thăng bằng: bên trái là các hình chứa số 4, 1, 1; bên phải là 2 hình giống nhau chứa ?, ?. Số điền vào dấu ? là:",
    questionType: "essay",
    diagramId: "olympic-scale-4-1-1",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Số điền vào dấu ? là" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["3"]],
      displayAnswer: "3",
    },
    options: ["3", "2", "4", "6"],
    answer: 0,
    explanation: "Cân thăng bằng: bên trái có 4 + 1 + 1 = 6. Bên phải có ? + ? = 6 nên mỗi dấu ? là 3 (vì 3 + 3 = 6).",
  },
  // Câu 17
  {
    q: "Sắp xếp các số 19, 42, 24, 29 theo thứ tự từ bé đến lớn. Hãy chọn đáp án đúng:",
    visual: "19  •  42  •  24  •  29",
    options: [
      "19, 24, 29, 42",
      "19, 29, 24, 42",
      "42, 29, 24, 19",
      "24, 19, 29, 42",
    ],
    answer: 0,
    explanation: "So sánh: 19 < 24 < 29 < 42. Thứ tự từ bé đến lớn là 19, 24, 29, 42.",
  },
  // Câu 18
  {
    q: "Quan sát cán cân thăng bằng: bên trái là các hình chứa số 2, 3, 3; bên phải là 2 hình giống nhau chứa ?, ?. Số điền vào dấu ? là:",
    questionType: "essay",
    diagramId: "olympic-scale-2-3-3",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Số điền vào dấu ? là" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "3", "5", "8"],
    answer: 0,
    explanation: "Bên trái có 2 + 3 + 3 = 8. Bên phải có ? + ? = 8 nên mỗi dấu ? là 4 (vì 4 + 4 = 8).",
  },
  // Câu 19
  {
    q: "Tìm số thích hợp: 7 - ? = 5",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "= 5" },
          ],
        },
      ],
      acceptedAnswers: [["2"]],
      displayAnswer: "2",
    },
    options: ["2", "3", "1", "4"],
    answer: 0,
    explanation: "Ta có 7 - 2 = 5. Vậy số cần tìm là 2.",
  },
  // Câu 20
  {
    q: "Điền số thích hợp theo sơ đồ mũi tên:",
    questionType: "essay",
    diagramId: "olympic-arrow-9-4-1",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "9 → (-4)" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "→ (-1)" },
            { type: "blank", blankIndex: 1, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["5"], ["4"]],
      displayAnswer: "5 → 4",
    },
    options: ["5 và 4", "4 và 3", "6 và 5", "5 và 3"],
    answer: 0,
    explanation: "Tính lần lượt từ trái sang phải: 9 - 4 = 5; 5 - 1 = 4.",
  },
  // Câu 21
  {
    q: "Tìm số thích hợp theo sơ đồ mũi tên: ? (+2) → 8",
    questionType: "essay",
    diagramId: "olympic-arrow-plus2-8",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "→ (+2) 8" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "10", "5", "7"],
    answer: 0,
    explanation: "Số nào cộng 2 bằng 8? Ta có 6 + 2 = 8 nên số cần tìm là 6.",
  },
  // Câu 22
  {
    q: "Quan sát hàng chuột bên dưới. Có mấy con chuột quay đầu sang bên phải?",
    diagramId: "olympic-mice-direction",
    options: ["2 con", "3 con", "4 con", "5 con"],
    answer: 2,
    explanation: "Quan sát kỹ hướng mũi của từng chú chuột: có 4 con chuột quay đầu sang bên phải (và 2 con quay sang bên trái).",
  },
  // Câu 23
  {
    q: "Tìm bóng của hình trên:",
    diagramId: "olympic-find-shadow",
    options: ["Hình A", "Hình B", "Hình C", "Hình D"],
    answer: 1,
    explanation: "Hình B có hình dáng, hướng mỏ, mào đầu, cánh giơ lên và đuôi trùng khớp hoàn toàn với chú vịt mẫu ở trên.",
  },
  // Câu 24
  {
    q: "Chọn hình có số lượng 5:",
    diagramId: "olympic-count-5-thermometer",
    options: [
      "Hình A (5 cái nhiệt kế)",
      "Hình B (6 bàn tay)",
      "Cả hai hình A và B",
      "Không có hình nào",
    ],
    answer: 0,
    explanation: "Hình A có 5 cái nhiệt kế, Hình B có 6 bàn tay. Đáp án đúng là Hình A.",
  },
  // Câu 25
  {
    q: "Lan có 7 cái bánh, ăn mất 2 cái. Còn lại ... cái bánh.",
    questionType: "essay",
    visual: "🧁🧁🧁🧁🧁🧁🧁  ➖  2",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Còn lại" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "cái bánh" },
          ],
        },
      ],
      acceptedAnswers: [["5"]],
      displayAnswer: "5",
    },
    options: ["5", "4", "6", "9"],
    answer: 0,
    explanation: "Lan có 7 cái bánh, ăn mất 2 cái thì còn lại: 7 - 2 = 5 (cái bánh).",
  },
  // Câu 26
  {
    q: "Số ? (Quan sát quy luật của 3 hình thoi trong hình đính kèm)",
    questionType: "essay",
    image: "/assets/aistudio/image_2f945e03.png",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Số điền vào dấu ? là" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "5", "3", "6"],
    answer: 0,
    explanation: "Quy luật: tổng 4 số ở 4 cạnh bằng số ở giữa hình thoi (4+3+1+2=10; 2+1+1+4=8). Ở hình thứ ba: 1 + ? + 0 + 4 = 9 nên ? = 4.",
  },
  // Câu 27 (cùng độ khó Olympic lớp 1)
  {
    q: "Trong hình dưới đây có tất cả mấy hình tam giác?",
    diagramId: "triangle-count-9",
    options: ["7 hình", "8 hình", "9 hình", "6 hình"],
    answer: 2,
    explanation: "Đếm đầy đủ cả tam giác đơn và tam giác ghép: phần trái có 3 hình, phần phải có 6 hình. Tổng cộng có 9 hình tam giác.",
  },
  // Câu 28 (cùng độ khó Olympic lớp 1)
  {
    q: "Số liền sau của số 39 là số nào?",
    visual: "37  •  38  •  39  •  ❓",
    options: ["38", "40", "41", "30"],
    answer: 1,
    explanation: "Số liền sau của 39 là 39 + 1 = 40.",
  },
  // Câu 29 (cùng độ khó Olympic lớp 1)
  {
    q: "Điền số thích hợp vào ô trống: 10 - 4 = 2 + □",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "10 - 4 = 2 +" },
            { type: "blank", blankIndex: 0, width: "sm" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "3", "5", "6"],
    answer: 0,
    explanation: "Ta có 10 - 4 = 6. Để 2 + □ = 6 thì □ = 4.",
  },
  // Câu 30 (cùng độ khó Olympic lớp 1)
  {
    q: "Mai có 4 quyển vở, mẹ cho Mai thêm 5 quyển vở nữa. Hỏi Mai có tất cả bao nhiêu quyển vở?",
    questionType: "essay",
    visual: "📓📓📓📓  ➕  📓📓📓📓📓",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Mai có tất cả" },
            { type: "blank", blankIndex: 0, width: "sm" },
            { type: "text", text: "quyển vở" },
          ],
        },
      ],
      acceptedAnswers: [["9"]],
      displayAnswer: "9",
    },
    options: ["9", "8", "10", "7"],
    answer: 0,
    explanation: "Mai có tất cả số quyển vở là: 4 + 5 = 9 (quyển vở).",
  },
];

export const DEFAULT_QUESTION_BANK: QuestionBank = {
  math: [
    ...OLYMPIC_SAMPLE_MATH_30,
    ...MATH_WORKSHEET_PACK_11,
    {
      q: "Điền số thích hợp vào chỗ chấm: 9 > ........ > 7",
      visual: "9  >  ❓  >  7",
      options: ["10", "8", "4", "6"],
      answer: 1,
      explanation: "Số vừa bé hơn 9 vừa lớn hơn 7 là số 8 (9 > 8 > 7).",
    },
    {
      q: "Điền số thích hợp vào chỗ chấm: 1 < ............ < 3",
      visual: "1  <  ❓  <  3",
      options: ["0", "2", "4", "5"],
      answer: 1,
      explanation: "Số vừa lớn hơn 1 vừa bé hơn 3 là số 2 (1 < 2 < 3).",
    },
    {
      q: "Các số: 0, 5, 7, 2, 10 được xếp theo thứ tự từ bé đến lớn là:",
      visual: "0  •  5  •  7  •  2  •  10",
      options: [
        "10, 7, 5, 2, 0",
        "0, 2, 5, 7, 10",
        "7, 10, 2, 5, 0",
        "0, 5, 2, 7, 10",
      ],
      answer: 1,
      explanation: "Xếp từ bé đến lớn: 0 < 2 < 5 < 7 < 10. Đáp án đúng là 0, 2, 5, 7, 10.",
    },
    {
      q: "Số cần điền vào phép tính 9 - 5 = 7 - ......... là:",
      visual: "9 - 5  =  7 - ❓",
      options: ["6", "4", "3", "1"],
      answer: 2,
      explanation: "Ta có 9 - 5 = 4. Để 7 - ... = 4 thì số cần điền là 3 (vì 7 - 3 = 4).",
    },
    {
      q: "Trong hình dưới đây có mấy hình tam giác?",
      questionType: "choice",
      diagramId: "triangle-count-9",
      options: ["7 hình", "8 hình", "9 hình", "6 hình"],
      answer: 2,
      explanation:
        "Phần bên trái có 3 hình tam giác (2 hình nhỏ ghép thành 1 hình lớn), phần bên phải có 6 hình tam giác (2 hình nhỏ ghép thành 1 hình vừa, kết hợp với các phần tạo thành 2 hình lớn hơn và 1 hình tam giác ngoài cùng). Tổng cộng có 9 hình tam giác.",
    },
    {
      q: "Điền số thích hợp vào chuỗi phép tính dưới đây:",
      questionType: "essay",
      essaySpec: {
        layout: "row",
        items: [
          {
            parts: [
              { type: "text", text: "6" },
              { type: "text", text: "+ 3 →" },
              { type: "blank", blankIndex: 0, width: "sm" },
              { type: "text", text: "- 8 →" },
              { type: "blank", blankIndex: 1, width: "sm" },
              { type: "text", text: "+ 4 →" },
              { type: "blank", blankIndex: 2, width: "sm" },
              { type: "text", text: "- 2 →" },
              { type: "blank", blankIndex: 3, width: "sm" },
            ],
          },
        ],
        acceptedAnswers: [["9"], ["1"], ["5"], ["3"]],
        displayAnswer: "9 · 1 · 5 · 3",
      },
      options: ["9, 1, 5, 3", "9, 1, 5, 3", "9, 1, 5, 3", "9, 1, 5, 3"],
      answer: 0,
      explanation:
        "Tính lần lượt từ trái sang phải: 6 + 3 = 9; 9 - 8 = 1; 1 + 4 = 5; 5 - 2 = 3.",
    },
    {
      q: "Quan sát các quả cà chua dưới đây và chọn phép tính đúng cho từng màu:",
      questionType: "essay",
      diagramId: "tomato-expressions",
      essaySpec: {
        layout: "list",
        items: [
          {
            parts: [
              { type: "text", text: "Màu xanh (kết quả nhỏ nhất):" },
              {
                type: "blank",
                blankIndex: 0,
                choices: ["7 - 4", "6 + 3", "10 - 2", "4 + 1", "9 - 7", "1 + 7", "3 + 5"],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Màu đỏ (kết quả lớn nhất):" },
              {
                type: "blank",
                blankIndex: 1,
                choices: ["7 - 4", "6 + 3", "10 - 2", "4 + 1", "9 - 7", "1 + 7", "3 + 5"],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Màu cam (2 quả có kết quả giống nhau):" },
              {
                type: "blank",
                blankIndex: 2,
                choices: ["7 - 4", "6 + 3", "10 - 2", "4 + 1", "9 - 7", "1 + 7", "3 + 5"],
              },
              { type: "text", text: "và" },
              {
                type: "blank",
                blankIndex: 3,
                choices: ["7 - 4", "6 + 3", "10 - 2", "4 + 1", "9 - 7", "1 + 7", "3 + 5"],
              },
            ],
          },
        ],
        acceptedAnswers: [
          ["9 - 7"],
          ["6 + 3"],
          ["10 - 2", "1 + 7", "3 + 5"],
          ["10 - 2", "1 + 7", "3 + 5"],
        ],
        validExpressions: [
          "9-76+310-21+7",
          "9-76+31+710-2",
          "9-76+310-23+5",
          "9-76+33+510-2",
          "9-76+31+73+5",
          "9-76+33+51+7",
        ],
        displayAnswer: "Xanh: 9 - 7 (= 2) · Đỏ: 6 + 3 (= 9) · Cam: 2 quả cùng bằng 8",
      },
      options: [
        "Xanh: 9 - 7, Đỏ: 6 + 3, Cam: 10 - 2 và 1 + 7",
        "Xanh: 9 - 7, Đỏ: 6 + 3, Cam: 10 - 2 và 1 + 7",
        "Xanh: 9 - 7, Đỏ: 6 + 3, Cam: 10 - 2 và 1 + 7",
        "Xanh: 9 - 7, Đỏ: 6 + 3, Cam: 10 - 2 và 1 + 7",
      ],
      answer: 0,
      explanation:
        "7 - 4 = 3; 6 + 3 = 9 (lớn nhất → màu đỏ); 10 - 2 = 8; 4 + 1 = 5; 9 - 7 = 2 (nhỏ nhất → màu xanh); 1 + 7 = 8; 3 + 5 = 8. Hai quả màu cam chọn 2 quả khác nhau có kết quả bằng 8 (trong các quả 10 - 2, 1 + 7, 3 + 5).",
    },
    {
      q: "Nhìn hình, điền số và dấu (>, <, =) thích hợp vào ô trống:",
      questionType: "essay",
      image: "/assets/aistudio/image_df400169.png",
      imageCrop: {
        viewBox: "48 1082 784 108",
        width: 910,
        height: 1280,
      },
      essaySpec: {
        layout: "grid",
        items: [
          {
            label: "Kem vàng:",
            parts: [
              { type: "blank", blankIndex: 0, width: "sm" },
              { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
              { type: "blank", blankIndex: 2, width: "sm" },
            ],
          },
          {
            label: "Kem hồng:",
            parts: [
              { type: "blank", blankIndex: 3, width: "sm" },
              { type: "blank", blankIndex: 4, choices: [">", "<", "="] },
              { type: "blank", blankIndex: 5, width: "sm" },
            ],
          },
        ],
        acceptedAnswers: [
          ["3", "5"],
          ["<", ">"],
          ["5", "3"],
          ["4", "3"],
          [">", "<"],
          ["3", "4"],
        ],
        validExpressions: ["3<54>3", "3<53<4", "5>34>3", "5>33<4"],
        displayAnswer: "Kem vàng: 3 < 5 · Kem hồng: 4 > 3",
      },
      options: ["3 < 5 và 4 > 3", "3 < 5 và 4 > 3", "3 < 5 và 4 > 3", "3 < 5 và 4 > 3"],
      answer: 0,
      explanation:
        "Hình kem vàng: bên trái có 3 cây kem, bên phải có 5 cây kem nên 3 < 5. Hình kem hồng: bên trái có 4 cây kem, bên phải có 3 cây kem nên 4 > 3.",
    },
    {
      q: "Bài 1 (Tự luận). Tính nhẩm và điền số thích hợp vào ô trống:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            parts: [
              { type: "text", text: "9 - 6 =" },
              { type: "blank", blankIndex: 0, width: "sm" },
            ],
          },
          {
            parts: [
              { type: "text", text: "4 + 4 + 2 =" },
              { type: "blank", blankIndex: 1, width: "sm" },
            ],
          },
          {
            parts: [
              { type: "text", text: "7 - 3 + 0 =" },
              { type: "blank", blankIndex: 2, width: "sm" },
            ],
          },
          {
            parts: [
              { type: "text", text: "10 + 0 - 8 =" },
              { type: "blank", blankIndex: 3, width: "sm" },
            ],
          },
        ],
        acceptedAnswers: [["3"], ["10"], ["4"], ["2"]],
        displayAnswer: "3 · 10 · 4 · 2",
      },
      options: ["3, 10, 4, 2", "3, 10, 4, 2", "3, 10, 4, 2", "3, 10, 4, 2"],
      answer: 0,
      explanation: "9 - 6 = 3; 4 + 4 + 2 = 10; 7 - 3 + 0 = 4; 10 + 0 - 8 = 2.",
    },
    {
      q: "Bài 2 (Tự luận). Điền dấu >, <, = thích hợp vào chỗ trống:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            parts: [
              { type: "text", text: "4 + 3" },
              { type: "blank", blankIndex: 0, choices: [">", "<", "="] },
              { type: "text", text: "9 - 2" },
            ],
          },
          {
            parts: [
              { type: "text", text: "7 + 1 - 4" },
              { type: "blank", blankIndex: 1, choices: [">", "<", "="] },
              { type: "text", text: "8 - 3 + 4" },
            ],
          },
          {
            parts: [
              { type: "text", text: "9 - 0" },
              { type: "blank", blankIndex: 2, choices: [">", "<", "="] },
              { type: "text", text: "6 + 0" },
            ],
          },
          {
            parts: [
              { type: "text", text: "5 - 5 + 8" },
              { type: "blank", blankIndex: 3, choices: [">", "<", "="] },
              { type: "text", text: "4 + 4 - 0" },
            ],
          },
        ],
        acceptedAnswers: [["="], ["<"], [">"], ["="]],
        displayAnswer: "= · < · > · =",
      },
      options: ["=, <, >, =", "=, <, >, =", "=, <, >, =", "=, <, >, ="],
      answer: 0,
      explanation:
        "4 + 3 = 7 và 9 - 2 = 7 (=); 7 + 1 - 4 = 4 < 8 - 3 + 4 = 9 (<); 9 - 0 = 9 > 6 + 0 = 6 (>); 5 - 5 + 8 = 8 và 4 + 4 - 0 = 8 (=).",
    },
    {
      q: "Bài 3 (Tự luận). Điền số thích hợp vào ô trống:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            label: "a)",
            parts: [
              { type: "text", text: "4 - 0 <" },
              { type: "blank", blankIndex: 0, width: "sm" },
              { type: "text", text: "+ 3 < 10 - 2" },
            ],
          },
          {
            label: "b)",
            parts: [
              { type: "text", text: "0 + 2 < 8 - 2 -" },
              { type: "blank", blankIndex: 1, width: "sm" },
              { type: "text", text: "< 9 + 1 - 4" },
            ],
          },
          {
            label: "c)",
            parts: [
              { type: "text", text: "7 - 2 >" },
              { type: "blank", blankIndex: 2, width: "sm" },
              { type: "text", text: "- 2 > 2 + 1" },
            ],
          },
          {
            label: "d)",
            parts: [
              { type: "text", text: "7 - 4 + 2 <" },
              { type: "blank", blankIndex: 3, width: "sm" },
              { type: "text", text: "- 3 + 1 < 3 + 6 - 1" },
            ],
          },
        ],
        acceptedAnswers: [["2", "3", "4"], ["1", "2", "3"], ["6"], ["8", "9"]],
        displayAnswer: "a) 2, 3 hoặc 4 · b) 1, 2 hoặc 3 · c) 6 · d) 8 hoặc 9",
      },
      options: ["a) 2..4, b) 1..3, c) 6, d) 8..9", "3, 2, 6, 8", "3, 2, 6, 8", "3, 2, 6, 8"],
      answer: 0,
      explanation:
        "a) 4 < □ + 3 < 8 nên □ là 2, 3 hoặc 4; b) 2 < 6 - □ < 6 nên □ là 1, 2 hoặc 3; c) 5 > □ - 2 > 3 nên □ - 2 = 4 suy ra □ = 6; d) 5 < □ - 2 < 8 nên □ là 8 hoặc 9.",
    },
    {
      q: "Bài 4 (Tự luận). Viết phép tính thích hợp với tranh vẽ cây táo:",
      questionType: "essay",
      image: "/assets/aistudio/image_9d5423b3.png",
      imageCrop: {
        viewBox: "99 578 240 262",
        width: 971,
        height: 1280,
      },
      essaySpec: {
        layout: "row",
        items: [
          {
            parts: [
              { type: "blank", blankIndex: 0, width: "sm" },
              { type: "blank", blankIndex: 1, choices: ["+", "-"] },
              { type: "blank", blankIndex: 2, width: "sm" },
              { type: "blank", blankIndex: 3, choices: ["="] },
              { type: "blank", blankIndex: 4, width: "sm" },
            ],
          },
        ],
        acceptedAnswers: [
          ["7", "4", "3"],
          ["+", "-"],
          ["3", "4"],
          ["="],
          ["4", "3", "7"],
        ],
        validExpressions: ["7-3=4", "7-4=3", "4+3=7", "3+4=7"],
        displayAnswer: "7 - 3 = 4 (hoặc 4 + 3 = 7)",
      },
      options: ["7 - 3 = 4", "4 + 3 = 7", "7 - 3 = 4", "7 - 3 = 4"],
      answer: 0,
      explanation:
        "Trên cây có 4 quả táo, có 3 quả táo đang rơi và ở dưới đất (tổng cộng 7 quả táo). Bé có thể viết 7 - 3 = 4 hoặc 4 + 3 = 7.",
    },
    {
      q: "Bài 5 (Tự luận). Quan sát hình vẽ dưới đây và điền số thích hợp:",
      questionType: "essay",
      diagramId: "house-geometry",
      essaySpec: {
        layout: "list",
        items: [
          {
            parts: [
              { type: "text", text: "Có" },
              { type: "blank", blankIndex: 0, width: "sm" },
              { type: "text", text: "hình vuông" },
            ],
          },
          {
            parts: [
              { type: "text", text: "Có" },
              { type: "blank", blankIndex: 1, width: "sm" },
              { type: "text", text: "hình tam giác" },
            ],
          },
        ],
        acceptedAnswers: [["3"], ["7"]],
        displayAnswer: "3 hình vuông · 7 hình tam giác",
      },
      options: ["3 và 7", "3 và 7", "3 và 7", "3 và 7"],
      answer: 0,
      explanation:
        "Hình bên có 3 hình vuông (2 hình vuông cạnh nhau ở thân nhà và 1 hình vuông nghiêng ở giữa) và 7 hình tam giác (2 hình ở phần mái, 4 hình ở nửa trái thân nhà và 1 hình ở nửa phải hình vuông nghiêng).",
    },
    {
      q: "Bài 6. Khối xếp vào dấu ? là khối nào?",
      questionType: "choice",
      image: "/assets/aistudio/image_9d5423b3.png",
      imageCrop: {
        viewBox: "70 1062 845 192",
        width: 971,
        height: 1280,
      },
      options: [
        "Hình A (Khối cầu)",
        "Hình B (Khối lập phương)",
        "Hình C (Khối nón)",
        "Hình D (Khối trụ)",
      ],
      answer: 2,
      explanation:
        "Các khối lặp lại theo quy luật 4 khối: Khối cầu → Khối lập phương → Khối nón → Khối trụ. Vậy khối cần xếp vào dấu ? là Hình C (Khối nón).",
    },
    {
      q: "Có mấy con kiến?",
      image: "/assets/aistudio/image_af1db8c7.png",
      options: ["2", "3", "4", "7"],
      answer: 2,
      explanation:
        "Trong bức ảnh có 4 con kiến đang cùng nhau giữ cành cây bắc qua khe đá.",
    },
    {
      q: "Bé hãy đếm xem có tất cả bao nhiêu quả táo ở dưới đây?",
      visual: "🍎 🍎 🍎 🍎 🍎   🍎 🍎 🍎",
      options: ["7 quả táo", "8 quả táo", "9 quả táo", "6 quả táo"],
      answer: 1,
      explanation: "Bên trái có 5 quả táo, bên phải có 3 quả táo. Ta lấy 5 + 3 = 8 quả táo.",
    },
    {
      q: "Kết quả của phép tính: 12 + 5 - 3 = ?",
      visual: "🧮 12 + 5 - 3 = ❓",
      options: ["14", "15", "13", "16"],
      answer: 0,
      explanation: "Ta tính từ trái sang phải: 12 + 5 = 17, sau đó 17 - 3 = 14.",
    },
    {
      q: "Số nào lớn nhất trong các số sau: 15, 9, 19, 11?",
      visual: "🔢  15  •  9  •  19  •  11",
      options: ["15", "9", "19", "11"],
      answer: 2,
      explanation: "Trong các số trên, số 19 có 1 chục và 9 đơn vị nên là số lớn nhất.",
    },
    {
      q: "Lan có 10 cái kẹo, Lan cho em 4 cái kẹo. Hỏi Lan còn lại mấy cái kẹo?",
      visual: "🍬🍬🍬🍬🍬🍬🍬🍬🍬🍬 ➡️ ➖ 4",
      options: ["5 cái kẹo", "6 cái kẹo", "7 cái kẹo", "4 cái kẹo"],
      answer: 1,
      explanation: "Lan có 10 cái kẹo, cho đi 4 cái thì làm phép trừ: 10 - 4 = 6 (cái kẹo).",
    },
    {
      q: "Số liền sau của số 17 là số nào?",
      visual: "15 ➡️ 16 ➡️ 17 ➡️ ❓",
      options: ["16", "19", "18", "20"],
      answer: 2,
      explanation: "Muốn tìm số liền sau của 17, ta lấy 17 + 1 = 18.",
    },
    {
      q: "Hình dưới đây có tất cả bao nhiêu hình tam giác?",
      visual: "🔺 🔺 🔺 🟥 ⭕ 🔺",
      options: ["3 hình", "4 hình", "5 hình", "2 hình"],
      answer: 1,
      explanation: "Có 3 hình tam giác ở đầu và 1 hình tam giác ở cuối. Tổng cộng là 4 hình tam giác.",
    },
    {
      q: "Điền số thích hợp vào chỗ chấm: 8 + ... = 15",
      visual: "8 + ❓ = 15",
      options: ["6", "7", "8", "5"],
      answer: 1,
      explanation: "Ta đếm thêm từ 8 đến 15 (hoặc lấy 15 - 8 = 7). Vậy số cần điền là 7.",
    },
    {
      q: "Trong vườn có 6 con gà mái và 7 con gà trống. Hỏi có tất cả bao nhiêu con gà?",
      visual: "🐔🐔🐔🐔🐔🐔  ➕  🐓🐓🐓🐓🐓🐓🐓",
      options: ["12 con gà", "14 con gà", "13 con gà", "11 con gà"],
      answer: 2,
      explanation: "Tổng số gà trong vườn là: 6 + 7 = 13 (con gà).",
    },
    {
      q: "Số gồm 1 chục và 4 đơn vị được viết là:",
      visual: "📦 (1 chục)  +  🧱🧱🧱🧱 (4 đơn vị)",
      options: ["41", "14", "10", "40"],
      answer: 1,
      explanation: "1 chục là 10, thêm 4 đơn vị nữa ta được số 14.",
    },
    {
      q: "Dấu thích hợp điền vào ô trống: 11 + 4  [ ? ]  16 - 1",
      visual: "11 + 4   ⬜   16 - 1",
      options: [">", "<", "=", "+"],
      answer: 2,
      explanation: "Ta có 11 + 4 = 15 và 16 - 1 = 15. Vì 15 bằng 15 nên điền dấu '='.",
    },
    {
      q: "Bình có 7 viên bi, An có nhiều hơn Bình 3 viên bi. Hỏi An có mấy viên bi?",
      visual: "🔵🔵🔵🔵🔵🔵🔵  ➕  🔵🔵🔵",
      options: ["4 viên bi", "10 viên bi", "9 viên bi", "11 viên bi"],
      answer: 1,
      explanation: "An có nhiều hơn Bình 3 viên bi nên số bi của An là: 7 + 3 = 10 (viên bi).",
    },
    {
      q: "Từ số 10 đến số 15 có bao nhiêu số?",
      visual: "10, 11, 12, 13, 14, 15",
      options: ["5 số", "6 số", "4 số", "7 số"],
      answer: 1,
      explanation: "Các số đó là: 10, 11, 12, 13, 14, 15. Đếm tất cả có 6 số.",
    },
    {
      q: "Kết quả của phép tính: 19 - 9 + 5 = ?",
      visual: "19 - 9 + 5 = ❓",
      options: ["15", "10", "5", "14"],
      answer: 0,
      explanation: "Ta lấy 19 - 9 = 10, sau đó lấy 10 + 5 = 15.",
    },
    {
      q: "Con vật nào nặng nhất trong các con vật dưới đây?",
      visual: "🐜 Kiến   •   🐇 Thỏ   •   🐘 Voi   •   🐈 Mèo",
      options: ["Con kiến", "Con thỏ", "Con voi", "Con mèo"],
      answer: 2,
      explanation: "Con voi có kích thước khổng lồ nên nặng nhất trong 4 con vật.",
    },
    {
      q: "Hôm nay là Thứ Ba. Hỏi ngày mai là Thứ mấy?",
      visual: "📅 Hôm nay: Thứ Ba ➡️ Ngày mai: ❓",
      options: ["Thứ Hai", "Thứ Tư", "Thứ Năm", "Chủ Nhật"],
      answer: 1,
      explanation: "Sau Thứ Ba là đến Thứ Tư.",
    },
  ],
  vietnamese: [
    {
      q: "Bài 1a. Điền ng hay ngh vào chỗ chấm:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            parts: [
              { type: "text", text: "rau" },
              { type: "blank", blankIndex: 0, choices: ["ng", "ngh"] },
              { type: "text", text: "ót" },
            ],
          },
          {
            parts: [
              { type: "text", text: "ngọt" },
              { type: "blank", blankIndex: 1, choices: ["ng", "ngh"] },
              { type: "text", text: "ào" },
            ],
          },
          {
            parts: [
              { type: "blank", blankIndex: 2, choices: ["ng", "ngh"] },
              { type: "text", text: "iêm túc" },
            ],
          },
          {
            parts: [
              { type: "text", text: "suy" },
              { type: "blank", blankIndex: 3, choices: ["ng", "ngh"] },
              { type: "text", text: "ĩ" },
            ],
          },
          {
            parts: [
              { type: "blank", blankIndex: 4, choices: ["ng", "ngh"] },
              { type: "text", text: "ón tay" },
            ],
          },
          {
            parts: [
              { type: "blank", blankIndex: 5, choices: ["ng", "ngh"] },
              { type: "text", text: "ỉ" },
              { type: "blank", blankIndex: 6, choices: ["ng", "ngh"] },
              { type: "text", text: "ơi" },
            ],
          },
        ],
        acceptedAnswers: [["ng"], ["ng"], ["ngh"], ["ngh"], ["ng"], ["ngh"], ["ng"]],
        displayAnswer: "rau ngót · ngọt ngào · nghiêm túc · suy nghĩ · ngón tay · nghỉ ngơi",
      },
      options: [
        "rau ngót, ngọt ngào, nghiêm túc, suy nghĩ, ngón tay, nghỉ ngơi",
        "rau ngót, ngọt ngào, nghiêm túc, suy nghĩ, ngón tay, nghỉ ngơi",
        "rau ngót, ngọt ngào, nghiêm túc, suy nghĩ, ngón tay, nghỉ ngơi",
        "rau ngót, ngọt ngào, nghiêm túc, suy nghĩ, ngón tay, nghỉ ngơi",
      ],
      answer: 0,
      explanation:
        "Quy tắc chính tả: 'ngh' đứng trước i, e, ê; 'ng' đứng trước các âm còn lại. Vậy ta điền: rau ngót, ngọt ngào, nghiêm túc, suy nghĩ, ngón tay, nghỉ ngơi.",
    },
    {
      q: "Bài 1b. Điền ch hay tr vào chỗ chấm:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            parts: [
              { type: "blank", blankIndex: 0, choices: ["ch", "tr"] },
              { type: "text", text: "ữ viết" },
            ],
          },
          {
            parts: [
              { type: "blank", blankIndex: 1, choices: ["ch", "tr"] },
              { type: "text", text: "ia sẻ" },
            ],
          },
          {
            parts: [
              { type: "text", text: "cầu" },
              { type: "blank", blankIndex: 2, choices: ["ch", "tr"] },
              { type: "text", text: "ượt" },
            ],
          },
          {
            parts: [
              { type: "text", text: "trò" },
              { type: "blank", blankIndex: 3, choices: ["ch", "tr"] },
              { type: "text", text: "ơi" },
            ],
          },
          {
            parts: [
              { type: "text", text: "bóng" },
              { type: "blank", blankIndex: 4, choices: ["ch", "tr"] },
              { type: "text", text: "uyền" },
            ],
          },
          {
            parts: [
              { type: "blank", blankIndex: 5, choices: ["ch", "tr"] },
              { type: "text", text: "ong suốt" },
            ],
          },
        ],
        acceptedAnswers: [["ch"], ["ch"], ["tr"], ["ch"], ["ch"], ["tr"]],
        displayAnswer: "chữ viết · chia sẻ · cầu trượt · trò chơi · bóng chuyền · trong suốt",
      },
      options: [
        "chữ viết, chia sẻ, cầu trượt, trò chơi, bóng chuyền, trong suốt",
        "chữ viết, chia sẻ, cầu trượt, trò chơi, bóng chuyền, trong suốt",
        "chữ viết, chia sẻ, cầu trượt, trò chơi, bóng chuyền, trong suốt",
        "chữ viết, chia sẻ, cầu trượt, trò chơi, bóng chuyền, trong suốt",
      ],
      answer: 0,
      explanation:
        "Các từ đúng chính tả là: chữ viết, chia sẻ, cầu trượt, trò chơi, bóng chuyền, trong suốt.",
    },
    {
      q: "Bài 1c. Điền uôt hay ươt vào chỗ chấm:",
      questionType: "essay",
      essaySpec: {
        layout: "grid",
        items: [
          {
            parts: [
              { type: "text", text: "trắng m" },
              { type: "blank", blankIndex: 0, choices: ["uôt", "ươt"] },
            ],
          },
          {
            parts: [
              { type: "text", text: "tr" },
              { type: "blank", blankIndex: 1, choices: ["uôt", "ươt"] },
              { type: "text", text: "chân" },
            ],
          },
          {
            parts: [
              { type: "text", text: "chải ch" },
              { type: "blank", blankIndex: 2, choices: ["uôt", "ươt"] },
            ],
          },
          {
            parts: [
              { type: "text", text: "con ch" },
              { type: "blank", blankIndex: 3, choices: ["uôt", "ươt"] },
            ],
          },
          {
            parts: [
              { type: "text", text: "m" },
              { type: "blank", blankIndex: 4, choices: ["uôt", "ươt"] },
              { type: "text", text: "mà" },
            ],
          },
          {
            parts: [
              { type: "text", text: "r" },
              { type: "blank", blankIndex: 5, choices: ["uôt", "ươt"] },
              { type: "text", text: "đuổi" },
            ],
          },
        ],
        acceptedAnswers: [["uôt"], ["ươt"], ["uôt"], ["uôt"], ["ươt"], ["ươt"]],
        displayAnswer: "trắng muốt · trượt chân · chải chuốt · con chuột · mượt mà · rượt đuổi",
      },
      options: [
        "trắng muốt, trượt chân, chải chuốt, con chuột, mượt mà, rượt đuổi",
        "trắng muốt, trượt chân, chải chuốt, con chuột, mượt mà, rượt đuổi",
        "trắng muốt, trượt chân, chải chuốt, con chuột, mượt mà, rượt đuổi",
        "trắng muốt, trượt chân, chải chuốt, con chuột, mượt mà, rượt đuổi",
      ],
      answer: 0,
      explanation:
        "Các từ đúng chính tả (kèm thanh điệu) là: trắng muốt, trượt chân, chải chuốt, con chuột, mượt mà, rượt đuổi.",
    },
    {
      q: "Bài 2. Nối hai vế thích hợp để tạo thành câu hoàn chỉnh:",
      questionType: "essay",
      essaySpec: {
        layout: "list",
        items: [
          {
            parts: [
              { type: "text", text: "Chúng em chơi" },
              {
                type: "blank",
                blankIndex: 0,
                choices: [
                  "rất vui.",
                  "khuất sau rặng tre làng.",
                  "chở đầy khách.",
                  "vẫy đuôi ngoe nguẩy.",
                ],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Xe buýt" },
              {
                type: "blank",
                blankIndex: 1,
                choices: [
                  "rất vui.",
                  "khuất sau rặng tre làng.",
                  "chở đầy khách.",
                  "vẫy đuôi ngoe nguẩy.",
                ],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Mặt trăng" },
              {
                type: "blank",
                blankIndex: 2,
                choices: [
                  "rất vui.",
                  "khuất sau rặng tre làng.",
                  "chở đầy khách.",
                  "vẫy đuôi ngoe nguẩy.",
                ],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Chú chó" },
              {
                type: "blank",
                blankIndex: 3,
                choices: [
                  "rất vui.",
                  "khuất sau rặng tre làng.",
                  "chở đầy khách.",
                  "vẫy đuôi ngoe nguẩy.",
                ],
              },
            ],
          },
        ],
        acceptedAnswers: [
          ["rất vui."],
          ["chở đầy khách."],
          ["khuất sau rặng tre làng."],
          ["vẫy đuôi ngoe nguẩy."],
        ],
        displayAnswer:
          "Chúng em chơi rất vui. · Xe buýt chở đầy khách. · Mặt trăng khuất sau rặng tre làng. · Chú chó vẫy đuôi ngoe nguẩy.",
      },
      options: [
        "Chúng em chơi rất vui. / Xe buýt chở đầy khách. / Mặt trăng khuất sau rặng tre làng. / Chú chó vẫy đuôi ngoe nguẩy.",
        "Chúng em chơi rất vui.",
        "Xe buýt chở đầy khách.",
        "Chú chó vẫy đuôi ngoe nguẩy.",
      ],
      answer: 0,
      explanation:
        "Nối đúng nghĩa từng câu: Chúng em chơi rất vui. Xe buýt chở đầy khách. Mặt trăng khuất sau rặng tre làng. Chú chó vẫy đuôi ngoe nguẩy.",
    },
    {
      q: "Bài 3. Chọn từ ngữ thích hợp điền vào chỗ chấm để hoàn thiện các câu sau:",
      questionType: "essay",
      essaySpec: {
        layout: "list",
        items: [
          {
            parts: [
              { type: "text", text: "Đàn bướm bay" },
              {
                type: "blank",
                blankIndex: 0,
                choices: ["ấm áp", "rập rờn", "líu lo", "trắng muốt"],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Chú thỏ có bộ lông" },
              {
                type: "blank",
                blankIndex: 1,
                choices: ["ấm áp", "rập rờn", "líu lo", "trắng muốt"],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Lời ru của mẹ thật" },
              {
                type: "blank",
                blankIndex: 2,
                choices: ["ấm áp", "rập rờn", "líu lo", "trắng muốt"],
              },
            ],
          },
          {
            parts: [
              { type: "text", text: "Bầy chim hót" },
              {
                type: "blank",
                blankIndex: 3,
                choices: ["ấm áp", "rập rờn", "líu lo", "trắng muốt"],
              },
              { type: "text", text: "trong vườn." },
            ],
          },
        ],
        acceptedAnswers: [["rập rờn"], ["trắng muốt"], ["ấm áp"], ["líu lo"]],
        displayAnswer: "rập rờn · trắng muốt · ấm áp · líu lo",
      },
      options: [
        "rập rờn, trắng muốt, ấm áp, líu lo",
        "rập rờn, trắng muốt, ấm áp, líu lo",
        "rập rờn, trắng muốt, ấm áp, líu lo",
        "rập rờn, trắng muốt, ấm áp, líu lo",
      ],
      answer: 0,
      explanation:
        "Đàn bướm bay rập rờn. Chú thỏ có bộ lông trắng muốt. Lời ru của mẹ thật ấm áp. Bầy chim hót líu lo trong vườn.",
    },
    {
      q: "Bài 4a. Sắp xếp các từ ngữ sau thành câu đúng:",
      questionType: "arrange",
      targetWord: "Cô giáo dạy chúng em nhiều điều hay.",
      scrambledLetters: ["dạy", "nhiều", "Cô giáo", "chúng em", "điều hay."],
      visual: "👩‍🏫",
      options: [
        "Cô giáo dạy chúng em nhiều điều hay.",
        "Cô giáo dạy chúng em nhiều điều hay.",
        "Cô giáo dạy chúng em nhiều điều hay.",
        "Cô giáo dạy chúng em nhiều điều hay.",
      ],
      answer: 0,
      explanation: "Câu sắp xếp đúng là: Cô giáo dạy chúng em nhiều điều hay.",
    },
    {
      q: "Bài 4b. Sắp xếp các từ ngữ sau thành câu đúng:",
      questionType: "arrange",
      targetWord: "Trời mưa như trút nước.",
      scrambledLetters: ["như", "Trời mưa", "trút nước."],
      visual: "🌧️",
      options: [
        "Trời mưa như trút nước.",
        "Trời mưa như trút nước.",
        "Trời mưa như trút nước.",
        "Trời mưa như trút nước.",
      ],
      answer: 0,
      explanation: "Câu sắp xếp đúng là: Trời mưa như trút nước.",
    },
    {
      q: "Điền chữ cái thích hợp vào chỗ trống: Con ...á vàng",
      visual: "🐠 Con ...á vàng",
      options: ["c", "k", "q", "g"],
      answer: 0,
      explanation: "Chữ 'c' đứng trước âm 'a' tạo thành tiếng 'cá' (Con cá vàng).",
    },
    {
      q: "Từ nào dưới đây viết ĐÚNG chính tả?",
      visual: "✍️ Chọn từ viết đúng:",
      options: ["Ngôi xao", "Ngôi sao", "Ngôi shao", "Nôi sao"],
      answer: 1,
      explanation: "'Ngôi sao' viết với âm đầu 's' là từ viết đúng chính tả.",
    },
    {
      q: "Điền vần thích hợp vào chỗ trống: Bông h... tươi thắm",
      visual: "🌸 Bông h... tươi thắm",
      options: ["oa", "ao", "ua", "ai"],
      answer: 0,
      explanation: "Điền vần 'oa' ta được từ 'Bông hoa' có nghĩa và đúng chính tả.",
    },
    {
      q: "Con vật nào kêu 'Gâu gâu' và giúp bé giữ nhà?",
      visual: "🏡 ❓ (Gâu gâu!)",
      options: ["Con mèo", "Con gà", "Con chó", "Con vịt"],
      answer: 2,
      explanation: "Con chó sủa 'Gâu gâu' và rất trung thành giữ nhà cho gia đình.",
    },
    {
      q: "Từ nào trái nghĩa với từ 'Cao'?",
      visual: "🦒 Cao  ↔️  ❓",
      options: ["To", "Thấp", "Dài", "Lớn"],
      answer: 1,
      explanation: "Trái nghĩa với 'Cao' là 'Thấp'.",
    },
    {
      q: "Sắp xếp các tiếng sau thành câu đúng: 'bé / yêu / Mẹ / rất'",
      visual: "❤️ Mẹ  •  rất  •  yêu  •  bé",
      options: [
        "Bé rất Mẹ yêu.",
        "Mẹ rất yêu bé.",
        "Yêu Mẹ bé rất.",
        "Rất yêu bé Mẹ.",
      ],
      answer: 1,
      explanation: "Câu sắp xếp đúng và có ý nghĩa là: 'Mẹ rất yêu bé.'",
    },
    {
      q: "Điền 'ngh' hoặc 'ng' vào chỗ trống: ...ỉ hè",
      visual: "🏖️ ...ỉ hè",
      options: ["ng", "ngh", "nh", "gh"],
      answer: 1,
      explanation: "Quy tắc chính tả: 'ngh' luôn đứng trước các âm i, e, ê. Vậy ta viết 'nghỉ hè'.",
    },
    {
      q: "Tiếng 'trường' có thanh gì?",
      visual: "🏫 Trường học",
      options: ["Thanh sắc", "Thanh huyền", "Thanh hỏi", "Thanh ngã"],
      answer: 1,
      explanation: "Tiếng 'trường' có dấu huyền (thanh huyền) ở trên chữ 'ơ'.",
    },
    {
      q: "Đồ vật nào dùng để viết lên bảng đen ở lớp học?",
      visual: "🏫 Bảng đen và ...",
      options: ["Viên phấn", "Cục tẩy", "Thước kẻ", "Cái kéo"],
      answer: 0,
      explanation: "Thầy cô và các bạn dùng viên phấn trắng (hoặc phấn màu) để viết lên bảng.",
    },
    {
      q: "Điền từ còn thiếu trong câu tục ngữ: 'Có công mài sắt, có ngày nên ...'",
      visual: "🪡 Có công mài sắt, có ngày nên ...",
      options: ["dao", "kim", "kéo", "thước"],
      answer: 1,
      explanation: "Câu tục ngữ quen thuộc khuyên chúng ta kiên trì là: 'Có công mài sắt, có ngày nên kim'.",
    },
    {
      q: "Từ nào chỉ hoạt động của các bạn học sinh?",
      visual: "📖 ✍️ 🏃",
      options: ["Quyển vở", "Đọc sách", "Cái bàn", "Bút chì"],
      answer: 1,
      explanation: "'Đọc sách' là từ chỉ hoạt động, còn quyển vở, cái bàn, bút chì là đồ vật.",
    },
    {
      q: "Điền 'g' hoặc 'gh' vào chỗ trống: Cái ...ế gỗ",
      visual: "🪑 Cái ...ế gỗ",
      options: ["g", "gh", "k", "c"],
      answer: 1,
      explanation: "Quy tắc chính tả: 'gh' đứng trước e, ê, i. Vậy ta viết 'ghế gỗ'.",
    },
    {
      q: "Mùa nào trong năm có thời tiết nóng nhất và bé được nghỉ hè?",
      visual: "☀️ 🏖️ 🍦",
      options: ["Mùa xuân", "Mùa hạ (hè)", "Mùa thu", "Mùa đông"],
      answer: 1,
      explanation: "Mùa hạ (mùa hè) nắng ấm, hoa phượng nở và các bạn nhỏ được nghỉ hè.",
    },
    {
      q: "Từ nào viết ĐÚNG chính tả?",
      visual: "✍️ Chọn từ viết đúng:",
      options: ["Quyển vở", "Kuyển vở", "Quển vở", "Cuyển vở"],
      answer: 0,
      explanation: "Âm 'qu' đi với vần 'yên' và dấu hỏi tạo thành từ 'Quyển vở'.",
    },
    {
      q: "Quả gì vỏ xanh, ruột đỏ, nhiều hạt đen, ăn rất mát vào mùa hè?",
      visual: "🍉 Quả gì đây bé ơi?",
      options: ["Quả chuối", "Quả dưa hấu", "Quả cam", "Quả xoài"],
      answer: 1,
      explanation: "Quả dưa hấu có vỏ màu xanh, bên trong ruột đỏ ngọt mát và nhiều hạt đen.",
    },
    {
      q: "Bé hãy bấm nghe và chọn con vật được nhắc đến trong câu:",
      audioText: "Chú mèo mướp đang nằm sưởi nắng ngoài hiên.",
      audioLang: "vi",
      options: ["Con mèo", "Con chó", "Con gà", "Con vịt"],
      answer: 0,
      explanation: "Câu vừa đọc là 'Chú mèo mướp đang nằm sưởi nắng ngoài hiên', nhắc đến Con mèo.",
    },
    {
      q: "Nghe câu sau và chọn từ viết ĐÚNG chính tả với âm vừa nghe:",
      audioText: "Ngoài sân, lá bàng rơi xào xạc.",
      audioLang: "vi",
      options: ["xào xạc", "sào sạc", "sào xạc", "xào sạc"],
      answer: 0,
      explanation: "Từ láy miêu tả tiếng lá rơi đúng chính tả là 'xào xạc'.",
    },
    {
      q: "Bé hãy nghe câu đố và chọn đáp án đúng:",
      audioText: "Con gì hai mắt trong veo, thích nằm sưởi nắng, thích trèo cây cau?",
      audioLang: "vi",
      options: ["Con cá", "Con mèo", "Con trâu", "Con chim"],
      answer: 1,
      explanation: "Con vật có mắt trong veo, thích sưởi nắng và biết trèo cây cau chính là Con mèo.",
    },
    {
      q: "Nghe cụm từ sau và chọn vần có trong tiếng 'xoài':",
      audioText: "Quả xoài chín vàng.",
      audioLang: "vi",
      options: ["Vần oai", "Vần oay", "Vần ai", "Vần ay"],
      answer: 0,
      explanation: "Tiếng 'xoài' gồm âm đầu 'x', vần 'oai' và thanh huyền.",
    },
    {
      q: "Nghe câu sau và cho biết bạn nhỏ làm việc gì vào buổi sáng?",
      audioText: "Sáng nào bé Mai cũng dậy sớm đánh răng, rửa mặt rồi đi học.",
      audioLang: "vi",
      options: ["Đi ngủ", "Đánh răng, rửa mặt rồi đi học", "Xem ti vi", "Đi chơi công viên"],
      answer: 1,
      explanation: "Trong câu có nhắc tới buổi sáng bé Mai đánh răng, rửa mặt rồi đi học.",
    },
  ],
  english: [
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Cái bánh kem):",
      questionType: "arrange",
      targetWord: "CAKE",
      scrambledLetters: ["K", "A", "E", "C"],
      visual: "🍰",
      options: ["CAKE", "KAEC", "KECA", "ACEK"],
      answer: 0,
      explanation: "Chiếc bánh kem trong tiếng Anh là CAKE (C - A - K - E).",
    },
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Quyển sách):",
      questionType: "arrange",
      targetWord: "BOOK",
      scrambledLetters: ["O", "K", "B", "O"],
      visual: "📖",
      options: ["BOOK", "KOOB", "OBOK", "BOKO"],
      answer: 0,
      explanation: "Quyển sách trong tiếng Anh là BOOK (B - O - O - K).",
    },
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Con vịt):",
      questionType: "arrange",
      targetWord: "DUCK",
      scrambledLetters: ["C", "K", "U", "D"],
      visual: "🦆",
      options: ["DUCK", "KUDC", "CUKD", "DCUK"],
      answer: 0,
      explanation: "Con vịt trong tiếng Anh là DUCK (D - U - C - K).",
    },
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Ngôi sao):",
      questionType: "arrange",
      targetWord: "STAR",
      scrambledLetters: ["R", "A", "T", "S"],
      visual: "⭐",
      options: ["STAR", "RATS", "TARS", "ARTS"],
      answer: 0,
      explanation: "Ngôi sao trong tiếng Anh là STAR (S - T - A - R).",
    },
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Con cá):",
      questionType: "arrange",
      targetWord: "FISH",
      scrambledLetters: ["S", "H", "I", "F"],
      visual: "🐟",
      options: ["FISH", "SHIF", "HIFS", "FSHI"],
      answer: 0,
      explanation: "Con cá trong tiếng Anh là FISH (F - I - S - H).",
    },
    {
      q: "Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Quả táo):",
      questionType: "arrange",
      targetWord: "APPLE",
      scrambledLetters: ["P", "E", "L", "A", "P"],
      visual: "🍎",
      options: ["APPLE", "PALPE", "PEPLA", "APPEL"],
      answer: 0,
      explanation: "Quả táo trong tiếng Anh là APPLE (A - P - P - L - E).",
    },
    {
      q: "Nghe tiếng Anh và chọn con vật được nhắc đến:",
      audioText: "Listen and choose the correct animal: Elephant.",
      audioLang: "en",
      options: ["🐘 Con voi (Elephant)", "🐅 Con hổ (Tiger)", "🐒 Con khỉ (Monkey)", "🐇 Con thỏ (Rabbit)"],
      answer: 0,
      explanation: "'Elephant' nghĩa là con voi.",
    },
    {
      q: "Nghe câu tiếng Anh và chọn màu sắc đúng:",
      audioText: "What color is it? It is green.",
      audioLang: "en",
      options: ["🔴 Red (Đỏ)", "🔵 Blue (Xanh dương)", "🟢 Green (Xanh lá)", "🟡 Yellow (Vàng)"],
      answer: 2,
      explanation: "'Green' nghĩa là màu xanh lá cây.",
    },
    {
      q: "Nghe số đếm bằng tiếng Anh và chọn đáp án đúng:",
      audioText: "Count with me: Seven.",
      audioLang: "en",
      options: ["Số 5", "Số 6", "Số 7", "Số 8"],
      answer: 2,
      explanation: "'Seven' là số 7 trong tiếng Anh.",
    },
    {
      q: "Nghe và chọn đồ dùng học tập phù hợp:",
      audioText: "Show me your pencil! Pencil.",
      audioLang: "en",
      options: ["✏️ Bút chì (Pencil)", "📏 Thước kẻ (Ruler)", "🎒 Cặp sách (Bag)", "📖 Quyển sách (Book)"],
      answer: 0,
      explanation: "'Pencil' nghĩa là cây bút chì.",
    },
    {
      q: "Nghe lời chào bằng tiếng Anh và chọn nghĩa tiếng Việt đúng:",
      audioText: "Good afternoon, teacher!",
      audioLang: "en",
      options: ["Chào buổi sáng, cô giáo!", "Chào buổi chiều, cô giáo!", "Chúc ngủ ngon!", "Tạm biệt bạn!"],
      answer: 1,
      explanation: "'Good afternoon, teacher!' dùng để chào cô giáo vào buổi chiều.",
    },
    {
      q: "Con mèo trong tiếng Anh gọi là gì?",
      visual: "🐱 Meow! Meow!",
      options: ["Dog", "Cat", "Bird", "Fish"],
      answer: 1,
      explanation: "'Cat' nghĩa là con mèo. Còn Dog là con chó, Bird là con chim, Fish là con cá.",
    },
    {
      q: "Quả táo có màu đỏ. Màu ĐỎ trong tiếng Anh là gì?",
      visual: "🍎 Red apple",
      options: ["Blue", "Yellow", "Red", "Green"],
      answer: 2,
      explanation: "'Red' nghĩa là màu đỏ. Blue là xanh dương, Yellow là màu vàng, Green là xanh lá.",
    },
    {
      q: "Số 5 trong tiếng Anh đọc và viết như thế nào?",
      visual: "🖐️ 1 - 2 - 3 - 4 - 5",
      options: ["Three", "Four", "Five", "Six"],
      answer: 2,
      explanation: "Đếm số từ 1 đến 5: One (1), Two (2), Three (3), Four (4), Five (5).",
    },
    {
      q: "Khi gặp thầy cô vào buổi sáng, bé chào như thế nào bằng tiếng Anh?",
      visual: "🌅 👧 👋 👩‍🏫",
      options: ["Good night!", "Good morning!", "Goodbye!", "Thank you!"],
      answer: 1,
      explanation: "'Good morning!' dùng để chào buổi sáng. Good night là chúc ngủ ngon, Goodbye là tạm biệt.",
    },
    {
      q: "Từ nào dưới đây có nghĩa là 'Quyển sách'?",
      visual: "📖",
      options: ["Pen", "Bag", "Book", "Ruler"],
      answer: 2,
      explanation: "'Book' là quyển sách. Pen là bút mực, Bag là cặp sách, Ruler là thước kẻ.",
    },
    {
      q: "Điền chữ cái còn thiếu: B _ N A N A (Quả chuối)",
      questionType: "fill",
      fillWord: "BANANA",
      fillPattern: "B _ N A N A",
      visual: "🍌 B _ N A N A",
      options: ["E", "A", "O", "I"],
      answer: 1,
      explanation: "Từ tiếng Anh của quả chuối là 'BANANA'. Chữ cái còn thiếu là chữ A.",
    },
    {
      q: "Điền chữ cái còn thiếu: O R _ N G E (Quả cam)",
      questionType: "fill",
      fillWord: "ORANGE",
      fillPattern: "O R _ N G E",
      visual: "🍊 O R _ N G E",
      options: ["A", "E", "U", "O"],
      answer: 0,
      explanation: "Từ tiếng Anh của quả cam là 'ORANGE'. Chữ cái còn thiếu là chữ A.",
    },
    {
      q: "Điền chữ cái còn thiếu: T I _ E R (Con hổ)",
      questionType: "fill",
      fillWord: "TIGER",
      fillPattern: "T I _ E R",
      visual: "🐅 T I _ E R",
      options: ["K", "G", "C", "D"],
      answer: 1,
      explanation: "Từ tiếng Anh của con hổ là 'TIGER'. Chữ cái còn thiếu là chữ G.",
    },
    {
      q: "Điền chữ cái còn thiếu: M O _ K E Y (Con khỉ)",
      questionType: "fill",
      fillWord: "MONKEY",
      fillPattern: "M O _ K E Y",
      visual: "🐒 M O _ K E Y",
      options: ["M", "N", "P", "L"],
      answer: 1,
      explanation: "Từ tiếng Anh của con khỉ là 'MONKEY'. Chữ cái còn thiếu là chữ N.",
    },
    {
      q: "Điền chữ cái còn thiếu: S C H _ O L (Trường học)",
      questionType: "fill",
      fillWord: "SCHOOL",
      fillPattern: "S C H _ O L",
      visual: "🏫 S C H _ O L",
      options: ["A", "E", "O", "U"],
      answer: 2,
      explanation: "Từ tiếng Anh của trường học là 'SCHOOL'. Chữ cái còn thiếu là chữ O.",
    },
    {
      q: "Con vật nào biết bơi dưới nước trong các từ sau?",
      visual: "🌊 ❓",
      options: ["Monkey", "Rabbit", "Fish", "Tiger"],
      answer: 2,
      explanation: "'Fish' là con cá sống và bơi dưới nước. Monkey là khỉ, Rabbit là thỏ, Tiger là hổ.",
    },
    {
      q: "How many apples are there? (Có bao nhiêu quả táo?)",
      visual: "🍎 🍎 🍎",
      options: ["Two", "Three", "Four", "One"],
      answer: 1,
      explanation: "Trong hình có 3 quả táo. Số 3 trong tiếng Anh là 'Three'.",
    },
    {
      q: "Ông mặt trời có màu vàng tươi. Màu VÀNG trong tiếng Anh là:",
      visual: "☀️",
      options: ["Black", "White", "Yellow", "Pink"],
      answer: 2,
      explanation: "'Yellow' là màu vàng. Black là đen, White là trắng, Pink là màu hồng.",
    },
    {
      q: "Từ 'Mother' hoặc 'Mom' dùng để gọi ai trong gia đình?",
      visual: "👩 ❤️ 🧒",
      options: ["Bố (Ba)", "Mẹ (Má)", "Ông", "Bà"],
      answer: 1,
      explanation: "'Mother' (hoặc Mom) nghĩa là Mẹ. Father (Dad) là Bố.",
    },
    {
      q: "Khi được bạn tặng quà, bé nên nói lời cảm ơn bằng tiếng Anh là:",
      visual: "🎁 😊",
      options: ["Sorry!", "Hello!", "Thank you!", "Stand up!"],
      answer: 2,
      explanation: "'Thank you!' nghĩa là Cảm ơn bạn! Sorry là Xin lỗi.",
    },
    {
      q: "Từ nào chỉ một bộ phận trên khuôn mặt dùng để nhìn?",
      visual: "👀",
      options: ["Nose", "Mouth", "Ear", "Eye"],
      answer: 3,
      explanation: "'Eye' là đôi mắt dùng để nhìn. Nose là mũi, Mouth là miệng, Ear là tai.",
    },
    {
      q: "Con chó sủa 'Gâu gâu' trong tiếng Anh gọi là gì?",
      visual: "🐶",
      options: ["Duck", "Dog", "Pig", "Cow"],
      answer: 1,
      explanation: "'Dog' là con chó. Duck là con vịt, Pig là con lợn, Cow là con bò.",
    },
    {
      q: "Từ 'Sun' có nghĩa là gì?",
      visual: "☀️",
      options: ["Mặt trăng", "Ngôi sao", "Mặt trời", "Đám mây"],
      answer: 2,
      explanation: "'Sun' là Mặt trời. Moon là Mặt trăng, Star là Ngôi sao, Cloud là Đám mây.",
    },
    {
      q: "Đứng lên trong lớp học tiếng Anh nói là gì?",
      visual: "🧍‍♂️⬆️",
      options: ["Sit down", "Stand up", "Open your book", "Listen"],
      answer: 1,
      explanation: "'Stand up' nghĩa là đứng lên. 'Sit down' nghĩa là ngồi xuống.",
    },
    ...ENGLISH_VOCAB_PACK_61,
  ],
};

export function cloneDefaultBank(): QuestionBank {
  return JSON.parse(JSON.stringify(DEFAULT_QUESTION_BANK)) as QuestionBank;
}

const MIGRATION_KEY_ANT_Q2 = "olympic_lop1_migrated_ant_q2";
const MIGRATION_KEY_LISTENING_V1 = "olympic_lop1_migrated_listening_v1";
const MIGRATION_KEY_ARRANGE_V1 = "olympic_lop1_migrated_arrange_v1";
const MIGRATION_KEY_FILL_V1 = "olympic_lop1_migrated_fill_v1";
const MIGRATION_KEY_MATH_ESSAY_V1 = "olympic_lop1_migrated_math_essay_v1";
const MIGRATION_KEY_VIETNAMESE_WORKSHEET_V1 = "olympic_lop1_migrated_vi_worksheet_v1";
const MIGRATION_KEY_MATH_MIDTERM_50_V1 = "olympic_lop1_migrated_math_midterm_50_v1";
const MIGRATION_KEY_MATH_PACK_11_V1 = "olympic_lop1_migrated_math_pack_11_v1";
const MIGRATION_KEY_ENGLISH_VOCAB_61_V1 = "olympic_lop1_migrated_en_vocab_61_v1";
const MIGRATION_KEY_OLYMPIC_SAMPLE_30_V1 = "olympic_lop1_migrated_olympic_sample_30_v1";

const MATH_MIDTERM_50_QUESTIONS = new Set([
  "Điền số thích hợp vào chỗ chấm: 9 > ........ > 7",
  "Điền số thích hợp vào chỗ chấm: 1 < ............ < 3",
  "Các số: 0, 5, 7, 2, 10 được xếp theo thứ tự từ bé đến lớn là:",
  "Số cần điền vào phép tính 9 - 5 = 7 - ......... là:",
  "Trong hình dưới đây có mấy hình tam giác?",
  "Điền số thích hợp vào chuỗi phép tính dưới đây:",
  "Quan sát các quả cà chua dưới đây và chọn phép tính đúng cho từng màu:",
  "Nhìn hình, điền số và dấu (>, <, =) thích hợp vào ô trống:",
]);

export function loadQuestionBank(): QuestionBank {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_BANK);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<QuestionBank>;
      if (parsed && Array.isArray(parsed.math) && Array.isArray(parsed.vietnamese)) {
        const bank: QuestionBank = {
          math: parsed.math,
          vietnamese: parsed.vietnamese,
          english: Array.isArray(parsed.english)
            ? parsed.english
            : cloneDefaultBank().english,
        };

        let changed = false;

        if (!localStorage.getItem(MIGRATION_KEY_ANT_Q2)) {
          const antQuestion = DEFAULT_QUESTION_BANK.math.find((q) =>
            q.image?.includes("image_af1db8c7")
          );
          if (antQuestion) {
            const existingIdx = bank.math.findIndex(
              (item) =>
                item.image === "/assets/aistudio/image_cae9223f.png" ||
                item.image === antQuestion.image ||
                item.q === antQuestion.q
            );
            if (existingIdx >= 0) {
              bank.math[existingIdx] = antQuestion;
            } else {
              bank.math = [antQuestion, ...bank.math];
            }
          }
          localStorage.setItem(MIGRATION_KEY_ANT_Q2, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_LISTENING_V1)) {
          const viListening = DEFAULT_QUESTION_BANK.vietnamese.filter((q) => q.audioText);
          const enListening = DEFAULT_QUESTION_BANK.english.filter((q) => q.audioText);

          viListening.reverse().forEach((lq) => {
            if (!bank.vietnamese.some((item) => item.audioText === lq.audioText)) {
              bank.vietnamese.unshift(lq);
            }
          });
          enListening.reverse().forEach((lq) => {
            if (!bank.english.some((item) => item.audioText === lq.audioText)) {
              bank.english.unshift(lq);
            }
          });

          localStorage.setItem(MIGRATION_KEY_LISTENING_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_ARRANGE_V1)) {
          const arrangeQuestions = DEFAULT_QUESTION_BANK.english.filter(
            (q) => q.questionType === "arrange"
          );
          [...arrangeQuestions].reverse().forEach((aq) => {
            if (
              !bank.english.some(
                (item) =>
                  item.questionType === "arrange" &&
                  item.targetWord?.toUpperCase() === aq.targetWord?.toUpperCase()
              )
            ) {
              bank.english.unshift(aq);
            }
          });

          localStorage.setItem(MIGRATION_KEY_ARRANGE_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_FILL_V1)) {
          const fillQuestions = DEFAULT_QUESTION_BANK.english.filter(
            (q) => q.questionType === "fill"
          );
          fillQuestions.forEach((fq) => {
            const idx = bank.english.findIndex(
              (item) => item.q === fq.q || (fq.fillWord === "BANANA" && item.q.includes("B _ N A N A"))
            );
            if (idx >= 0) {
              bank.english[idx] = fq;
            } else {
              bank.english.push(fq);
            }
          });

          localStorage.setItem(MIGRATION_KEY_FILL_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_MATH_ESSAY_V1)) {
          const newMathQuestions = DEFAULT_QUESTION_BANK.math.filter(
            (q) => q.q.includes("(Tự luận)") || q.q.startsWith("Bài 6. Khối xếp")
          );
          [...newMathQuestions].reverse().forEach((mq) => {
            if (!bank.math.some((item) => item.q === mq.q)) {
              bank.math.unshift(mq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_MATH_ESSAY_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_VIETNAMESE_WORKSHEET_V1)) {
          const newViQuestions = DEFAULT_QUESTION_BANK.vietnamese.slice(0, 7);
          [...newViQuestions].reverse().forEach((vq) => {
            if (!bank.vietnamese.some((item) => item.q === vq.q)) {
              bank.vietnamese.unshift(vq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_VIETNAMESE_WORKSHEET_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_MATH_MIDTERM_50_V1)) {
          const midtermMathQuestions = DEFAULT_QUESTION_BANK.math.filter((mq) =>
            MATH_MIDTERM_50_QUESTIONS.has(mq.q)
          );
          [...midtermMathQuestions].reverse().forEach((mq) => {
            if (!bank.math.some((item) => item.q === mq.q)) {
              bank.math.unshift(mq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_MATH_MIDTERM_50_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_MATH_PACK_11_V1)) {
          [...MATH_WORKSHEET_PACK_11].reverse().forEach((mq) => {
            if (!bank.math.some((item) => item.q === mq.q)) {
              bank.math.unshift(mq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_MATH_PACK_11_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_ENGLISH_VOCAB_61_V1)) {
          ENGLISH_VOCAB_PACK_61.forEach((eq) => {
            if (!bank.english.some((item) => item.q === eq.q)) {
              bank.english.push(eq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_ENGLISH_VOCAB_61_V1, "1");
          changed = true;
        }

        if (!localStorage.getItem(MIGRATION_KEY_OLYMPIC_SAMPLE_30_V1)) {
          [...OLYMPIC_SAMPLE_MATH_30].reverse().forEach((mq) => {
            if (!bank.math.some((item) => item.q === mq.q)) {
              bank.math.unshift(mq);
            }
          });
          localStorage.setItem(MIGRATION_KEY_OLYMPIC_SAMPLE_30_V1, "1");
          changed = true;
        }

        if (changed) {
          saveQuestionBank(bank);
        }

        return bank;
      }
    }
  } catch {
    // Fallback to default bank on parse error.
  }
  return cloneDefaultBank();
}

export function saveQuestionBank(bank: QuestionBank): void {
  try {
    localStorage.setItem(STORAGE_KEY_BANK, JSON.stringify(bank));
  } catch {
    // Ignore storage quota errors.
  }
}

const STORAGE_KEY_OLYMPIC_SAMPLE_30 = "olympic_grade1_sample_math_30_v1";
const STORAGE_KEY_LESSON_EXERCISES = "olympic_grade1_lesson_exercises_v1";
const STORAGE_KEY_SAMPLE_MOCK_EXAMS = "violympic_grade1_sample_mock_exams_v1";

export type SampleMockSubject = "math" | "vietnamese";

export interface SampleMockExam {
  id: string;
  subject: SampleMockSubject;
  title: string;
  questions: Question[];
  isBuiltin?: boolean;
  createdAt: string;
}

export const BUILTIN_SAMPLE_MATH_ID = "builtin-sample-math-1";
export const BUILTIN_SAMPLE_MATH_2_ID = "builtin-sample-math-2";
export const BUILTIN_SAMPLE_VIETNAMESE_ID = "builtin-sample-vietnamese-1";
const MIGRATION_KEY_SAMPLE_MATH_2_Q32_V7 = "violympic_lop1_migrated_sample_math_2_q32_v7";

export const VIOLYMPIC_SAMPLE_MATH_2_QUESTIONS: Question[] = [
  {
    q: "Tính 1 + 5 = ?",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "1 + 5 =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "", "", ""],
    answer: 0,
    explanation: "1 cộng 5 bằng 6 (1 + 5 = 6).",
  },
  {
    q: "Số nào bớt đi 5 còn 1?",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "- 5 = 1" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "", "", ""],
    answer: 0,
    explanation: "Ta lấy 1 + 5 = 6. Kiểm tra lại: 6 - 5 = 1. Vậy số cần tìm là 6.",
  },
  {
    q: "Số nào bé nhất trong các số 27; 36; 67; 23?",
    visual: "27  •  36  •  67  •  23",
    options: ["27", "36", "67", "23"],
    answer: 3,
    explanation: "So sánh các số: 23 < 27 < 36 < 67. Vậy số bé nhất là 23.",
  },
  {
    q: "Chọn hình có số lượng bằng 5:",
    diagramId: "violympic-count-5-pics-3",
    options: ["Hình 1", "Hình 2", "Hình 3", "Cả hình 1 và hình 2"],
    answer: 3,
    explanation:
      "Hình 1 có 5 chiếc nhiệt kế, Hình 2 có 5 quả táo, còn Hình 3 có 3 cái kéo. Vậy cả Hình 1 và Hình 2 đều có số lượng bằng 5.",
  },
  {
    q: "Tính 8 - 4 + 3 = ...",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "8 - 4 + 3 =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "", "", ""],
    answer: 0,
    explanation: "Thực hiện lần lượt từ trái sang phải: 8 - 4 = 4, sau đó 4 + 3 = 7.",
  },
  {
    q: "Trong hình có bao nhiêu bạn nam?",
    image: "/assets/aistudio/image_96a186cf.png",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "bạn nam" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "", "", ""],
    answer: 0,
    explanation:
      "Đếm ở hàng trước từ trái sang phải có 6 bạn nam (hàng sau có 4 bạn nữ). Vậy trong hình có 6 bạn nam.",
  },
  {
    q: "Trong hình có bao nhiêu con chuột túi quay đầu qua phải?",
    image: "/assets/aistudio/image_6379ce9d.png",
    imageCrop: { viewBox: "0 0 624 52", width: 624, height: 143 },
    options: ["3 con", "5 con", "6 con", "4 con"],
    answer: 3,
    explanation:
      "Từ trái sang phải, các con chuột túi quay đầu sang phải là con thứ 1, 3, 5 và 6. Tổng cộng có 4 con.",
  },
  {
    q: "Nhóm các đồ vật có hình dạng gì?",
    image: "/assets/aistudio/image_c085345f.png",
    options: ["Hình chữ nhật", "Hình vuông", "Hình hộp chữ nhật", "Hình lập phương"],
    answer: 2,
    explanation:
      "Quyển sách, viên gạch, hộp ngũ cốc, hộp quà và hộp khăn giấy đều là các đồ vật 3 chiều có dạng hình hộp chữ nhật.",
  },
  {
    q: "Chọn hình ảnh con chim ở bên phải cái tổ:",
    diagramId: "violympic-bird-nest-2",
    options: ["Hình 1", "Hình 2"],
    answer: 1,
    explanation:
      "Ở Hình 1, con chim đang đậu ở trên mái tổ. Ở Hình 2, con chim đứng ở bên phải cái tổ.",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_ab282893.png",
    imageCrop: { viewBox: "0 32 484 116", width: 484, height: 161 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "", "", ""],
    answer: 0,
    explanation:
      "Ở hình mẫu bên trái: 5 + 1 = 6. Áp dụng quy luật đó cho hình bên phải: ? + 2 = 9, nên ? = 9 - 2 = 7.",
  },
  {
    q: "Trong hình có tất cả bao nhiêu khối lập phương?",
    image: "/assets/aistudio/image_f81de249.png",
    imageCrop: { viewBox: "0 32 326 250", width: 326, height: 293 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "khối lập phương" },
          ],
        },
      ],
      acceptedAnswers: [["9"]],
      displayAnswer: "9",
    },
    options: ["9", "", "", ""],
    answer: 0,
    explanation:
      "Đếm lần lượt: bên trái có 4 khối (3 khối chồng lên nhau và 1 khối trên tay bạn nhỏ), phía trước có 3 khối, bên phải có 2 khối. Tổng cộng 4 + 3 + 2 = 9 khối lập phương.",
  },
  {
    q: "Kết quả của phép tính 5 + 2 là:",
    image: "/assets/aistudio/image_267f6914.png",
    imageCrop: { viewBox: "18 42 552 232", width: 585, height: 314 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "5 + 2 =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "", "", ""],
    answer: 0,
    explanation: "Bên trái có 5 con vịt, bên phải có 2 con vịt. Vậy 5 + 2 = 7 con vịt.",
  },
  {
    q: "Trong hình, thước kẻ ở vị trí nào?",
    image: "/assets/aistudio/image_7f47b4c4.png",
    imageCrop: { viewBox: "16 36 576 272", width: 607, height: 441 },
    options: [
      "Trên cùng bên trái",
      "Dưới cùng bên phải",
      "Dưới cùng bên trái",
      "Trên cùng bên phải",
    ],
    answer: 3,
    explanation:
      "Quan sát hàng trên cùng của bảng: bút chì bên trái, cục tẩy ở giữa, thước kẻ màu xanh ở trên cùng bên phải.",
  },
  {
    q: "Sắp xếp các số 19; 42; 24; 29 theo thứ tự từ bé đến lớn:",
    visual: "19  •  42  •  24  •  29",
    options: [
      "19; 24; 29; 42",
      "19; 29; 24; 42",
      "42; 24; 29; 19",
      "42; 29; 24; 19",
    ],
    answer: 0,
    explanation: "So sánh các số: 19 < 24 < 29 < 42. Thứ tự từ bé đến lớn là 19; 24; 29; 42.",
  },
  {
    q: "Điền số thích hợp vào chỗ trống:",
    image: "/assets/aistudio/image_3dbf82b9.png",
    imageCrop: { viewBox: "20 60 778 378", width: 838, height: 447 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 4 =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "..." },
            { type: "text", text: "→  - 1 =" },
            { type: "blank", blankIndex: 1, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["5"], ["4"]],
      displayAnswer: "5 ; 4",
    },
    options: ["5 ; 4", "", "", ""],
    answer: 0,
    explanation: "Tính lần lượt theo mũi tên: 9 - 4 = 5; sau đó 5 - 1 = 4.",
  },
  {
    q: "Lan có 7 cái bánh, ăn mất 2 cái. Hỏi Lan còn lại bao nhiêu cái bánh?",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "Còn lại" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "..." },
            { type: "text", text: "cái bánh" },
          ],
        },
      ],
      acceptedAnswers: [["5"]],
      displayAnswer: "5",
    },
    options: ["5", "", "", ""],
    answer: 0,
    explanation: "7 - 2 = 5. Vậy Lan còn lại 5 cái bánh.",
  },
  {
    q: "Điền số thích hợp vào chỗ trống:",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "9 - 5 = 0 +" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "..." },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "", "", ""],
    answer: 0,
    explanation: "Ta có 9 - 5 = 4. Để 0 + ... = 4 thì số cần điền là 4.",
  },
  {
    q: "Hình vẽ nào dưới đây có 5 hình vuông?",
    image: "/assets/aistudio/image_440db0a6.png",
    imageCrop: { viewBox: "30 162 806 238", width: 855, height: 407 },
    options: ["Hình A", "Hình B", "Hình C", "Hình D"],
    answer: 1,
    explanation:
      "Đếm số hình vuông màu đỏ ở mỗi hình: Hình A có 3 hình vuông, Hình B có 5 hình vuông, Hình C có 4 hình vuông, Hình D có 6 hình vuông.",
  },
  {
    q: "Điền số thích hợp vào chỗ trống:",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "= 5" },
          ],
        },
      ],
      acceptedAnswers: [["2"]],
      displayAnswer: "2",
    },
    options: ["2", "", "", ""],
    answer: 0,
    explanation: "Ta lấy 7 - 5 = 2. Kiểm tra lại: 7 - 2 = 5. Vậy số cần điền là 2.",
  },
  {
    q: "Điền số thích hợp vào dấu chấm hỏi:",
    image: "/assets/aistudio/image_20000c28.png",
    imageCrop: { viewBox: "0 110 470 165", width: 624, height: 275 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "+ 2 = 8" },
          ],
        },
      ],
      acceptedAnswers: [["6"]],
      displayAnswer: "6",
    },
    options: ["6", "", "", ""],
    answer: 0,
    explanation: "Ta lấy 8 - 2 = 6. Kiểm tra lại: 6 + 2 = 8. Vậy số cần điền là 6.",
  },
  {
    q: "Sắp xếp các số 17; 27; 20; 13 theo thứ tự từ bé đến lớn:",
    visual: "17  •  27  •  20  •  13",
    options: [
      "17; 27; 20; 13",
      "17; 20; 13; 27",
      "13; 17; 20; 27",
      "27; 20; 17; 13",
    ],
    answer: 2,
    explanation: "So sánh các số: 13 < 17 < 20 < 27. Thứ tự từ bé đến lớn là 13; 17; 20; 27.",
  },
  {
    q: "Có mấy bạn ngồi bên tay trái bạn nữ mặc áo cam?",
    image: "/assets/aistudio/image_08972676.png",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "bạn" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "", "", ""],
    answer: 0,
    explanation:
      "Các bạn ngồi quay mặt về phía chúng ta, nên bên tay trái của bạn nữ mặc áo cam là phía bên phải màn hình: có 4 bạn (áo tím, áo trắng, áo xanh ngọc, áo xanh dương).",
  },
  {
    q: "Tìm bóng của hình trên:",
    image: "/assets/aistudio/image_fd401219.png",
    options: ["Hình A", "Hình B", "Hình C", "Hình D"],
    answer: 1,
    explanation:
      "Chú mèo màu cam đang ngồi giơ một chân trước lên và đuôi cong lên bên phải. Chiếc bóng khớp hoàn toàn là Hình B.",
  },
  {
    q: "Điền số thích hợp vào dấu chấm hỏi:",
    image: "/assets/aistudio/image_6d0b0efd.png",
    imageCrop: { viewBox: "20 124 570 194", width: 624, height: 323 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
            { type: "text", text: "- 5 = 2" },
          ],
        },
      ],
      acceptedAnswers: [["7"]],
      displayAnswer: "7",
    },
    options: ["7", "", "", ""],
    answer: 0,
    explanation: "Ta lấy 2 + 5 = 7. Kiểm tra lại: 7 - 5 = 2. Vậy số cần điền là 7.",
  },
  {
    q: "Số cần điền vào ô trống là:",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "7 - 3 > 3 +" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "..." },
          ],
        },
      ],
      acceptedAnswers: [["0"]],
      displayAnswer: "0",
    },
    options: ["0", "", "", ""],
    answer: 0,
    explanation:
      "Ta có 7 - 3 = 4. Để 4 > 3 + ... thì 3 + ... phải bé hơn 4. Trong các số tự nhiên, số cần điền là 0 (vì 3 + 0 = 3 < 4).",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_1645d383.png",
    imageCrop: { viewBox: "40 60 544 232", width: 624, height: 352 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "", "", ""],
    answer: 0,
    explanation:
      "Cân đang thăng bằng. Đĩa bên trái có tổng 2 + 3 + 3 = 8. Đĩa bên phải có 2 quả cầu hồng giống nhau (8 = 4 + 4). Vậy ? = 4.",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_be05934c.png",
    imageCrop: { viewBox: "90 110 770 258", width: 949, height: 555 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["3"]],
      displayAnswer: "3",
    },
    options: ["3", "", "", ""],
    answer: 0,
    explanation:
      "Cân đang thăng bằng. Đĩa bên trái có tổng 4 + 1 + 1 = 6. Đĩa bên phải có 2 quả cầu tím giống nhau (6 = 3 + 3). Vậy ? = 3.",
  },
  {
    q: "Điền số thích hợp vào chỗ trống:",
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "0 + 7 <" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "..." },
            { type: "text", text: "< 0 + 9" },
          ],
        },
      ],
      acceptedAnswers: [["8"]],
      displayAnswer: "8",
    },
    options: ["8", "", "", ""],
    answer: 0,
    explanation: "Ta có 0 + 7 = 7 và 0 + 9 = 9. Số nằm giữa 7 và 9 là 8 (7 < 8 < 9).",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_860c5474.png",
    imageCrop: { viewBox: "55 186 808 118", width: 919, height: 442 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["3"]],
      displayAnswer: "3",
    },
    options: ["3", "", "", ""],
    answer: 0,
    explanation:
      "Quy luật: số ở giữa bằng tổng 4 số ở ngoài. Hình 1: 5 + 4 + 2 + 4 = 15. Hình 2: 3 + 6 + 1 + 2 = 12. Hình 3: 4 + ? + 5 + 2 = 14 → 11 + ? = 14 → ? = 3.",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_a7e6a6d4.png",
    imageCrop: { viewBox: "55 188 900 120", width: 1014, height: 444 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["4"]],
      displayAnswer: "4",
    },
    options: ["4", "", "", ""],
    answer: 0,
    explanation:
      "Quy luật: số ở giữa bằng 2 lần tổng 4 số ở ngoài. Hình 1: (2 + 1 + 3 + 1) = 7 → 7 + 7 = 14. Hình 2: (4 + 2 + 1 + 2) = 9 → 9 + 9 = 18. Hình 3: 20 = 10 + 10 nên 3 + ? + 2 + 1 = 10 → ? = 4.",
  },
  {
    q: "Số cần điền vào dấu chấm hỏi là:",
    image: "/assets/aistudio/image_63c399cc.png",
    imageCrop: { viewBox: "60 172 900 232", width: 1019, height: 500 },
    questionType: "essay",
    essaySpec: {
      layout: "row",
      items: [
        {
          parts: [
            { type: "text", text: "? =" },
            { type: "blank", blankIndex: 0, width: "sm", placeholder: "?" },
          ],
        },
      ],
      acceptedAnswers: [["5"]],
      displayAnswer: "5",
    },
    options: ["5", "", "", ""],
    answer: 0,
    explanation:
      "Cân đang thăng bằng. Đĩa bên trái có tổng 2 + 4 + 4 = 10. Đĩa bên phải có 2 hình tam giác giống nhau (10 = 5 + 5). Vậy ? = 5.",
  },
  {
    q: "Hình cần điền vào chỗ trống là:",
    image: "/assets/aistudio/image_ba8e1159.png",
    imageCrop: { viewBox: "42 74 750 632", width: 819, height: 726 },
    options: ["Hình A", "Hình B", "Hình C", "Hình D"],
    answer: 0,
    explanation:
      "Mỗi hàng ngang đều có đủ 3 màu: xanh dương, cam và xanh lá. Hàng giữa đã có màu cam và xanh lá nên ô ? phải là tinh thể màu xanh dương — đáp án đúng là Hình A.",
  },
];

function normalizeExamTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

export function cloneQuestionItem(q: Question): Question {
  return JSON.parse(JSON.stringify(q)) as Question;
}

export function loadOlympicSampleMathQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OLYMPIC_SAMPLE_30);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Question[];
      }
    }
  } catch {
    // Fallback to default sample exam
  }
  return OLYMPIC_SAMPLE_MATH_30.map(cloneQuestionItem);
}

export function saveOlympicSampleMathQuestions(questions: Question[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_OLYMPIC_SAMPLE_30, JSON.stringify(questions));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetOlympicSampleMathQuestions(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_OLYMPIC_SAMPLE_30);
  } catch {
    // Ignore
  }
}

export function buildSampleMockQuestionsFromBank(
  bank: QuestionBank,
  subject: SampleMockSubject,
  targetCount: number = QUESTIONS_PER_EXAM
): Question[] {
  const source = bank[subject];
  if (!source || source.length === 0) return [];
  const result: Question[] = [];
  let roundPool = shuffleArray(source);
  let cursor = 0;
  while (result.length < targetCount) {
    if (cursor >= roundPool.length) {
      roundPool = shuffleArray(source);
      cursor = 0;
    }
    result.push(cloneQuestionItem(roundPool[cursor]));
    cursor++;
  }
  return result;
}

function getDefaultSampleMath2Questions(): Question[] {
  return VIOLYMPIC_SAMPLE_MATH_2_QUESTIONS.map(cloneQuestionItem);
}

function getDefaultSampleVietnameseQuestions(bank?: QuestionBank): Question[] {
  const baseSource =
    DEFAULT_QUESTION_BANK.vietnamese.length > 0
      ? DEFAULT_QUESTION_BANK.vietnamese
      : bank?.vietnamese ?? [];
  if (baseSource.length === 0) return [];
  const result: Question[] = [];
  for (let i = 0; i < QUESTIONS_PER_EXAM; i++) {
    result.push(cloneQuestionItem(baseSource[i % baseSource.length]));
  }
  return result;
}

export function loadSampleMockExams(bank?: QuestionBank): SampleMockExam[] {
  const defaultMath: SampleMockExam = {
    id: BUILTIN_SAMPLE_MATH_ID,
    subject: "math",
    title: "Đề Mẫu Chuẩn 1",
    questions: loadOlympicSampleMathQuestions(),
    isBuiltin: true,
    createdAt: "2025-01-01T00:00:00.000Z",
  };
  const defaultMath2: SampleMockExam = {
    id: BUILTIN_SAMPLE_MATH_2_ID,
    subject: "math",
    title: "Đề Mẫu Chuẩn 2",
    questions: getDefaultSampleMath2Questions(),
    isBuiltin: true,
    createdAt: "2025-01-02T00:00:00.000Z",
  };
  const defaultVietnamese: SampleMockExam = {
    id: BUILTIN_SAMPLE_VIETNAMESE_ID,
    subject: "vietnamese",
    title: "Đề Mẫu Chuẩn 1",
    questions: getDefaultSampleVietnameseQuestions(bank),
    isBuiltin: true,
    createdAt: "2025-01-01T00:00:00.000Z",
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAMPLE_MOCK_EXAMS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          (item): item is SampleMockExam =>
            Boolean(item) &&
            typeof item.id === "string" &&
            (item.subject === "math" || item.subject === "vietnamese") &&
            typeof item.title === "string" &&
            Array.isArray(item.questions) &&
            item.questions.length > 0
        );

        const mathOverride = valid.find((item) => item.id === BUILTIN_SAMPLE_MATH_ID);
        const math2Override = valid.find((item) => item.id === BUILTIN_SAMPLE_MATH_2_ID);
        const viOverride = valid.find((item) => item.id === BUILTIN_SAMPLE_VIETNAMESE_ID);
        const hasCustomMath2 =
          !math2Override &&
          valid.some(
            (item) =>
              item.subject === "math" &&
              item.id !== BUILTIN_SAMPLE_MATH_ID &&
              normalizeExamTitle(item.title) === "đề mẫu chuẩn 2"
          );

        const alreadyMigrated = (() => {
          try {
            return localStorage.getItem(MIGRATION_KEY_SAMPLE_MATH_2_Q32_V7) === "1";
          } catch {
            return true;
          }
        })();

        let didMutateSaved = false;

        const resolvedMath2 = math2Override
          ? (() => {
              if (!alreadyMigrated) {
                didMutateSaved = true;
                return {
                  ...math2Override,
                  questions: getDefaultSampleMath2Questions(),
                  isBuiltin: true,
                };
              }
              return { ...math2Override, isBuiltin: true };
            })()
          : hasCustomMath2
            ? null
            : defaultMath2;

        const customList = valid
          .filter(
            (item) =>
              item.id !== BUILTIN_SAMPLE_MATH_ID &&
              item.id !== BUILTIN_SAMPLE_MATH_2_ID &&
              item.id !== BUILTIN_SAMPLE_VIETNAMESE_ID
          )
          .map((item) => {
            if (
              !alreadyMigrated &&
              item.subject === "math" &&
              normalizeExamTitle(item.title) === "đề mẫu chuẩn 2"
            ) {
              didMutateSaved = true;
              return {
                ...item,
                questions: getDefaultSampleMath2Questions(),
                isBuiltin: false,
              };
            }
            return { ...item, isBuiltin: false };
          });

        const result: SampleMockExam[] = [
          mathOverride ? { ...mathOverride, isBuiltin: true } : defaultMath,
          ...(resolvedMath2 ? [resolvedMath2] : []),
          viOverride ? { ...viOverride, isBuiltin: true } : defaultVietnamese,
          ...customList,
        ];

        if (!alreadyMigrated) {
          try {
            if (didMutateSaved) {
              saveSampleMockExams(result);
            }
            localStorage.setItem(MIGRATION_KEY_SAMPLE_MATH_2_Q32_V7, "1");
          } catch {
            // Ignore storage quota errors
          }
        }

        return result;
      }
    }
  } catch {
    // Fallback to defaults
  }

  return [defaultMath, defaultMath2, defaultVietnamese];
}

export function saveSampleMockExams(exams: SampleMockExam[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SAMPLE_MOCK_EXAMS, JSON.stringify(exams));
    const builtinMath = exams.find((item) => item.id === BUILTIN_SAMPLE_MATH_ID);
    if (builtinMath) {
      saveOlympicSampleMathQuestions(builtinMath.questions);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function resetSampleMockExams(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_SAMPLE_MOCK_EXAMS);
    localStorage.removeItem(STORAGE_KEY_OLYMPIC_SAMPLE_30);
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q4_v1");
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q4_v2");
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q4_v3");
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q9_v4");
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q19_v5");
    localStorage.removeItem("violympic_lop1_migrated_sample_math_2_q26_v6");
    localStorage.removeItem(MIGRATION_KEY_SAMPLE_MATH_2_Q32_V7);
  } catch {
    // Ignore
  }
}

export function loadCustomLessonExercises(): Record<string, Question[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LESSON_EXERCISES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, Question[]>;
      }
    }
  } catch {
    // Fallback
  }
  return {};
}

export function saveCustomLessonExercise(lessonId: string, questions: Question[]): void {
  try {
    const current = loadCustomLessonExercises();
    current[lessonId] = questions;
    localStorage.setItem(STORAGE_KEY_LESSON_EXERCISES, JSON.stringify(current));
  } catch {
    // Ignore
  }
}

export function resetCustomLessonExercises(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_LESSON_EXERCISES);
  } catch {
    // Ignore
  }
}

export function loadExamHistory(): ExamHistoryEntry[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed as ExamHistoryEntry[];
      }
    }
  } catch {
    // Ignore parse error.
  }
  return [];
}

export function saveExamHistory(entries: ExamHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(entries.slice(0, 30)));
  } catch {
    // Ignore storage quota errors.
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function scrambleWordLetters(word: string): string[] {
  const letters = word.replace(/\s+/g, "").toUpperCase().split("");
  if (letters.length <= 1) return letters;

  for (let attempt = 0; attempt < 8; attempt++) {
    const shuffled = shuffleArray(letters);
    if (shuffled.join("") !== letters.join("")) {
      return shuffled;
    }
  }
  return shuffleArray(letters);
}

export function parseEssayAnswers(userAnswer: UserAnswer, blankCount: number): string[] {
  const empty = new Array<string>(blankCount).fill("");
  if (typeof userAnswer !== "string" || !userAnswer.trim()) return empty;
  try {
    const parsed = JSON.parse(userAnswer);
    if (Array.isArray(parsed)) {
      return empty.map((_, idx) =>
        typeof parsed[idx] === "string" || typeof parsed[idx] === "number"
          ? String(parsed[idx]).trim()
          : ""
      );
    }
  } catch {
    // Fallback if plain string
  }
  empty[0] = userAnswer.trim();
  return empty;
}

export function formatEssayAnswerForDisplay(question: Question, userAnswer: UserAnswer): string {
  if (!question.essaySpec) return "";
  const values = parseEssayAnswers(userAnswer, question.essaySpec.acceptedAnswers.length);
  if (values.every((v) => !v)) return "";
  if (question.essaySpec.validExpressions) {
    return values.map((v) => v || "_").join(" ");
  }
  return values.map((v) => v || "_").join(" · ");
}

export function buildEssaySpecFromLines(
  rows: Array<{ prompt: string; answersText: string }>
): EssaySpec | null {
  const cleanRows = rows
    .map((r) => ({ prompt: r.prompt.trim(), answersText: r.answersText.trim() }))
    .filter((r) => r.prompt.length > 0);
  if (cleanRows.length === 0) return null;

  const items: EssaySpec["items"] = [];
  const acceptedAnswers: string[][] = [];
  const displayParts: string[] = [];
  let blankCursor = 0;

  for (const row of cleanRows) {
    const rawAnswers = row.answersText
      .split(/[|;]+/)
      .map((part) => part.trim())
      .filter(Boolean);

    const segments = row.prompt.split(/(\[\?\])/g);
    const parts: EssaySpec["items"][number]["parts"] = [];
    let rowBlankIdx = 0;

    for (const seg of segments) {
      if (seg === "[?]") {
        const answerGroup = (rawAnswers[rowBlankIdx] ?? rawAnswers[0] ?? "")
          .split(/[,/]+/)
          .map((a) => a.trim())
          .filter(Boolean);
        acceptedAnswers.push(answerGroup.length > 0 ? answerGroup : [""]);
        displayParts.push(answerGroup.join(" hoặc ") || "?");
        parts.push({ type: "blank", blankIndex: blankCursor++, width: "sm" });
        rowBlankIdx++;
      } else if (seg.trim()) {
        parts.push({ type: "text", text: seg.trim() });
      }
    }

    if (rowBlankIdx === 0) {
      const answerGroup = (rawAnswers[0] ?? "")
        .split(/[,/]+/)
        .map((a) => a.trim())
        .filter(Boolean);
      acceptedAnswers.push(answerGroup.length > 0 ? answerGroup : [""]);
      displayParts.push(answerGroup.join(" hoặc ") || "?");
      parts.push({ type: "blank", blankIndex: blankCursor++, width: "md" });
    }

    items.push({ parts });
  }

  return {
    layout: items.length > 2 ? "grid" : "list",
    items,
    acceptedAnswers,
    displayAnswer: displayParts.join(" · "),
  };
}

export function isQuestionAnswerCorrect(question: Question, userAnswer: UserAnswer): boolean {
  if (question.questionType === "arrange" && question.targetWord) {
    if (typeof userAnswer !== "string") return false;
    return (
      userAnswer.trim().replace(/\s+/g, " ").toUpperCase() ===
      question.targetWord.trim().replace(/\s+/g, " ").toUpperCase()
    );
  }

  if (question.questionType === "essay" && question.essaySpec) {
    const { acceptedAnswers, validExpressions } = question.essaySpec;
    const values = parseEssayAnswers(userAnswer, acceptedAnswers.length);
    if (values.some((v) => !v)) return false;

    if (validExpressions && validExpressions.length > 0) {
      const joined = values.map((v) => v.replace(/\s+/g, "").toLowerCase()).join("");
      return validExpressions.some((expr) => expr.replace(/\s+/g, "").toLowerCase() === joined);
    }

    return acceptedAnswers.every((allowed, idx) => {
      const candidate = values[idx].trim().toLowerCase();
      return allowed.some((opt) => opt.trim().toLowerCase() === candidate);
    });
  }

  return userAnswer === question.answer;
}

export function prepareExamQuestion(item: Question): Question {
  if (item.questionType === "arrange" && item.targetWord) {
    const isPhraseArrange =
      item.targetWord.trim().includes(" ") ||
      (Array.isArray(item.scrambledLetters) &&
        item.scrambledLetters.some((token) => token.trim().length > 1));

    if (isPhraseArrange) {
      const target = item.targetWord.trim().replace(/\s+/g, " ");
      const baseTokens =
        Array.isArray(item.scrambledLetters) && item.scrambledLetters.length >= 2
          ? item.scrambledLetters.map((token) => token.trim()).filter(Boolean)
          : target.split(/\s+/);
      let tokens = shuffleArray(baseTokens);
      for (
        let attempt = 0;
        attempt < 8 && tokens.join(" ") === target && baseTokens.length > 1;
        attempt++
      ) {
        tokens = shuffleArray(baseTokens);
      }
      return {
        q: item.q,
        questionType: "arrange",
        targetWord: target,
        scrambledLetters: tokens,
        visual: item.visual,
        image: item.image,
        imageCrop: item.imageCrop,
        diagramId: item.diagramId,
        audioText: item.audioText,
        audioLang: item.audioLang,
        audioUrl: item.audioUrl,
        options: item.options,
        answer: item.answer,
        explanation: item.explanation,
      };
    }

    const target = item.targetWord.trim().toUpperCase();
    const letters =
      Array.isArray(item.scrambledLetters) && item.scrambledLetters.length >= target.length
        ? shuffleArray(item.scrambledLetters.map((ch) => ch.toUpperCase()))
        : scrambleWordLetters(target);
    return {
      q: item.q,
      questionType: "arrange",
      targetWord: target,
      scrambledLetters: letters,
      visual: item.visual,
      image: item.image,
      imageCrop: item.imageCrop,
      diagramId: item.diagramId,
      audioText: item.audioText,
      audioLang: item.audioLang,
      audioUrl: item.audioUrl,
      options: item.options,
      answer: item.answer,
      explanation: item.explanation,
    };
  }

  if (item.questionType === "essay" && item.essaySpec) {
    return {
      q: item.q,
      questionType: "essay",
      essaySpec: item.essaySpec,
      diagramId: item.diagramId,
      visual: item.visual,
      image: item.image,
      imageCrop: item.imageCrop,
      audioText: item.audioText,
      audioLang: item.audioLang,
      audioUrl: item.audioUrl,
      options: item.options,
      answer: item.answer,
      explanation: item.explanation,
    };
  }

  const correctText = item.options[item.answer];
  const shuffledOptions = shuffleArray([...item.options]);
  const newAnswerIndex = Math.max(0, shuffledOptions.indexOf(correctText));
  return {
    q: item.q,
    questionType: item.questionType === "fill" ? "fill" : "choice",
    fillWord: item.fillWord,
    fillPattern: item.fillPattern,
    diagramId: item.diagramId,
    visual: item.visual,
    image: item.image,
    imageCrop: item.imageCrop,
    audioText: item.audioText,
    audioLang: item.audioLang,
    audioUrl: item.audioUrl,
    options: shuffledOptions,
    answer: newAnswerIndex,
    explanation: item.explanation,
  };
}

export function generateExamQuestions(bank: QuestionBank, subject: SubjectId): Question[] {
  let pool: Question[];
  if (subject === "mixed") {
    const m = shuffleArray(bank.math).slice(0, 4);
    const v = shuffleArray(bank.vietnamese).slice(0, 3);
    const e = shuffleArray(bank.english).slice(0, 3);
    pool = shuffleArray([...m, ...v, ...e]);
  } else {
    pool = shuffleArray(bank[subject]).slice(0, QUESTIONS_PER_EXAM);
  }

  return pool.map(prepareExamQuestion);
}

export function generateOlympicSampleMathQuestions(): Question[] {
  return loadOlympicSampleMathQuestions().map(prepareExamQuestion);
}

function matchesVocabWord(item: Question, w: string): boolean {
  const targetLower = item.targetWord?.trim().toLowerCase() ?? "";
  const fillLower = item.fillWord?.trim().toLowerCase() ?? "";
  const audioLower = item.audioText?.toLowerCase() ?? "";
  const qLower = item.q.toLowerCase();
  const correctOpt =
    typeof item.answer === "number"
      ? item.options[item.answer]?.trim().toLowerCase() ?? ""
      : "";

  if (targetLower === w || fillLower === w || correctOpt === w) return true;
  if (
    w === "teddy bear" &&
    (targetLower.includes("teddy bear") || item.fillPattern?.includes("T E D D Y"))
  ) {
    return true;
  }
  const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (audioLower && new RegExp(`\\b${escaped}\\b`, "i").test(audioLower)) return true;
  if (qLower.includes(`'${w}'`) || qLower.includes(`"${w}"`)) return true;
  if (
    item.questionType === "essay" &&
    item.essaySpec?.acceptedAnswers.some((ans) =>
      ans.some((opt) => opt.trim().toLowerCase() === w)
    )
  ) {
    return true;
  }
  return false;
}

export function generateVocabQuizQuestions(
  bank: QuestionBank,
  targetWords: string[],
  coverAllWords = false
): Question[] {
  const normalizedWords = Array.from(
    new Set(targetWords.map((w) => w.trim().toLowerCase()).filter(Boolean))
  );

  if (coverAllWords && normalizedWords.length > 0) {
    const selected: Question[] = [];
    const used = new Set<Question>();
    const singleWordBank = bank.english.filter((item) => item.questionType !== "essay");

    for (const w of shuffleArray(normalizedWords)) {
      const candidates = singleWordBank.filter(
        (item) => !used.has(item) && matchesVocabWord(item, w)
      );
      const fallbackCandidates =
        candidates.length > 0
          ? candidates
          : bank.english.filter((item) => !used.has(item) && matchesVocabWord(item, w));
      if (fallbackCandidates.length > 0) {
        const picked = shuffleArray(fallbackCandidates)[0];
        used.add(picked);
        selected.push(picked);
      }
    }

    if (selected.length > 0) {
      return shuffleArray(selected).map(prepareExamQuestion);
    }
  }

  const matching =
    normalizedWords.length === 0
      ? bank.english
      : bank.english.filter((item) =>
          normalizedWords.some((w) => matchesVocabWord(item, w))
        );

  const pool =
    matching.length >= QUESTIONS_PER_EXAM
      ? shuffleArray(matching).slice(0, QUESTIONS_PER_EXAM)
      : shuffleArray([
          ...matching,
          ...bank.english.filter((q) => !matching.includes(q)),
        ]).slice(0, QUESTIONS_PER_EXAM);

  return pool.map(prepareExamQuestion);
}

function buildQuestionFromSentenceEntry(
  entry: EnglishSentenceEntry,
  mode: "listen" | "blank" | "arrange"
): Question {
  if (mode === "listen") {
    const options = [entry.meaningVi, ...entry.meaningDistractors];
    return {
      q: `Nghe mẫu câu (Unit ${entry.unit}: ${entry.unitTitle}) và chọn nghĩa tiếng Việt đúng:`,
      audioText: entry.sentence,
      audioLang: "en",
      visual: entry.emoji,
      options,
      answer: 0,
      explanation: `Câu "${entry.sentence}" có nghĩa là "${entry.meaningVi}". (${entry.usageTip})`,
    };
  }

  if (mode === "blank") {
    const options = [entry.quizBlankAnswer, ...entry.quizBlankDistractors];
    return {
      q: `Chọn từ còn thiếu để hoàn thành mẫu câu (${entry.meaningVi}):`,
      questionType: "fill",
      fillPattern: entry.quizBlankSentence,
      visual: `${entry.emoji}  ${entry.quizBlankSentence}`,
      options,
      answer: 0,
      explanation: `Mẫu câu đúng là "${entry.sentence}" (${entry.meaningVi}). ${entry.usageTip}`,
    };
  }

  const words = entry.arrangeTarget.trim().split(/\s+/);
  return {
    q: `Sắp xếp các từ sau thành câu tiếng Anh đúng (${entry.meaningVi}):`,
    questionType: "arrange",
    targetWord: entry.arrangeTarget,
    scrambledLetters: words,
    visual: entry.emoji,
    options: [
      entry.arrangeTarget,
      [...words].reverse().join(" "),
      entry.arrangeTarget,
      words.join(" "),
    ],
    answer: 0,
    explanation: `Câu đúng là: "${entry.sentence}" — ${entry.meaningVi}. (${entry.usageTip})`,
  };
}

export function generateSentenceQuizQuestions(
  entries: EnglishSentenceEntry[],
  coverAll = true
): Question[] {
  const source =
    entries.length > 0 ? entries : ENGLISH_GRADE1_SENTENCE_ENTRIES;
  const modes: Array<"listen" | "blank" | "arrange"> = [
    "listen",
    "blank",
    "arrange",
  ];

  if (coverAll) {
    const selected = shuffleArray(source).map((entry, idx) =>
      buildQuestionFromSentenceEntry(entry, modes[idx % modes.length])
    );
    return shuffleArray(selected).map(prepareExamQuestion);
  }

  const allCandidates: Question[] = [];
  for (const entry of source) {
    for (const mode of modes) {
      allCandidates.push(buildQuestionFromSentenceEntry(entry, mode));
    }
  }
  return shuffleArray(allCandidates)
    .slice(0, QUESTIONS_PER_EXAM)
    .map(prepareExamQuestion);
}

export function generateLessonExerciseQuestions(lessonId: string): Question[] {
  const customMap = loadCustomLessonExercises();
  const pool =
    Array.isArray(customMap[lessonId]) && customMap[lessonId].length > 0
      ? customMap[lessonId]
      : LESSON_EXERCISES[lessonId] ?? [];
  return shuffleArray(pool).map(prepareExamQuestion);
}

const MATH_TERM_LESSONS: Record<ExamTerm, string[]> = {
  gk1: ["math-1-count-10", "math-2-compare-10", "math-3-add-sub-10", "math-5-shapes"],
  ck1: [
    "math-1-count-10",
    "math-2-compare-10",
    "math-3-add-sub-10",
    "math-4-chain-calc",
    "math-5-shapes",
  ],
  gk2: ["math-6-tens-ones", "math-7-add-sub-100", "math-8-measure-time"],
  ck2: [
    "math-6-tens-ones",
    "math-7-add-sub-100",
    "math-8-measure-time",
    "math-9-word-problems",
    "math-10-counting-logic",
  ],
};

const VIETNAMESE_TERM_LESSONS: Record<ExamTerm, string[]> = {
  gk1: ["vi-rule-ckq", "vi-rule-g-gh-ng-ngh"],
  ck1: [
    "vi-rule-ckq",
    "vi-rule-g-gh-ng-ngh",
    "vi-rule-ch-tr",
    "vi-rule-r-d-gi-l-n",
  ],
  gk2: ["vi-rhymes-ai-ay", "vi-rhymes-uot-uot"],
  ck2: [
    "vi-rhymes-ai-ay",
    "vi-rhymes-uot-uot",
    "vi-rhymes-oa-oe-uy",
    "vi-reading-sentences",
  ],
};

const ENGLISH_TERM_UNIT_RANGE: Record<ExamTerm, [number, number]> = {
  gk1: [1, 4],
  ck1: [1, 8],
  gk2: [9, 12],
  ck2: [9, 16],
};

function collectLessonQuestions(lessonIds: string[]): Question[] {
  return lessonIds.flatMap((id) => LESSON_EXERCISES[id] ?? []);
}

function buildMathTermPool(bank: QuestionBank, term: ExamTerm): Question[] {
  const curriculumPool = collectLessonQuestions(MATH_TERM_LESSONS[term]);
  if (term === "gk1") {
    const bankHk1Midterm = bank.math.filter(
      (item) =>
        item.questionType !== "essay" &&
        !/chục|đơn vị|xăng-ti-mét|giờ đúng|thứ bảy|chủ nhật|15|18|2[0-9]|3[0-9]|4[0-9]|5[0-9]/i.test(
          item.q
        )
    );
    return [...shuffleArray(curriculumPool).slice(0, 6), ...shuffleArray(bankHk1Midterm).slice(0, 6)];
  }
  if (term === "ck1") {
    const bankHk1Final = bank.math.filter(
      (item) =>
        !/chục|đơn vị|xăng-ti-mét|2[0-9]|3[0-9]|4[0-9]|5[0-9]/i.test(item.q)
    );
    return [...shuffleArray(curriculumPool).slice(0, 5), ...shuffleArray(bankHk1Final).slice(0, 6)];
  }
  return curriculumPool;
}

function buildVietnameseTermPool(bank: QuestionBank, term: ExamTerm): Question[] {
  const curriculumPool = collectLessonQuestions(VIETNAMESE_TERM_LESSONS[term]);
  if (term === "gk1") {
    const bankBasic = bank.vietnamese.filter((item) =>
      /chữ|dấu|thanh|gh|ngh|c\/k|c, k|ngôi|quả|con/i.test(`${item.q} ${item.explanation}`)
    );
    return [...shuffleArray(curriculumPool).slice(0, 7), ...shuffleArray(bankBasic).slice(0, 4)];
  }
  if (term === "ck1") {
    const bankHk1 = bank.vietnamese.filter((item) =>
      /tr|ch|s|x|l|n|r|d|gi|gh|ngh|chính tả/i.test(`${item.q} ${item.explanation}`)
    );
    return [...shuffleArray(curriculumPool).slice(0, 6), ...shuffleArray(bankHk1).slice(0, 5)];
  }
  if (term === "gk2") {
    const bankRhyme = bank.vietnamese.filter((item) =>
      /vần|ghép|từ|ai|ay|ao|âu|uôt|ươt|iêu|yêu/i.test(`${item.q} ${item.explanation}`)
    );
    return [...shuffleArray(curriculumPool).slice(0, 7), ...shuffleArray(bankRhyme).slice(0, 4)];
  }
  return [...shuffleArray(curriculumPool).slice(0, 7), ...shuffleArray(bank.vietnamese).slice(0, 5)];
}

function buildEnglishTermPool(bank: QuestionBank, term: ExamTerm): Question[] {
  const [minUnit, maxUnit] = ENGLISH_TERM_UNIT_RANGE[term];
  const unitWords = ENGLISH_GRADE1_VOCAB_ENTRIES.filter(
    (entry) => entry.unit >= minUnit && entry.unit <= maxUnit
  ).map((entry) => entry.word.toLowerCase());

  const matchingVocabBank = bank.english.filter((item) =>
    unitWords.some((w) => matchesVocabWord(item, w))
  );

  const unitSentences = ENGLISH_GRADE1_SENTENCE_ENTRIES.filter(
    (entry) => entry.unit >= minUnit && entry.unit <= maxUnit
  );
  const modes: Array<"listen" | "blank" | "arrange"> = ["listen", "blank", "arrange"];
  const sentenceCandidates: Question[] = [];
  for (const entry of unitSentences) {
    for (const mode of modes) {
      sentenceCandidates.push(buildQuestionFromSentenceEntry(entry, mode));
    }
  }

  const pickedVocab = shuffleArray(matchingVocabBank).slice(0, 6);
  const pickedSentences = shuffleArray(sentenceCandidates).slice(0, 4);
  const combined = [...pickedVocab, ...pickedSentences];

  if (combined.length >= QUESTIONS_PER_EXAM) {
    return shuffleArray(combined).slice(0, QUESTIONS_PER_EXAM);
  }
  const extra = shuffleArray(bank.english).filter((q) => !combined.includes(q));
  return [...combined, ...extra].slice(0, QUESTIONS_PER_EXAM);
}

export function generateTermExamQuestions(
  bank: QuestionBank,
  subject: SubjectId,
  term: ExamTerm
): Question[] {
  if (subject === "mixed") {
    const m = shuffleArray(buildMathTermPool(bank, term)).slice(0, 4);
    const v = shuffleArray(buildVietnameseTermPool(bank, term)).slice(0, 3);
    const e = shuffleArray(buildEnglishTermPool(bank, term)).slice(0, 3);
    return shuffleArray([...m, ...v, ...e]).map(prepareExamQuestion);
  }

  const rawPool =
    subject === "math"
      ? buildMathTermPool(bank, term)
      : subject === "vietnamese"
      ? buildVietnameseTermPool(bank, term)
      : buildEnglishTermPool(bank, term);

  return shuffleArray(rawPool).slice(0, QUESTIONS_PER_EXAM).map(prepareExamQuestion);
}

export function getMedalForScore(
  score: number,
  total: number = QUESTIONS_PER_EXAM
): {
  tier: MedalTier;
  emoji: string;
  title: string;
  subtitle: string;
  stars: number;
} {
  const normalizedScore = total > 0 ? (score / total) * 10 : score;
  if (normalizedScore >= 9) {
    return {
      tier: "gold",
      emoji: "🥇",
      title: "Huy Chương Vàng! Xuất sắc quá!",
      subtitle: "Chúc mừng nhà vô địch nhí! Bé thông minh và làm bài cực kỳ chính xác.",
      stars: 5,
    };
  }
  if (normalizedScore >= 7) {
    return {
      tier: "silver",
      emoji: "🥈",
      title: "Huy Chương Bạc! Giỏi lắm bé ơi!",
      subtitle: "Bé làm bài rất tốt! Chỉ một chút nữa thôi là chạm tới Huy Chương Vàng rồi.",
      stars: 4,
    };
  }
  if (normalizedScore >= 5) {
    return {
      tier: "bronze",
      emoji: "🥉",
      title: "Huy Chương Đồng! Tốt lắm!",
      subtitle: "Bé đã vượt qua thử thách! Luyện tập thêm một chút bé sẽ còn giỏi hơn nữa.",
      stars: 3,
    };
  }
  return {
    tier: "effort",
    emoji: "🌟",
    title: "Cố gắng lên bé nhé!",
    subtitle: "Bé đã rất nỗ lực! Hãy xem lại các câu chưa đúng để lần sau đạt điểm cao hơn nhé.",
    stars: 2,
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const CORE_SUBJECTS: CoreSubjectId[] = ["math", "vietnamese", "english"];
