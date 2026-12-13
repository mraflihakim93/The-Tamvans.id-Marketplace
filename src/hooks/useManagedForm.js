import { useCallback, useState } from 'react'

// Form dikontrol dengan state biasa:
// - change: update nilai
// - touch: tandai kolom sudah disentuh, supaya error muncul setelah user selesai mengetik
// - validateAll: tampilkan semua error saat submit
export function useManagedForm(initial, rules) {
  const [values, setValues] = useState({ ...initial })
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const change = useCallback((e) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }, [])

  const touch = useCallback((e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }))
  }, [])

  const reset = useCallback((next = initial) => {
    setValues({ ...next })
    setTouched({})
    setSubmitted(false)
  }, [initial])

  const allErrors = rules(values)
  const errors = {}
  for (const key of Object.keys(allErrors)) {
    if (touched[key] || submitted) errors[key] = allErrors[key]
  }

  const validateAll = () => {
    setSubmitted(true)
    return Object.keys(allErrors).length === 0
  }

  return { values, change, touch, errors, validateAll, reset, setValues, allErrors }
}
