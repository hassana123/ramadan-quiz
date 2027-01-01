// The sound of one bead meeting the next, made here so nothing has to load.

let audio = null;

function getAudio() {
  const Audio = window.AudioContext ?? window.webkitAudioContext;
  if (!Audio) return null;
  audio ??= new Audio();
  if (audio.state !== "running") audio.resume().catch(() => {});
  return audio;
}

function fadeOut(context, start, loud, seconds) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(loud, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  gain.connect(context.destination);
  return gain;
}

function ring(context, start, pitch, loud, seconds) {
  const tone = context.createOscillator();
  tone.frequency.value = pitch;
  tone.connect(fadeOut(context, start, loud, seconds));
  tone.start(start);
  tone.stop(start + seconds);
}

function knock(context, start, loud) {
  // No two beads sound quite the same.
  const change = 0.94 + Math.random() * 0.12;
  const length = Math.round(context.sampleRate * 0.02);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    samples[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 4;
  }
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2900 * change;
  noise.connect(filter);
  filter.connect(fadeOut(context, start, loud, 0.03));
  noise.start(start);
  ring(context, start, 1320 * change, loud * 0.35, 0.05);
  ring(context, start, 2740 * change, loud * 0.18, 0.025);
}

// isLast: the last bead of a round is deeper, so people know without looking.
export function playBead(isLast = false) {
  try {
    const context = getAudio();
    if (!context) return;
    const now = context.currentTime;
    knock(context, now, 0.35);
    if (!isLast) return;
    knock(context, now + 0.09, 0.3);
    ring(context, now + 0.09, 392, 0.16, 0.5);
  } catch {
    // Sound is an extra. Counting goes on without it.
  }
}
