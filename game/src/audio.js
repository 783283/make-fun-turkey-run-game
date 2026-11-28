// Gobble's Great Escape: all sound is synthesized with WebAudio — short
// oscillator bleeps, no audio files, no network. The context is created
// on the first user gesture (browsers block audio before that) and M
// toggles mute. Every sound is a small named effect so the game can say
// "gobble" when the turkey jumps and "thud" when it stumbles.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    // Two quick notes, a gobble, when the turkey jumps.
    jump() {
      tone(520, 0.09, 'square', 0.07, 700);
      setTimeout(() => tone(760, 0.08, 'square', 0.05, 900), 60);
    },
    // A pluck when corn is eaten.
    corn() {
      tone(880, 0.07, 'sine', 0.1, 1320);
    },
    // A low thud when the turkey stumbles.
    hit() {
      tone(140, 0.22, 'sawtooth', 0.16, 60);
    },
    // A rustle when the turkey ducks into a haystack.
    hide() {
      tone(300, 0.12, 'triangle', 0.08, 500);
      setTimeout(() => tone(420, 0.1, 'triangle', 0.06, 600), 90);
    },
    // The farmer's "gotcha" — a descending wail when caught.
    caught() {
      tone(392, 0.25, 'sawtooth', 0.12, 370);
      setTimeout(() => tone(370, 0.25, 'sawtooth', 0.12, 330), 240);
      setTimeout(() => tone(330, 0.5, 'sawtooth', 0.12, 180), 480);
    },
    // A little fanfare when the turkey reaches the woods.
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.12), i * 130));
    },
    // A chime when the run crosses into a new stage.
    stage() {
      tone(660, 0.12, 'triangle', 0.09, 880);
      setTimeout(() => tone(880, 0.16, 'triangle', 0.09), 110);
    },
  };
}
