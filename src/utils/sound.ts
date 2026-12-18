let audioCtx: AudioContext | null = null;
let unlockListenersAttached = false;

function createOrGetContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  return audioCtx;
}

export function unlockWebAudio(): void {
  const ctx = createOrGetContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore unlock errors
  }
}

function attachGlobalAudioUnlocker(): void {
  if (typeof window === "undefined" || unlockListenersAttached) return;
  unlockListenersAttached = true;

  const handleFirstGesture = () => {
    unlockWebAudio();
    if (audioCtx && audioCtx.state === "running") {
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("touchstart", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    }
  };

  window.addEventListener("pointerdown", handleFirstGesture, true);
  window.addEventListener("touchstart", handleFirstGesture, true);
  window.addEventListener("keydown", handleFirstGesture, true);
}

attachGlobalAudioUnlocker();

function scheduleSound(ctx: AudioContext, type: SoundEffect): void {
  const now = ctx.currentTime;

  if (type === "click") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (type === "select") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(659.25, now);
    osc.frequency.setValueAtTime(880, now + 0.07);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === "fanfare") {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const startTime = now + idx * 0.12;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.46);
    });
  }
}

export type SoundEffect = "click" | "select" | "fanfare";

export function playSound(type: SoundEffect, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = createOrGetContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => {
          scheduleSound(ctx, type);
        })
        .catch(() => {});
      return;
    }

    scheduleSound(ctx, type);
  } catch {
    // Audio playback is non-critical; ignore if blocked by browser policy.
  }
}
