import { Question, SubjectId } from "../types/quiz";

const VIETNAMESE_DIACRITICS_RE =
  /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

export function isEnglishSpeakableText(text: string): boolean {
  const clean = text.trim();
  if (!clean) return false;
  if (VIETNAMESE_DIACRITICS_RE.test(clean)) return false;
  // Require at least 2 consecutive Latin letters so single letters ("A", "E") aren't treated as full words
  return /[A-Za-z]{2,}/.test(clean);
}

function extractQuotedEnglishTerm(questionText: string): string | null {
  const matches = questionText.matchAll(/['"“]([^'"”]+)['"”]/g);
  for (const match of matches) {
    const candidate = match[1]?.trim() ?? "";
    if (isEnglishSpeakableText(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function getQuestionWordAudio(
  question: Question,
  subject: SubjectId
): { text: string; badgeLabel: string } | null {
  if (subject !== "english") return null;
  if (question.audioText || question.audioUrl) return null;

  if (question.questionType === "fill") {
    if (question.fillWord === "BEAR" && question.fillPattern?.includes("T E D D Y")) {
      return { text: "teddy bear", badgeLabel: "Nghe phát âm từ" };
    }
    if (question.fillWord && isEnglishSpeakableText(question.fillWord)) {
      return { text: question.fillWord.toLowerCase(), badgeLabel: "Nghe phát âm từ" };
    }
    if (
      question.fillPattern &&
      question.fillPattern.includes("___") &&
      typeof question.answer === "number"
    ) {
      const answerWord = question.options[question.answer];
      if (answerWord && isEnglishSpeakableText(answerWord)) {
        const completed = question.fillPattern.replace(/___+/, answerWord);
        if (isEnglishSpeakableText(completed)) {
          return { text: completed, badgeLabel: "Nghe phát âm mẫu câu" };
        }
      }
    }
  }

  if (question.questionType === "arrange" && question.targetWord) {
    const target = question.targetWord.trim();
    if (isEnglishSpeakableText(target)) {
      const isPhrase = target.includes(" ");
      return {
        text: isPhrase ? target : target.toLowerCase(),
        badgeLabel: isPhrase ? "Nghe phát âm mẫu câu" : "Nghe phát âm từ",
      };
    }
  }

  if (question.questionType !== "essay") {
    const quoted = extractQuotedEnglishTerm(question.q);
    if (quoted) {
      return { text: quoted, badgeLabel: `Nghe phát âm "${quoted}"` };
    }
  }

  return null;
}

export function getResultReviewAudio(
  question: Question,
  subject: SubjectId
): { text: string; badgeLabel: string } | null {
  const promptAudio = getQuestionWordAudio(question, subject);
  if (promptAudio) return promptAudio;

  if (subject !== "english") return null;
  if (question.audioText || question.audioUrl) return null;

  if (
    question.questionType !== "essay" &&
    typeof question.answer === "number"
  ) {
    const answerText = question.options[question.answer];
    if (answerText && isEnglishSpeakableText(answerText)) {
      return { text: answerText, badgeLabel: "Nghe phát âm đáp án" };
    }
  }

  return null;
}

export function getEssayWordChoicesAudio(
  question: Question,
  subject: SubjectId
): string[] {
  if (subject !== "english" || question.questionType !== "essay" || !question.essaySpec) {
    return [];
  }
  const unique = new Set<string>();
  for (const item of question.essaySpec.items) {
    for (const part of item.parts) {
      if (part.type === "blank" && Array.isArray(part.choices)) {
        for (const ch of part.choices) {
          if (isEnglishSpeakableText(ch)) {
            unique.add(ch);
          }
        }
      }
    }
  }
  return Array.from(unique);
}
