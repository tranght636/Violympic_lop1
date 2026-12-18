import { useEffect, useRef, useState } from "react";
import { Loader2, Square, Volume2 } from "lucide-react";
import {
  playSpeechOrAudio,
  setManagedAudioSlowMode,
  stopManagedPlayback,
} from "../utils/audioPlayback";

interface SpeakIconButtonProps {
  text: string;
  lang?: "en" | "vi";
  label?: string;
  size?: "sm" | "md";
  slow?: boolean;
}

export function SpeakIconButton({
  text,
  lang = "en",
  label,
  size = "md",
  slow = false,
}: SpeakIconButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "playing">("idle");
  const isOwnerActiveRef = useRef(false);
  const cleanText = text.trim();

  useEffect(() => {
    return () => {
      if (isOwnerActiveRef.current) {
        isOwnerActiveRef.current = false;
        stopManagedPlayback(false);
      }
    };
  }, [cleanText]);

  useEffect(() => {
    if (isOwnerActiveRef.current) {
      setManagedAudioSlowMode(slow);
    }
  }, [slow]);

  async function handleClick() {
    if (!cleanText) return;
    if (status === "playing") {
      isOwnerActiveRef.current = false;
      stopManagedPlayback(true);
      setStatus("idle");
      return;
    }
    if (status === "loading") return;

    isOwnerActiveRef.current = true;
    await playSpeechOrAudio({
      text: cleanText,
      lang,
      slow,
      callbacks: {
        onLoading: () => setStatus("loading"),
        onStart: () => setStatus("playing"),
        onEnd: () => {
          isOwnerActiveRef.current = false;
          setStatus("idle");
        },
      },
    });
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
