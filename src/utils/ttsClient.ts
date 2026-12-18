import { getAuthHeaders } from "./authSession";

const SESSION_TTS_COOLDOWN_KEY = "olympic_lop1_tts_cooldown_until_v1";
const CLIENT_TTS_CACHE = new Map<string, string>();

function getCooldownUntil(): number {
  try {
    const raw = sessionStorage.getItem(SESSION_TTS_COOLDOWN_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function setCooldownUntil(timestamp: number): void {
  try {
    sessionStorage.setItem(SESSION_TTS_COOLDOWN_KEY, String(timestamp));
  } catch {
    // Ignore storage issues.
  }
}

export async function fetchTtsAudioDataUrl(
  text: string,
  lang: "en" | "vi"
): Promise<string | null> {
  const cleanText = text.trim();
  if (!cleanText) return null;

  const cacheKey = `${lang}:${cleanText}`;
  const cached = CLIENT_TTS_CACHE.get(cacheKey);
  if (cached) return cached;

  if (Date.now() < getCooldownUntil()) {
    return null;
  }

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ text: cleanText, lang }),
    });

    if (response.status === 429) {
      // Avoid hammering /api/tts for 30 minutes once quota is exhausted.
      setCooldownUntil(Date.now() + 30 * 60 * 1000);
      return null;
    }

    const data = await response.json();
    if (response.ok && typeof data?.audioDataUrl === "string") {
      CLIENT_TTS_CACHE.set(cacheKey, data.audioDataUrl);
      return data.audioDataUrl;
    }

    if (data?.quotaExceeded) {
      setCooldownUntil(Date.now() + 30 * 60 * 1000);
    }
    return null;
  } catch {
    return null;
  }
}
