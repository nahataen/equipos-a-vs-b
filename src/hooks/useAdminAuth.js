import { useState } from 'react'
import { ADMIN_PASSWORD, LS_ADMIN } from '../utils/ranking.js'

export function useAdminAuth(setStatus) {
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem(LS_ADMIN) === '1')
  const [pw, setPw] = useState('')
  const [showLogin, setShowLogin] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [loginError, setLoginError] = useState(false)

  const requireAdmin = () => {
    if (!isAdmin) {
      setStatus('Solo el admin puede editar. Inicia sesión con la contraseña.')
      setShowLogin(true)
      return false
    }
    return true
  }

  const closeLogin = () => {
    setShowLogin(false)
    setPw('')
    setLoginError(false)
    setShowPw(false)
  }

  const login = (e) => {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      setIsAdmin(true)
      sessionStorage.setItem(LS_ADMIN, '1')
      closeLogin()
      setStatus('')
    } else {
      setLoginError(true)
    }
  }

  const logout = () => {
    setIsAdmin(false)
    sessionStorage.removeItem(LS_ADMIN)
  }

  return {
    isAdmin,
    pw,
    setPw,
    showLogin,
    setShowLogin,
    showPw,
    setShowPw,
    loginError,
    setLoginError,
    requireAdmin,
    closeLogin,
    login,
    logout,
  }
}
