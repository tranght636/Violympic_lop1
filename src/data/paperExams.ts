import { CoreSubjectId, ExamTerm, ImageCrop } from "../types/quiz";

export type PaperDiagramId =
  | "triangle-count-9"
  | "triangle-count-5"
  | "triangle-count-3"
  | "triangle-rect-5"
  | "rect-count-9"
  | "rect-count-6"
  | "grid-2x3-yellow"
  | "cubes-6"
  | "apple-eaten-6-2"
  | "ice-cream-compare"
  | "house-geometry"
  | "duck-pond"
  | "clock-9"
  | "ruler-pencil";

export type PaperFruitColor = "green" | "red" | "orange" | "yellow";

export type PictureEquationSubject =
  | "fish"
  | "strawberry"
  | "apple"
  | "flower"
  | "star"
  | "duck";

export interface PaperMcqItem {
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  options: string[];
  answer: number;
  acceptedAnswers?: number[];
  diagramId?: PaperDiagramId;
  image?: string;
  imageCrop?: ImageCrop;
  audioText?: string;
  explanation: string;
}

export interface PaperChainTask {
  kind: "chain";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  startValue: number;
  steps: Array<{
    operatorLabel: string;
    expected: string;
  }>;
  subChains?: Array<{
    id: string;
    startValue: number;
    steps: Array<{
      operatorLabel: string;
      expected: string;
      shape?: "circle" | "square";
    }>;
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperTomatoColorTask {
  kind: "tomato-color";
  id: string;
  numberLabel: string;
  promptHtmlParts: Array<{ text: string; color?: PaperFruitColor }>;
  points: number;
  fruitShape?: "tomato" | "lemon" | "apple";
  tomatoes: Array<{
    id: string;
    expr: string;
    value: number;
  }>;
  minColor?: PaperFruitColor;
  maxColor?: PaperFruitColor;
  equalColor?: PaperFruitColor | null;
  minValue: number;
  maxValue: number;
  equalValue?: number;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperPictureCompareTask {
  kind: "picture-compare";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  panels: Array<{
    id: string;
    label: string;
    leftCount: number;
    rightCount: number;
    leftEmoji: string;
    rightEmoji: string;
    divider: "|" | "/";
    expectedLeft: string;
    expectedSign: ">" | "<" | "=";
    expectedRight: string;
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperPictureEquationTask {
  kind: "picture-equation";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  panels: Array<{
    id: string;
    label: string;
    subject: PictureEquationSubject;
    mode: "subtract" | "add";
    totalOrLeft: number;
    crossedOrRight: number;
    expectedA: string;
    expectedOp: "+" | "-";
    expectedB: string;
    expectedResult: string;
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperPictureCountTask {
  kind: "picture-count";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  groups: Array<{
    id: string;
    label: string;
    subject: "apple" | "banana" | "orange" | "carrot";
    count: number;
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperMatchingTask {
  kind: "matching";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  topItems: Array<{
    id: string;
    label: string;
    theme?: "box" | "car-orange" | "car-blue" | "car-red" | "car-pink";
    acceptedTargetIds: string[];
  }>;
  bottomItems: Array<{
    id: string;
    label: string;
    theme?: "apple" | "pump";
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export interface PaperFillGridTask {
  kind: "fill-grid";
  id: string;
  numberLabel: string;
  prompt: string;
  points: number;
  columns?: 1 | 2 | 3 | 4;
  diagramId?: PaperDiagramId;
  rowStyle?: "default" | "carrot" | "cat-box";
  readingPassage?: {
    title: string;
    paragraphs: string[];
  };
  rows: Array<{
    id: string;
    parts: Array<
      | { type: "text"; text: string }
      | {
          type: "blank";
          blankId: string;
          accepted: string[];
          displayAnswer: string;
          choices?: string[];
          width?: "sm" | "md" | "lg";
          placeholder?: string;
        }
    >;
  }>;
  image?: string;
  imageCrop?: ImageCrop;
  explanation: string;
}

export type PaperEssayTask =
  | PaperChainTask
  | PaperTomatoColorTask
  | PaperPictureCompareTask
  | PaperPictureEquationTask
  | PaperPictureCountTask
  | PaperMatchingTask
  | PaperFillGridTask;

export interface PaperExamDefinition {
  id: string;
  subject: Exclude<CoreSubjectId, "english">;
  term: ExamTerm;
  examHeading: string;
  subjectSubtitle: string;
  sectionITitle: string;
  sectionIITitle: string;
  sectionITasks?: PaperEssayTask[];
  mcqItems: PaperMcqItem[];
  essayTasks: PaperEssayTask[];
  isCustom?: boolean;
  createdAt?: string;
}

export const PAPER_EXAMS: Record<
  Exclude<CoreSubjectId, "english">,
  Record<ExamTerm, PaperExamDefinition>
> = {
  math: {
    // =======================================================================
    // TOÁN - GIỮA KÌ 1 - ĐỀ 50 (Đúng 100% cấu trúc & nội dung hình mẫu)
    // =======================================================================
    gk1: {
      id: "paper-math-gk1",
      subject: "math",
      term: "gk1",
      examHeading: "KIỂM TRA GIỮA KÌ 1",
      subjectSubtitle: "MÔN: TOÁN - Đề 50",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "m-gk1-b1",
          numberLabel: "Bài 1",
          prompt: "Điền số thích hợp vào chỗ chấm  9 > ........ > 7",
          points: 1,
          options: ["10", "8", "4", "6"],
          answer: 1,
          explanation: "Số vừa bé hơn 9 vừa lớn hơn 7 là số 8 (9 > 8 > 7).",
        },
        {
          id: "m-gk1-b2",
          numberLabel: "Bài 2",
          prompt: "Điền số thích hợp vào chỗ chấm:  1 < ............. < 3",
          points: 1,
          options: ["0", "2", "4", "5"],
          answer: 1,
          explanation: "Số vừa lớn hơn 1 vừa bé hơn 3 là số 2 (1 < 2 < 3).",
        },
        {
          id: "m-gk1-b3",
          numberLabel: "Bài 3",
          prompt: "Các số: 0, 5, 7, 2, 10 được xếp theo thứ tự từ bé đến lớn là:",
          points: 1,
          options: ["10, 7, 5, 2, 0", "0, 2, 5, 7, 10", "7, 10, 2, 5, 0"],
          answer: 1,
          explanation: "Xếp từ bé đến lớn: 0 < 2 < 5 < 7 < 10.",
        },
        {
          id: "m-gk1-b4",
          numberLabel: "Bài 4",
          prompt: "Số cần điền vào phép tính  9 - 5 = 7 - ..........  là:",
          points: 1,
          options: ["6", "4", "3", "1"],
          answer: 2,
          explanation: "Ta có 9 - 5 = 4. Để 7 - ... = 4 thì số cần điền là 3.",
        },
        {
          id: "m-gk1-b5",
          numberLabel: "Bài 5",
          prompt: "Trong hình dưới đây có mấy hình tam giác:",
          points: 1,
          options: ["7", "8", "9"],
          answer: 2,
          diagramId: "triangle-count-9",
          explanation:
            "Phần bên trái có 3 hình tam giác, phần bên phải có 6 hình tam giác. Tổng cộng có 9 hình tam giác.",
        },
      ],
      essayTasks: [
        {
          kind: "chain",
          id: "m-gk1-b6",
          numberLabel: "Bài 6",
          prompt: "Điền số thích hợp vào chỗ chấm",
          points: 2,
          startValue: 6,
          steps: [
            { operatorLabel: "+ 3", expected: "9" },
            { operatorLabel: "- 8", expected: "1" },
            { operatorLabel: "+ 4", expected: "5" },
            { operatorLabel: "- 2", expected: "3" },
          ],
          explanation: "6 + 3 = 9; 9 - 8 = 1; 1 + 4 = 5; 5 - 2 = 3.",
        },
        {
          kind: "tomato-color",
          id: "m-gk1-b7",
          numberLabel: "Bài 7",
          promptHtmlParts: [
            { text: "Tô " },
            { text: "màu xanh", color: "green" },
            { text: " vào quả cà chua có kết quả nhỏ nhất, tô " },
            { text: "màu đỏ", color: "red" },
            { text: " vào quả cà chua có chứa kết quả lớn nhất. Tô " },
            { text: "màu cam", color: "orange" },
            { text: " vào 2 quả cà chua có kết quả giống nhau" },
          ],
          points: 1.5,
          tomatoes: [
            { id: "t1", expr: "7 - 4", value: 3 },
            { id: "t2", expr: "6 + 3", value: 9 },
            { id: "t3", expr: "10 - 2", value: 8 },
            { id: "t4", expr: "4 + 1", value: 5 },
            { id: "t5", expr: "9 - 7", value: 2 },
            { id: "t6", expr: "1 + 7", value: 8 },
            { id: "t7", expr: "3 + 5", value: 8 },
          ],
          minValue: 2,
          maxValue: 9,
          equalValue: 8,
          explanation:
            "Nhỏ nhất: 9 - 7 (= 2) tô màu xanh; lớn nhất: 6 + 3 (= 9) tô màu đỏ; 2 quả bằng nhau (= 8) trong nhóm 10 - 2, 1 + 7, 3 + 5 tô màu cam.",
        },
        {
          kind: "picture-compare",
          id: "m-gk1-b8",
          numberLabel: "Bài 8",
          prompt: "Nhìn hình, điền số và dấu (>, <, = ) thích hợp vào ô trống",
          points: 1.5,
          panels: [
            {
              id: "yellow-cones",
              label: "Hình 1",
              leftCount: 3,
              rightCount: 5,
              leftEmoji: "🍦",
              rightEmoji: "🍦",
              divider: "|",
              expectedLeft: "3",
              expectedSign: "<",
              expectedRight: "5",
            },
            {
              id: "pink-cones",
              label: "Hình 2",
              leftCount: 4,
              rightCount: 3,
              leftEmoji: "🍧",
              rightEmoji: "🍧",
              divider: "/",
              expectedLeft: "4",
              expectedSign: ">",
              expectedRight: "3",
            },
          ],
          explanation:
            "Hình bên trái: 3 < 5. Hình bên phải: 4 > 3.",
        },
      ],
    },

    // =======================================================================
    // TOÁN - CUỐI KÌ 1 - ĐỀ 1
    // =======================================================================
    ck1: {
      id: "paper-math-ck1",
      subject: "math",
      term: "ck1",
      examHeading: "KIỂM TRA CUỐI HỌC KÌ 1",
      subjectSubtitle: "MÔN: TOÁN - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "m-ck1-b1",
          numberLabel: "Bài 1",
          prompt: "Số lớn nhất có một chữ số là:",
          points: 1,
          options: ["8", "9", "10", "0"],
          answer: 1,
          explanation: "Các số có một chữ số là từ 0 đến 9, nên số lớn nhất là 9.",
        },
        {
          id: "m-ck1-b2",
          numberLabel: "Bài 2",
          prompt: "Kết quả của phép tính  8 - 3 + 4  là:",
          points: 1,
          options: ["7", "8", "9", "10"],
          answer: 2,
          explanation: "8 - 3 = 5, sau đó 5 + 4 = 9.",
        },
        {
          id: "m-ck1-b3",
          numberLabel: "Bài 3",
          prompt: "Điền dấu thích hợp vào chỗ chấm:  3 + 6  ......  10 - 1",
          points: 1,
          options: [">", "<", "="],
          answer: 2,
          explanation: "3 + 6 = 9 và 10 - 1 = 9 nên điền dấu =.",
        },
        {
          id: "m-ck1-b4",
          numberLabel: "Bài 4",
          prompt: "Con xúc xắc hoặc khối Rubik có dạng hình gì?",
          points: 1,
          options: [
            "Hình vuông",
            "Khối lập phương",
            "Khối hộp chữ nhật",
            "Hình tam giác",
          ],
          answer: 1,
          explanation: "Khối Rubik có 6 mặt vuông bằng nhau nên là khối lập phương.",
        },
        {
          id: "m-ck1-b5",
          numberLabel: "Bài 5",
          prompt: "Trong hình ngôi nhà dưới đây có bao nhiêu hình tam giác?",
          points: 1,
          options: ["3", "4", "5", "6"],
          answer: 2,
          diagramId: "house-geometry",
          explanation:
            "Mái nhà có 2 tam giác nhỏ + 1 tam giác mái lớn = 3; bên trái hình vuông có 2 tam giác. Tổng là 5 hình tam giác.",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "m-ck1-b6",
          numberLabel: "Bài 6",
          prompt: "Tính nhẩm và điền số thích hợp vào ô trống:",
          points: 2,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "9 - 6 =" },
                { type: "blank", blankId: "a", accepted: ["3"], displayAnswer: "3", width: "sm" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "4 + 4 + 2 =" },
                { type: "blank", blankId: "b", accepted: ["10"], displayAnswer: "10", width: "sm" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "7 - 3 + 0 =" },
                { type: "blank", blankId: "c", accepted: ["4"], displayAnswer: "4", width: "sm" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "10 - 8 + 5 =" },
                { type: "blank", blankId: "d", accepted: ["7"], displayAnswer: "7", width: "sm" },
              ],
            },
          ],
          explanation: "9 - 6 = 3; 4 + 4 + 2 = 10; 7 - 3 + 0 = 4; 10 - 8 + 5 = 7.",
        },
        {
          kind: "chain",
          id: "m-ck1-b7",
          numberLabel: "Bài 7",
          prompt: "Điền số thích hợp vào ô trống theo mũi tên:",
          points: 1.5,
          startValue: 10,
          steps: [
            { operatorLabel: "- 4", expected: "6" },
            { operatorLabel: "+ 3", expected: "9" },
            { operatorLabel: "- 7", expected: "2" },
            { operatorLabel: "+ 6", expected: "8" },
          ],
          explanation: "10 - 4 = 6; 6 + 3 = 9; 9 - 7 = 2; 2 + 6 = 8.",
        },
        {
          kind: "fill-grid",
          id: "m-ck1-b8",
          numberLabel: "Bài 8",
          prompt: "Điền dấu >, <, = và số thích hợp vào ô trống:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "5 + 4" },
                {
                  type: "blank",
                  blankId: "s1",
                  accepted: [">"],
                  displayAnswer: ">",
                  choices: [">", "<", "="],
                  width: "sm",
                },
                { type: "text", text: "8" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "10 - 3" },
                {
                  type: "blank",
                  blankId: "s2",
                  accepted: ["="],
                  displayAnswer: "=",
                  choices: [">", "<", "="],
                  width: "sm",
                },
                { type: "text", text: "4 + 3" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "6 +" },
                { type: "blank", blankId: "n1", accepted: ["4"], displayAnswer: "4", width: "sm" },
                { type: "text", text: "= 10" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "9 -" },
                { type: "blank", blankId: "n2", accepted: ["5"], displayAnswer: "5", width: "sm" },
                { type: "text", text: "= 4" },
              ],
            },
          ],
          explanation: "5 + 4 = 9 > 8; 10 - 3 = 7 = 4 + 3; 6 + 4 = 10; 9 - 5 = 4.",
        },
      ],
    },

    // =======================================================================
    // TOÁN - GIỮA KÌ 2 - ĐỀ 1
    // =======================================================================
    gk2: {
      id: "paper-math-gk2",
      subject: "math",
      term: "gk2",
      examHeading: "KIỂM TRA GIỮA HỌC KÌ 2",
      subjectSubtitle: "MÔN: TOÁN - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "m-gk2-b1",
          numberLabel: "Bài 1",
          prompt: "Số gồm 5 chục và 7 đơn vị là số nào?",
          points: 1,
          options: ["75", "57", "507", "50"],
          answer: 1,
          explanation: "5 ở hàng chục, 7 ở hàng đơn vị tạo thành số 57.",
        },
        {
          id: "m-gk2-b2",
          numberLabel: "Bài 2",
          prompt: "Trong các số: 48, 84, 39, 76. Số lớn nhất là:",
          points: 1,
          options: ["48", "76", "84", "39"],
          answer: 2,
          explanation: "84 có 8 chục là lớn nhất.",
        },
        {
          id: "m-gk2-b3",
          numberLabel: "Bài 3",
          prompt: "Kết quả của phép tính  42 + 25  là:",
          points: 1,
          options: ["66", "67", "77", "57"],
          answer: 1,
          explanation: "Đơn vị: 2 + 5 = 7; chục: 4 + 2 = 6 → 67.",
        },
        {
          id: "m-gk2-b4",
          numberLabel: "Bài 4",
          prompt: "Đồng hồ bên dưới chỉ mấy giờ?",
          points: 1,
          options: ["12 giờ", "3 giờ", "9 giờ", "6 giờ"],
          answer: 2,
          diagramId: "clock-9",
          explanation: "Kim dài chỉ số 12, kim ngắn chỉ số 9 là 9 giờ đúng.",
        },
        {
          id: "m-gk2-b5",
          numberLabel: "Bài 5",
          prompt: "Số tròn chục liền sau của số 60 là:",
          points: 1,
          options: ["50", "61", "70", "80"],
          answer: 2,
          explanation: "Các số tròn chục tăng thêm 10: 50, 60, 70.",
        },
      ],
      essayTasks: [
        {
          kind: "chain",
          id: "m-gk2-b6",
          numberLabel: "Bài 6",
          prompt: "Điền số thích hợp vào chỗ chấm:",
          points: 2,
          startValue: 30,
          steps: [
            { operatorLabel: "+ 20", expected: "50" },
            { operatorLabel: "+ 15", expected: "65" },
            { operatorLabel: "- 25", expected: "40" },
            { operatorLabel: "+ 8", expected: "48" },
          ],
          explanation: "30 + 20 = 50; 50 + 15 = 65; 65 - 25 = 40; 40 + 8 = 48.",
        },
        {
          kind: "fill-grid",
          id: "m-gk2-b7",
          numberLabel: "Bài 7",
          prompt: "Tính kết quả các phép tính sau:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "34 + 23 =" },
                { type: "blank", blankId: "a", accepted: ["57"], displayAnswer: "57", width: "sm" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "89 - 46 =" },
                { type: "blank", blankId: "b", accepted: ["43"], displayAnswer: "43", width: "sm" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "50 + 38 =" },
                { type: "blank", blankId: "c", accepted: ["88"], displayAnswer: "88", width: "sm" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "76 - 24 =" },
                { type: "blank", blankId: "d", accepted: ["52"], displayAnswer: "52", width: "sm" },
              ],
            },
          ],
          explanation: "34 + 23 = 57; 89 - 46 = 43; 50 + 38 = 88; 76 - 24 = 52.",
        },
        {
          kind: "fill-grid",
          id: "m-gk2-b8",
          numberLabel: "Bài 8",
          prompt:
            "Giải bài toán: Lan có 24 nhãn vở, mẹ cho Lan thêm 15 nhãn vở. Hỏi Lan có tất cả bao nhiêu nhãn vở?",
          points: 1.5,
          columns: 1,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "Phép tính:  24  +" },
                { type: "blank", blankId: "x1", accepted: ["15"], displayAnswer: "15", width: "sm" },
                { type: "text", text: "=" },
                { type: "blank", blankId: "x2", accepted: ["39"], displayAnswer: "39", width: "sm" },
                { type: "text", text: "(nhãn vở)" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "Đáp số:" },
                { type: "blank", blankId: "x3", accepted: ["39"], displayAnswer: "39", width: "sm" },
                { type: "text", text: "nhãn vở" },
              ],
            },
          ],
          explanation: "24 + 15 = 39 (nhãn vở). Đáp số: 39 nhãn vở.",
        },
      ],
    },

    // =======================================================================
    // TOÁN - CUỐI KÌ 2 - ĐỀ 1
    // =======================================================================
    ck2: {
      id: "paper-math-ck2",
      subject: "math",
      term: "ck2",
      examHeading: "KIỂM TRA CUỐI NĂM HỌC",
      subjectSubtitle: "MÔN: TOÁN LỚP 1 - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "m-ck2-b1",
          numberLabel: "Bài 1",
          prompt: "Số 'tám mươi tư' viết là:",
          points: 1,
          options: ["48", "804", "84", "814"],
          answer: 2,
          explanation: "Tám mươi tư gồm 8 chục và 4 đơn vị, viết là 84.",
        },
        {
          id: "m-ck2-b2",
          numberLabel: "Bài 2",
          prompt: "Quan sát hình và cho biết chiếc bút chì dài bao nhiêu xăng-ti-mét?",
          points: 1,
          diagramId: "ruler-pencil",
          options: ["7 cm", "8 cm", "9 cm", "6 cm"],
          answer: 1,
          explanation: "Đầu bút chì ở vạch 0 cm và đầu nhọn ở vạch 8 cm nên dài 8 cm.",
        },
        {
          id: "m-ck2-b3",
          numberLabel: "Bài 3",
          prompt: "Hôm nay là Thứ Năm. Ngày mai là thứ mấy?",
          points: 1,
          options: ["Thứ Tư", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"],
          answer: 1,
          explanation: "Sau Thứ Năm là Thứ Sáu.",
        },
        {
          id: "m-ck2-b4",
          numberLabel: "Bài 4",
          prompt: "Số tròn chục còn thiếu trong dãy: 10, 20, 30, ....., 50 là:",
          points: 1,
          options: ["35", "40", "45", "60"],
          answer: 1,
          explanation: "Dãy số tròn chục tăng dần thêm 10: 10, 20, 30, 40, 50.",
        },
        {
          id: "m-ck2-b5",
          numberLabel: "Bài 5",
          prompt: "78 là kết quả của phép tính nào dưới đây?",
          points: 1,
          options: ["42 + 34", "99 - 21", "85 - 12", "53 + 26"],
          answer: 1,
          explanation: "99 - 21 = 78 (42+34=76, 85-12=73, 53+26=79).",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "m-ck2-b6",
          numberLabel: "Bài 6",
          prompt: "Tính nhẩm kết quả các phép tính sau:",
          points: 2,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "43 + 35 =" },
                { type: "blank", blankId: "a", accepted: ["78"], displayAnswer: "78", width: "sm" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "97 - 54 =" },
                { type: "blank", blankId: "b", accepted: ["43"], displayAnswer: "43", width: "sm" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "61 + 28 =" },
                { type: "blank", blankId: "c", accepted: ["89"], displayAnswer: "89", width: "sm" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "85 - 30 =" },
                { type: "blank", blankId: "d", accepted: ["55"], displayAnswer: "55", width: "sm" },
              ],
            },
          ],
          explanation: "43 + 35 = 78; 97 - 54 = 43; 61 + 28 = 89; 85 - 30 = 55.",
        },
        {
          kind: "chain",
          id: "m-ck2-b7",
          numberLabel: "Bài 7",
          prompt: "Điền số thích hợp vào ô trống theo sơ đồ:",
          points: 1.5,
          startValue: 45,
          steps: [
            { operatorLabel: "- 15", expected: "30" },
            { operatorLabel: "+ 28", expected: "58" },
            { operatorLabel: "- 24", expected: "34" },
            { operatorLabel: "+ 12", expected: "46" },
          ],
          explanation: "45 - 15 = 30; 30 + 28 = 58; 58 - 24 = 34; 34 + 12 = 46.",
        },
        {
          kind: "fill-grid",
          id: "m-ck2-b8",
          numberLabel: "Bài 8",
          prompt:
            "Giải bài toán: Trên xe buýt có 38 hành khách. Đến bến có 14 hành khách xuống xe. Hỏi trên xe buýt còn lại bao nhiêu hành khách?",
          points: 1.5,
          columns: 1,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "Phép tính:" },
                { type: "blank", blankId: "a", accepted: ["38"], displayAnswer: "38", width: "sm" },
                {
                  type: "blank",
                  blankId: "op",
                  accepted: ["-"],
                  displayAnswer: "-",
                  choices: ["+", "-"],
                  width: "sm",
                },
                { type: "blank", blankId: "b", accepted: ["14"], displayAnswer: "14", width: "sm" },
                { type: "text", text: "=" },
                { type: "blank", blankId: "c", accepted: ["24"], displayAnswer: "24", width: "sm" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "Đáp số:" },
                { type: "blank", blankId: "ans", accepted: ["24"], displayAnswer: "24", width: "sm" },
                { type: "text", text: "hành khách" },
              ],
            },
          ],
          explanation: "38 - 14 = 24 (hành khách). Đáp số: 24 hành khách.",
        },
      ],
    },
  },

  vietnamese: {
    // =======================================================================
    // TIẾNG VIỆT - GIỮA KÌ 1 - ĐỀ 1
    // =======================================================================
    gk1: {
      id: "paper-vi-gk1",
      subject: "vietnamese",
      term: "gk1",
      examHeading: "KIỂM TRA GIỮA KÌ 1",
      subjectSubtitle: "MÔN: TIẾNG VIỆT - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "v-gk1-b1",
          numberLabel: "Bài 1",
          prompt: "Chữ 'k' chỉ đứng trước những nguyên âm nào sau đây?",
          points: 1,
          options: ["a, o, u", "i, e, ê", "ă, â, ơ", "o, ô, ơ"],
          answer: 1,
          explanation: "Chữ 'k' chỉ đứng trước 3 nguyên âm: i, e, ê.",
        },
        {
          id: "v-gk1-b2",
          numberLabel: "Bài 2",
          prompt: "Từ nào dưới đây viết ĐÚNG chính tả?",
          points: 1,
          options: ["con ciến", "cái céo", "cái ghế", "suy ngĩ"],
          answer: 2,
          audioText: "cái ghế",
          explanation: "'cái ghế' viết đúng với âm kép 'gh' đứng trước 'ê'.",
        },
        {
          id: "v-gk1-b3",
          numberLabel: "Bài 3",
          prompt: "Tiếng 'cá' có thanh gì?",
          points: 1,
          options: ["Thanh huyền", "Thanh sắc", "Thanh hỏi", "Thanh ngã"],
          answer: 1,
          audioText: "con cá",
          explanation: "Tiếng 'cá' mang dấu sắc (thanh sắc).",
        },
        {
          id: "v-gk1-b4",
          numberLabel: "Bài 4",
          prompt: "Từ nào viết SAI chính tả?",
          points: 1,
          options: ["quả quýt", "kì diệu", "kây cau", "lắng nghe"],
          answer: 2,
          explanation: "Trước 'ây' phải viết 'c' → cây cau.",
        },
        {
          id: "v-gk1-b5",
          numberLabel: "Bài 5",
          prompt: "Điền âm đầu phù hợp: 'bé ...ỉ ngơi sau giờ học'",
          points: 1,
          options: ["ng", "ngh", "g", "gh"],
          answer: 1,
          audioText: "nghỉ ngơi",
          explanation: "Trước âm 'i' (ỉ) dùng âm kép 'ngh' → nghỉ ngơi.",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "v-gk1-b6",
          numberLabel: "Bài 6",
          prompt: "Điền  ng  hoặc  ngh  vào chỗ chấm cho đúng chính tả:",
          points: 2,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "rau" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["ng"],
                  displayAnswer: "ng",
                  choices: ["ng", "ngh"],
                  width: "sm",
                },
                { type: "text", text: "ót" },
              ],
            },
            {
              id: "r2",
              parts: [
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["ngh"],
                  displayAnswer: "ngh",
                  choices: ["ng", "ngh"],
                  width: "sm",
                },
                { type: "text", text: "iêm túc" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "suy" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["ngh"],
                  displayAnswer: "ngh",
                  choices: ["ng", "ngh"],
                  width: "sm",
                },
                { type: "text", text: "ĩ" },
              ],
            },
            {
              id: "r4",
              parts: [
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["ng"],
                  displayAnswer: "ng",
                  choices: ["ng", "ngh"],
                  width: "sm",
                },
                { type: "text", text: "ón tay" },
              ],
            },
          ],
          explanation: "'ngh' đứng trước i, e, ê; 'ng' đứng trước các âm còn lại.",
        },
        {
          kind: "fill-grid",
          id: "v-gk1-b7",
          numberLabel: "Bài 7",
          prompt: "Điền  c, k  hoặc  qu  vào chỗ chấm:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "cái" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["k"],
                  displayAnswer: "k",
                  choices: ["c", "k", "qu"],
                  width: "sm",
                },
                { type: "text", text: "éo" },
              ],
            },
            {
              id: "r2",
              parts: [
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["qu"],
                  displayAnswer: "qu",
                  choices: ["c", "k", "qu"],
                  width: "sm",
                },
                { type: "text", text: "ả cam" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "con" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["c"],
                  displayAnswer: "c",
                  choices: ["c", "k", "qu"],
                  width: "sm",
                },
                { type: "text", text: "á cờ" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "con" },
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["k"],
                  displayAnswer: "k",
                  choices: ["c", "k", "qu"],
                  width: "sm",
                },
                { type: "text", text: "iến" },
              ],
            },
          ],
          explanation: "Đáp án: cái kéo, quả cam, con cá cờ, con kiến.",
        },
        {
          kind: "fill-grid",
          id: "v-gk1-b8",
          numberLabel: "Bài 8",
          prompt: "Điền  g  hoặc  gh  vào chỗ chấm:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "con" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["g"],
                  displayAnswer: "g",
                  choices: ["g", "gh"],
                  width: "sm",
                },
                { type: "text", text: "à" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "cái" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["gh"],
                  displayAnswer: "gh",
                  choices: ["g", "gh"],
                  width: "sm",
                },
                { type: "text", text: "ế" },
              ],
            },
            {
              id: "r3",
              parts: [
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["gh"],
                  displayAnswer: "gh",
                  choices: ["g", "gh"],
                  width: "sm",
                },
                { type: "text", text: "i nhớ" },
              ],
            },
            {
              id: "r4",
              parts: [
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["g"],
                  displayAnswer: "g",
                  choices: ["g", "gh"],
                  width: "sm",
                },
                { type: "text", text: "ỗ quý" },
              ],
            },
          ],
          explanation: "Đáp án: con gà, cái ghế, ghi nhớ, gỗ quý.",
        },
      ],
    },

    // =======================================================================
    // TIẾNG VIỆT - CUỐI KÌ 1 - ĐỀ 1
    // =======================================================================
    ck1: {
      id: "paper-vi-ck1",
      subject: "vietnamese",
      term: "ck1",
      examHeading: "KIỂM TRA CUỐI HỌC KÌ 1",
      subjectSubtitle: "MÔN: TIẾNG VIỆT - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "v-ck1-b1",
          numberLabel: "Bài 1",
          prompt: "Từ nào viết ĐÚNG chính tả?",
          points: 1,
          options: ["bầu chời", "bầu trời", "ngôi xao", "cái trén"],
          answer: 1,
          audioText: "bầu trời",
          explanation: "Viết đúng là 'bầu trời', 'ngôi sao', 'cái chén'.",
        },
        {
          id: "v-ck1-b2",
          numberLabel: "Bài 2",
          prompt: "Điền âm đầu đúng: 'đêm trăng ...ung ...inh'",
          points: 1,
          options: ["n - n", "l - l", "n - l", "l - n"],
          answer: 1,
          audioText: "lung linh",
          explanation: "Từ láy đúng chính tả là 'lung linh'.",
        },
        {
          id: "v-ck1-b3",
          numberLabel: "Bài 3",
          prompt: "Từ nào viết đúng với âm đầu 's'?",
          points: 1,
          options: ["xinh đẹp", "dòng sông", "xe đạp", "mùa xuân"],
          answer: 1,
          audioText: "dòng sông",
          explanation: "'dòng sông' có tiếng 'sông' viết bằng âm đầu 's'.",
        },
        {
          id: "v-ck1-b4",
          numberLabel: "Bài 4",
          prompt: "Chọn từ chỉ loài cây viết ĐÚNG chính tả:",
          points: 1,
          options: ["cây che", "cây tre", "cây xe", "cây le"],
          answer: 1,
          explanation: "Viết đúng là 'cây tre'.",
        },
        {
          id: "v-ck1-b5",
          numberLabel: "Bài 5",
          prompt: "Điền 'r', 'd' hay 'gi': 'cô ...áo dạy chúng em'",
          points: 1,
          options: ["r", "d", "gi"],
          answer: 2,
          audioText: "cô giáo",
          explanation: "Viết đúng là 'cô giáo'.",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "v-ck1-b6",
          numberLabel: "Bài 6",
          prompt: "Điền  ch  hoặc  tr  vào chỗ chấm:",
          points: 2,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["ch"],
                  displayAnswer: "ch",
                  choices: ["ch", "tr"],
                  width: "sm",
                },
                { type: "text", text: "ữ viết" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "cầu" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["tr"],
                  displayAnswer: "tr",
                  choices: ["ch", "tr"],
                  width: "sm",
                },
                { type: "text", text: "ượt" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "bóng" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["ch"],
                  displayAnswer: "ch",
                  choices: ["ch", "tr"],
                  width: "sm",
                },
                { type: "text", text: "uyền" },
              ],
            },
            {
              id: "r4",
              parts: [
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["tr"],
                  displayAnswer: "tr",
                  choices: ["ch", "tr"],
                  width: "sm",
                },
                { type: "text", text: "ong suốt" },
              ],
            },
          ],
          explanation: "Đáp án: chữ viết, cầu trượt, bóng chuyền, trong suốt.",
        },
        {
          kind: "fill-grid",
          id: "v-ck1-b7",
          numberLabel: "Bài 7",
          prompt: "Điền  l  hoặc  n  vào chỗ chấm:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "chiếc" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["l"],
                  displayAnswer: "l",
                  choices: ["l", "n"],
                  width: "sm",
                },
                { type: "text", text: "á" },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "trời" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["n"],
                  displayAnswer: "n",
                  choices: ["l", "n"],
                  width: "sm",
                },
                { type: "text", text: "ắng" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "cái" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["n"],
                  displayAnswer: "n",
                  choices: ["l", "n"],
                  width: "sm",
                },
                { type: "text", text: "ón" },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "ấm" },
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["l"],
                  displayAnswer: "l",
                  choices: ["l", "n"],
                  width: "sm",
                },
                { type: "text", text: "òng" },
              ],
            },
          ],
          explanation: "Đáp án: chiếc lá, trời nắng, cái nón, ấm lòng.",
        },
        {
          kind: "fill-grid",
          id: "v-ck1-b8",
          numberLabel: "Bài 8",
          prompt: "Đọc đoạn văn ngắn và chọn từ thích hợp điền vào chỗ trống:",
          points: 1.5,
          columns: 1,
          readingPassage: {
            title: "Buổi sáng ở vườn trường",
            paragraphs: [
              "Sáng sớm, mặt trời tỏa nắng vàng dịu nhẹ. Dưới sân trường, các bạn học sinh vui vẻ trò chuyện bên hàng cây xanh mát.",
            ],
          },
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "a) Buổi sáng, mặt trời tỏa nắng" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["vàng dịu nhẹ"],
                  displayAnswer: "vàng dịu nhẹ",
                  choices: ["vàng dịu nhẹ", "tối mịt", "lạnh buốt"],
                  width: "lg",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "b) Các bạn học sinh trò chuyện bên" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["hàng cây xanh mát"],
                  displayAnswer: "hàng cây xanh mát",
                  choices: ["hàng cây xanh mát", "bờ biển", "cánh đồng"],
                  width: "lg",
                },
              ],
            },
          ],
          explanation: "Dựa vào bài đọc: nắng vàng dịu nhẹ; trò chuyện bên hàng cây xanh mát.",
        },
      ],
    },

    // =======================================================================
    // TIẾNG VIỆT - GIỮA KÌ 2 - ĐỀ 1
    // =======================================================================
    gk2: {
      id: "paper-vi-gk2",
      subject: "vietnamese",
      term: "gk2",
      examHeading: "KIỂM TRA GIỮA HỌC KÌ 2",
      subjectSubtitle: "MÔN: TIẾNG VIỆT - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "v-gk2-b1",
          numberLabel: "Bài 1",
          prompt: "Điền vần đúng: 'Bé vỗ ... khen hay'",
          points: 1,
          options: ["tai", "tay", "tây", "tao"],
          answer: 1,
          audioText: "vỗ tay",
          explanation: "Vỗ tay dùng vần 'ay' (bàn tay).",
        },
        {
          id: "v-gk2-b2",
          numberLabel: "Bài 2",
          prompt: "Từ nào dưới đây viết ĐÚNG chính tả?",
          points: 1,
          options: ["con chượt", "trắng mướt", "con chuột", "mụôt mà"],
          answer: 2,
          audioText: "con chuột",
          explanation: "Viết đúng là 'con chuột' (vần uôt).",
        },
        {
          id: "v-gk2-b3",
          numberLabel: "Bài 3",
          prompt: "Từ nào chứa vần 'âu'?",
          points: 1,
          options: ["rau xanh", "ngôi sao", "con trâu", "đám mây"],
          answer: 2,
          audioText: "con trâu",
          explanation: "'con trâu' có tiếng 'trâu' chứa vần 'âu'.",
        },
        {
          id: "v-gk2-b4",
          numberLabel: "Bài 4",
          prompt: "Chọn từ viết đúng với vần 'yêu' hoặc 'iêu':",
          points: 1,
          options: ["iêu thương", "yêu thương", "cánh dyều", "nhyều điều"],
          answer: 1,
          audioText: "yêu thương",
          explanation: "Không có âm đầu đứng trước thì viết 'yêu' → yêu thương.",
        },
        {
          id: "v-gk2-b5",
          numberLabel: "Bài 5",
          prompt: "Từ nào chứa vần 'ươt'?",
          points: 1,
          options: ["trắng muốt", "chải chuốt", "trượt chân", "tuốt lúa"],
          answer: 2,
          audioText: "trượt chân",
          explanation: "'trượt chân' có tiếng 'trượt' chứa vần 'ươt'.",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "v-gk2-b6",
          numberLabel: "Bài 6",
          prompt: "Điền vần  uôt  hoặc  ươt  vào chỗ chấm:",
          points: 2,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "trắng m" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["uôt"],
                  displayAnswer: "uôt",
                  choices: ["uôt", "ươt"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "tr" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["ươt"],
                  displayAnswer: "ươt",
                  choices: ["uôt", "ươt"],
                  width: "sm",
                },
                { type: "text", text: "chân" },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "chải ch" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["uôt"],
                  displayAnswer: "uôt",
                  choices: ["uôt", "ươt"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "m" },
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["ươt"],
                  displayAnswer: "ươt",
                  choices: ["uôt", "ươt"],
                  width: "sm",
                },
                { type: "text", text: "mà" },
              ],
            },
          ],
          explanation: "Đáp án: trắng muốt, trượt chân, chải chuốt, mượt mà.",
        },
        {
          kind: "fill-grid",
          id: "v-gk2-b7",
          numberLabel: "Bài 7",
          prompt: "Điền vần  ai, ay  hoặc  ây  vào chỗ chấm:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "cái t" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["ai"],
                  displayAnswer: "ai",
                  choices: ["ai", "ay", "ây"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "đám m" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["ây"],
                  displayAnswer: "ây",
                  choices: ["ai", "ay", "ây"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "chim b" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["ay"],
                  displayAnswer: "ay",
                  choices: ["ai", "ay", "ây"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "x" },
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["ây"],
                  displayAnswer: "ây",
                  choices: ["ai", "ay", "ây"],
                  width: "sm",
                },
                { type: "text", text: "nhà" },
              ],
            },
          ],
          explanation: "Đáp án: cái tai, đám mây, chim bay, xây nhà.",
        },
        {
          kind: "fill-grid",
          id: "v-gk2-b8",
          numberLabel: "Bài 8",
          prompt: "Nối hai vế để tạo thành câu hoàn chỉnh:",
          points: 1.5,
          columns: 1,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "Chúng em chơi" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["rất vui."],
                  displayAnswer: "rất vui.",
                  choices: ["rất vui.", "chở đầy khách.", "vẫy đuôi ngoe nguẩy."],
                  width: "lg",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "Xe buýt" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["chở đầy khách."],
                  displayAnswer: "chở đầy khách.",
                  choices: ["rất vui.", "chở đầy khách.", "vẫy đuôi ngoe nguẩy."],
                  width: "lg",
                },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "Chú chó" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["vẫy đuôi ngoe nguẩy."],
                  displayAnswer: "vẫy đuôi ngoe nguẩy.",
                  choices: ["rất vui.", "chở đầy khách.", "vẫy đuôi ngoe nguẩy."],
                  width: "lg",
                },
              ],
            },
          ],
          explanation: "Chúng em chơi rất vui. Xe buýt chở đầy khách. Chú chó vẫy đuôi ngoe nguẩy.",
        },
      ],
    },

    // =======================================================================
    // TIẾNG VIỆT - CUỐI KÌ 2 - ĐỀ 1
    // =======================================================================
    ck2: {
      id: "paper-vi-ck2",
      subject: "vietnamese",
      term: "ck2",
      examHeading: "KIỂM TRA CUỐI NĂM HỌC",
      subjectSubtitle: "MÔN: TIẾNG VIỆT LỚP 1 - Đề 01",
      sectionITitle: "I. Trắc nghiệm",
      sectionIITitle: "II. Tự luận",
      mcqItems: [
        {
          id: "v-ck2-b1",
          numberLabel: "Bài 1",
          prompt: "Từ nào sau đây viết ĐÚNG vị trí dấu thanh?",
          points: 1,
          options: ["mạnh khẻo", "mạnh khỏe", "hòa bình", "Cả B và C đều đúng"],
          answer: 3,
          audioText: "mạnh khỏe, hòa bình",
          explanation: "Cả 'mạnh khỏe' và 'hòa bình' đều đặt dấu thanh đúng trên âm chính.",
        },
        {
          id: "v-ck2-b2",
          numberLabel: "Bài 2",
          prompt: "Câu nào dưới đây viết ĐÚNG quy tắc viết hoa và dấu câu?",
          points: 1,
          options: [
            "bé lan đi học.",
            "Bé Lan đi học.",
            "bé Lan đi học",
            "Bé lan đi học",
          ],
          answer: 1,
          explanation: "Viết hoa chữ cái đầu câu ('Bé'), tên riêng ('Lan') và có dấu chấm cuối câu.",
        },
        {
          id: "v-ck2-b3",
          numberLabel: "Bài 3",
          prompt: "Từ nào chứa vần 'uy'?",
          points: 1,
          options: ["bông hoa", "hoa huệ", "tàu thủy", "chích chòe"],
          answer: 2,
          audioText: "tàu thủy",
          explanation: "'tàu thủy' có tiếng 'thủy' chứa vần 'uy'.",
        },
        {
          id: "v-ck2-b4",
          numberLabel: "Bài 4",
          prompt: "Cuối câu hỏi ta phải đặt dấu câu nào?",
          points: 1,
          options: ["Dấu chấm (.)", "Dấu phẩy (,)", "Dấu chấm hỏi (?)", "Dấu hai chấm (:)"],
          answer: 2,
          explanation: "Cuối câu hỏi luôn đặt dấu chấm hỏi (?).",
        },
        {
          id: "v-ck2-b5",
          numberLabel: "Bài 5",
          prompt: "Điền vần đúng: 'cánh d... bay cao'",
          points: 1,
          options: ["iêu", "yêu", "uôt", "ươt"],
          answer: 0,
          audioText: "cánh diều",
          explanation: "Sau âm đầu 'd' viết là 'iêu' → cánh diều.",
        },
      ],
      essayTasks: [
        {
          kind: "fill-grid",
          id: "v-ck2-b6",
          numberLabel: "Bài 6",
          prompt: "Đọc bài văn ngắn và trả lời câu hỏi bên dưới:",
          points: 2,
          columns: 1,
          readingPassage: {
            title: "Mùa xuân trên quê hương",
            paragraphs: [
              "Mùa xuân về, bầu trời trong xanh và ấm áp. Trong vườn, hoa đào nở thắm hồng, bầy chim chích chòe hót líu lo đón nắng mới.",
            ],
          },
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "a) Khi mùa xuân về, bầu trời như thế nào?" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["trong xanh và ấm áp"],
                  displayAnswer: "trong xanh và ấm áp",
                  choices: ["trong xanh và ấm áp", "âm u và lạnh giá", "mưa rào"],
                  width: "lg",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "b) Loài chim nào hót líu lo trong vườn?" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["chim chích chòe"],
                  displayAnswer: "chim chích chòe",
                  choices: ["chim chích chòe", "chim đại bàng", "con vịt"],
                  width: "lg",
                },
              ],
            },
          ],
          explanation: "Bài đọc nêu: bầu trời trong xanh và ấm áp; bầy chim chích chòe hót líu lo.",
        },
        {
          kind: "fill-grid",
          id: "v-ck2-b7",
          numberLabel: "Bài 7",
          prompt: "Điền vần  oa, oe, uy  hoặc  uê  vào chỗ chấm:",
          points: 1.5,
          columns: 2,
          rows: [
            {
              id: "r1",
              parts: [
                { type: "text", text: "bông h" },
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["oa"],
                  displayAnswer: "oa",
                  choices: ["oa", "oe", "uy", "uê"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "mạnh kh" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["ỏe", "oe"],
                  displayAnswer: "ỏe",
                  choices: ["ỏe", "oa", "uy", "uê"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r3",
              parts: [
                { type: "text", text: "hoa h" },
                {
                  type: "blank",
                  blankId: "c",
                  accepted: ["uệ", "uê"],
                  displayAnswer: "uệ",
                  choices: ["oa", "oe", "uy", "uệ"],
                  width: "sm",
                },
              ],
            },
            {
              id: "r4",
              parts: [
                { type: "text", text: "tàu th" },
                {
                  type: "blank",
                  blankId: "d",
                  accepted: ["ủy", "uy"],
                  displayAnswer: "ủy",
                  choices: ["oa", "oe", "ủy", "uê"],
                  width: "sm",
                },
              ],
            },
          ],
          explanation: "Đáp án: bông hoa, mạnh khỏe, hoa huệ, tàu thủy.",
        },
        {
          kind: "fill-grid",
          id: "v-ck2-b8",
          numberLabel: "Bài 8",
          prompt: "Hoàn thành câu hoàn chỉnh theo đúng quy tắc viết hoa:",
          points: 1.5,
          columns: 1,
          rows: [
            {
              id: "r1",
              parts: [
                {
                  type: "blank",
                  blankId: "a",
                  accepted: ["Cô giáo"],
                  displayAnswer: "Cô giáo",
                  choices: ["Cô giáo", "cô giáo"],
                  width: "md",
                },
                { type: "text", text: "dạy chúng em nhiều điều hay." },
              ],
            },
            {
              id: "r2",
              parts: [
                { type: "text", text: "Bạn" },
                {
                  type: "blank",
                  blankId: "b",
                  accepted: ["Minh"],
                  displayAnswer: "Minh",
                  choices: ["Minh", "minh"],
                  width: "md",
                },
                { type: "text", text: "và bạn Lan cùng đi học." },
              ],
            },
          ],
          explanation: "Viết hoa chữ cái đầu câu ('Cô giáo') và tên riêng ('Minh').",
        },
      ],
    },
  },
};

// ===========================================================================
// ĐỀ BỔ SUNG THEO HÌNH MẪU & KHO ĐỀ TÙY CHỈNH
// ===========================================================================

export const MATH_GK1_DE_7: PaperExamDefinition = {
  id: "paper-math-gk1-de7",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 7",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  mcqItems: [
    {
      id: "m-gk1-d7-b1",
      numberLabel: "Bài 1",
      prompt: "Trong các số dưới đây, số nào là số chẵn",
      points: 1,
      options: ["6", "5", "7", "9"],
      answer: 0,
      explanation: "Các số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8. Trong các số trên, 6 là số chẵn.",
    },
    {
      id: "m-gk1-d7-b2",
      numberLabel: "Bài 2",
      prompt: "Trong các số dưới đây, số nào là số lẻ:",
      points: 1,
      options: ["6", "10", "1", "0"],
      answer: 2,
      explanation: "Các số lẻ là 1, 3, 5, 7, 9,... Trong các số trên, 1 là số lẻ.",
    },
    {
      id: "m-gk1-d7-b3",
      numberLabel: "Bài 3",
      prompt: "Các số: 1, 5, 8, 2, 10 được xếp theo thứ tự từ lớn đến bé là:",
      points: 1,
      options: ["10, 8, 5, 2, 1", "1, 2, 5, 8, 10", "8, 10, 2, 5, 1"],
      answer: 0,
      explanation: "Xếp từ lớn đến bé: 10 > 8 > 5 > 2 > 1.",
    },
    {
      id: "m-gk1-d7-b4",
      numberLabel: "Bài 4",
      prompt: "Số cần điền vào phép tính 9 - 2 = 8 - ........... là:",
      points: 1,
      options: ["7", "4", "6", "1"],
      answer: 3,
      explanation: "Ta có 9 - 2 = 7. Để 8 - ... = 7 thì số cần điền là 1.",
    },
    {
      id: "m-gk1-d7-b5",
      numberLabel: "Bài 5",
      prompt: "Trong hình dưới đây có mấy hình tam giác:",
      points: 1,
      options: ["2", "4", "3", "1"],
      answer: 2,
      diagramId: "triangle-count-3",
      explanation: "Hình gồm 2 hình tam giác nhỏ ghép lại thành 1 hình tam giác lớn. Tổng cộng có 3 hình tam giác.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d7-b6",
      numberLabel: "Bài 6",
      prompt: "Điền số thích hợp vào chỗ chấm",
      points: 2,
      columns: 3,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "9 - 4 - 2 =" },
            { type: "blank", blankId: "a", accepted: ["3"], displayAnswer: "3", width: "sm" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 + 4 - 3 =" },
            { type: "blank", blankId: "b", accepted: ["7"], displayAnswer: "7", width: "sm" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "8 - 4 + 1 =" },
            { type: "blank", blankId: "c", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "7 - 3 - 1 =" },
            { type: "blank", blankId: "d", accepted: ["3"], displayAnswer: "3", width: "sm" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "3 + 4 - 2 =" },
            { type: "blank", blankId: "e", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "5 - 4 + 5 =" },
            { type: "blank", blankId: "f", accepted: ["6"], displayAnswer: "6", width: "sm" },
          ],
        },
      ],
      explanation:
        "9 - 4 - 2 = 3; 6 + 4 - 3 = 7; 8 - 4 + 1 = 5; 7 - 3 - 1 = 3; 3 + 4 - 2 = 5; 5 - 4 + 5 = 6.",
    },
    {
      kind: "tomato-color",
      id: "m-gk1-d7-b7",
      numberLabel: "Bài 7",
      fruitShape: "lemon",
      promptHtmlParts: [
        { text: "Tô " },
        { text: "màu xanh", color: "green" },
        { text: " vào quả chanh có số nhỏ nhất, tô " },
        { text: "màu vàng", color: "yellow" },
        { text: " vào quả chanh có chứa số lớn nhất" },
      ],
      points: 1.5,
      tomatoes: [
        { id: "l1", expr: "3", value: 3 },
        { id: "l2", expr: "9", value: 9 },
        { id: "l3", expr: "2", value: 2 },
        { id: "l4", expr: "0", value: 0 },
        { id: "l5", expr: "6", value: 6 },
        { id: "l6", expr: "7", value: 7 },
      ],
      minColor: "green",
      maxColor: "yellow",
      equalColor: null,
      minValue: 0,
      maxValue: 9,
      explanation: "Số nhỏ nhất là 0 tô màu xanh; số lớn nhất là 9 tô màu vàng.",
    },
    {
      kind: "picture-equation",
      id: "m-gk1-d7-b8",
      numberLabel: "Bài 8",
      prompt: "Viết phép tính thích hợp vào chỗ trống",
      points: 1.5,
      panels: [
        {
          id: "fish-panel",
          label: "Hình 1 (con cá)",
          subject: "fish",
          mode: "subtract",
          totalOrLeft: 8,
          crossedOrRight: 3,
          expectedA: "8",
          expectedOp: "-",
          expectedB: "3",
          expectedResult: "5",
        },
        {
          id: "strawberry-panel",
          label: "Hình 2 (quả dâu tây)",
          subject: "strawberry",
          mode: "subtract",
          totalOrLeft: 6,
          crossedOrRight: 2,
          expectedA: "6",
          expectedOp: "-",
          expectedB: "2",
          expectedResult: "4",
        },
      ],
      explanation:
        "Hình 1: Có 8 con cá, gạch bớt 3 con cá còn 5 con cá → 8 - 3 = 5. Hình 2: Có 6 quả dâu tây, gạch bớt 2 quả còn 4 quả → 6 - 2 = 4.",
    },
  ],
};

export const MATH_GK1_DE_49: PaperExamDefinition = {
  id: "paper-math-gk1-de49",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 49",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  mcqItems: [
    {
      id: "m-gk1-d49-b1",
      numberLabel: "Bài 1",
      prompt: "Trong các số dưới đây, số nào là số lớn hơn 5 và nhỏ hơn 7",
      points: 1,
      options: ["2", "5", "4", "6"],
      answer: 3,
      explanation: "Số vừa lớn hơn 5 vừa nhỏ hơn 7 là số 6 (5 < 6 < 7).",
    },
    {
      id: "m-gk1-d49-b2",
      numberLabel: "Bài 2",
      prompt: "Điền số thích hợp vào chỗ chấm: 1 < ............. < 3",
      points: 1,
      options: ["0", "2", "4", "5"],
      answer: 1,
      explanation: "Số vừa lớn hơn 1 vừa nhỏ hơn 3 là số 2 (1 < 2 < 3).",
    },
    {
      id: "m-gk1-d49-b3",
      numberLabel: "Bài 3",
      prompt: "Các số: 0, 5, 7, 2, 10 được xếp theo thứ tự từ lớn đến bé là:",
      points: 1,
      options: ["10, 7, 5, 2, 0", "0, 2, 5, 7, 10", "7, 10, 2, 5, 0"],
      answer: 0,
      explanation: "Xếp từ lớn đến bé: 10 > 7 > 5 > 2 > 0.",
    },
    {
      id: "m-gk1-d49-b4",
      numberLabel: "Bài 4",
      prompt: "Số cần điền vào phép tính 9 - 5 = 8 - .......... là:",
      points: 1,
      options: ["6", "4", "2", "1"],
      answer: 1,
      explanation: "Ta có 9 - 5 = 4. Để 8 - ... = 4 thì số cần điền là 4.",
    },
    {
      id: "m-gk1-d49-b5",
      numberLabel: "Bài 5",
      prompt: "Trong hình dưới đây có mấy hình tam giác:",
      points: 1,
      options: ["5", "4", "3", "6"],
      answer: 0,
      diagramId: "triangle-count-5",
      explanation:
        "Phần bên trái có 1 hình tam giác, phần bên phải có 4 hình tam giác (1 tam giác nhỏ, 2 tam giác nửa và 1 tam giác lớn). Tổng cộng có 5 hình tam giác.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d49-b6",
      numberLabel: "Bài 6",
      prompt: "Điền số thích hợp vào chỗ chấm",
      points: 2,
      columns: 3,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "9 - 4 + 2 =" },
            { type: "blank", blankId: "a", accepted: ["7"], displayAnswer: "7", width: "sm" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 + 4 - 5 =" },
            { type: "blank", blankId: "b", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "8 - 4 + 6 =" },
            { type: "blank", blankId: "c", accepted: ["10"], displayAnswer: "10", width: "sm" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "7 - 3 + 1 =" },
            { type: "blank", blankId: "d", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "3 + 4 + 2 =" },
            { type: "blank", blankId: "e", accepted: ["9"], displayAnswer: "9", width: "sm" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "5 + 4 - 5 =" },
            { type: "blank", blankId: "f", accepted: ["4"], displayAnswer: "4", width: "sm" },
          ],
        },
      ],
      explanation:
        "9 - 4 + 2 = 7; 6 + 4 - 5 = 5; 8 - 4 + 6 = 10; 7 - 3 + 1 = 5; 3 + 4 + 2 = 9; 5 + 4 - 5 = 4.",
    },
    {
      kind: "tomato-color",
      id: "m-gk1-d49-b7",
      numberLabel: "Bài 7",
      fruitShape: "tomato",
      promptHtmlParts: [
        { text: "Tô " },
        { text: "màu xanh", color: "green" },
        { text: " vào quả cà chua có số nhỏ nhất, tô " },
        { text: "màu đỏ", color: "red" },
        { text: " vào quả cà chua có chứa số lớn nhất" },
      ],
      points: 1.5,
      tomatoes: [
        { id: "t1", expr: "7", value: 7 },
        { id: "t2", expr: "6", value: 6 },
        { id: "t3", expr: "10", value: 10 },
        { id: "t4", expr: "4", value: 4 },
        { id: "t5", expr: "9", value: 9 },
        { id: "t6", expr: "1", value: 1 },
        { id: "t7", expr: "0", value: 0 },
      ],
      minColor: "green",
      maxColor: "red",
      equalColor: null,
      minValue: 0,
      maxValue: 10,
      explanation: "Số nhỏ nhất là 0 tô màu xanh; số lớn nhất là 10 tô màu đỏ.",
    },
    {
      kind: "picture-compare",
      id: "m-gk1-d49-b8",
      numberLabel: "Bài 8",
      prompt: "Nhìn hình, điền số và dấu (>, <, = ) thích hợp vào ô trống",
      points: 1.5,
      panels: [
        {
          id: "fish-compare",
          label: "Hình 1 (con cá)",
          leftCount: 4,
          rightCount: 4,
          leftEmoji: "🐟",
          rightEmoji: "🐟",
          divider: "|",
          expectedLeft: "4",
          expectedSign: "=",
          expectedRight: "4",
        },
        {
          id: "peach-compare",
          label: "Hình 2 (quả đào)",
          leftCount: 3,
          rightCount: 2,
          leftEmoji: "🍑",
          rightEmoji: "🍑",
          divider: "/",
          expectedLeft: "3",
          expectedSign: ">",
          expectedRight: "2",
        },
      ],
      explanation: "Hình 1: 4 con cá = 4 con cá (4 = 4). Hình 2: 3 quả đào > 2 quả đào (3 > 2).",
    },
  ],
};

export const MATH_GK1_DE_48: PaperExamDefinition = {
  id: "paper-math-gk1-de48",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 48",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  sectionITasks: [
    {
      kind: "picture-count",
      id: "m-gk1-d48-b1",
      numberLabel: "Bài 1",
      prompt: "Số?",
      points: 2,
      groups: [
        { id: "g1", label: "Quả táo", subject: "apple", count: 6 },
        { id: "g2", label: "Quả chuối", subject: "banana", count: 9 },
        { id: "g3", label: "Quả cam", subject: "orange", count: 8 },
        { id: "g4", label: "Củ cà rốt", subject: "carrot", count: 10 },
      ],
      explanation: "Đếm số lượng từng loại: 6 quả táo, 9 quả chuối, 8 quả cam, 10 củ cà rốt.",
    },
  ],
  mcqItems: [
    {
      id: "m-gk1-d48-b2",
      numberLabel: "Bài 2",
      prompt: "Dấu cần điền vào chỗ chấm là: 2 + 5 ............. 3 + 6",
      points: 1,
      options: [">", "<", "="],
      answer: 1,
      explanation: "Ta có 2 + 5 = 7 và 3 + 6 = 9. Vì 7 < 9 nên điền dấu <.",
    },
    {
      id: "m-gk1-d48-b3",
      numberLabel: "Bài 3",
      prompt: "Khoanh vào đáp án có số lớn nhất:",
      points: 1,
      options: ["8", "7", "6", "9"],
      answer: 3,
      explanation: "Trong các số 8, 7, 6, 9 thì số lớn nhất là 9.",
    },
    {
      id: "m-gk1-d48-b4",
      numberLabel: "Bài 4",
      prompt: "Khoanh vào đáp án có số bé nhất:",
      points: 1,
      options: ["8", "10", "4", "7"],
      answer: 2,
      explanation: "Trong các số 8, 10, 4, 7 thì số bé nhất là 4.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d48-b6",
      numberLabel: "Bài 6",
      prompt: "Khoanh tròn vào số nhỏ nhất (theo mẫu: a/ 0)",
      points: 1.5,
      columns: 3,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "a/" },
            {
              type: "blank",
              blankId: "a",
              accepted: ["0"],
              displayAnswer: "0",
              choices: ["0", "7", "9", "3"],
            },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "b/" },
            {
              type: "blank",
              blankId: "b",
              accepted: ["3"],
              displayAnswer: "3",
              choices: ["7", "3", "5", "4"],
            },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "c/" },
            {
              type: "blank",
              blankId: "c",
              accepted: ["1"],
              displayAnswer: "1",
              choices: ["1", "3", "10", "8"],
            },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "d/" },
            {
              type: "blank",
              blankId: "d",
              accepted: ["2"],
              displayAnswer: "2",
              choices: ["9", "2", "4", "10"],
            },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "e/" },
            {
              type: "blank",
              blankId: "e",
              accepted: ["1"],
              displayAnswer: "1",
              choices: ["3", "5", "1", "6"],
            },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "f/" },
            {
              type: "blank",
              blankId: "f",
              accepted: ["2"],
              displayAnswer: "2",
              choices: ["6", "9", "2", "5"],
            },
          ],
        },
      ],
      explanation: "Số nhỏ nhất từng câu: a/ 0; b/ 3; c/ 1; d/ 2; e/ 1; f/ 2.",
    },
    {
      kind: "chain",
      id: "m-gk1-d48-b7",
      numberLabel: "Bài 7",
      prompt: "Điền số thích hợp vào ô trống",
      points: 2,
      startValue: 8,
      steps: [
        { operatorLabel: "+ 2", expected: "10" },
        { operatorLabel: "- 5", expected: "5" },
        { operatorLabel: "+ 5", expected: "9" },
        { operatorLabel: "- 3", expected: "6" },
      ],
      subChains: [
        {
          id: "sc1",
          startValue: 8,
          steps: [
            { operatorLabel: "+ 2", expected: "10", shape: "circle" },
            { operatorLabel: "- 5", expected: "5", shape: "square" },
          ],
        },
        {
          id: "sc2",
          startValue: 4,
          steps: [
            { operatorLabel: "+ 5", expected: "9", shape: "circle" },
            { operatorLabel: "- 3", expected: "6", shape: "square" },
          ],
        },
      ],
      explanation: "Nhánh 1: 8 + 2 = 10; 10 - 5 = 5. Nhánh 2: 4 + 5 = 9; 9 - 3 = 6.",
    },
    {
      kind: "fill-grid",
      id: "m-gk1-d48-b8",
      numberLabel: "Bài 8",
      prompt: "Quan sát hình bên và cho biết hình bên có:",
      points: 1.5,
      columns: 1,
      diagramId: "grid-2x3-yellow",
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "• Có tất cả" },
            { type: "blank", blankId: "sq", accepted: ["8"], displayAnswer: "8", width: "sm" },
            { type: "text", text: "hình vuông" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "• Có tất cả" },
            {
              type: "blank",
              blankId: "rect",
              accepted: ["10", "18"],
              displayAnswer: "10",
              width: "sm",
            },
            { type: "text", text: "hình chữ nhật" },
          ],
        },
      ],
      explanation:
        "Hình vuông: 6 ô vuông nhỏ + 2 hình vuông ghép 4 ô = 8 hình vuông. Hình chữ nhật (không tính hình vuông): 4 hình ghép 2 ô ngang + 2 hình ghép 3 ô ngang + 3 hình ghép 2 ô dọc + 1 hình lớn 6 ô = 10 hình chữ nhật.",
    },
  ],
};

export const MATH_GK1_DE_6: PaperExamDefinition = {
  id: "paper-math-gk1-de6",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 6",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  mcqItems: [
    {
      id: "m-gk1-d6-b1",
      numberLabel: "Bài 1",
      prompt: "Số thích hợp điền vào chỗ chấm là: 7 > ...........",
      points: 1,
      options: ["6", "5", "7", "8"],
      answer: 0,
      acceptedAnswers: [0, 1],
      explanation: "Số bé hơn 7 là 6 (hoặc 5 đều bé hơn 7: 7 > 6, 7 > 5).",
    },
    {
      id: "m-gk1-d6-b2",
      numberLabel: "Bài 2",
      prompt: "Số bé nhất trong các số: 6, 0, 1, 5, 10 là",
      points: 1,
      options: ["6", "10", "1", "0"],
      answer: 3,
      explanation: "Trong các số 6, 0, 1, 5, 10 thì số bé nhất là 0.",
    },
    {
      id: "m-gk1-d6-b3",
      numberLabel: "Bài 3",
      prompt: "Các số: 1, 3, 8, 2, 9 được xếp theo thứ tự từ lớn đến bé là:",
      points: 1,
      options: ["9, 8, 3, 2, 1", "1, 2, 3, 8, 9", "8, 9, 2, 3, 1"],
      answer: 0,
      explanation: "Xếp từ lớn đến bé: 9 > 8 > 3 > 2 > 1.",
    },
    {
      id: "m-gk1-d6-b4",
      numberLabel: "Bài 4",
      prompt: "Số cần điền vào phép tính 9 - 2 = 1 + .......... là:",
      points: 1,
      options: ["7", "4", "6", "1"],
      answer: 2,
      explanation: "Ta có 9 - 2 = 7. Để 1 + ... = 7 thì số cần điền là 6.",
    },
    {
      id: "m-gk1-d6-b5",
      numberLabel: "Bài 5",
      prompt: "Trong hình dưới đây có mấy hình chữ nhật:",
      points: 1,
      options: ["7", "8", "9", "5"],
      answer: 2,
      diagramId: "rect-count-9",
      explanation:
        "Có 4 hình chữ nhật nhỏ + 2 hình ghép ngang + 2 hình ghép dọc + 1 hình chữ nhật lớn ngoài cùng = 9 hình chữ nhật.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d6-b6",
      numberLabel: "Bài 6",
      prompt: "Điền số thích hợp vào chỗ chấm",
      points: 2,
      columns: 4,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "9 - 4 =" },
            { type: "blank", blankId: "a", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 + 4 =" },
            { type: "blank", blankId: "b", accepted: ["10"], displayAnswer: "10", width: "sm" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "8 - 4 =" },
            { type: "blank", blankId: "c", accepted: ["4"], displayAnswer: "4", width: "sm" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "6 + 3 =" },
            { type: "blank", blankId: "d", accepted: ["9"], displayAnswer: "9", width: "sm" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 - 3 =" },
            { type: "blank", blankId: "e", accepted: ["4"], displayAnswer: "4", width: "sm" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "3 + 4 =" },
            { type: "blank", blankId: "f", accepted: ["7"], displayAnswer: "7", width: "sm" },
          ],
        },
        {
          id: "r7",
          parts: [
            { type: "text", text: "5 - 4 =" },
            { type: "blank", blankId: "g", accepted: ["1"], displayAnswer: "1", width: "sm" },
          ],
        },
        {
          id: "r8",
          parts: [
            { type: "text", text: "2 + 4 =" },
            { type: "blank", blankId: "h", accepted: ["6"], displayAnswer: "6", width: "sm" },
          ],
        },
      ],
      explanation: "9-4=5; 6+4=10; 8-4=4; 6+3=9; 7-3=4; 3+4=7; 5-4=1; 2+4=6.",
    },
    {
      kind: "tomato-color",
      id: "m-gk1-d6-b7",
      numberLabel: "Bài 7",
      fruitShape: "apple",
      promptHtmlParts: [
        { text: "Tô " },
        { text: "màu xanh", color: "green" },
        { text: " vào quả táo có số nhỏ nhất, tô " },
        { text: "màu đỏ", color: "red" },
        { text: " vào quả táo có chứa số lớn nhất" },
      ],
      points: 1.5,
      tomatoes: [
        { id: "a1", expr: "0", value: 0 },
        { id: "a2", expr: "10", value: 10 },
        { id: "a3", expr: "9", value: 9 },
        { id: "a4", expr: "6", value: 6 },
        { id: "a5", expr: "3", value: 3 },
      ],
      minColor: "green",
      maxColor: "red",
      equalColor: null,
      minValue: 0,
      maxValue: 10,
      explanation: "Quả táo có số nhỏ nhất là 0 tô màu xanh; quả táo có số lớn nhất là 10 tô màu đỏ.",
    },
    {
      kind: "picture-equation",
      id: "m-gk1-d6-b8",
      numberLabel: "Bài 8",
      prompt: "Nối (Viết phép tính thích hợp vào ô trống)",
      points: 1.5,
      panels: [
        {
          id: "duck-panel",
          label: "Hình 1 (con vịt)",
          subject: "duck",
          mode: "add",
          totalOrLeft: 3,
          crossedOrRight: 4,
          expectedA: "3",
          expectedOp: "+",
          expectedB: "4",
          expectedResult: "7",
        },
        {
          id: "strawberry-add-panel",
          label: "Hình 2 (quả dâu tây)",
          subject: "strawberry",
          mode: "add",
          totalOrLeft: 4,
          crossedOrRight: 3,
          expectedA: "4",
          expectedOp: "+",
          expectedB: "3",
          expectedResult: "7",
        },
      ],
      explanation: "Hình 1: 3 + 4 = 7. Hình 2: 4 + 3 = 7.",
    },
  ],
};

export const MATH_GK1_DE_5: PaperExamDefinition = {
  id: "paper-math-gk1-de5",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 5",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  mcqItems: [
    {
      id: "m-gk1-d5-b1",
      numberLabel: "Bài 1",
      prompt: "Số lớn nhất trong các số sau là: 2, 3, 9, 6, 8 là:",
      points: 1,
      options: ["2", "0", "9", "3"],
      answer: 2,
      explanation: "Trong các số 2, 3, 9, 6, 8 thì số lớn nhất là 9.",
    },
    {
      id: "m-gk1-d5-b2",
      numberLabel: "Bài 2",
      prompt: "Số bé nhất trong các số: 6, 8, 1, 5, 9 là",
      points: 1,
      options: ["6", "9", "1", "5"],
      answer: 2,
      explanation: "Trong các số 6, 8, 1, 5, 9 thì số bé nhất là 1.",
    },
    {
      id: "m-gk1-d5-b3",
      numberLabel: "Bài 3",
      prompt: "Các số: 1, 3, 8, 2, 9 được xếp theo thứ tự từ bé đến lớn là:",
      points: 1,
      options: ["1, 3, 8, 2, 9", "1, 2, 3, 8, 9", "8, 9, 2, 3, 1"],
      answer: 1,
      explanation: "Xếp từ bé đến lớn: 1 < 2 < 3 < 8 < 9.",
    },
    {
      id: "m-gk1-d5-b4",
      numberLabel: "Bài 4",
      prompt: "Số cần điền vào phép tính 7 + 2 = 0 + .......... là:",
      points: 1,
      options: ["9", "7", "0", "1"],
      answer: 0,
      explanation: "Ta có 7 + 2 = 9. Để 0 + ... = 9 thì số cần điền là 9.",
    },
    {
      id: "m-gk1-d5-b5",
      numberLabel: "Bài 5",
      prompt: "Trong hình dưới đây có mấy hình chữ nhật:",
      points: 1,
      options: ["4", "6", "5", "3"],
      answer: 1,
      diagramId: "rect-count-6",
      explanation:
        "Có 3 hình chữ nhật đơn + 2 hình ghép đôi + 1 hình ghép cả 3 ô = 6 hình chữ nhật.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d5-b6",
      numberLabel: "Bài 6",
      prompt: "Đúng ghi Đ, sai ghi S",
      points: 2,
      columns: 4,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "9 - 4 = 5" },
            { type: "blank", blankId: "a", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 + 4 = 9" },
            { type: "blank", blankId: "b", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "8 - 4 = 3" },
            { type: "blank", blankId: "c", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "6 + 3 = 9" },
            { type: "blank", blankId: "d", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 - 3 = 2" },
            { type: "blank", blankId: "e", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "3 + 4 = 7" },
            { type: "blank", blankId: "f", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r7",
          parts: [
            { type: "text", text: "5 - 4 = 1" },
            { type: "blank", blankId: "g", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r8",
          parts: [
            { type: "text", text: "2 + 4 = 6" },
            { type: "blank", blankId: "h", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
      ],
      explanation: "9-4=5 (Đ); 6+4=10≠9 (S); 8-4=4≠3 (S); 6+3=9 (Đ); 7-3=4≠2 (S); 3+4=7 (Đ); 5-4=1 (Đ); 2+4=6 (Đ).",
    },
    {
      kind: "fill-grid",
      id: "m-gk1-d5-b7",
      numberLabel: "Bài 7",
      prompt: "Điền số thích hợp vào ô trống",
      points: 1.5,
      columns: 3,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "5 -" },
            { type: "blank", blankId: "a", accepted: ["3"], displayAnswer: "3", width: "sm" },
            { type: "text", text: "= 2" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "3 -" },
            { type: "blank", blankId: "b", accepted: ["3"], displayAnswer: "3", width: "sm" },
            { type: "text", text: "= 0" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "6 -" },
            { type: "blank", blankId: "c", accepted: ["5"], displayAnswer: "5", width: "sm" },
            { type: "text", text: "= 1" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "4 -" },
            { type: "blank", blankId: "d", accepted: ["3"], displayAnswer: "3", width: "sm" },
            { type: "text", text: "= 1" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankId: "e", accepted: ["4"], displayAnswer: "4", width: "sm" },
            { type: "text", text: "= 3" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "8 -" },
            { type: "blank", blankId: "f", accepted: ["4"], displayAnswer: "4", width: "sm" },
            { type: "text", text: "= 4" },
          ],
        },
      ],
      explanation: "5 - 3 = 2; 3 - 3 = 0; 6 - 5 = 1; 4 - 3 = 1; 7 - 4 = 3; 8 - 4 = 4.",
    },
    {
      kind: "matching",
      id: "m-gk1-d5-b8",
      numberLabel: "Bài 8",
      prompt: "Nối",
      points: 1.5,
      topItems: [
        { id: "m1", label: "9 > ?", theme: "box", acceptedTargetIds: ["a0", "a6", "a3"] },
        { id: "m2", label: "1 < ?", theme: "box", acceptedTargetIds: ["a10", "a9", "a6", "a3"] },
        { id: "m3", label: "8 > ?", theme: "box", acceptedTargetIds: ["a0", "a6", "a3"] },
        { id: "m4", label: "3 = ?", theme: "box", acceptedTargetIds: ["a3"] },
        { id: "m5", label: "7 > ?", theme: "box", acceptedTargetIds: ["a0", "a6", "a3"] },
      ],
      bottomItems: [
        { id: "a0", label: "0", theme: "apple" },
        { id: "a10", label: "10", theme: "apple" },
        { id: "a9", label: "9", theme: "apple" },
        { id: "a6", label: "6", theme: "apple" },
        { id: "a3", label: "3", theme: "apple" },
      ],
      explanation: "Ví dụ: 9 > 6 (hoặc 0, 3); 1 < 10 (hoặc 9, 6, 3); 8 > 6 (hoặc 0, 3); 3 = 3; 7 > 0 (hoặc 6, 3).",
    },
  ],
};

export const MATH_GK1_DE_8: PaperExamDefinition = {
  id: "paper-math-gk1-de8",
  subject: "math",
  term: "gk1",
  examHeading: "KIỂM TRA GIỮA KÌ 1",
  subjectSubtitle: "MÔN: TOÁN - Đề 8",
  sectionITitle: "I. Trắc nghiệm",
  sectionIITitle: "II. Tự luận",
  mcqItems: [
    {
      id: "m-gk1-d8-b1",
      numberLabel: "Bài 1",
      prompt: "Số liền trước số 4 là:",
      points: 1,
      options: ["5", "3", "2", "6"],
      answer: 1,
      explanation: "Số liền trước của 4 là 4 - 1 = 3.",
    },
    {
      id: "m-gk1-d8-b2",
      numberLabel: "Bài 2",
      prompt: "Số liền sau số 8 là:",
      points: 1,
      options: ["7", "9", "2", "4"],
      answer: 1,
      explanation: "Số liền sau của 8 là 8 + 1 = 9.",
    },
    {
      id: "m-gk1-d8-b3",
      numberLabel: "Bài 3",
      prompt: "Các số chẵn là:",
      points: 1,
      options: ["1, 3, 8, 2", "2, 6, 8, 10", "8, 4, 3, 2"],
      answer: 1,
      explanation: "Dãy gồm toàn số chẵn là 2, 6, 8, 10.",
    },
    {
      id: "m-gk1-d8-b4",
      numberLabel: "Bài 4",
      prompt: "Số cần điền vào phép tính 7 - 2 = 3 + .......... là:",
      points: 1,
      options: ["2", "5", "4", "1"],
      answer: 0,
      explanation: "Ta có 7 - 2 = 5. Để 3 + ... = 5 thì số cần điền là 2.",
    },
    {
      id: "m-gk1-d8-b5",
      numberLabel: "Bài 5",
      prompt: "Trong hình dưới đây có mấy hình tam giác:",
      points: 1,
      options: ["4 hình", "6 hình", "5 hình"],
      answer: 2,
      diagramId: "triangle-rect-5",
      explanation:
        "Nửa trái có 2 hình tam giác, nửa phải có 2 hình tam giác và 1 hình tam giác lớn ở giữa. Tổng cộng có 5 hình tam giác.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-gk1-d8-b6",
      numberLabel: "Bài 6",
      prompt: "Đúng ghi Đ, sai ghi S",
      points: 2,
      columns: 4,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "9 - 4 = 5" },
            { type: "blank", blankId: "a", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 + 4 > 9" },
            { type: "blank", blankId: "b", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "8 - 4 > 3" },
            { type: "blank", blankId: "c", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "6 + 3 < 9" },
            { type: "blank", blankId: "d", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 - 3 < 2" },
            { type: "blank", blankId: "e", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "3 + 4 < 7" },
            { type: "blank", blankId: "f", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r7",
          parts: [
            { type: "text", text: "5 - 4 < 1" },
            { type: "blank", blankId: "g", accepted: ["S"], displayAnswer: "S", choices: ["Đ", "S"] },
          ],
        },
        {
          id: "r8",
          parts: [
            { type: "text", text: "2 + 4 = 6" },
            { type: "blank", blankId: "h", accepted: ["Đ"], displayAnswer: "Đ", choices: ["Đ", "S"] },
          ],
        },
      ],
      explanation: "9-4=5 (Đ); 10>9 (Đ); 4>3 (Đ); 9<9 (S); 4<2 (S); 7<7 (S); 1<1 (S); 2+4=6 (Đ).",
    },
    {
      kind: "fill-grid",
      id: "m-gk1-d8-b7",
      numberLabel: "Bài 7",
      prompt: "Điền số thích hợp vào ô trống",
      points: 1.5,
      columns: 3,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "6 +" },
            { type: "blank", blankId: "a", accepted: ["2"], displayAnswer: "2", width: "sm" },
            { type: "text", text: "= 8" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "5 -" },
            { type: "blank", blankId: "b", accepted: ["5"], displayAnswer: "5", width: "sm" },
            { type: "text", text: "= 0" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "5 +" },
            { type: "blank", blankId: "c", accepted: ["3"], displayAnswer: "3", width: "sm" },
            { type: "text", text: "= 8" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "5 +" },
            { type: "blank", blankId: "d", accepted: ["4"], displayAnswer: "4", width: "sm" },
            { type: "text", text: "= 9" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 -" },
            { type: "blank", blankId: "e", accepted: ["2"], displayAnswer: "2", width: "sm" },
            { type: "text", text: "= 5" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "8 -" },
            { type: "blank", blankId: "f", accepted: ["5"], displayAnswer: "5", width: "sm" },
            { type: "text", text: "= 3" },
          ],
        },
      ],
      explanation: "6 + 2 = 8; 5 - 5 = 0; 5 + 3 = 8; 5 + 4 = 9; 7 - 2 = 5; 8 - 5 = 3.",
    },
    {
      kind: "matching",
      id: "m-gk1-d8-b8",
      numberLabel: "Bài 8",
      prompt: "Nối",
      points: 1.5,
      topItems: [
        { id: "e1", label: "7 + 3", theme: "box", acceptedTargetIds: ["a10"] },
        { id: "e2", label: "4 + 5", theme: "box", acceptedTargetIds: ["a9"] },
        { id: "e3", label: "8 - 8", theme: "box", acceptedTargetIds: ["a0"] },
        { id: "e4", label: "7 - 4", theme: "box", acceptedTargetIds: ["a3"] },
        { id: "e5", label: "2 + 4", theme: "box", acceptedTargetIds: ["a6"] },
      ],
      bottomItems: [
        { id: "a0", label: "0", theme: "apple" },
        { id: "a10", label: "10", theme: "apple" },
        { id: "a9", label: "9", theme: "apple" },
        { id: "a6", label: "6", theme: "apple" },
        { id: "a3", label: "3", theme: "apple" },
      ],
      explanation: "7 + 3 = 10; 4 + 5 = 9; 8 - 8 = 0; 7 - 4 = 3; 2 + 4 = 6.",
    },
  ],
};

export const MATH_CK1_SO_3: PaperExamDefinition = {
  id: "paper-math-ck1-so3",
  subject: "math",
  term: "ck1",
  examHeading: "ÔN TẬP CUỐI HỌC KÌ I",
  subjectSubtitle: "MÔN: TOÁN - Đề số 3",
  sectionITitle: "PHẦN I: TRẮC NGHIỆM. Khoanh vào chữ cái đứng trước câu trả lời đúng.",
  sectionIITitle: "PHẦN II: TỰ LUẬN",
  mcqItems: [
    {
      id: "m-ck1-s3-c1",
      numberLabel: "Câu 1",
      prompt: "Kết quả của phép tính 6 - 2 + 1 là:",
      points: 0.75,
      options: ["4", "5", "6", "7"],
      answer: 1,
      explanation: "6 - 2 = 4; 4 + 1 = 5.",
    },
    {
      id: "m-ck1-s3-c2",
      numberLabel: "Câu 2",
      prompt: "Số còn thiếu trong dãy số 9; 7; 5; .........; 1 là:",
      points: 0.75,
      options: ["5", "4", "3", "2"],
      answer: 2,
      explanation: "Dãy số giảm dần mỗi lần 2 đơn vị: 9; 7; 5; 3; 1.",
    },
    {
      id: "m-ck1-s3-c3",
      numberLabel: "Câu 3",
      prompt: "Số thích hợp điền vào chỗ chấm là: 4 + ......... = 7 + 1",
      points: 0.75,
      options: ["4", "3", "5", "2"],
      answer: 0,
      explanation: "Ta có 7 + 1 = 8. Để 4 + ... = 8 thì số cần điền là 4.",
    },
    {
      id: "m-ck1-s3-c4",
      numberLabel: "Câu 4",
      prompt: "Dãy số được sắp xếp theo thứ tự tăng dần là:",
      points: 0.75,
      options: ["1; 3; 4; 7", "3; 4; 2; 6", "7; 4; 3; 0", "8; 6; 4; 7"],
      answer: 0,
      explanation: "Dãy tăng dần từ bé đến lớn là: 1; 3; 4; 7.",
    },
    {
      id: "m-ck1-s3-c5",
      numberLabel: "Câu 5",
      prompt: "Các số lớn hơn 5 và nhỏ hơn 8 là:",
      points: 0.75,
      options: ["5; 6; 7; 8", "6; 7; 8", "6; 7", "5; 6; 7"],
      answer: 2,
      explanation: "Các số lớn hơn 5 và nhỏ hơn 8 là 6 và 7.",
    },
    {
      id: "m-ck1-s3-c6",
      numberLabel: "Câu 6",
      prompt: "Dấu thích hợp điền vào chỗ chấm là: 6 - 3 ......... 8 - 2",
      points: 0.75,
      options: [">", "<", "=", "+"],
      answer: 1,
      explanation: "6 - 3 = 3 và 8 - 2 = 6. Vì 3 < 6 nên điền dấu <.",
    },
    {
      id: "m-ck1-s3-c7",
      numberLabel: "Câu 7",
      prompt: "Trong vườn nhà bà có 4 cây cam và 5 cây bưởi. Vậy trong vườn có tất cả số cây là:",
      points: 0.75,
      options: ["1 cây", "8 cây", "9 cây", "7 cây"],
      answer: 2,
      explanation: "Tổng số cây trong vườn là: 4 + 5 = 9 cây.",
    },
    {
      id: "m-ck1-s3-c8",
      numberLabel: "Câu 8",
      prompt: "Hình bên có bao nhiêu khối lập phương?",
      points: 0.75,
      options: ["3 khối", "4 khối", "5 khối", "6 khối"],
      answer: 3,
      diagramId: "cubes-6",
      explanation: "Hàng trước 1 khối đỏ + cột giữa 3 khối + phía sau 2 khối = 6 khối lập phương.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-ck1-s3-b1",
      numberLabel: "Bài 1",
      prompt: "Số?",
      points: 2,
      columns: 4,
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "10 - 8 =" },
            { type: "blank", blankId: "a", accepted: ["2"], displayAnswer: "2", width: "sm" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "6 - 4 + 7 =" },
            { type: "blank", blankId: "b", accepted: ["9"], displayAnswer: "9", width: "sm" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "10 - 6 - 2 =" },
            { type: "blank", blankId: "c", accepted: ["2"], displayAnswer: "2", width: "sm" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "8 - 5 + 6 =" },
            { type: "blank", blankId: "d", accepted: ["9"], displayAnswer: "9", width: "sm" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "7 - 3 =" },
            { type: "blank", blankId: "e", accepted: ["4"], displayAnswer: "4", width: "sm" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "3 + 2 + 1 =" },
            { type: "blank", blankId: "f", accepted: ["6"], displayAnswer: "6", width: "sm" },
          ],
        },
        {
          id: "r7",
          parts: [
            { type: "text", text: "9 - 3 + 1 =" },
            { type: "blank", blankId: "g", accepted: ["7"], displayAnswer: "7", width: "sm" },
          ],
        },
        {
          id: "r8",
          parts: [
            { type: "text", text: "10 - 5 + 3 =" },
            { type: "blank", blankId: "h", accepted: ["8"], displayAnswer: "8", width: "sm" },
          ],
        },
      ],
      explanation: "10-8=2; 6-4+7=9; 10-6-2=2; 8-5+6=9; 7-3=4; 3+2+1=6; 9-3+1=7; 10-5+3=8.",
    },
    {
      kind: "matching",
      id: "m-ck1-s3-b2",
      numberLabel: "Bài 2",
      prompt: "Nối ô tô với cây xăng tương ứng.",
      points: 2,
      topItems: [
        { id: "c1", label: "5 + 1 > ......", theme: "car-orange", acceptedTargetIds: ["p5"] },
        { id: "c2", label: "6 < ...... < 8", theme: "car-blue", acceptedTargetIds: ["p7"] },
        { id: "c3", label: "6 + 2 < ......", theme: "car-red", acceptedTargetIds: ["p9"] },
        { id: "c4", label: "...... = 4 + 1 + 3", theme: "car-pink", acceptedTargetIds: ["p8"] },
      ],
      bottomItems: [
        { id: "p7", label: "7", theme: "pump" },
        { id: "p5", label: "5", theme: "pump" },
        { id: "p8", label: "8", theme: "pump" },
        { id: "p9", label: "9", theme: "pump" },
      ],
      explanation: "5 + 1 = 6 > 5; 6 < 7 < 8; 6 + 2 = 8 < 9; 8 = 4 + 1 + 3.",
    },
  ],
};

export const MATH_CK1_SO_1: PaperExamDefinition = {
  id: "paper-math-ck1-so1",
  subject: "math",
  term: "ck1",
  examHeading: "ÔN TẬP CUỐI HỌC KÌ I",
  subjectSubtitle: "MÔN: TOÁN - Đề số 1",
  sectionITitle: "PHẦN I: TRẮC NGHIỆM. Khoanh vào chữ cái đứng trước câu trả lời đúng.",
  sectionIITitle: "PHẦN II: TỰ LUẬN",
  mcqItems: [
    {
      id: "m-ck1-s1-c1",
      numberLabel: "Câu 1",
      prompt: "Số cần điền vào chỗ chấm là: 5 - ......... = 2",
      points: 0.75,
      options: ["7", "2", "3", "4"],
      answer: 2,
      explanation: "5 - 3 = 2 nên số cần điền là 3.",
    },
    {
      id: "m-ck1-s1-c2",
      numberLabel: "Câu 2",
      prompt: "Cho dãy số 1; 3; .......; 7; 9. Số thích hợp điền vào chỗ chấm là:",
      points: 0.75,
      options: ["4", "5", "6", "8"],
      answer: 1,
      explanation: "Dãy số lẻ tăng dần thêm 2 đơn vị: 1; 3; 5; 7; 9.",
    },
    {
      id: "m-ck1-s1-c3",
      numberLabel: "Câu 3",
      prompt: "Dấu thích hợp vào chỗ chấm là: 10 - 5 ........ 3 + 4",
      points: 0.75,
      options: [">", "<", "=", "+"],
      answer: 1,
      explanation: "10 - 5 = 5 và 3 + 4 = 7. Vì 5 < 7 nên điền dấu <.",
    },
    {
      id: "m-ck1-s1-c4",
      numberLabel: "Câu 4",
      prompt: "Các số 4; 2; 7; 1; 9 được sắp xếp theo thứ tự tăng dần là:",
      points: 0.75,
      options: ["1; 2; 4; 7; 9", "9; 7; 4; 2; 1", "1; 4; 2; 7; 9", "1; 2; 7; 4; 9"],
      answer: 0,
      explanation: "Thứ tự tăng dần từ bé đến lớn là 1; 2; 4; 7; 9.",
    },
    {
      id: "m-ck1-s1-c5",
      numberLabel: "Câu 5",
      prompt: "Phép tính phù hợp với hình bên là:",
      points: 0.75,
      options: ["2 + 4 = 6", "4 + 2 = 6", "6 - 2 = 4", "4 - 2 = 2"],
      answer: 2,
      diagramId: "apple-eaten-6-2",
      explanation: "Có 6 quả táo, đã ăn 2 quả táo, còn lại 4 quả táo: 6 - 2 = 4.",
    },
    {
      id: "m-ck1-s1-c6",
      numberLabel: "Câu 6",
      prompt: "Các số lớn hơn 5 và bé hơn 9 là:",
      points: 0.75,
      options: ["5; 6; 7; 8; 9", "6; 7; 8", "6; 7; 8; 9", "5; 6; 7; 8"],
      answer: 1,
      explanation: "Các số lớn hơn 5 và bé hơn 9 là 6; 7; 8.",
    },
    {
      id: "m-ck1-s1-c7",
      numberLabel: "Câu 7",
      prompt: "Một đàn gà có 5 con gà con và 1 con gà mẹ. Hỏi đàn gà đó có tất cả bao nhiêu con?",
      points: 0.75,
      options: ["4 con", "5 con", "6 con", "7 con"],
      answer: 2,
      explanation: "Đàn gà có tất cả: 5 + 1 = 6 con.",
    },
    {
      id: "m-ck1-s1-c8",
      numberLabel: "Câu 8",
      prompt: "Số cần điền vào chỗ chấm là: 3 + ....... > 10 - 2",
      points: 0.75,
      options: ["6", "5", "4", "3"],
      answer: 0,
      explanation: "10 - 2 = 8. Ta thử 3 + 6 = 9 > 8 (đúng), còn 3 + 5 = 8 không lớn hơn 8.",
    },
  ],
  essayTasks: [
    {
      kind: "fill-grid",
      id: "m-ck1-s1-b1",
      numberLabel: "Bài 1",
      prompt: "Số?",
      points: 2,
      columns: 3,
      rowStyle: "carrot",
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "3 + 2 + 4 =" },
            { type: "blank", blankId: "a", accepted: ["9"], displayAnswer: "9", width: "sm" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "5 - 3 + 8 =" },
            { type: "blank", blankId: "b", accepted: ["10"], displayAnswer: "10", width: "sm" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "3 + 6 - 5 =" },
            { type: "blank", blankId: "c", accepted: ["4"], displayAnswer: "4", width: "sm" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "3 + 5 - 2 =" },
            { type: "blank", blankId: "d", accepted: ["6"], displayAnswer: "6", width: "sm" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "6 - 6 + 5 =" },
            { type: "blank", blankId: "e", accepted: ["5"], displayAnswer: "5", width: "sm" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "4 - 3 - 1 =" },
            { type: "blank", blankId: "f", accepted: ["0"], displayAnswer: "0", width: "sm" },
          ],
        },
      ],
      explanation: "3+2+4=9; 5-3+8=10; 3+6-5=4; 3+5-2=6; 6-6+5=5; 4-3-1=0.",
    },
    {
      kind: "fill-grid",
      id: "m-ck1-s1-b2",
      numberLabel: "Bài 2",
      prompt: "Điền dấu >; <; = thích hợp vào ô trống.",
      points: 2,
      columns: 3,
      rowStyle: "cat-box",
      rows: [
        {
          id: "r1",
          parts: [
            { type: "text", text: "6 - 2" },
            { type: "blank", blankId: "a", accepted: [">"], displayAnswer: ">", choices: [">", "<", "="] },
            { type: "text", text: "7 - 5" },
          ],
        },
        {
          id: "r2",
          parts: [
            { type: "text", text: "9 - 3" },
            { type: "blank", blankId: "b", accepted: [">"], displayAnswer: ">", choices: [">", "<", "="] },
            { type: "text", text: "4 + 2 - 1" },
          ],
        },
        {
          id: "r3",
          parts: [
            { type: "text", text: "2 + 0" },
            { type: "blank", blankId: "c", accepted: ["<"], displayAnswer: "<", choices: [">", "<", "="] },
            { type: "text", text: "8 - 2" },
          ],
        },
        {
          id: "r4",
          parts: [
            { type: "text", text: "1 + 5" },
            { type: "blank", blankId: "d", accepted: ["="], displayAnswer: "=", choices: [">", "<", "="] },
            { type: "text", text: "8 - 1 - 1" },
          ],
        },
        {
          id: "r5",
          parts: [
            { type: "text", text: "5" },
            { type: "blank", blankId: "e", accepted: ["<"], displayAnswer: "<", choices: [">", "<", "="] },
            { type: "text", text: "10 - 3 + 1" },
          ],
        },
        {
          id: "r6",
          parts: [
            { type: "text", text: "2 + 4" },
            { type: "blank", blankId: "f", accepted: ["="], displayAnswer: "=", choices: [">", "<", "="] },
            { type: "text", text: "3 + 3 + 0" },
          ],
        },
      ],
      explanation: "4 > 2; 6 > 5; 2 < 6; 6 = 6; 5 < 8; 6 = 6.",
    },
  ],
};

export const BUILTIN_PAPER_EXAMS: PaperExamDefinition[] = [
  PAPER_EXAMS.math.gk1,
  MATH_GK1_DE_49,
  MATH_GK1_DE_48,
  MATH_GK1_DE_8,
  MATH_GK1_DE_7,
  MATH_GK1_DE_6,
  MATH_GK1_DE_5,
  PAPER_EXAMS.math.ck1,
  MATH_CK1_SO_3,
  MATH_CK1_SO_1,
  PAPER_EXAMS.math.gk2,
  PAPER_EXAMS.math.ck2,
  PAPER_EXAMS.vietnamese.gk1,
  PAPER_EXAMS.vietnamese.ck1,
  PAPER_EXAMS.vietnamese.gk2,
  PAPER_EXAMS.vietnamese.ck2,
];

const STORAGE_KEY_CUSTOM_PAPER_EXAMS = "olympic_lop1_custom_paper_exams_v1";

const BUILTIN_PAPER_EXAMS_BY_ID = new Map<string, PaperExamDefinition>(
  BUILTIN_PAPER_EXAMS.map((exam) => [exam.id, exam])
);

export function isBuiltinPaperExamId(examId: string): boolean {
  return BUILTIN_PAPER_EXAMS_BY_ID.has(examId);
}

export function getBuiltinPaperExamById(examId: string): PaperExamDefinition | undefined {
  return BUILTIN_PAPER_EXAMS_BY_ID.get(examId);
}

export function loadCustomPaperExams(): PaperExamDefinition[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_PAPER_EXAMS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PaperExamDefinition =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          (item.subject === "math" || item.subject === "vietnamese") &&
          Array.isArray(item.mcqItems) &&
          Array.isArray(item.essayTasks)
      )
      .map((item) => ({
        ...item,
        isCustom: !isBuiltinPaperExamId(item.id),
      }));
  } catch {
    return [];
  }
}

export function saveCustomPaperExams(exams: PaperExamDefinition[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_PAPER_EXAMS, JSON.stringify(exams));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAllPaperExams(customExams: PaperExamDefinition[]): PaperExamDefinition[] {
  const overrideMap = new Map<string, PaperExamDefinition>();
  const extraCustom: PaperExamDefinition[] = [];

  for (const exam of customExams) {
    if (isBuiltinPaperExamId(exam.id)) {
      overrideMap.set(exam.id, { ...exam, isCustom: false });
    } else {
      extraCustom.push({ ...exam, isCustom: true });
    }
  }

  return [
    ...BUILTIN_PAPER_EXAMS.map((builtin) => overrideMap.get(builtin.id) ?? builtin),
    ...extraCustom,
  ];
}

export function getPaperExamsBySubjectTerm(
  customExams: PaperExamDefinition[],
  subject: Exclude<CoreSubjectId, "english">,
  term: ExamTerm
): PaperExamDefinition[] {
  return getAllPaperExams(customExams).filter(
    (exam) => exam.subject === subject && exam.term === term
  );
}

export function clonePaperExamAsTemplate(
  source: PaperExamDefinition,
  existingCountForSubject: number
): PaperExamDefinition {
  const cloned: PaperExamDefinition = JSON.parse(JSON.stringify(source));
  const nextNumber = existingCountForSubject + 1;
  const subjectName = source.subject === "math" ? "TOÁN" : "TIẾNG VIỆT";
  return {
    ...cloned,
    id: `custom-paper-${source.subject}-${source.term}-${Date.now()}`,
    subjectSubtitle: `MÔN: ${subjectName} - Đề tự soạn ${nextNumber}`,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
}

export interface PaperLastScoreEntry {
  score: number;
  total: number;
  completedAt: string;
}

const STORAGE_KEY_PAPER_LAST_SCORES = "olympic_lop1_paper_last_scores_v1";

export function loadPaperExamLastScores(): Record<string, PaperLastScoreEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PAPER_LAST_SCORES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, PaperLastScoreEntry>;
  } catch {
    return {};
  }
}

export function savePaperExamLastScores(scores: Record<string, PaperLastScoreEntry>): void {
  try {
    localStorage.setItem(STORAGE_KEY_PAPER_LAST_SCORES, JSON.stringify(scores));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearPaperExamLastScores(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_PAPER_LAST_SCORES);
  } catch {
    // Ignore
  }
}
