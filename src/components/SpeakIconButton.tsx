import { useEffect, useRef, useState } from "react";
import { Loader2, Square, Volume2 } from "lucide-react";
import { fetchTtsAudioDataUrl } from "../utils/ttsClient";

interface SpeakIconButtonProps {
  text: string;
  lang?: "en" | "vi";
  label?: string;
  size?: "sm" | "md";
  slow?: boolean;
}

const SLOW_AUDIO_RATE = 0.58;
const SLOW_SPEECH_RATE = 0.55;

export function SpeakIconButton({
  text,
  lang = "en",
  label,
  size = "md",
  slow = false,
}: SpeakIconButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const slowRef = useRef(slow);
  slowRef.current = slow;
  const cleanText = text.trim();

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [cleanText]);

  useEffect(() => {
    if (audioRef.current) {
      const rate = slow ? SLOW_AUDIO_RATE : 1.0;
      audioRef.current.defaultPlaybackRate = rate;
      audioRef.current.playbackRate = rate;
    }
  }, [slow]);

  function stopPlayback() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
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

  function playViaElement(src: string, rate: number) {
    const audio = new Audio(src);
    applyAudioRate(audio, rate);
    audioRef.current = audio;
    audio.onloadedmetadata = () => {
      applyAudioRate(audio, slowRef.current ? SLOW_AUDIO_RATE : 1.0);
    };
    audio.onplay = () => {
      audio.playbackRate = slowRef.current ? SLOW_AUDIO_RATE : 1.0;
    };
    audio.onended = () => {
      audioRef.current = null;
      setStatus("idle");
    };
    audio.onerror = () => {
      audioRef.current = null;
      setStatus("idle");
    };
    setStatus("playing");
    audio.play().catch(() => {
      audioRef.current = null;
      setStatus("idle");
    });
  }

  function playViaSpeech(targetText: string, rate: number): boolean {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(targetText);
      utter.lang = lang === "en" ? "en-US" : "vi-VN";
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang === "en" ? "en" : "vi")
      );
      if (matched) utter.voice = matched;
      utter.onend = () => {
        utteranceRef.current = null;
        setStatus("idle");
      };
      utter.onerror = () => {
        utteranceRef.current = null;
        setStatus("idle");
      };
      utteranceRef.current = utter;
      setStatus("playing");
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      utteranceRef.current = null;
      return false;
    }
  }

  async function handleClick() {
    if (!cleanText) return;
    if (status === "playing") {
      stopPlayback();
      return;
    }
    if (status === "loading") return;

    setStatus("loading");
    const audioDataUrl = await fetchTtsAudioDataUrl(cleanText, lang);
    const activeSlow = slowRef.current;
    if (audioDataUrl) {
      playViaElement(audioDataUrl, activeSlow ? SLOW_AUDIO_RATE : 1.0);
      return;
    }

    const started = playViaSpeech(cleanText, activeSlow ? SLOW_SPEECH_RATE : 1.0);
    if (!started) {
      setStatus("idle");
    }
  }

  if (!cleanText) return null;

  const ariaLabel = label ?? `Nghe đọc ${cleanText}`;
  const sizeClass = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconClass = size === "sm" ? "h-4 w-4" : "h-4 w-4 sm:h-5 sm:w-5";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`btn-tactile inline-flex shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${sizeClass} ${
        status === "playing"
          ? "border-rose-600 bg-rose-600 text-white"
          : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white"
      }`}
    >
      {status === "loading" ? (
        <Loader2 className={`${iconClass} animate-spin`} />
      ) : status === "playing" ? (
        <Square className="h-3.5 w-3.5 fill-current" />
      ) : (
        <Volume2 className={iconClass} />
      )}
    </button>
  );
}
