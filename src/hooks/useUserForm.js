import { useCallback } from 'react'
import { validateUserForm } from '../lib/validation'
import { useManagedForm } from './useManagedForm'

const empty = {
  role: 'buyer',
  fullName: '',
  email: '',
  username: '',
  password: '',
  phone: '',
}

export function useUserForm(initial = empty, { isEdit = false } = {}) {
  const rules = useCallback((values) => validateUserForm(values, { isEdit }), [isEdit])
  return useManagedForm({ ...empty, ...initial }, rules)
}

export const emptyUser = empty
