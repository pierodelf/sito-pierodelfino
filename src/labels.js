const preferenceKey = 'pierodelfino.sceneLabels';

export function bindSceneLabels(scene, button, markers, getStorage = () => window.localStorage) {
  let enabled = true;
  try {
    enabled = getStorage().getItem(preferenceKey) !== 'off';
  } catch {}

  function render() {
    markers.hidden = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
  }
  function toggle() {
    enabled = !enabled;
    render();
    try {
      getStorage().setItem(preferenceKey, enabled ? 'on' : 'off');
    } catch {}
  }

  render();
  button.addEventListener('click', toggle);
  scene.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
        event.key.toLowerCase() !== 'l') return;
    event.preventDefault();
    toggle();
  });
}

export function clearLabels(projections, reach = 34) {
  const shown = new Set(), taken = [];
  const order = projections.filter(p => p?.visible && (!p.zone || p.gap < reach)).sort((a, b) => a.zone - b.zone || a.gap - b.gap);
  for (const p of order) {
    const half = p.label.length * 3.4 + 17;
    if (taken.some(other => Math.abs(other.x - p.x) < other.half + half && Math.abs(other.y - p.y) < 26)) continue;
    shown.add(p);
    taken.push({ x: p.x, y: p.y, half });
  }
  return shown;
}
