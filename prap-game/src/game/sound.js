let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, durationSec, type = "sine", volume = 0.08, delaySec = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playSoundEffect(kind, enabled) {
  if (!enabled) return;

  switch (kind) {
    case "player_ate":
      playTone(540, 0.08, "triangle", 0.09, 0);
      playTone(760, 0.1, "triangle", 0.09, 0.055);
      break;
    case "cpu_ate":
      playTone(360, 0.07, "sine", 0.06, 0);
      playTone(430, 0.08, "sine", 0.05, 0.05);
      break;
    case "win":
      playTone(523.25, 0.11, "triangle", 0.09, 0);
      playTone(659.25, 0.11, "triangle", 0.09, 0.09);
      playTone(783.99, 0.18, "triangle", 0.1, 0.18);
      break;
    case "lose":
      playTone(300, 0.12, "sawtooth", 0.07, 0);
      playTone(190, 0.22, "sawtooth", 0.07, 0.11);
      break;
    case "draw":
      playTone(392, 0.12, "square", 0.05, 0);
      playTone(392, 0.16, "square", 0.05, 0.14);
      break;
    default:
      break;
  }
}
