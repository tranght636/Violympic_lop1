import { useEffect, useRef, useState } from "react";
import { Check, Gauge, Loader2, Square, Volume2 } from "lucide-react";
import { fetchTtsAudioDataUrl } from "../utils/ttsClient";

interface QuestionAudioPlayerProps {
  audioText?: string;
  audioLang?: "vi" | "en";
  audioUrl?: string;
  showTranscript?: boolean;
  compact?: boolean;
  labelText?: string;
  slowMode?: boolean;
  onSlowModeChange?: (value: boolean) => void;
}

const SLOW_AUDIO_RATE = 0.58;
const SLOW_SPEECH_RATE = 0.55;

export function QuestionAudioPlayer({
  audioText,
  audioLang = "vi",
  audioUrl,
  showTranscript = false,
  compact = false,
  labelText,
  slowMode: controlledSlowMode,
  onSlowModeChange,
}: QuestionAudioPlayerProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const [internalSlowMode, setInternalSlowMode] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [errorNote, setErrorNote] = useState("");
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const slowMode =
    controlledSlowMode !== undefined ? controlledSlowMode : internalSlowMode;
  const slowModeRef = useRef(slowMode);
  slowModeRef.current = slowMode;

  const cleanText = audioText?.trim() || "";
  const cleanUrl = audioUrl?.trim() || "";

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [cleanText, cleanUrl]);

  function setSlowMode(next: boolean) {
    if (controlledSlowMode === undefined) {
      setInternalSlowMode(next);
    }
    onSlowModeChange?.(next);
  }

  function stopPlayback() {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  }

  function applyAudioRate(audio: HTMLAudioElement, rate: number) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    audio.preservesPitch = true;
  }

  function playViaAudioElement(src: string, useSlow: boolean) {
    const audio = new Audio(src);
    const rate = useSlow ? SLOW_AUDIO_RATE : 1.0;
    applyAudioRate(audio, rate);
    audioElRef.current = audio;

    audio.onloadedmetadata = () => {
      applyAudioRate(audio, slowModeRef.current ? SLOW_AUDIO_RATE : 1.0);
    };
    audio.onplay = () => {
      audio.playbackRate = slowModeRef.current ? SLOW_AUDIO_RATE : 1.0;
    };
    audio.onended = () => {
      audioElRef.current = null;
      setStatus("idle");
    };
    audio.onerror = () => {
      audioElRef.current = null;
      setStatus("idle");
      setErrorNote("Không phát được tệp âm thanh.");
    };

    setStatus("playing");
    setPlayCount((c) => c + 1);
    audio.play().catch(() => {
      audioElRef.current = null;
      setStatus("idle");
      setErrorNote("Trình duyệt đang chặn tự phát, bé hãy bấm nút Nghe lại nhé.");
    });
  }

  function playViaSpeechSynthesis(
    text: string,
    lang: "vi" | "en",
    useSlow: boolean
  ): boolean {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "en" ? "en-US" : "vi-VN";
      utterance.rate = useSlow ? SLOW_SPEECH_RATE : 1.0;

      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = lang === "en" ? "en" : "vi";
      const matchedVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(targetPrefix)
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        utteranceRef.current = null;
        setStatus("idle");
      };
      utterance.onerror = () => {
        utteranceRef.current = null;
        setStatus("idle");
      };

      utteranceRef.current = utterance;
      setStatus("playing");
      setPlayCount((c) => c + 1);
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      utteranceRef.current = null;
      return false;
    }
  }

  async function startPlayback(useSlow: boolean) {
    if (status === "loading") return;

    setErrorNote("");

    if (cleanUrl) {
      playViaAudioElement(cleanUrl, useSlow);
      return;
    }

    if (!cleanText) return;

    setStatus("loading");
    const audioDataUrl = await fetchTtsAudioDataUrl(cleanText, audioLang);
    const activeSlow = slowModeRef.current;
    if (audioDataUrl) {
      playViaAudioElement(audioDataUrl, activeSlow);
      return;
    }

    const started = playViaSpeechSynthesis(cleanText, audioLang, activeSlow);
    if (!started) {
      setStatus("idle");
      setErrorNote("Thiết bị chưa hỗ trợ phát giọng đọc cho câu này.");
    }
  }

  async function handlePlay() {
    if (status === "playing") {
      stopPlayback();
      return;
    }
    await startPlayback(slowMode);
  }

  async function handleToggleSlowMode() {
    const nextSlow = !slowMode;
    slowModeRef.current = nextSlow;
    setSlowMode(nextSlow);

    if (nextSlow) {
      if (status === "playing") {
        if (audioElRef.current) {
          applyAudioRate(audioElRef.current, SLOW_AUDIO_RATE);
          return;
        }
        stopPlayback();
      }
      if (status !== "loading") {
        await startPlayback(true);
      }
    } else if (status === "playing") {
      if (audioElRef.current) {
        applyAudioRate(audioElRef.current, 1.0);
      } else {
        stopPlayback();
      }
    }
  }

  if (!cleanText && !cleanUrl) return null;

  return (
    <div
      className={`rounded-2xl border border-sky-200 bg-sky-50/70 ${
        compact ? "p-3" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handlePlay}
            disabled={status === "loading"}
            className={`btn-tactile inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:px-5 sm:py-2.5 ${
              status === "playing"
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-sky-600 hover:bg-sky-700 disabled:opacity-70"
            }`}
          >
            {status === "loading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang tải giọng đọc...</span>
              </>
            ) : status === "playing" ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>Dừng phát</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5" />
                <span>{playCount > 0 ? "Nghe lại" : "Bấm để nghe"}</span>
              </>
            )}
          </button>

          <div className="min-w-0 text-xs font-bold text-slate-600 sm:text-sm">
            {status === "playing" ? (
              <span className="text-sky-800">
                {slowMode
                  ? "Đang phát tốc độ chậm..."
                  : labelText
                  ? "Đang phát phát âm..."
                  : "Đang phát câu hỏi nghe..."}
              </span>
            ) : (
              <span>
                {labelText ??
                  (audioLang === "en" ? "Câu nghe Tiếng Anh" : "Câu nghe Tiếng Việt")}
                {playCount > 0 ? ` · Đã nghe ${playCount} lần` : ""}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleSlowMode}
          aria-pressed={slowMode}
          className={`btn-tactile inline-flex min-h-10 items-center justify-center gap-1.5 self-start rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 sm:self-auto sm:text-sm ${
            slowMode
              ? "border-amber-500 bg-amber-100 text-amber-950"
              : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-800"
          }`}
        >
          {slowMode ? (
            <Check className="h-4 w-4 text-amber-800" />
          ) : (
            <Gauge className="h-4 w-4 text-slate-500" />
          )}
          <span>{slowMode ? "Đang bật: Nghe chậm" : "Nghe chậm"}</span>
        </button>
      </div>

      {showTranscript && cleanText && (
        <p className="mt-3 rounded-xl border border-sky-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 sm:text-sm">
          <strong className="font-extrabold text-sky-800">Nội dung đã đọc: </strong>
          &ldquo;{cleanText}&rdquo;
        </p>
      )}

      {errorNote && (
        <p className="mt-2 text-xs font-bold text-rose-700">{errorNote}</p>
      )}
    </div>
  );
}
