import { unlockWebAudio } from "./sound";
import {
  fetchTtsAudioDataUrl,
  getCachedTtsAudioDataUrl,
  isServerTtsReady,
} from "./ttsClient";

export const SLOW_AUDIO_RATE = 0.58;
export const SLOW_SPEECH_RATE = 0.55;

// Tiny 44-byte silent PCM WAV used to unlock HTMLAudioElement synchronously inside a user gesture.
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioUnlocked = false;
let activeObjectUrl: string | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeRequestToken = 0;
let activeCallbacks: PlaybackCallbacks | null = null;
let currentIsSlow = false;
let globalSpeechVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  const refreshVoices = () => {
    try {
      globalSpeechVoices = window.speechSynthesis.getVoices();
    } catch {
      globalSpeechVoices = [];
    }
  };
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
}

export interface PlaybackCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export interface PlaySpeechOptions {
  text?: string;
  lang?: "vi" | "en";
  audioUrl?: string;
  slow?: boolean;
  callbacks?: PlaybackCallbacks;
}

function getSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = "auto";
  }
  return sharedAudioEl;
}

function revokeActiveObjectUrl() {
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrl = null;
  }
}

function clearAudioHandlers(audio: HTMLAudioElement) {
  audio.onloadedmetadata = null;
  audio.onplay = null;
  audio.onended = null;
  audio.onerror = null;
}

function applyAudioRate(audio: HTMLAudioElement, rate: number) {
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
  audio.preservesPitch = true;
}

function dataUrlToBlobUrl(src: string): { url: string; isObjectUrl: boolean } {
  if (!src.startsWith("data:")) {
    return { url: src, isObjectUrl: false };
  }
  try {
    const commaIdx = src.indexOf(",");
    if (commaIdx < 0) return { url: src, isObjectUrl: false };
    const header = src.slice(5, commaIdx);
    const base64 = src.slice(commaIdx + 1);
    const mime = header.split(";")[0] || "audio/wav";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return { url: URL.createObjectURL(blob), isObjectUrl: true };
  } catch {
    return { url: src, isObjectUrl: false };
  }
}

export function unlockAudioForGesture(): void {
  unlockWebAudio();
  const audio = getSharedAudioElement();
  if (audio && !sharedAudioUnlocked) {
    try {
      clearAudioHandlers(audio);
      audio.src = SILENT_WAV_DATA_URI;
      audio.muted = true;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
            sharedAudioUnlocked = true;
          })
          .catch(() => {
            audio.muted = false;
          });
      } else {
        audio.muted = false;
        sharedAudioUnlocked = true;
      }
    } catch {
      audio.muted = false;
    }
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignore
    }
  }
}

export function stopManagedPlayback(notifyEnd = true): void {
  activeRequestToken += 1;
  const prevCallbacks = activeCallbacks;
  activeCallbacks = null;

  if (sharedAudioEl) {
    clearAudioHandlers(sharedAudioEl);
    try {
      sharedAudioEl.pause();
      sharedAudioEl.currentTime = 0;
      sharedAudioEl.removeAttribute("src");
      sharedAudioEl.load();
    } catch {
      // Ignore
    }
  }
  revokeActiveObjectUrl();

  activeUtterance = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore
    }
  }

  if (notifyEnd) {
    prevCallbacks?.onEnd?.();
  }
}

export function setManagedAudioSlowMode(slow: boolean): void {
  currentIsSlow = slow;
  if (sharedAudioEl && !sharedAudioEl.paused) {
    applyAudioRate(sharedAudioEl, slow ? SLOW_AUDIO_RATE : 1.0);
  }
}

function playSpeechSynthesis(
  text: string,
  lang: "vi" | "en",
  slow: boolean,
  callbacks: PlaybackCallbacks,
  token: number
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    if (synth.paused) {
      synth.resume();
    }

    const startSpeak = () => {
      if (token !== activeRequestToken) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "en" ? "en-US" : "vi-VN";
      utterance.rate = slow ? SLOW_SPEECH_RATE : 1.0;

      const voices =
        globalSpeechVoices.length > 0 ? globalSpeechVoices : synth.getVoices();
      const targetPrefix = lang === "en" ? "en" : "vi";
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ??
        voices.find((v) => v.lang.toLowerCase().includes(targetPrefix));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (token === activeRequestToken) {
          activeUtterance = null;
          activeCallbacks = null;
          callbacks.onEnd?.();
        }
      };
      utterance.onerror = () => {
        if (token === activeRequestToken) {
          activeUtterance = null;
          activeCallbacks = null;
          callbacks.onError?.("Thiết bị chưa hỗ trợ phát giọng đọc cho câu này.");
          callbacks.onEnd?.();
        }
      };

      activeUtterance = utterance;
      callbacks.onStart?.();
      synth.speak(utterance);
    };

    if (synth.speaking || synth.pending) {
      synth.cancel();
      window.setTimeout(startSpeak, 35);
    } else {
      startSpeak();
    }
    return true;
  } catch {
    activeUtterance = null;
    return false;
  }
}

function playAudioSource(
  src: string,
  slow: boolean,
  fallbackText: string,
  lang: "vi" | "en",
  callbacks: PlaybackCallbacks,
  token: number
): void {
  const audio = getSharedAudioElement();
  if (!audio) {
    if (fallbackText && playSpeechSynthesis(fallbackText, lang, slow, callbacks, token)) {
      return;
    }
    callbacks.onError?.("Không phát được âm thanh trên trình duyệt này.");
    callbacks.onEnd?.();
    return;
  }

  clearAudioHandlers(audio);
  revokeActiveObjectUrl();

  const { url, isObjectUrl } = dataUrlToBlobUrl(src);
  if (isObjectUrl) {
    activeObjectUrl = url;
  }

  const rate = slow ? SLOW_AUDIO_RATE : 1.0;
  audio.muted = false;
  applyAudioRate(audio, rate);

  const fallbackOrFail = (errMsg: string) => {
    if (token !== activeRequestToken) return;
    clearAudioHandlers(audio);
    revokeActiveObjectUrl();
    if (fallbackText && playSpeechSynthesis(fallbackText, lang, currentIsSlow, callbacks, token)) {
      return;
    }
    activeCallbacks = null;
    callbacks.onError?.(errMsg);
    callbacks.onEnd?.();
  };

  audio.onloadedmetadata = () => {
    if (token !== activeRequestToken) return;
    applyAudioRate(audio, currentIsSlow ? SLOW_AUDIO_RATE : 1.0);
  };
  audio.onplay = () => {
    if (token !== activeRequestToken) return;
    applyAudioRate(audio, currentIsSlow ? SLOW_AUDIO_RATE : 1.0);
  };
  audio.onended = () => {
    if (token !== activeRequestToken) return;
    clearAudioHandlers(audio);
    revokeActiveObjectUrl();
    activeCallbacks = null;
    callbacks.onEnd?.();
  };
  audio.onerror = () => {
    fallbackOrFail("Không phát được tệp âm thanh.");
  };

  audio.src = url;
  try {
    audio.load();
  } catch {
    // Ignore load issues
  }

  callbacks.onStart?.();
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      fallbackOrFail("Trình duyệt đang chặn tự phát, bé hãy bấm Nghe lại nhé.");
    });
  }
}

export async function playSpeechOrAudio({
  text = "",
  lang = "vi",
  audioUrl = "",
  slow = false,
  callbacks = {},
}: PlaySpeechOptions): Promise<void> {
  const cleanText = text.trim();
  const cleanUrl = audioUrl.trim();
  if (!cleanText && !cleanUrl) return;

  // Unlock audio elements synchronously inside user gesture before any await
  unlockAudioForGesture();
  stopManagedPlayback(true);

  const token = ++activeRequestToken;
  activeCallbacks = callbacks;
  currentIsSlow = slow;

  if (cleanUrl) {
    playAudioSource(cleanUrl, slow, cleanText, lang, callbacks, token);
    return;
  }

  const cachedDataUrl = getCachedTtsAudioDataUrl(cleanText, lang);
  if (cachedDataUrl) {
    playAudioSource(cachedDataUrl, slow, cleanText, lang, callbacks, token);
    return;
  }

  // If server TTS is unavailable/cooled down, invoke device speech synchronously without await
  if (!isServerTtsReady()) {
    const started = playSpeechSynthesis(cleanText, lang, slow, callbacks, token);
    if (!started) {
      activeCallbacks = null;
      callbacks.onError?.("Thiết bị chưa hỗ trợ phát giọng đọc cho câu này.");
      callbacks.onEnd?.();
    }
    return;
  }

  callbacks.onLoading?.();
  const fetchedDataUrl = await fetchTtsAudioDataUrl(cleanText, lang);
  if (token !== activeRequestToken) {
    return;
  }

  if (fetchedDataUrl) {
    playAudioSource(fetchedDataUrl, currentIsSlow, cleanText, lang, callbacks, token);
    return;
  }

  const started = playSpeechSynthesis(cleanText, lang, currentIsSlow, callbacks, token);
  if (!started) {
    activeCallbacks = null;
    callbacks.onError?.("Thiết bị chưa hỗ trợ phát giọng đọc cho câu này.");
    callbacks.onEnd?.();
  }
}
