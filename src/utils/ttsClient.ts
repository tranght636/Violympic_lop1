import { getAuthHeaders } from "./authSession";

const SESSION_TTS_COOLDOWN_KEY = "olympic_lop1_tts_cooldown_until_v1";
const CLIENT_TTS_CACHE = new Map<string, string>();
let serverTtsEnabledFlag: boolean | null = null;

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

export function setServerTtsEnabled(enabled: boolean): void {
  serverTtsEnabledFlag = enabled;
}

export function getCachedTtsAudioDataUrl(text: string, lang: "en" | "vi"): string | null {
  const cleanText = text.trim();
  if (!cleanText) return null;
  return CLIENT_TTS_CACHE.get(`${lang}:${cleanText}`) ?? null;
}

export function isServerTtsReady(): boolean {
  if (serverTtsEnabledFlag === false) return false;
  if (Date.now() < getCooldownUntil()) return false;
  return true;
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

  if (!isServerTtsReady()) {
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

    if (response.status === 503 || response.status === 401 || response.status === 403) {
      // Missing GEMINI_API_KEY on deployed host or expired auth session -> fall back to device speech immediately.
      setCooldownUntil(Date.now() + 10 * 60 * 1000);
      return null;
    }

    if (!response.ok) {
      if (response.status >= 500) {
        setCooldownUntil(Date.now() + 2 * 60 * 1000);
      }
      return null;
    }

    const data = await response.json();
    if (typeof data?.audioDataUrl === "string") {
      CLIENT_TTS_CACHE.set(cacheKey, data.audioDataUrl);
      return data.audioDataUrl;
    }

    if (data?.quotaExceeded) {
      setCooldownUntil(Date.now() + 30 * 60 * 1000);
    } else if (data?.ttsUnavailable) {
      setCooldownUntil(Date.now() + 10 * 60 * 1000);
    }
    return null;
  } catch {
    setCooldownUntil(Date.now() + 2 * 60 * 1000);
    return null;
  }
}
