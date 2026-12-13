import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    const base = 'The Tamvans.id'
    document.title = title ? `${title} · ${base}` : base
  }, [title])
}
