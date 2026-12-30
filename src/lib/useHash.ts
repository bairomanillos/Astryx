import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/* The page name after # in the address. */
export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1))
}
