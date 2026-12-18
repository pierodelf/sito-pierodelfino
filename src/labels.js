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
