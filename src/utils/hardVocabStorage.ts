const STORAGE_KEY_HARD_VOCAB = "olympic_lop1_vocab_hard_v1";

export function loadHardVocabWords(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HARD_VOCAB);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      )
    );
  } catch {
    return [];
  }
}

export function saveHardVocabWords(words: string[]): void {
  try {
    const normalized = Array.from(
      new Set(words.map((w) => w.trim().toLowerCase()).filter(Boolean))
    );
    localStorage.setItem(STORAGE_KEY_HARD_VOCAB, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors.
  }
}
