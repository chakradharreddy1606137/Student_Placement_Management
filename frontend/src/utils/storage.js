/**
 * Some browsers block saved data, or have no room left. Then the page keeps its data in memory until it is closed,
 * instead of failing with an empty screen. Import this file before everything else.
 */
function works() {
  try {
    window.localStorage.setItem('storage-check', '1')
    window.localStorage.removeItem('storage-check')
    return true
  } catch {
    return false
  }
}

if (!works()) {
  const saved = new Map()
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      saved.set(key, window.localStorage.getItem(key))
    }
  } catch {
    // Nothing can be read either
  }
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      get length() { return saved.size },
      key: (i) => [...saved.keys()][i] ?? null,
      getItem: (key) => saved.get(String(key)) ?? null,
      setItem: (key, value) => { saved.set(String(key), String(value)) },
      removeItem: (key) => { saved.delete(String(key)) },
      clear: () => saved.clear(),
    },
  })
}
