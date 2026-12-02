// Sound, synthesized live with WebAudio: no audio files, no network. A short blip is one
// oscillator with a quick fade; each game event gets its own little tune. The context is
// created on the first user gesture (browsers block sound before one) and every call is
// safe to make before that: it just does nothing.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  /** Call from a user gesture so the browser lets sound start. */
  function unlock() {
    const audio = ensure();
    if (audio !== null && audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function blip(frequency, duration, type, volume, when) {
    const audio = ensure();
    if (audio === null || audio.state !== 'running') return;
    const start = audio.currentTime + (when ?? 0);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    unlock,
    /** A bright rising blip: a needed letter caught. */
    correct(combo) {
      const base = 520 + Math.min(combo, 5) * 60;
      blip(base, 0.12, 'sine', 0.16);
      blip(base * 1.5, 0.14, 'sine', 0.12, 0.05);
    },
    /** A low buzz: a wrong letter caught or a needed one dropped. */
    wrong() {
      blip(160, 0.22, 'square', 0.1);
      blip(110, 0.26, 'square', 0.1, 0.08);
    },
    /** A little fanfare: a word finished. */
    word() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((frequency, index) => blip(frequency, 0.16, 'triangle', 0.14, index * 0.07));
    },
    /** A slow falling phrase: game over. */
    over() {
      const notes = [392, 330, 262, 196];
      notes.forEach((frequency, index) => blip(frequency, 0.3, 'triangle', 0.12, index * 0.14));
    },
  };
}
