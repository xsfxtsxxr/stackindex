import { useCallback, useRef, useState } from 'react'

/**
 * useState + localStorage. Writes happen synchronously in the setter so that a
 * value updated right before a component unmounts (e.g. "recent searches" when
 * the command palette closes) is never lost.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch {
      // corrupted or unavailable storage: fall back to the initial value
    }
    return initialValue
  })

  const valueRef = useRef(value)

  const setStoredValue = useCallback(
    (nextValue: T | ((previous: T) => T)) => {
      const previous = valueRef.current
      const next =
        typeof nextValue === 'function'
          ? (nextValue as (previous: T) => T)(previous)
          : nextValue
      valueRef.current = next
      setValue(next)
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // storage full or blocked: keep the in-memory state working
      }
    },
    [key],
  )

  return [value, setStoredValue] as const
}
