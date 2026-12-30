export function readPreference(key, fallback) {
  try {
    return window.localStorage.getItem(`pierodelfino.${key}`) ?? fallback;
  } catch {
    return fallback;
  }
}

export function savePreference(key, value) {
  try {
    window.localStorage.setItem(`pierodelfino.${key}`, value);
  } catch {}
}
