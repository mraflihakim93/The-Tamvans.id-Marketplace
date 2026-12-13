import { validateProductForm } from '../lib/validation'
import { useManagedForm } from './useManagedForm'

const empty = {
  title: '',
  price: '',
  category: '',
  description: '',
  image: '',
}

export function useProductForm(initial = empty) {
  return useManagedForm({ ...empty, ...initial }, validateProductForm)
}

export const emptyProduct = empty
