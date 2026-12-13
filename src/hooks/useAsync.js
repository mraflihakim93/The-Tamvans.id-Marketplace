import { useCallback, useEffect, useRef, useState } from 'react'

// Pemuat data sederhana: loading / data / error, plus fungsi reload.
// `fn` dianggap stabil per render pemanggil, jadi jangan diubah-ubah tiap render.
export function useAsync(fn) {
  const fnRef = useRef(fn)
  fnRef.current = fn

  const [state, setState] = useState({ data: null, loading: true, error: null })
  const mounted = useRef(true)

  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await fnRef.current()
      if (mounted.current) setState({ data, loading: false, error: null })
      return data
    } catch (error) {
      if (mounted.current) setState({ data: null, loading: false, error })
      return null
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    run()
    return () => {
      mounted.current = false
    }
  }, [run])

  return { ...state, reload: run }
}
