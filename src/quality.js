export const compactScene = '(max-width: 47rem), (hover: none) and (pointer: coarse)';

export function sceneQuality({ compact, width, height, threads, memory, dpr }) {
  const handheld = compact && Math.min(width, height) <= 540;
  const low = compact && (threads <= 4 || memory <= 4 || handheld);
  const ceiling = Math.min(dpr || 1, low ? 1.25 : 1.5);
  return { compact, low, ceiling, floor: Math.min(ceiling, low ? .65 : .8) };
}

export function resolutionController({ compact, ceiling, floor }) {
  let ratio = ceiling;
  let frames = 0;
  let elapsed = 0;
  let fastWindows = 0;
  function reset() { frames = elapsed = fastWindows = 0; }
  return {
    reset,
    sample(ms) {
      if (!compact || ms <= 0 || ms > 300) return ratio;
      frames++;
      elapsed += ms;
      if (elapsed < 1200) return ratio;
      const fps = frames * 1000 / elapsed;
      frames = elapsed = 0;
      fastWindows = fps >= 29 ? fastWindows + 1 : 0;
      if (fps < 24) ratio = Math.max(floor, ratio - .15);
      else if (fastWindows >= 4) {
        ratio = Math.min(ceiling, ratio + .1);
        fastWindows = 0;
      }
      return ratio;
    },
  };
}
