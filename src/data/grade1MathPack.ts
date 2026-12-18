export interface MathQuickCheck {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface MathLessonEntry {
  id: string;
  semester: "hk1" | "hk2";
  topicNumber: number;
  topicTitle: string;
  title: string;
  emoji: string;
  summary: string;
  keyPoints: string[];
  examplePrompt: string;
  exampleSolution: string;
  visualFormula: string;
  speakText: string;
  quickCheck: MathQuickCheck;
}

export const GRADE1_MATH_LESSONS: MathLessonEntry[] = [
  {
    id: "math-1-count-10",
    semester: "hk1",
    topicNumber: 1,
    topicTitle: "Các số từ 0 đến 10",
    title: "Đếm, đọc, viết số từ 0 đến 10",
    emoji: "🔢",
    summary:
      "Nhận biết số lượng đồ vật từ 0 đến 10, hiểu số 0 là không có gì và nắm thứ tự đếm xuôi, đếm ngược.",
    keyPoints: [
      "Đếm xuôi: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.",
      "Đếm ngược: 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0.",
      "Số đứng ngay trước gọi là số liền trước (bé hơn 1 đơn vị); số đứng ngay sau gọi là số liền sau (lớn hơn 1 đơn vị).",
    ],
    examplePrompt: "Tìm số liền trước và số liền sau của số 6.",
    exampleSolution: "Liền trước số 6 là 5 (6 - 1 = 5); liền sau số 6 là 7 (6 + 1 = 7).",
    visualFormula: "5  ⬅️  6  ➡️  7",
    speakText:
      "Các số từ 0 đến 10. Số liền trước của 6 là 5. Số liền sau của 6 là 7.",
    quickCheck: {
      question: "Số liền sau của số 8 là số nào?",
      options: ["7", "9", "10", "6"],
      answer: 1,
      explanation: "Đếm thêm 1 đơn vị sau 8 là số 9.",
    },
  },
  {
    id: "math-2-compare-10",
    semester: "hk1",
    topicNumber: 1,
    topicTitle: "Các số từ 0 đến 10",
    title: "So sánh số và dùng dấu >, <, =",
    emoji: "⚖️",
    summary:
      "Biết so sánh số lượng nhiều hơn, ít hơn, bằng nhau và đặt đúng chiều mũi nhọn của dấu >, <.",
    keyPoints: [
      "Dấu lớn (>): đầu mở quay về phía số lớn hơn (ví dụ: 8 > 5).",
      "Dấu bé (<): mũi nhọn chỉ về phía số bé hơn (ví dụ: 4 < 9).",
      "Dấu bằng (=): hai bên có giá trị bằng nhau (ví dụ: 3 + 2 = 5).",
    ],
    examplePrompt: "Điền dấu thích hợp: 4 + 3 [ ? ] 9 - 1",
    exampleSolution: "Tính hai vế: 4 + 3 = 7 và 9 - 1 = 8. Vì 7 bé hơn 8 nên điền dấu <.",
    visualFormula: "4 + 3 (= 7)  <  9 - 1 (= 8)",
    speakText:
      "So sánh các số. Mũi nhọn của dấu luôn chỉ về phía số bé hơn. 7 bé hơn 8.",
    quickCheck: {
      question: "Dấu thích hợp điền vào 6 + 2 ... 10 - 2 là:",
      options: [">", "<", "=", "+"],
      answer: 2,
      explanation: "Ta có 6 + 2 = 8 và 10 - 2 = 8, nên 8 = 8.",
    },
  },
  {
    id: "math-3-add-sub-10",
    semester: "hk1",
    topicNumber: 2,
    topicTitle: "Phép cộng, trừ phạm vi 10",
    title: "Tách - gộp số và phép cộng, trừ trong phạm vi 10",
    emoji: "➕",
    summary:
      "Hiểu gộp lại là phép cộng (+), bớt đi là phép trừ (-) và mối liên hệ giữa 3 số trong một sơ đồ tách - gộp.",
    keyPoints: [
      "Từ một sơ đồ tách - gộp (ví dụ 8 gồm 5 và 3) ta viết được 4 phép tính: 5 + 3 = 8, 3 + 5 = 8, 8 - 5 = 3, 8 - 3 = 5.",
      "Số nào cộng hoặc trừ với 0 cũng bằng chính số đó (ví dụ: 7 + 0 = 7, 7 - 0 = 7).",
      "Hai số giống nhau trừ đi nhau bằng 0 (ví dụ: 6 - 6 = 0).",
    ],
    examplePrompt: "Điền số vào chỗ chấm: 9 - [ ? ] = 4",
    exampleSolution: "9 gồm 4 và 5. Do đó 9 - 5 = 4. Số cần điền là 5.",
    visualFormula: "5 + 4 = 9   |   9 - 5 = 4",
    speakText:
      "Phép cộng và phép trừ trong phạm vi 10. 5 cộng 4 bằng 9, và 9 trừ 5 bằng 4.",
    quickCheck: {
      question: "Số thích hợp điền vào 3 + ... = 10 là:",
      options: ["6", "7", "8", "5"],
      answer: 1,
      explanation: "10 gồm 3 và 7 nên 3 + 7 = 10.",
    },
  },
  {
    id: "math-4-chain-calc",
    semester: "hk1",
    topicNumber: 2,
    topicTitle: "Phép cộng, trừ phạm vi 10",
    title: "Tính giá trị biểu thức có 2 dấu phép tính",
    emoji: "🧮",
    summary:
      "Thực hiện phép tính có nhiều dấu cộng, trừ theo đúng thứ tự từ trái sang phải.",
    keyPoints: [
      "Luôn tính phép tính đầu tiên bên trái trước để tìm kết quả trung gian.",
      "Lấy kết quả vừa tìm được tính tiếp với số ở bên phải.",
      "Kiểm tra lại bằng cách đếm ngón tay hoặc nhẩm từng bước thật chậm.",
    ],
    examplePrompt: "Tính: 8 - 3 + 4 = ?",
    exampleSolution: "Bước 1: 8 - 3 = 5. Bước 2: 5 + 4 = 9. Kết quả bằng 9.",
    visualFormula: "8 - 3 (= 5)  +  4  =  9",
    speakText:
      "Khi tính phép tính có 2 dấu, bé tính từ trái sang phải: 8 trừ 3 bằng 5, rồi 5 cộng 4 bằng 9.",
    quickCheck: {
      question: "Kết quả của phép tính 2 + 7 - 4 là:",
      options: ["4", "5", "6", "3"],
      answer: 1,
      explanation: "2 + 7 = 9, sau đó 9 - 4 = 5.",
    },
  },
  {
    id: "math-5-shapes",
    semester: "hk1",
    topicNumber: 3,
    topicTitle: "Hình học trực quan",
    title: "Nhận biết hình phẳng và hình khối",
    emoji: "🔺",
    summary:
      "Phân biệt hình vuông, hình tròn, hình tam giác, hình chữ nhật cùng khối lập phương và khối hộp chữ nhật.",
    keyPoints: [
      "Hình tam giác có 3 cạnh; hình vuông có 4 cạnh bằng nhau; hình chữ nhật có 2 cạnh dài và 2 cạnh ngắn; hình tròn không có góc cạnh.",
      "Khối lập phương giống con xúc xắc (6 mặt đều là hình vuông bằng nhau).",
      "Khối hộp chữ nhật giống hộp sữa hoặc viên gạch (6 mặt là hình chữ nhật).",
    ],
    examplePrompt: "Đồ vật nào có dạng khối lập phương?",
    exampleSolution: "Con xúc xắc, khối Rubik có 6 mặt vuông bằng nhau nên là khối lập phương.",
    visualFormula: "⬛ Vuông · 🔺 Tam giác · 🔵 Tròn · ▭ Chữ nhật",
    speakText:
      "Nhận biết hình học: hình tam giác có 3 cạnh, hình vuông có 4 cạnh bằng nhau, khối lập phương giống khối Ru bích.",
    quickCheck: {
      question: "Hình nào có 3 cạnh và 3 góc?",
      options: ["Hình tròn", "Hình vuông", "Hình tam giác", "Hình chữ nhật"],
      answer: 2,
      explanation: "Hình tam giác có đúng 3 cạnh và 3 đỉnh (góc).",
    },
  },
  {
    id: "math-6-tens-ones",
    semester: "hk2",
    topicNumber: 4,
    topicTitle: "Các số đến 100",
    title: "Chục và đơn vị — Cấu tạo số có hai chữ số",
    emoji: "🧱",
    summary:
      "Hiểu 1 chục bằng 10 đơn vị, biết đọc, viết và phân tích số từ 10 đến 99 thành chục và đơn vị.",
    keyPoints: [
      "10 đơn vị = 1 chục; 10 chục = 100 (một trăm).",
      "Chữ số đứng bên trái chỉ số chục, chữ số đứng bên phải chỉ số đơn vị.",
      "Ví dụ số 47 gồm 4 chục và 7 đơn vị, đọc là 'bốn mươi bảy'. Chú ý: số 15 đọc là 'mười lăm', số 21 đọc là 'hai mươi mốt'.",
    ],
    examplePrompt: "Số gồm 5 chục và 8 đơn vị là số nào?",
    exampleSolution: "Viết 5 ở hàng chục, 8 ở hàng đơn vị, ta được số 58 (năm mươi tám).",
    visualFormula: "5 chục + 8 đơn vị  =  58",
    speakText:
      "Số có hai chữ số: chữ số bên trái chỉ chục, chữ số bên phải chỉ đơn vị. 5 chục và 8 đơn vị là 58.",
    quickCheck: {
      question: "Số 74 gồm mấy chục và mấy đơn vị?",
      options: [
        "4 chục và 7 đơn vị",
        "7 chục và 4 đơn vị",
        "70 chục và 4 đơn vị",
        "7 chục và 40 đơn vị",
      ],
      answer: 1,
      explanation: "Chữ số 7 ở hàng chục và chữ số 4 ở hàng đơn vị.",
    },
  },
  {
    id: "math-7-add-sub-100",
    semester: "hk2",
    topicNumber: 5,
    topicTitle: "Cộng, trừ trong phạm vi 100",
    title: "Đặt tính và tính cộng, trừ không nhớ phạm vi 100",
    emoji: "📝",
    summary:
      "Biết đặt tính theo cột dọc thẳng hàng và cộng, trừ lần lượt từ hàng đơn vị sang hàng chục.",
    keyPoints: [
      "Đặt tính: viết hàng đơn vị thẳng cột với hàng đơn vị, hàng chục thẳng cột với hàng chục.",
      "Tính từ phải sang trái: tính hàng đơn vị trước, rồi mới tính hàng chục.",
      "Ví dụ: 34 + 25 → 4 + 5 = 9 (viết 9), 3 + 2 = 5 (viết 5), kết quả 59.",
    ],
    examplePrompt: "Tính kết quả của 68 - 23.",
    exampleSolution: "Hàng đơn vị: 8 - 3 = 5. Hàng chục: 6 - 2 = 4. Vậy 68 - 23 = 45.",
    visualFormula: "68 - 23 = 45   |   34 + 25 = 59",
    speakText:
      "Khi cộng trừ số có hai chữ số, bé tính từ phải sang trái, bắt đầu từ hàng đơn vị rồi đến hàng chục.",
    quickCheck: {
      question: "Kết quả của phép tính 42 + 36 là:",
      options: ["78", "68", "76", "87"],
      answer: 0,
      explanation: "Đơn vị: 2 + 6 = 8; chục: 4 + 3 = 7. Kết quả là 78.",
    },
  },
  {
    id: "math-8-measure-time",
    semester: "hk2",
    topicNumber: 6,
    topicTitle: "Đo độ dài & Thời gian",
    title: "Đo bằng xăng-ti-mét (cm), xem đồng hồ và ngày trong tuần",
    emoji: "📏",
    summary:
      "Biết dùng thước kẻ đo độ dài theo đơn vị cm, đọc giờ đúng trên đồng hồ và nhớ thứ tự 7 ngày trong tuần.",
    keyPoints: [
      "Khi đo bằng thước kẻ, đặt một đầu vật trùng đúng vạch số 0 (cm).",
      "Đồng hồ chỉ giờ đúng khi kim dài chỉ đúng số 12, kim ngắn chỉ số nào thì là bấy nhiêu giờ.",
      "Một tuần lễ có 7 ngày: Thứ Hai, Thứ Ba, Thứ Tư, Thứ Năm, Thứ Sáu, Thứ Bảy, Chủ Nhật.",
    ],
    examplePrompt: "Kim dài chỉ số 12, kim ngắn chỉ số 8 là mấy giờ?",
    exampleSolution: "Kim dài ở số 12, kim ngắn ở số 8 nghĩa là 8 giờ đúng.",
    visualFormula: "🕛 Kim dài số 12 + Kim ngắn số 8 = 8 giờ",
    speakText:
      "Đồng hồ chỉ giờ đúng khi kim dài chỉ số 12. Một tuần có 7 ngày từ Thứ Hai đến Chủ Nhật.",
    quickCheck: {
      question: "Hôm nay là Thứ Năm. Ngày mai là thứ mấy?",
      options: ["Thứ Tư", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"],
      answer: 1,
      explanation: "Sau Thứ Năm là đến Thứ Sáu.",
    },
  },
  {
    id: "math-9-word-problems",
    semester: "hk2",
    topicNumber: 7,
    topicTitle: "Giải toán có lời văn",
    title: "Bài toán có lời văn: Thêm vào và Bớt đi",
    emoji: "🐣",
    summary:
      "Biết đọc kỹ đề toán, xác định từ khóa để chọn phép cộng hay phép trừ và viết đủ câu lời giải.",
    keyPoints: [
      "Gặp từ khóa 'thêm', 'cả hai', 'tất cả', 'nhiều hơn' → thường dùng phép CỘNG (+).",
      "Gặp từ khóa 'bớt đi', 'cho em', 'bay đi', 'còn lại', 'ít hơn' → thường dùng phép TRỪ (-).",
      "Trình bày đủ 3 phần: Câu lời giải, Phép tính (kèm đơn vị trong ngoặc), và Đáp số.",
    ],
    examplePrompt:
      "Lan có 12 cái kẹo, mẹ cho thêm 5 cái kẹo. Hỏi Lan có tất cả bao nhiêu cái kẹo?",
    exampleSolution: "Lan có tất cả số cái kẹo là: 12 + 5 = 17 (cái kẹo). Đáp số: 17 cái kẹo.",
    visualFormula: "12 + 5 = 17 (cái kẹo)",
    speakText:
      "Giải toán có lời văn: có thêm hoặc hỏi tất cả thì làm phép cộng; cho đi hoặc hỏi còn lại thì làm phép trừ.",
    quickCheck: {
      question:
        "Trên cành có 15 con chim, 4 con bay đi. Hỏi trên cành còn lại bao nhiêu con chim?",
      options: ["19 con chim", "11 con chim", "12 con chim", "10 con chim"],
      answer: 1,
      explanation: "Chim bay đi nên dùng phép trừ: 15 - 4 = 11 (con chim).",
    },
  },
  {
    id: "math-10-counting-logic",
    semester: "hk2",
    topicNumber: 8,
    topicTitle: "Tư duy & Đếm hình",
    title: "Mẹo đếm hình ghép không sót và tìm quy luật",
    emoji: "🧩",
    summary:
      "Biết đánh số từng mảnh hình nhỏ để đếm hình tam giác, hình vuông ghép và tìm quy luật dãy số.",
    keyPoints: [
      "Bước 1: Đánh số 1, 2, 3... cho từng hình đơn nhỏ bên trong.",
      "Bước 2: Đếm các hình tạo bởi 1 mảnh, rồi đến 2 mảnh kề nhau, 3 mảnh kề nhau...",
      "Với dãy số quy luật, hãy xem các số liên tiếp tăng hay giảm bao nhiêu đơn vị (cách đều 2, 5 hoặc 10).",
    ],
    examplePrompt: "Tìm số còn thiếu trong dãy: 2, 4, 6, [ ? ], 10.",
    exampleSolution: "Mỗi số tăng thêm 2 đơn vị (2 + 2 = 4, 4 + 2 = 6), nên số tiếp theo là 8.",
    visualFormula: "2  (+2) ➡️  4  (+2) ➡️  6  (+2) ➡️  8  (+2) ➡️  10",
    speakText:
      "Khi đếm hình, bé đánh số từng hình nhỏ rồi ghép dần từng đôi. Với dãy số 2, 4, 6, 8, 10, mỗi bước cộng thêm 2.",
    quickCheck: {
      question: "Số tiếp theo của dãy số 10, 20, 30, 40, ... là:",
      options: ["45", "50", "60", "41"],
      answer: 1,
      explanation: "Dãy số tròn chục tăng dần 10 đơn vị, sau 40 là 50.",
    },
  },
];
