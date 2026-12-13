import { createContext, useCallback, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { getToken } from '../api/client'

export const AuthContext = createContext(null)

const storageKey = 'marketplace.session'

export function restoreSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (!raw) return null
    // Token hanya dipakai untuk akun dari API. Akun lokal cukup sesi tersimpan.
    if (raw.token && !getToken()) return null
    return raw
  } catch {
    return null
  }
}

function persistSession(session) {
  try {
    if (session) localStorage.setItem(storageKey, JSON.stringify(session))
    else localStorage.removeItem(storageKey)
  } catch {
    // gagal simpan jangan bikin app crash, sesi tetap jalan di memori
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(restoreSession)

  const save = useCallback((next) => {
    setSession(next)
    persistSession(next)
  }, [])

  const login = useCallback(
    async (credentials) => {
      const result = await authApi.login(credentials)
      const next = {
        role: result.role,
        username: result.user?.username ?? credentials.username,
        user: result.user,
        token: result.token ?? null,
      }
      save(next)
      return next
    },
    [save],
  )

  // Daftar akun baru, lalu sesi langsung terpasang tanpa login ulang.
  const register = useCallback(
    async (form) => {
      const result = await authApi.register(form)
      const next = {
        role: result.role,
        username: result.user?.username ?? form.username,
        user: result.user,
        token: null,
      }
      save(next)
      return next
    },
    [save],
  )

  const logout = useCallback(() => {
    authApi.logout()
    save(null)
  }, [save])

  const updateProfile = useCallback(
    (patch) => {
      setSession((prev) => {
        if (!prev || prev.role !== 'seller') return prev
        const next = {
          ...prev,
          username: patch.username ?? prev.username,
          user: { ...prev.user, ...patch },
        }
        persistSession(next)
        return next
      })
    },
    [],
  )

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      role: session?.role ?? null,
      isAuthenticated: Boolean(session),
      login,
      register,
      logout,
      updateProfile,
      hasRole: (...roles) => Boolean(session && roles.includes(session.role)),
    }),
    [session, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
