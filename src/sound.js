export function makeSound() {
  let context, master, noise;
  let enabled = false, quiet = false;

  function build() {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const sea = context.createBufferSource();
    sea.buffer = noise;
    sea.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const swell = context.createGain();
    swell.gain.value = .07;
    const tide = context.createOscillator();
    tide.frequency.value = .11;
    const depth = context.createGain();
    depth.gain.value = .045;
    tide.connect(depth).connect(swell.gain);
    sea.connect(filter).connect(swell).connect(master);
    sea.start();
    tide.start();
  }
  function level() {
    if (!context) return;
    const on = enabled && !quiet;
    if (on) context.resume().catch(() => {});
    master.gain.setTargetAtTime(on ? .7 : 0, context.currentTime, .06);
  }
  function tone(frequency, delay = 0, length = .16, volume = .13, type = 'triangle') {
    const at = context.currentTime + delay;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.0005, at + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(at);
    oscillator.stop(at + length);
  }
  function click(volume, pitch, delay = 0) {
    const at = context.currentTime + delay;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    filter.Q.value = 4;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.0005, at + .05);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random() * 2, .06);
  }
  const effects = {
    step() { click(.12, 1500 + Math.random() * 500); },
    jump() { tone(300, 0, .12, .07); tone(450, .05, .12, .06); },
    door() { click(.5, 700); click(.4, 1100, .09); },
    brick() { click(.6, 2600); tone(784, .02); tone(1175, .1, .24); },
    win() { [523, 659, 784, 1047, 1319].forEach((note, i) => tone(note, i * .12, .42, .14)); },
  };
  return {
    enable(value) {
      enabled = value && typeof AudioContext === 'function';
      if (enabled && !context) build();
      level();
    },
    hush(value) { quiet = value; level(); },
    play(name) { if (enabled && !quiet) effects[name](); },
  };
}
